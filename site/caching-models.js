function strategyOutcome(strategy, flushed) {
  if (strategy === "back" && !flushed) return { durable: 100, nextRead: 80, lost: true };
  return { durable: 80, nextRead: 80, lost: false };
}

function refillOutcome(guard, readVersion, currentGeneration) {
  const loaded = readVersion >= currentGeneration ? 80 : 100;
  const accepted = !guard || readVersion === currentGeneration;
  return { loaded, stored: accepted ? loaded : null };
}

function stampedeLoad(requests, singleFlight, refreshSucceeds) {
  if (requests <= 0) return { reads: 0, waiting: 0 };
  if (!singleFlight || !refreshSucceeds) return { reads: requests, waiting: 0 };
  return { reads: 1, waiting: Math.max(0, requests - 1) };
}

function evictionTrace(policy, sequenceKey, stepLimit, clockSeconds) {
  if (policy === "ttl") {
    const expired = clockSeconds > 10;
    return {
      policy: "ttl",
      sequenceLabel: "Write A (TTL 10 s), read A at t=" + clockSeconds + " s",
      step: 2,
      maxStep: 2,
      slots: [expired ? null : "A", null],
      orderText: expired ? "Expired @ 10 s" : "TTL " + (10 - clockSeconds) + " s left",
      evicted: expired ? "A (TTL)" : "None",
      hit: !expired,
      rows: [
        { step: 1, access: "SET A (TTL 10 s)", slot1: "A", slot2: "—", meta: "t = 0 s (expires 10 s)", evicted: "—" },
        { step: 2, access: "GET A @ t=" + clockSeconds + " s", slot1: expired ? "—" : "A", slot2: "—", meta: expired ? "Past 10 s deadline" : (10 - clockSeconds) + " s remaining", evicted: expired ? "A (expired)" : "—" }
      ]
    };
  }

  const seq = sequenceKey === "abac" ? ["A", "B", "A", "C"] : ["A", "A", "A", "B", "C"];
  const limit = Math.max(1, Math.min(seq.length, stepLimit));
  const entries = []; // { key, freq, last }
  const rows = [];
  let lastEvicted = "None";

  for (let i = 0; i < seq.length; i += 1) {
    const key = seq[i];
    let evicted = "—";
    const found = entries.find(e => e.key === key);
    if (found) {
      found.freq += 1;
      found.last = i + 1;
    } else {
      if (entries.length >= 2) {
        let victimIdx = 0;
        if (policy === "lru") {
          victimIdx = entries[0].last < entries[1].last ? 0 : 1;
        } else {
          // LFU: lowest freq; tie-break by oldest last access
          if (entries[1].freq < entries[0].freq || (entries[1].freq === entries[0].freq && entries[1].last < entries[0].last)) {
            victimIdx = 1;
          }
        }
        evicted = entries[victimIdx].key;
        entries.splice(victimIdx, 1);
      }
      entries.push({ key, freq: 1, last: i + 1 });
    }
    const sortedRecency = [...entries].sort((a, b) => b.last - a.last);
    const meta = policy === "lru"
      ? sortedRecency.map(e => e.key).join(" > ")
      : entries.map(e => e.key + ":" + e.freq).join(", ");
    rows.push({
      step: i + 1,
      access: key,
      slot1: entries[0]?.key || "—",
      slot2: entries[1]?.key || "—",
      meta,
      evicted
    });
    if (i + 1 === limit) {
      lastEvicted = evicted === "—" ? "None" : evicted;
    }
  }

  const activeRow = rows[limit - 1];
  return {
    policy,
    sequenceLabel: seq.join(", "),
    step: limit,
    maxStep: seq.length,
    slots: [activeRow.slot1 === "—" ? null : activeRow.slot1, activeRow.slot2 === "—" ? null : activeRow.slot2],
    orderText: activeRow.meta,
    evicted: lastEvicted,
    hit: activeRow.evicted === "—" && limit > 1 && seq.slice(0, limit - 1).includes(seq[limit - 1]),
    rows: rows.slice(0, limit)
  };
}

function redisMemcachedOutcome(feature, store, restarted, persistence, restartType = "crash") {
  const isRedis = store === "redis";
  const nativeSortedSet = isRedis && feature === "ranking";
  const graceful = restartType === "graceful" || restartType === "warm";
  // Teaching values: 4 writes; the last RDB snapshot holds 2, and AOF synced 3 before a crash.
  let restored = 0;
  let detail = "";
  let explanation = "";
  if (isRedis && persistence === "off") {
    detail = "Empty: persistence off";
    explanation = 'Redis persistence is off (save "", AOF off), so ' + (graceful ? "a graceful restart" : "a crash") + " leaves the cache empty: 0 of 4 writes survive.";
  } else if (isRedis && graceful) {
    restored = 4;
    detail = persistence.toUpperCase() + ": 4/4 restored";
    explanation = persistence === "rdb"
      ? "Graceful restart: Redis runs SAVE before shutting down, so RDB restores all 4 writes."
      : "Graceful restart: Redis flushes its AOF writes before shutting down and restores all 4 writes.";
  } else if (isRedis && persistence === "rdb") {
    restored = 2;
    detail = "RDB crash: 2/4 restored";
    explanation = "Crash: RDB restores only the last snapshot (2 of 4 writes). The 2 writes after the last snapshot are lost.";
  } else if (isRedis && persistence === "aof") {
    restored = 3;
    detail = "AOF crash: 3/4 restored";
    explanation = "Crash: AOF with appendfsync everysec can lose about 1 second of writes. In this example, 3 of 4 writes are restored and the final write is lost.";
  } else if (!isRedis && restartType === "warm") {
    restored = 4;
    detail = "Warm: 4/4 restored";
    explanation = "Memcached 1.5.18 or newer with warm restart (-e and SIGUSR1) keeps all 4 writes across this graceful restart.";
  } else {
    detail = "Empty: Memcached";
    explanation = "Memcached comes back empty after " + (graceful ? "a normal graceful restart" : "a crash") + ": 0 of 4 writes survive.";
  }
  const available = restarted ? restored : 4;
  const lost = 4 - available;
  const reloaded = available > 0;
  const dbHit = !reloaded || (feature === "ranking" && !isRedis);
  const survival = !restarted ? "Not restarted" : available === 0 ? "Empty" : available === 4 ? "All 4 writes restored" : lost + (lost === 1 ? " write lost" : " writes lost") + " (" + available + "/4 restored)";
  let operation;
  if (feature === "page") {
    operation = reloaded ? "GET book:7 (hit)" : "Cold miss -> DB -> SET book:7";
  } else if (isRedis) {
    operation = restarted
      ? (reloaded ? "GET restored ranking" : "Cold miss -> rebuild sorted set")
      : "ZADD + ZRANGE 0 9 REV";
  } else {
    operation = "No sorted set: app fetches & re-sorts blob";
  }
  if (restarted && isRedis && feature === "ranking" && reloaded) operation = "ZRANGE 0 9 REV";

  let status;
  const memRanking = "Memcached has no sorted set. The app must fetch stored scores and sort them itself (or rewrite a pre-sorted blob on every score change).";
  if (restarted) {
    status = explanation + " ";
    if (feature === "ranking" && !isRedis) status += memRanking;
    else if (!reloaded) status += feature === "page" ? "The book:7 read misses and reloads from DB." : "The sorted set must be rebuilt from DB.";
    else status += (feature === "page" ? "The illustrated book:7 read" : "The illustrated top-10 read") + " uses the earliest write, which survived, so DB stays idle.";
  } else if (feature === "page") {
    status = (isRedis ? "Redis" : "Memcached") + " serves book:7 HTML bytes from memory (" + (isRedis ? "sub-ms" : "well under 1 ms") + "); DB stays idle.";
  } else if (isRedis) {
    status = "Redis runs ZADD game:scores 1840 player:9 in O(log N) and returns the ordered top 10 with ZRANGE game:scores 0 9 REV.";
  } else {
    status = memRanking;
  }

  return {
    feature,
    store,
    restarted,
    restartType,
    persistence: isRedis ? persistence : "none",
    nativeSortedSet,
    reloaded,
    dbHit,
    operation,
    restored,
    available,
    lost,
    detail,
    survival,
    status
  };
}

// This model assumes the request is otherwise cache-eligible, so a private response is BYPASS.
// Cloudflare returns DYNAMIC for a non-eligible request.
function multiLevelOutcome(browserFresh, edgeFresh, appFresh, isPrivate) {
  if (browserFresh) {
    return {
      answeringLayer: "Browser cache",
      latencyMs: 0,
      cfStatus: "NONE (local)",
      edgeStores: !isPrivate,
      originHit: false,
      dbHit: false
    };
  }
  if (edgeFresh && !isPrivate) {
    return {
      answeringLayer: "CDN edge",
      latencyMs: 20,
      cfStatus: "HIT",
      edgeStores: true,
      originHit: false,
      dbHit: false
    };
  }
  if (appFresh) {
    return {
      answeringLayer: "App cache",
      latencyMs: 80,
      cfStatus: isPrivate ? "BYPASS" : "MISS",
      edgeStores: !isPrivate,
      originHit: true,
      dbHit: false
    };
  }
  return {
    answeringLayer: "Database",
    latencyMs: 180,
    cfStatus: isPrivate ? "BYPASS" : "MISS",
    edgeStores: !isPrivate,
    originHit: true,
    dbHit: true
  };
}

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

function redisMemcachedOutcome(feature, store, restarted, persistence) {
  const isRedis = store === "redis";
  const nativeSortedSet = isRedis && feature === "ranking";
  const reloaded = !restarted || (isRedis && persistence !== "off");
  const dbHit = !reloaded || (feature === "ranking" && !isRedis);
  return {
    feature,
    store,
    restarted,
    persistence: isRedis ? persistence : "none",
    nativeSortedSet,
    reloaded,
    dbHit,
    operation: feature === "page"
      ? (reloaded ? "GET book:7 (hit)" : "Cold miss -> DB -> SET book:7")
      : (isRedis
        ? (reloaded ? "ZADD + ZRANGE 0 9 REV" : "Cold miss -> rebuild sorted set")
        : "No sorted set: app fetches & re-sorts blob")
  };
}

const cachingLabs = {
  26: {
    title: "Follow a price from 100 to 80",
    description: "The old price is 100 and the new price is 80. Cache-aside writes the store and then drops the cached value. Write-through updates both before it finishes. Write-behind updates the cache now. The flush control matters only for write-behind: off means the store has not received 80 yet. These prices belong to this lab only.",
    fields: [
      { key: "strategy", label: "Write strategy", value: "aside", options: [["aside", "Cache-aside"], ["through", "Write-through"], ["back", "Write-behind"]] },
      { key: "flushed", label: "Write-behind flush reached the store", value: false }
    ],
    measure: ({ strategy, flushed }) => {
      const result = strategyOutcome(strategy, flushed);
      const status = strategy === "back" && !flushed
        ? "Write-behind shows 80 from the cache while the store still has 100. Losing the cache before the flush drops the new price."
        : strategy === "back"
          ? "The flush stored 80. A cache read and the store both return 80."
          : strategy === "through"
            ? "Write-through stores 80 in the database and the cache before it finishes. The next read is 80."
            : "Cache-aside writes 80 to the store and drops the cached 100. The next read loads 80.";
      return {
        chart: "Price each copy returns",
        unit: "",
        scale: 100,
        bars: [
          ["Durable store", result.durable],
          ["Next read", result.nextRead]
        ],
        stats: [
          ["Update can be lost", result.lost ? "Yes" : "No"],
          ["Old price", 100, ""],
          ["New price", 80, ""]
        ],
        status
      };
    }
  },
  28: {
    title: "See whether 100 gets stored again",
    description: "Version 1 is price 100. A version at or above the current generation is price 80. The guard stores a refill only when the loaded version equals the generation. With the guard off, the loaded price is stored even when it is older. This version rule belongs to this lab only.",
    fields: [
      { key: "guard", label: "Reject a refill whose version does not match", value: false },
      { key: "readVersion", label: "Version the reader loaded", value: 1, min: 1, max: 5 },
      { key: "currentGeneration", label: "Current generation", value: 2, min: 1, max: 5 }
    ],
    measure: ({ guard, readVersion, currentGeneration }) => {
      const result = refillOutcome(guard, readVersion, currentGeneration);
      const status = result.stored === null
        ? "The reader loaded " + result.loaded + " at version " + readVersion + ". The refill is rejected because the generation is " + currentGeneration + "."
        : "The reader loaded " + result.loaded + " at version " + readVersion + ". That price is stored again.";
      return {
        chart: "Price loaded and price stored",
        unit: "",
        scale: 100,
        bars: [
          ["Price the reader loaded", result.loaded],
          ["Price stored by the refill", result.stored, "Rejected"]
        ],
        stats: [
          ["Refill stored", result.stored === null ? "No" : "Yes"],
          ["Loaded version", readVersion, ""],
          ["Generation", currentGeneration, ""]
        ],
        status
      };
    }
  },
  31: {
    title: "Count database reads for one expired key",
    description: "Every request in the burst misses the same key. With one refresh in flight, a successful refresh reads the database once and the other requests wait. If that refresh does not succeed, this lab sends every request to the database. The request count is this lab's input, separate from the 17,000 and 1,300 per second figures in the Facebook paper.",
    fields: [
      { key: "requests", label: "Requests in the burst", value: 100, min: 0, max: 500 },
      { key: "singleFlight", label: "One refresh in flight", value: false },
      { key: "refreshSucceeds", label: "That refresh succeeds", value: true }
    ],
    measure: ({ requests, singleFlight, refreshSucceeds }) => {
      const result = stampedeLoad(requests, singleFlight, refreshSucceeds);
      const status = !singleFlight
        ? "Each of the " + requests + " requests reads the database."
        : refreshSucceeds
          ? "One request reads the database. The other " + result.waiting + " wait for that result."
          : "The refresh did not finish, so all " + requests + " requests read the database in this model.";
      return {
        chart: "Database reads and callers waiting",
        unit: "requests",
        scale: Math.max(requests, 1),
        bars: [
          ["Database reads", result.reads],
          ["Callers waiting", result.waiting]
        ],
        stats: [
          ["Requests", requests, ""],
          ["Shared refresh", singleFlight ? "On" : "Off"],
          ["Refresh result", refreshSucceeds ? "Succeeded" : "Failed"]
        ],
        status
      };
    }
  },
  27: {
    title: "Step through LRU, LFU, and TTL on a 2-slot cache",
    description: "Compare LRU and LFU on sequence A, A, A, B, C (where LRU evicts A and LFU evicts B) or the skill example A, B, A, C (where LRU evicts B). Switch to TTL to see key A expire after 10 s even when Slot 2 is empty.",
    fields: [
      { key: "policy", label: "Policy", value: "lru", options: [
        ["lru", "LRU (Least Recently Used)"],
        ["lfu", "LFU (Least Frequently Used)"],
        ["ttl", "TTL expiry (10 s)"]
      ] },
      { key: "sequence", label: "Access sequence", value: "aaabc", options: [
        ["aaabc", "A, A, A, B, C (LRU vs LFU)"],
        ["abac", "A, B, A, C (skill example)"]
      ] },
      { key: "step", label: "Step in sequence", value: 5, min: 1, max: 5 },
      { key: "clock", label: "TTL clock (seconds)", value: 11, min: 0, max: 15 }
    ],
    measure: ({ policy, sequence, step, clock }) => {
      const tr = evictionTrace(policy, sequence, step, clock);
      const occupied = tr.slots.filter(Boolean).length;
      const status = policy === "ttl"
        ? (tr.hit
          ? "At t=" + clock + " s (<= 10 s TTL), key A is still fresh and hits. Slot 2 is free."
          : "At t=" + clock + " s (> 10 s TTL), key A has expired and misses even though Slot 2 is free.")
        : (policy.toUpperCase() + " on [" + tr.sequenceLabel + "] at step " + tr.step + ": slots hold [" + tr.slots.map(s => s || "empty").join(", ") + "], state (" + tr.orderText + "), evicted: " + tr.evicted + ".");
      return {
        chart: "Cache occupancy and TTL clock",
        unit: "",
        scale: 15,
        bars: [
          ["Occupied slots (of 2)", occupied],
          [policy === "ttl" ? "TTL clock (seconds)" : "TTL clock (unused by " + policy.toUpperCase() + ")", policy === "ttl" ? clock : 0]
        ],
        stats: [
          ["Slots", tr.slots.map(s => s || "empty").join(", ")],
          ["Order / counts", tr.orderText],
          ["Evicted / expired", tr.evicted]
        ],
        status
      };
    }
  },
  29: {
    title: "Compare Redis and Memcached on cached pages, rankings, and restarts",
    description: "Switch between caching rendered HTML under book:7 (5-minute expiry) and serving a top-10 leaderboard (scores 10, 12, 8, 14 + player:9 at 1840). Choose a crash or a graceful restart and a Redis persistence mode (off, RDB, AOF). Teaching example: the cache holds 4 writes. The last RDB snapshot holds the first 2, and AOF synced the first 3 before the final second. The illustrated read after a restart looks up the earliest write. The warm restart option assumes Memcached 1.5.18 or newer; for Redis, that option behaves like a graceful restart.",
    fields: [
      { key: "feature", label: "Workload", value: "page", options: [
        ["page", "Rendered page (book:7)"],
        ["ranking", "Top-10 ranking (leaderboard)"]
      ] },
      { key: "store", label: "Cache store", value: "redis", options: [
        ["redis", "Redis"],
        ["memcached", "Memcached"]
      ] },
      { key: "restarted", label: "Restart cache store", value: false },
      { key: "restartType", label: "Restart type", value: "crash", options: [
        ["crash", "Crash"],
        ["graceful", "Graceful restart"],
        ["warm", "Graceful warm restart (Memcached -e + SIGUSR1)"]
      ] },
      { key: "persistence", label: "Redis persistence", value: "rdb", options: [
        ['off', 'Off (save "", AOF off)'],
        ["rdb", "RDB snapshot (default save 3600 1 300 100 60 10000)"],
        ["aof", "AOF (appendfsync everysec)"]
      ] }
    ],
    measure: ({ feature, store, restarted, persistence, restartType }) => {
      const res = redisMemcachedOutcome(feature, store, restarted, persistence, restartType);
      return {
        chart: "Capability and restart survival",
        unit: "",
        scale: 10,
        bars: [
          ["Cache hit without DB fallback (10 = yes)", res.dbHit ? 0 : 10],
          ["Native sorted-set ranking (10 = yes)", res.nativeSortedSet ? 10 : 0],
          ["Survives selected restart (10 = all 4 writes, 0 = none)", res.restored * 2.5]
        ],
        stats: [
          ["Store", store === "redis" ? "Redis" : "Memcached"],
          ["Operation", res.operation],
          ["After restart", res.survival],
          ["Writes available", res.available + " / 4"],
          ["Writes lost", String(res.lost)]
        ],
        status: res.status
      };
    }
  },
  30: {
    title: "Trace cover:7 across browser, CDN edge, app cache, and DB",
    description: "Toggle freshness at each layer and Cache-Control: private. Teaching latencies: browser 0 ms, CDN edge 20 ms, app cache 80 ms, DB 180 ms. Browser TTL (max-age=7200) and edge TTL (s-maxage=3600) are independent. Cloudflare returns BYPASS for Cache-Control: private when the request was otherwise cache-eligible; a non-eligible request shows DYNAMIC. This lab assumes the request is otherwise cache-eligible.",
    fields: [
      { key: "browserFresh", label: "Browser cache fresh", value: false },
      { key: "edgeFresh", label: "CDN edge fresh", value: true },
      { key: "appFresh", label: "Origin app cache fresh", value: true },
      { key: "isPrivate", label: "Cache-Control: private", value: false }
    ],
    measure: ({ browserFresh, edgeFresh, appFresh, isPrivate }) => {
      const res = multiLevelOutcome(browserFresh, edgeFresh, appFresh, isPrivate);
      let status = "";
      if (res.answeringLayer === "Browser cache") {
        status = "Browser cache is fresh for cover:7 (0 ms). Nothing leaves the browser.";
      } else if (res.answeringLayer === "CDN edge") {
        status = "Browser is stale; CDN edge serves cover:7 in 20 ms (CF-Cache-Status: HIT). Origin API and DB stay idle.";
      } else if (res.answeringLayer === "App cache") {
        status = (isPrivate ? "Cache-Control: private bypasses the CDN edge (CF-Cache-Status: BYPASS); " : "CDN edge misses (CF-Cache-Status: MISS); ") + "origin API serves cover:7 from the app cache in 80 ms with no DB read.";
      } else {
        status = "All caches miss (" + (isPrivate ? "CF-Cache-Status: BYPASS, edge does not store private" : "CF-Cache-Status: MISS, response fills app cache and edge on return") + "); DB answers in 180 ms.";
      }
      if (res.cfStatus === "BYPASS") status += " BYPASS applies because this lab request is otherwise cache-eligible; a non-eligible request shows DYNAMIC.";
      return {
        chart: "Request latency by answering layer",
        unit: "ms",
        scale: 180,
        bars: [
          ["Request latency (ms)", res.latencyMs],
          ["DB reference (180 ms)", 180]
        ],
        stats: [
          ["Answering layer", res.answeringLayer],
          ["CF-Cache-Status", res.cfStatus],
          ["Edge may store", res.edgeStores ? "Yes" : "No (private)"]
        ],
        status
      };
    }
  }
};

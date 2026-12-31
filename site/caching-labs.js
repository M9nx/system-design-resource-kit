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
    description: "Switch between caching rendered HTML under book:7 (5-minute expiry) and serving a top-10 leaderboard (scores 10, 12, 8, 14 + player:9 at 1840). Toggle a store restart and Redis persistence (off, RDB, AOF) to see what reloads.",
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
      { key: "persistence", label: "Redis persistence", value: "rdb", options: [
        ['off', 'Off (save "", AOF off)'],
        ["rdb", "RDB snapshot (default save 3600 1 300 100 60 10000)"],
        ["aof", "AOF (appendfsync everysec)"]
      ] }
    ],
    measure: ({ feature, store, restarted, persistence }) => {
      const res = redisMemcachedOutcome(feature, store, restarted, persistence);
      let status = "";
      if (feature === "page") {
        status = res.reloaded
          ? (store === "redis" ? "Redis" : "Memcached") + " serves book:7 HTML bytes from memory (" + (store === "memcached" ? "well under 1 ms" : "sub-ms") + "); DB stays idle."
          : (store === "redis" ? "Redis (persistence off)" : "Memcached") + " came back empty after restart, so book:7 misses and reloads from DB.";
      } else if (store === "redis") {
        status = res.reloaded
          ? "Redis runs ZADD game:scores 1840 player:9 in O(log N) and returns the ordered top 10 with ZRANGE game:scores 0 9 REV."
          : "Redis restarted with persistence off, so the sorted set is empty until reloaded from DB.";
      } else {
        status = "Memcached has no sorted set. The app must fetch stored scores and sort them itself (or rewrite a pre-sorted blob on every score change)" + (restarted ? ", and restart empties Memcached." : ".");
      }
      return {
        chart: "Capability and restart survival",
        unit: "",
        scale: 10,
        bars: [
          ["Cache hit without DB fallback (10 = yes)", res.dbHit ? 0 : 10],
          ["Native sorted-set ranking (10 = yes)", res.nativeSortedSet ? 10 : 0],
          ["Survives restart (10 = yes)", res.reloaded ? 10 : 0]
        ],
        stats: [
          ["Store", store === "redis" ? "Redis" : "Memcached"],
          ["Operation", res.operation],
          ["After restart", res.reloaded ? "Data available" : "Empty (cold)"]
        ],
        status
      };
    }
  }
};

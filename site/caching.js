const cachingLessons = {
  26: {
    summary: "Change a price from 100 to 80 and see when the store and the cache agree.",
    art: ["A globe with nearby servers and a larger distant server", "A nearby copy can answer a read, while the durable copy is updated on its own schedule."],
    artTile: 5,
    heading: "Decide when a write reaches the store",
    intro: "Cache-aside loads a value when a read misses, and a write updates the store before it removes the cached copy. Write-through updates the cache as part of the same write as the store. Write-behind, also called write-back, updates the cache first and flushes the store later. The prices 100 and 80 in this lesson are the example. They are not a measured catalog.",
    terms: [
      ["Cache-aside", "Azure's cache-aside guidance says the application reads the cache, and on a miss loads the value from the data store and adds it to the cache. An update writes the data store and then invalidates the cache. The next read loads the new value. The same page says write-through updates the store and the cache in the same write, so a successful write is visible to the next cache read."],
      ["Write-through", "The ElastiCache caching-patterns page describes write-through as adding or updating the cache whenever data is written to the database. That page says the cached copy is not left stale by those writes, and that every write pays for both the cache write and the database write. Its sample sets a 300 second TTL. That number is the sample, not a product default."],
      ["Write-behind", "Azure's SQL cache guidance describes write-behind as updating the cache immediately and flushing changes to the database in batches. It says to use that pattern for data that can tolerate a delay and an occasional lost or double-counted increment, such as counters and analytics, and to write orders, payments, and inventory directly to the database. If the cache fails before the flush, the pending change is gone."]
    ],
    example: ["A book price moves from 100 to 80", [
      "Cache-aside writes 80 to the store and deletes the cached 100. The next read misses and loads 80.",
      "Write-through writes 80 to the store and the cache before the write succeeds. A later hit reads 80 and does not ask the store.",
      "Write-behind puts 80 in the cache and leaves the flush for later. A cache read can return 80 while the store still has 100.",
      "If that cache is lost before the flush, the store still has 100. The new price was not durable yet. These three outcomes are the lab's model of the documented strategies."
    ]],
    takeaway: ["Match the strategy to what a lost write costs", "Use cache-aside when the store is the source of truth and readers can miss once after a write. Use write-through when the next read must see a write that has already succeeded. Use write-behind for counts you can lose or apply twice. Azure's cache-aside sample sets a 5 minute expiration constant. The ElastiCache sample uses 300 seconds. Neither page presents that as the cache engine's default TTL."],
    refs: ["cache", "elasticachePatterns", "azureSqlCache"],
    quiz: [
      ["In the cache-aside update Azure describes, which step comes first?", ["Delete the cache key", "Write the data store, then invalidate the cache", "Write only the cache"], 1, "The store is updated before the cached item is removed.", "cache"],
      ["Which strategy can lose the new price if the cache fails before the store is updated?", ["Write-behind before the flush", "Write-through after both writes succeed", "Cache-aside after the store write succeeds"], 0, "The new value lives only in the cache until the flush.", "azureSqlCache"]
    ],
    code: ["JavaScript", "Return true when a change from 100 to 80 can be lost. That happens for write-back only when flushed is false. strategy is \"aside\", \"through\", or \"back\".", "lostUpdate('back', false) → true\nlostUpdate('through', false) → false", "The store already has 80 unless the strategy is write-back and the flush has not happened.", "function lostUpdate(strategy, flushed) {\n  return strategy === \"back\" && flushed === false;\n}\n\nconsole.assert(lostUpdate(\"back\", false) === true);\nconsole.assert(lostUpdate(\"back\", true) === false);\nconsole.assert(lostUpdate(\"through\", false) === false);", "azureSqlCache"]
  },
  28: {
    summary: "Invalidate a cached price, then see whether a late reader can put the old price back.",
    art: ["A globe with nearby servers and a larger distant server", "Deleting a nearby copy does not stop a reader who already loaded the old value."],
    artTile: 5,
    heading: "Invalidate after the store changes",
    intro: "Invalidation removes a cached value when the underlying data changes. The order matters. If the cache is deleted before the store is updated, a reader can miss, load the old store value, and write that old value back. A generation or a lease can reject that late refill. The prices 100 and 80, and versions 1 and 2, are this lesson's example.",
    terms: [
      ["Delete after the write", "Azure's cache-aside update writes the data store and then deletes the cache key. The page says the order matters: if the key is removed first, a client can miss, read the not-yet-updated store, and add that outdated item back to the cache."],
      ["Stale set", "The Facebook memcache paper uses the cache as a demand-filled look-aside store. Writes update the database and then delete the key, because deletes are idempotent. A stale set is a later cache write of a value that is no longer current. Their lease is a 64-bit token. A delete invalidates the token, and a set without a valid token is rejected."],
      ["This lab's guard", "The lab is not the Facebook lease protocol. It stores the reader's price only when the guard is off, or when the version the reader loaded equals the current generation. Version 1 means price 100. A version at or above the current generation means price 80."]
    ],
    example: ["A reader still holds 100", [
      "The reader misses and loads price 100 at version 1.",
      "The writer saves 80 and moves the generation to 2. The cached key is removed.",
      "With no guard, the reader stores 100. The new price is hidden by the late refill.",
      "With the guard on, version 1 does not match generation 2, so the refill is rejected. The next reader can load 80."
    ]],
    takeaway: ["Treat the refill as a write that can be stale", "Update the store before you delete the key. Then decide what a reader who already fetched the old value is allowed to store. Facebook's deployment returned a lease token, by default, only once every 10 seconds per key, and used that token to reject stale sets. That 10 second interval is their configuration in the paper, not a memcached product default. On one susceptible key set for one week, the peak database query rate from those cache misses was 17,000 per second without leases and 1,300 per second with leases."],
    refs: ["cache", "facebookMemcache"],
    quiz: [
      ["Why does Azure say to update the data store before deleting the cache key?", ["A miss in between can reload the old store value", "The cache rejects every delete", "The store cannot be read while a key exists"], 0, "Deleting first opens a window where a miss caches the pre-update value.", "cache"],
      ["The reader loaded version 1. The generation is 2 and the guard is on. What does this lab do with the refill?", ["Stores 100", "Rejects it", "Stores 80 from version 1"], 1, "The loaded version does not equal the current generation.", "facebookMemcache"]
    ],
    code: ["JavaScript", "Return true when a refill may be stored. Accept it only when the version the reader loaded equals the current generation.", "acceptsRefill(1, 2) → false\nacceptsRefill(2, 2) → true", "Compare the two numbers. A lower version is the stale read.", "function acceptsRefill(readVersion, currentGeneration) {\n  return readVersion === currentGeneration;\n}\n\nconsole.assert(acceptsRefill(1, 2) === false);\nconsole.assert(acceptsRefill(2, 2) === true);\nconsole.assert(acceptsRefill(1, 1) === true);", "facebookMemcache"]
  },
  31: {
    summary: "Expire one popular key and count how many requests reach the database.",
    art: ["A globe with nearby servers and a larger distant server", "When a nearby copy disappears, every waiter can fall through to the distant store."],
    artTile: 5,
    heading: "Let one miss refresh the key",
    intro: "A cache stampede is a burst of requests that all miss the same key and all read the database. One way to cut that burst is to let a single refresh run while the others wait for its result. The 100 requests in this lesson are the example size. They are not a published traffic trace.",
    terms: [
      ["One key, many misses", "If every caller observes the miss before any replacement is stored, each caller reads the database. For 100 callers, that is 100 reads in this lab. Turning on one refresh in flight drops a successful burst to 1 database read, and the other 99 wait."],
      ["Facebook leases", "The memcache paper describes a thundering herd as heavy read and write traffic on one key: writes keep invalidating the value, and reads fall through to the database. A small change to leases hands out a token, by default once every 10 seconds per key. Other callers are told to wait. For one set of keys over one week, the peak database query rate fell from 17,000 per second without leases to 1,300 per second with leases."],
      ["A failed cache is a different herd", "Amazon's Builders' Library describes a cache in front of a database and a fallback that queried the database directly when the cache was unhealthy. When the caches failed together, that fallback sent the web servers at the database and locked it up. The article's page example showed shipping data for 25 or more products. That 25 is the article's example, not this lab."]
    ],
    example: ["100 requests, one expired book", [
      "The book key is expired. 100 requests arrive before a replacement is stored.",
      "With no single refresh, each request reads the database. The lab counts 100 reads.",
      "With one refresh in flight, and that refresh succeeding, the database is read once. The other 99 wait for the stored result.",
      "If that refresh does not succeed, this lab sends all 100 to the database. That failure rule is the lab's model, not the Facebook lease default."
    ]],
    takeaway: ["Count the database reads, not just the cache misses", "Coalesce misses on a hot key so one fetch fills the cache for the waiters. A lease or a lock is useless if a failure makes every waiter query the database anyway. Facebook's 10 second token interval is their configured default in that paper's deployment; the 17,000 and 1,300 figures are that deployment's peak database query rates. This lab's 100 requests are a separate teaching input."],
    refs: ["facebookMemcache", "awsFallback"],
    quiz: [
      ["In this lab, 100 requests miss and nobody is waiting on a shared refresh. How many database reads are there?", ["1", "99", "100"], 2, "Each caller reads the database.", "facebookMemcache"],
      ["In the Facebook paper, how often did a memcached server return a new lease token for one key by default?", ["On every miss", "Once every 10 seconds", "Once every 300 seconds"], 1, "The paper's default configuration returned a token once every 10 seconds per key.", "facebookMemcache"]
    ],
    code: ["JavaScript", "Return how many database reads a burst makes when the shared refresh succeeds. singleFlight true means one read for a non-empty burst. Zero requests make zero reads.", "databaseReads(100, false) → 100\ndatabaseReads(100, true) → 1", "Return the request count when each caller reads. Return 1 only when a shared refresh covers at least one request.", "function databaseReads(requests, singleFlight) {\n  if (requests <= 0) return 0;\n  return singleFlight ? 1 : requests;\n}\n\nconsole.assert(databaseReads(100, false) === 100);\nconsole.assert(databaseReads(100, true) === 1);\nconsole.assert(databaseReads(0, true) === 0);", "facebookMemcache"]
  },
  27: {
  "artTile": 3,
  "summary": "Compare LRU, LFU, and TTL expiry on a two-slot cache and see how Redis approximates eviction and decays frequency counts.",
  "art": [
    "A two-slot cache choosing whether to evict key A or key B under LRU and LFU, plus a clock expiring key A after its 10 second TTL",
    "LRU tracks recency, LFU tracks decaying frequency, and TTL expires entries by time even when free slots remain."
  ],
  "heading": "Separate capacity eviction from time-based expiry",
  "intro": "A cache has finite memory, so it needs a rule for which key to remove when space runs out. Least Recently Used (LRU) evicts the key whose last access is oldest. Least Frequently Used (LFU) evicts the key accessed the fewest times—and in Redis, LFU counters decay over time (lfu-decay-time defaults to 1 minute with lfu-log-factor 10) so old hot keys do not stay pinned forever. Time to Live (TTL) is different: a key expires when its clock deadline passes, even when the cache has free slots. In Redis, maxmemory defaults to 0 (no limit on 64-bit) and maxmemory-policy defaults to noeviction; when LRU eviction is enabled, Redis samples keys (maxmemory-samples defaults to 5) rather than scanning an exact global list. In Memcached, TTL 0 means no expiry, and relative TTLs run up to 2592000 s (30 days).",
  "terms": [
    [
      "LRU (Least Recently Used)",
      "Evicts the key with the oldest last-access time. Redis approximates LRU by sampling maxmemory-samples (default 5) keys instead of maintaining an exact full-cache list."
    ],
    [
      "LFU (Least Frequently Used)",
      "Evicts the key with the lowest access frequency. Redis LFU counters decay over time (lfu-decay-time 1 minute, lfu-log-factor 10) so stale popular keys can leave."
    ],
    [
      "TTL (Time to Live)",
      "Expires a key by wall clock regardless of free memory. A key written with a 10 s TTL misses at 11 s even with an empty slot. volatile-ttl eviction only runs under memory pressure."
    ],
    [
      "noeviction default",
      "Redis defaults to maxmemory 0 on 64-bit and maxmemory-policy noeviction, returning errors on writes once a configured limit is reached unless an eviction policy is set."
    ]
  ],
  "example": [
    "Trace a 2-slot cache on A, A, A, B, C versus A, B, A, C",
    [
      "Take a cache with capacity 2. Notice that the two teaching sequences behave differently: always label which sequence you trace.",
      "On sequence A, A, A, B, C with LRU: after step 4 (access B), the recency order is B (newest) then A (oldest). When C arrives at step 5, LRU evicts A—even though A was read three times—leaving slots [B, C].",
      "On the exact same sequence A, A, A, B, C with LFU: A has 3 accesses and B has 1. When C arrives at step 5, LFU evicts B, leaving slots [A, C].",
      "On the skill-example sequence A, B, A, C with LRU: step 3 refreshes A, making B the least recently used. When C arrives at step 4, B is evicted, leaving slots [A, C].",
      "With TTL 10 s, write A at t=0 s and leave Slot 2 free. A read at t=11 s still misses because A expired by time, not capacity pressure."
    ]
  ],
  "takeaway": [
    "Pick the policy that matches access skew and freshness needs",
    "Use LRU when recent items are most likely to be read again, and LFU when a stable hot set would otherwise be pushed out by one-time scans. Always pair eviction with TTL when freshness matters, remembering that TTL expiry runs by time even with free memory while volatile-ttl only runs when memory hits maxmemory."
  ],
  "refs": [
    "redis",
    "redisKeyspace",
    "redisConf",
    "memcachedBasic"
  ],
  "quiz": [
    [
      "On a 2-slot cache with access sequence A, A, A, B, C, which key does LRU evict when C arrives, and which key does LFU evict?",
      [
        "LRU evicts B; LFU evicts A",
        "LRU evicts A; LFU evicts B",
        "Both evict B"
      ],
      1,
      "After B is accessed, A is older in recency (so LRU evicts A), while B has only 1 access vs A's 3 (so LFU evicts B).",
      "redis"
    ],
    [
      "Key A is stored with a 10 s TTL in a 2-slot cache while Slot 2 is empty. What happens on a read of A at t=11 s?",
      [
        "It hits because Slot 2 is still free",
        "It misses because TTL expiry happens by time, even with free memory",
        "It only expires if maxmemory-policy is volatile-ttl"
      ],
      1,
      "TTL expiration is separate from memory eviction: once 10 s passes, A expires even when memory is free.",
      "redisKeyspace"
    ]
  ],
  "code": [
    "JavaScript",
    "Return the key evicted when 'C' arrives on a 2-slot cache after sequence A, A, A, B. Return 'A' for 'lru' and 'B' for 'lfu'. For 'ttl', return 'expired' when clockSeconds > ttlSeconds, else 'hit'.",
    "evictionResult('lru', 0, 10) → 'A'\nevictionResult('lfu', 0, 10) → 'B'\nevictionResult('ttl', 11, 10) → 'expired'",
    "Handle 'ttl' by comparing clockSeconds with ttlSeconds; otherwise compare 'lru' and 'lfu'.",
    "function evictionResult(policy, clockSeconds, ttlSeconds) {\n  if (policy === 'ttl') return clockSeconds > ttlSeconds ? 'expired' : 'hit';\n  return policy === 'lfu' ? 'B' : 'A';\n}\n\nconsole.assert(evictionResult('lru', 0, 10) === 'A');\nconsole.assert(evictionResult('lfu', 0, 10) === 'B');\nconsole.assert(evictionResult('ttl', 11, 10) === 'expired');",
    "redis"
  ]
},
  29: {
  "artTile": 0,
  "summary": "Compare Memcached and Redis for plain byte caching, sorted-set leaderboards, replication, and restart recovery.",
  "art": [
    "An application server using Memcached for plain cached bytes and Redis for sorted-set rankings with RDB persistence on by default",
    "Both serve fast key-value hits, while Redis adds native data structures, replication, and persistence (RDB snapshots on by default)."
  ],
  "heading": "Match the cache engine to data structures and restart rules",
  "intro": "Both Redis and Memcached serve sub-millisecond in-memory reads (Memcached documents queries well under 1 ms) and handle cache-aside storage of plain serialized bytes such as a rendered HTML page under book:7 with a 5-minute expiry. Where they diverge is structure and durability. Memcached stores opaque key-value bytes only; its servers do not talk to each other, do not replicate, and leave server selection to the client. Redis adds native data structures such as sorted sets (ZADD in O(log N) and ZRANGE ... REV for ordered top-10 leaderboards), supports replication, and provides persistence through RDB snapshots, Append Only File (AOF), both, or none. In Redis 7 and 8, RDB snapshots are on by default (default save 3600 1 300 100 60 10000), while AOF is off by default (appendonly no). To turn persistence off, set save \"\" with AOF off.",
  "terms": [
    [
      "Plain key-value bytes (Memcached & Redis)",
      "Stores serialized blobs such as rendered HTML for book:7. A plain cached blob cannot return an updated top-10 order after one score changes without rewriting the whole blob."
    ],
    [
      "Sorted sets (Redis only)",
      "Orders members by score (for example 10, 12, 8, 14). ZADD updates one player's score in O(log N), and ZRANGE game:scores 0 9 REV returns the top 10 in order."
    ],
    [
      "Persistence (RDB / AOF)",
      "Memcached comes back empty after a crash or a normal restart. The exception, since Memcached 1.5.18, is a warm restart (-e with SIGUSR1), which keeps data across a graceful restart only. Memcached has no replication. Redis 7 and 8 enable RDB snapshots by default (save 3600 1 300 100 60 10000); AOF is off by default (appendonly no). Turning off Redis persistence requires save \"\" together with appendonly no."
    ],
    [
      "Server selection & replication",
      "Memcached nodes are independent and do not replicate—the client picks the server. Redis supports replication across primaries and replicas."
    ]
  ],
  "example": [
    "Serve book:7 HTML and a top-10 leaderboard across restarts",
    [
      "For a rendered page under key book:7 (with a 5-minute cache-aside expiry), the app stores HTML bytes in either Memcached or Redis. The next read hits the cache and the database stays idle.",
      "For a top-10 game leaderboard with scores 10, 12, 8, and 14, Redis accepts ZADD game:scores 1840 player:9 in O(log N) and answers ZRANGE game:scores 0 9 REV with an ordered top 10.",
      "Memcached has no sorted set. To maintain rankings on Memcached, the app must fetch stored scores and sort them itself, or rewrite an entire pre-sorted blob whenever any score changes.",
      "Restart the cache server: Memcached comes back empty unless it performs a configured warm restart. Redis also comes back empty if persistence is off. If Redis uses RDB alone and crashes, it restores only the last snapshot; writes after that snapshot are lost. A graceful shutdown runs SAVE first, so a clean restart loses nothing. AOF with appendfsync everysec can lose about 1 second of writes if Redis crashes."
    ]
  ],
  "takeaway": [
    "Use Memcached for simple ephemeral bytes; use Redis when you need structures, replication, or reloadable state",
    "Choose Memcached when you only need a fast, horizontally partitioned key-value byte cache where clients pick the node and empty restarts are acceptable. Choose Redis when native structures like sorted sets avoid rewriting blobs, or when replication and RDB/AOF persistence matter—and remember that RDB snapshots are on by default, while AOF needs appendonly yes."
  ],
  "refs": [
    "sorted",
    "redisPersistence",
    "memcachedDocs",
    "memcachedRestart",
    "elasticacheEngine",
    "cache"
  ],
  "quiz": [
    [
      "Which command pair updates a player's score and reads the top 10 in descending order in Redis?",
      [
        "GET and SET on a plain HTML blob",
        "ZADD and ZRANGE ... REV on a sorted set",
        "Memcached ZADD and ZRANGE"
      ],
      1,
      "Redis sorted sets support O(log N) score updates with ZADD and ordered top-10 reads with ZRANGE ... REV. Memcached has no sorted sets.",
      "sorted"
    ],
    [
      "After a process crash, when does cached data reload automatically?",
      [
        "Always in Memcached and always in Redis",
        "Only in Redis when RDB or AOF persistence is enabled",
        "In Memcached via node-to-node replication"
      ],
      1,
      "Memcached has no replication and normally restarts empty; only a warm restart (1.5.18+, -e with SIGUSR1) keeps data across a graceful restart. In Redis 7 and 8, RDB snapshots are on by default (save 3600 1 300 100 60 10000) and AOF is off by default (appendonly no); turning persistence off needs save \"\" with AOF off.",
      "redisPersistence"
    ]
  ],
  "code": [
    "JavaScript",
    "Return true when the cache reloads some data after a crash. Memcached comes back empty after a crash (false); its optional warm restart (-e with SIGUSR1, since 1.5.18) applies only to graceful restarts. Redis reloads some data when persistence is 'rdb' or 'aof' (not 'off').",
    "reloadsAfterRestart('memcached', 'rdb') → false\nreloadsAfterRestart('redis', 'off') → false\nreloadsAfterRestart('redis', 'aof') → true",
    "Check the store name first; Memcached comes back empty after a crash.",
    "function reloadsAfterRestart(store, persistence) {\n  if (store !== 'redis') return false;\n  return persistence === 'rdb' || persistence === 'aof';\n}\n\nconsole.assert(reloadsAfterRestart('memcached', 'rdb') === false);\nconsole.assert(reloadsAfterRestart('redis', 'off') === false);\nconsole.assert(reloadsAfterRestart('redis', 'aof') === true);",
    "redisPersistence"
  ]
},
  30: {
  "artTile": 2,
  "summary": "Trace one cover:7 request across browser cache, CDN edge, origin application cache, and database, with separate TTLs and Cache-Control: private rules.",
  "art": [
    "A request for cover:7 passing through browser cache, CDN edge, origin API with application cache, and database",
    "Each layer has its own key, freshness rule, and storage permission; an edge miss can still hit the origin application cache."
  ],
  "heading": "Give each cache layer its own freshness rule and scope",
  "intro": "A single HTTP request can pass through several caches before touching a database: a private browser cache on the user's device, a shared CDN edge cache closer to users, and an origin application cache (such as cache-aside Redis or Memcached with a 5-minute expiry). Under RFC 9111, private and shared caches follow different rules. Shared caches obey s-maxage before max-age, while browsers ignore s-maxage—so Cache-Control: max-age=7200, s-maxage=3600 gives the browser a 2-hour TTL and the CDN edge a 1-hour TTL (while static assets often use public, max-age=86400). A shared cache must never store a response marked Cache-Control: private, and responses carry Age in seconds and edge status headers such as CF-Cache-Status: HIT, MISS, or BYPASS. Note that a database buffer pool is internal storage memory, not an HTTP cache layer governed by Cache-Control.",
  "terms": [
    [
      "Private cache (browser)",
      "Stores responses for one user only. Ignores s-maxage and uses max-age (e.g. 7200 s = 2 h). May store Cache-Control: private responses."
    ],
    [
      "Shared cache (CDN edge)",
      "Serves many users from edge servers close to them. Uses s-maxage before max-age (e.g. 3600 s = 1 h), reports CF-Cache-Status (HIT, MISS, BYPASS, DYNAMIC), and must not store private responses. Cloudflare returns BYPASS for Cache-Control: private when the request was otherwise cache-eligible; a non-eligible request shows DYNAMIC."
    ],
    [
      "Origin application cache",
      "Sits beside the origin API (cache-aside, e.g. 5-minute expiry) keyed by domain objects like cover:7. An edge miss can still hit here without reading the database."
    ],
    [
      "Database (source of truth)",
      "Only queried when every higher cache misses. Its internal buffer pool speeds disk pages, but it is not an HTTP Cache-Control layer."
    ]
  ],
  "example": [
    "Trace cover:7 through browser, CDN edge, app cache, and DB",
    [
      "Using teaching latencies—browser 0 ms, CDN edge 20 ms, app cache 80 ms, DB 180 ms—follow a request for cover:7.",
      "Browser fresh: the browser answers immediately in 0 ms and nothing leaves the device.",
      "Browser stale, edge fresh (with private off): the CDN edge returns cover:7 in 20 ms with CF-Cache-Status: HIT. Origin API and DB stay idle.",
      "Edge miss (or Cache-Control: private on, so edge cannot store it) with app cache fresh: the edge forwards to the origin API, which reads cover:7 from the application cache in 80 ms—no DB read needed.",
      "All caches miss: the API reads cover:7 from the database (180 ms), fills the app cache, and fills the CDN edge on the way back only if Cache-Control: private is off."
    ]
  ],
  "takeaway": [
    "Tune TTLs per layer and never share private responses",
    "Separate browser and edge freshness with max-age and s-maxage instead of assuming one TTL covers every hop. Mark user-specific responses Cache-Control: private so shared CDN edges bypass storage, and rely on an origin application cache to absorb edge misses before they reach the database."
  ],
  "refs": [
    "httpCache",
    "cdn",
    "cfCacheControl",
    "cfCacheResponses",
    "cache"
  ],
  "quiz": [
    [
      "A response sends Cache-Control: max-age=7200, s-maxage=3600. How long may the browser and the CDN edge each treat it as fresh?",
      [
        "Both for 1 hour",
        "Browser for 2 hours (7200 s) and CDN edge for 1 hour (3600 s)",
        "Browser for 1 hour and CDN edge for 2 hours"
      ],
      1,
      "Browsers ignore s-maxage and use max-age (2 h), while shared caches use s-maxage before max-age (1 h).",
      "cfCacheControl"
    ],
    [
      "What must a shared CDN edge cache do when a response carries Cache-Control: private?",
      [
        "Store it for 5 minutes",
        "Not store it; only the browser's private cache may store it",
        "Strip the header and serve it as HIT"
      ],
      1,
      "RFC 9111 forbids shared caches from storing responses marked private; only private caches such as the browser may store them.",
      "httpCache"
    ]
  ],
  "code": [
    "JavaScript",
    "Return the answering layer latency in ms for cover:7 using teaching numbers: 0 for browser fresh, 20 for CDN edge fresh (only when isPrivate is false), 80 for app cache fresh, and 180 for DB.",
    "layerLatency(true, false, false, false) → 0\nlayerLatency(false, true, false, false) → 20\nlayerLatency(false, true, true, true) → 80\nlayerLatency(false, false, false, false) → 180",
    "Check browser first, then edge (only when not private), then app cache, then fall back to 180 ms for the DB.",
    "function layerLatency(browserFresh, edgeFresh, appFresh, isPrivate) {\n  if (browserFresh) return 0;\n  if (edgeFresh && !isPrivate) return 20;\n  if (appFresh) return 80;\n  return 180;\n}\n\nconsole.assert(layerLatency(true, false, false, false) === 0);\nconsole.assert(layerLatency(false, true, false, false) === 20);\nconsole.assert(layerLatency(false, true, true, true) === 80);\nconsole.assert(layerLatency(false, false, false, false) === 180);",
    "httpCache"
  ]
}
};

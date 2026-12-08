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
  }
};

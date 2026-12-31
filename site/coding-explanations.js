"use strict";

// Entries follow the displayed source lines. Use null for a blank line.
const skillCodingExplanations = {
  5: [
    "Accepts the number of healthy API servers, the rate one server can handle, and the database limit.",
    "Multiplies the healthy server count by the per-server rate to get the API fleet’s total capacity.",
    "Returns the smaller of the API and database limits. Every request has to pass through both layers.",
    null,
    "Checks that the database caps a 750 RPS API fleet at 650 RPS.",
    "Checks that two surviving API servers cap throughput at 500 RPS.",
    "Checks that the request path serves nothing when all API servers are down."
  ],
  6: [
    "Takes the batch size, the number of workers, and the service time for one job.",
    "Groups job indices into worker-sized rounds with integer division. Adds one because the first round finishes after one service interval.",
    null,
    "Checks that two workers finish the five jobs in three rounds at 100, 200, and 300 ms.",
    "Checks that an empty batch has no completion times."
  ],
  7: [
    "Takes the successful and total counts for a measurement.",
    "Detects an empty sample before dividing by its size.",
    "Returns None because an empty sample has no defined success percentage.",
    "Divides successful events by total events and scales the result to a percentage.",
    null,
    "Checks that 98 successes out of 100 produce 98 percent.",
    "Uses an identity check to confirm the empty sample returns None."
  ],
  8: [
    "Takes the partition state and the time for one round trip.",
    "Returns null when the link is split because the coordinated write cannot receive its remote acknowledgment.",
    "Adds 20 ms of local work to one round trip when the link is available.",
    "Closes the coordinated-write function.",
    null,
    "Checks that the available link gives 20 + 80 = 100 ms.",
    "Checks that a split link has no acknowledgment time."
  ],
  9: [
    "Takes two flags showing whether the parent is visible and whether the reply has arrived.",
    "Requires both flags so the replica never shows the reply before its parent.",
    "Closes the visibility check.",
    null,
    "Checks that an arrived reply stays hidden when its parent is missing.",
    "Checks that a visible parent alone is insufficient when the reply has yet to arrive.",
    "Checks that a replica can show the reply once both conditions hold."
  ],
  10: [
    "Takes the number of users per day and the number of calls each makes.",
    "Multiplies to get calls per day, then divides by the 86,400 seconds in a day.",
    null,
    "Checks that 172,800 calls per day average two requests per second.",
    "Checks that zero users produce zero requests per second."
  ],
  11: [
    "Takes successful and eligible event counts plus the percentage target.",
    "Compares the success rate with the target by cross-multiplying. The greater-than-or-equal check includes an exact match.",
    null,
    "Checks that 96 percent passes a 95 percent target.",
    "Checks that 98 percent fails a 99 percent target.",
    "Checks that exactly 99 percent passes a 99 percent target."
  ],
  12: [
    "Takes alternative request paths and a set of failed components.",
    "Uses some to find at least one usable path. Uses every to require that none of the parts on that path are in the failed set.",
    "Closes the path availability check.",
    null,
    "Creates two alternatives with different API servers and a shared database.",
    "Checks that requests can still use the second path when the first API fails.",
    "Checks that a database failure takes down both paths."
  ],
  13: [
    "Takes the current time and the cached item’s expiry. None represents a missing item.",
    "Checks that an expiry exists before comparing times. The strict less-than makes the exact expiry a miss.",
    null,
    "Checks that the cache hits one second before expiry.",
    "Checks that the item expires at the exact deadline.",
    "Checks that a missing item is a miss without a time comparison."
  ],
  14: [
    "Takes the time the DNS entry was cached, the current time, and its time to live.",
    "Adds the time to live to the cached timestamp. The entry is fresh only while the current time is before that deadline.",
    null,
    "Checks that a 45-second-old entry is still fresh with a 60-second TTL.",
    "Checks that the entry expires once it reaches 60 seconds.",
    "Checks that a zero TTL expires immediately."
  ],
  15: [
    "Takes the round-trip time, server work time, and whether the connection is reused.",
    "Uses one round trip for a reused connection and three for a cold connection. Then adds the same server work time.",
    "Closes the timing calculation.",
    null,
    "Checks the cold path with three 80 ms round trips plus 120 ms of server work.",
    "Checks the reused path with one 80 ms round trip plus 120 ms of server work."
  ],
  16: [
    "Takes the set of numbered pieces that have arrived.",
    "Starts at piece 1, the first piece needed for the prefix.",
    "Keeps scanning while the next required piece is present.",
    "Advances to the next piece after finding the current one.",
    "Returns the piece immediately before the first gap. If piece 1 is missing, the result is zero.",
    null,
    "Checks that piece 3 cannot extend the prefix when piece 2 is missing.",
    "Checks that three consecutive pieces give a prefix length of three.",
    "Checks that an empty set has no continuous prefix."
  ],
  17: [
    "Takes the poll’s start time, maximum wait, and the timestamp of the next event.",
    "Calculates the deadline from start plus timeout and returns whichever comes first, the deadline or the event.",
    null,
    "Checks that an event at time 5 ends the poll before the deadline at 15.",
    "Checks that the deadline ends the poll when the next event arrives too late.",
    "Checks that a poll starting at time 4 with a wait of 3 ends at its deadline of 7."
  ],
  18: [
    "Takes the nonnegative integer to encode as a base-128 varint.",
    "Reserves one byte for the last group of bits, even when the value is zero.",
    "Keeps going while the remaining value needs more than the seven data bits available in a byte.",
    "Shifts away the seven bits stored in the current byte.",
    "Counts the extra byte needed for the remaining bits.",
    "Returns the total bytes, including the last one.",
    null,
    "Checks that zero still uses one byte.",
    "Checks the largest value that fits in one byte.",
    "Checks the first value that needs a second byte.",
    "Checks the first value that needs a third byte."
  ],
  19: [
    "Takes the request count, the time between requests, and the cache lifetime.",
    "Starts with no misses counted.",
    "Starts with an expiry of zero so the first request sees a cold cache.",
    "Iterates through requests in arrival order.",
    "Places request i at i times the gap, starting at time zero.",
    "Skips the miss logic if the cache is still fresh at this request’s timestamp.",
    "Counts a miss when the cache is cold or expired.",
    "Refreshes the cache and sets its new expiry relative to the current request.",
    "Ends the loop after the last request.",
    "Returns the number of misses across the request series.",
    "Closes the cache simulation.",
    null,
    "Checks that only requests at times 0 and 30 miss with a 30-second TTL.",
    "Checks that a zero TTL makes all eight requests miss."
  ],
  20: [
    "Takes the requested URL path to route to an upstream service.",
    "Rejects a path that does not start with a slash.",
    "Splits on slashes and takes the first path segment after the leading slash.",
    "Routes the exact books segment and its descendants to the catalog service.",
    "Routes the exact covers segment and its descendants to the image service.",
    "Returns null when no route matches the first segment.",
    "Closes the route selector.",
    null,
    "Checks that a book detail path reaches the catalog.",
    "Checks that a cover path reaches the image service.",
    "Checks that bookstore is a different segment from books."
  ],
  21: [
    "Takes the served API rate, inventory calls per API request, inventory copy count, and each copy's cap.",
    "Multiplies API requests by calls per request to get inventory demand.",
    "Multiplies the copy count by each copy's cap to get inventory capacity.",
    "Returns the demand above capacity, or zero when capacity covers the demand.",
    "Closes the inventory calculation.",
    null,
    "Checks that one copy leaves 400 of 600 calls unserved.",
    "Checks that three copies cover all 600 calls.",
    "Checks that no API traffic produces no unserved inventory calls."
  ],
  22: [
    "Takes the routing algorithm, the zero-based request index, and active connection counts for A and B.",
    "In least-connections mode, sends the request to B only when B has strictly fewer active connections than A.",
    "In round-robin mode, alternates between A on even indexes and B on odd indexes.",
    "Closes the routing helper.",
    null,
    "Checks that round robin sends request 0 to A even when A holds 2 active connections.",
    "Checks that least connections prefers B when B has 0 active connections and A has 2.",
    "Checks that a tie in active connections goes to A."
  ],
  23: [
    "Takes the routing layer and the two request rates.",
    "Returns only the order rate when the balancer can split by path.",
    "Otherwise returns both rates, because they share the connection choice.",
    "Closes the pool calculation.",
    null,
    "Checks that a connection-level rule delivers 80 + 40 to the orders pool.",
    "Checks that a path rule delivers only the 80 order requests.",
    "Checks that two zero rates stay at zero."
  ],
  24: [
    "Takes the observed failures, the removal threshold, the later successes, and the return threshold.",
    "Keeps the server in rotation while the failure count is still below the removal threshold.",
    "After removal, returns it only when the success count reaches the return threshold.",
    "Closes the rotation decision.",
    null,
    "Checks that 3 failures and 1 success stay out when both thresholds are 2.",
    "Checks that 1 failure never removes the server.",
    "Checks that 2 successes return a server that already failed 3 times."
  ],
  25: [
    "Takes the session storage mode and whether Server A has failed.",
    "Returns true immediately for a shared session store because Server B can load cart C7 after A fails.",
    "In sticky mode with local memory, returns true only while Server A is still healthy.",
    "Closes the failover check.",
    null,
    "Checks that sticky mode keeps the cart while Server A stays healthy.",
    "Checks that sticky mode loses the cart when Server A fails.",
    "Checks that a shared store preserves the cart after Server A fails."
  ],
  26: [
    "Takes the write strategy and whether a write-behind flush has reached the store.",
    "Returns true only for write-back that has not flushed. Every other case already stored 80.",
    "Closes the loss check.",
    null,
    "Checks that an unflushed write-back can lose the new price.",
    "Checks that a finished flush keeps the new price.",
    "Checks that write-through does not lose the price when the flush flag is false."
  ],
  27: [
    "Takes the cache policy name, the current clock in seconds, and the TTL in seconds.",
    "In TTL mode, returns expired once clockSeconds exceeds ttlSeconds, otherwise hit.",
    "For capacity eviction after A, A, A, B, returns B under LFU and A under LRU.",
    "Closes the eviction helper.",
    null,
    "Checks that LRU evicts A when C arrives after A, A, A, B.",
    "Checks that LFU evicts B on the same sequence.",
    "Checks that a 10 s TTL key expires at 11 s."
  ],
  28: [
    "Takes the version the reader loaded and the generation now in effect.",
    "Accepts the refill only when those two numbers are equal.",
    "Closes the refill check.",
    null,
    "Checks that version 1 is rejected after the generation moves to 2.",
    "Checks that a reader who loaded version 2 may store it.",
    "Checks that a refill is accepted when both numbers are still 1."
  ],
  29: [
    "Takes the cache engine name and the persistence setting.",
    "Returns false for Memcached because it comes back empty after a crash.",
    "For Redis, returns true only when RDB or AOF persistence is enabled.",
    "Closes the restart check.",
    null,
    "Checks that Memcached comes back empty after a crash.",
    "Checks that Redis comes back empty when persistence is off.",
    "Checks that Redis reloads when AOF persistence is turned on."
  ],
  30: [
    "Takes freshness flags for browser, CDN edge, and app cache, plus whether Cache-Control: private is set.",
    "Returns 0 ms when the browser already has a fresh copy.",
    "Returns 20 ms for a fresh CDN edge copy only when the response is not marked private.",
    "Returns 80 ms when the origin application cache answers.",
    "Falls back to 180 ms when all cache layers miss and the database answers.",
    "Closes the latency helper.",
    null,
    "Checks a browser hit at 0 ms.",
    "Checks a public CDN edge hit at 20 ms.",
    "Checks that Cache-Control: private bypasses the edge and hits the app cache at 80 ms.",
    "Checks an all-miss database read at 180 ms."
  ],
  31: [
    "Takes the burst size and whether one shared refresh covers the burst.",
    "Returns zero when the burst is empty, before looking at the refresh flag.",
    "Returns one read for a shared refresh, or one read per request when each caller fetches.",
    "Closes the read count.",
    null,
    "Checks that 100 independent misses make 100 database reads.",
    "Checks that a successful shared refresh makes one database read.",
    "Checks that an empty burst makes no database reads."
  ],
  32: [
    "Takes how many orders belong to the one customer.",
    "Adds the customer row to that order count.",
    "Closes the row count.",
    null,
    "Checks that 3 orders make 4 rows with the customer.",
    "Checks that a customer with no orders is still 1 row.",
    "Checks that 1 order makes 2 rows."
  ],
  35: [
    "Takes the replication mode and how many regions exist.",
    "Returns 1 when only the primary can write.",
    "Returns every region for multi-leader and leaderless.",
    "Closes the writer count.",
    null,
    "Checks that a leader-follower split has one writer among 2 regions.",
    "Checks that multi-leader lets both regions write.",
    "Checks that leaderless lets all 3 regions coordinate."
  ],
  37: [
    "Takes the partition strategy and how many month partitions exist.",
    "A customer key keeps that customer's orders on 1 partition.",
    "A month key touches every month partition in this model.",
    "Closes the partition count.",
    null,
    "Checks that a customer key stays on 1 partition when 12 months exist.",
    "Checks that a month key touches all 12.",
    "Checks that a customer key is still 1 partition when only 1 month exists."
  ],
  38: [
    "Takes the key and two node positions.",
    "Orders the positions so the lower one is known.",
    "Orders the positions so the higher one is known.",
    "Returns the lower position when the key is before it.",
    "Returns the higher position when the key is before it and not before the lower one.",
    "Wraps to the lower position when the key is past both.",
    "Closes the owner lookup.",
    null,
    "Checks that key 10 belongs to 40.",
    "Checks that key 50 belongs to 80.",
    "Checks that key 90 wraps to 40."
  ]
};

const phaseCodingExplanations = [
  [
    "Takes the requested book ID and a dictionary of book titles keyed by ID.",
    "Checks whether the key exists so a valid book can have an empty title.",
    "Returns status 200 and the stored title when the ID exists.",
    "Returns status 404 and None when the ID is missing.",
    null,
    "Sets up two known titles, including an empty title for book 9.",
    "Checks that a known ID returns both success and its title.",
    "Checks that an empty title is still a successful lookup.",
    "Checks that an unknown ID returns the missing-book response."
  ],
  [
    "Starts the definition of the links table.",
    "Stores the short code as required text and makes it the primary key, which enforces uniqueness.",
    "Stores a required destination URL as text.",
    "Closes the column list and ends the table definition.",
    "Inserts the first URL with short code Z7.",
    "Attempts to reuse Z7 for a different URL. The primary key rejects this insert.",
    "Records the expected outcome as a SQL comment."
  ],
  [
    "Takes the event IDs in the order they arrived.",
    "Builds a Set so repeated IDs collapse into one entry, then returns the number of distinct IDs.",
    "Closes the distinct-count function.",
    "Checks that the repeated A counts once, giving two distinct IDs.",
    "Checks that an empty list has no distinct IDs."
  ],
  [
    "Defines the exact order of all 62 digits, from 0 through z.",
    null,
    "Starts the encoder for a nonnegative integer.",
    "Handles zero separately because the digit loop only runs for positive values.",
    "Returns the symbol at index zero, which is 0.",
    "Creates a list for digits as the loop finds them.",
    "Repeats until there is no quotient left to encode.",
    "Divides by 62. The quotient becomes the next input, and the remainder identifies the current digit.",
    "Looks up the symbol for the remainder and appends it. This finds the least significant digits first.",
    "Reverses the digits into display order and joins them without separators.",
    null,
    "Checks the special case for zero.",
    "Checks the last single-digit value in the alphabet.",
    "Checks the first carry into a second digit at 62.",
    "Checks that 62 squared needs three digits and encodes as 100."
  ],
  [
    "Takes the zero-based retry step.",
    "Doubles the starting delay of 100 ms for each step and caps it at 800 ms.",
    "Closes the retry-delay function.",
    "Checks that step zero starts at 100 ms.",
    "Checks that two doublings produce 400 ms.",
    "Checks that a large step stays capped at 800 ms."
  ],
  [
    "Declares a class for one parking spot.",
    "Starts the constructor. A new spot begins free.",
    "Records that this spot is not occupied yet.",
    "Closes the constructor.",
    null,
    "Defines the check-and-update operation callers use to take the spot.",
    "Runs the check and the update inside withLock, one section for this spot.",
    "Returns false when the spot is already taken.",
    "Marks the spot occupied while the lock is still held.",
    "Returns true to the caller that took the spot.",
    "Closes the locked action.",
    "Closes tryOccupy.",
    null,
    "withLock is this object's lock, the same role as a Java synchronized method.",
    "Returns false if this spot's lock is already held.",
    "Takes the lock before reading or writing occupied.",
    "Starts the protected section.",
    "Runs the check and the update before another caller can enter.",
    "Releases the lock after the update, including when the action throws.",
    "Clears the lock.",
    "Closes the release section.",
    "Closes withLock.",
    "Closes the Spot class.",
    null,
    "Checks that the first call on a free spot returns true.",
    "Checks that a second call on the same spot returns false.",
    "Checks that two different spots do not share a lock."
  ]
];

const requestLabCodingExplanations = [
  "Takes the requested path and the set of exact paths the server knows.",
  "Checks whether the path appears as an exact member of the set.",
  "Returns HTTP 200 for a known page.",
  "Returns HTTP 404 when the path is missing.",
  null,
  "Sets up two known pages, the home page and one book detail page.",
  "Checks that the known book path returns 200.",
  "Checks that a different book path returns 404.",
  "Checks that an extra trailing slash makes a different path in this example."
];

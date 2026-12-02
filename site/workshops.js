const workshops = [
  {
    goal: "Trace a web request, describe an API, and estimate how much traffic your first design must handle.",
    sections: [
      ["Read a request", "A URL names a place and a resource. The browser uses DNS to locate the server, connects securely, and sends an HTTP request. Start with the request lab, then explain where a DNS error, TLS error, and HTTP 404 each happen.", ["web", "tls", "http"]],
      ["Design a small REST API", "Use a resource name such as /books/7. GET asks for its representation. POST to /books can create a new record. A stateless API can use data kept in a database, while each request carries the information the server needs to understand it.", ["rest", "http", "postgres"]],
      ["Write a measurable target", "Start with a feature and a number. For example, readers can open a saved list and 99% of successful reads should return within 300 ms during a 30-day window. Decide which requests count before you measure.", ["slo", "napkin"]]
    ],
    trace: ["REST response trace", "GET /books/7 arrives at the API with a resource ID. ~ The API asks the database for row 7. It finds a title and author. ~ The server sends HTTP 200 and a JSON representation. A missing row would lead to HTTP 404 in this design.", "http"],
    quiz: [
      ["A service handled 432,000 requests in a day. What was its average request rate?", ["5 requests per second", "50 requests per second", "432 requests per second"], 0, "Divide 432,000 by 86,400 seconds per day.", "napkin"],
      ["Which requirement is measurable?", ["The page should feel smooth", "95% of book reads finish within 200 ms over one day", "The system uses a database"], 1, "This choice defines the operation, the target, and the time window.", "slo"]
    ],
    code: ["Python", "Write find_book(book_id, books). Return (200, title) if the ID exists, or (404, None) for a missing ID.", "books = {7: 'System design', 9: ''}", "A title can be an empty string. Check whether the key is present.", "def find_book(book_id, books):\n    if book_id in books:\n        return 200, books[book_id]\n    return 404, None\n\nbooks = {7: 'System design', 9: ''}\nassert find_book(7, books) == (200, 'System design')\nassert find_book(9, books) == (200, '')\nassert find_book(10, books) == (404, None)", "python"]
  },
  {
    goal: "Place the pieces of an application and explain how its database can stay correct while it gets busier.",
    sections: [
      ["Follow reads and writes", "A load balancer spreads eligible requests across servers. A reverse proxy can route by path. Read replicas can handle reads that tolerate a delay. A write with strict correctness needs the primary or the database's chosen write protocol.", ["nginx", "ddia"]],
      ["Design around access patterns", "List the queries first. An index helps a query find matching rows. A partition key decides which group stores each row. Check how a common query and a busy customer behave before choosing either.", ["indexes", "primer", "discord"]],
      ["Protect data with constraints", "A primary key gives each row an identity. A unique constraint can protect an email or alias against duplicates. Wrap related changes in one transaction so a partial update can roll back.", ["postgres", "transactions"]]
    ],
    trace: ["Database transaction trace", "Seat B7 starts as AVAILABLE. ~ Buyer A runs an update allowed only when state is AVAILABLE. One row changes to HELD. ~ Buyer B retries the same condition after A commits. Zero rows change, so B does not own the seat.", "transactions"],
    quiz: [
      ["Server B fails a health check. Where should new eligible requests go?", ["Only B", "Healthy backends", "Every backend including B"], 1, "The balancer removes B from the eligible set until it recovers.", "nginx"],
      ["Which field is a useful first index for frequent equality lookups by email?", ["The email field", "Every field", "A field the query never reads"], 0, "An email index can speed up email lookups. Measure the plan and write cost.", "indexes"]
    ],
    code: ["SQL", "Create a links table that rejects duplicate short codes. Insert Z7 once, then try inserting Z7 for a different URL.", "Short code Z7 → https://example.org/a\nShort code Z7 → https://example.org/b", "Put the uniqueness rule in the database so concurrent writers share the rule.", "CREATE TABLE links (\n  code TEXT PRIMARY KEY NOT NULL,\n  url TEXT NOT NULL\n);\nINSERT INTO links VALUES ('Z7', 'https://example.org/a');\nINSERT INTO links VALUES ('Z7', 'https://example.org/b');\n-- First insert succeeds. Second insert fails its uniqueness check.", "sqlite"]
  },
  {
    goal: "Explain what copies of data can observe, and handle retries without repeating an important side effect.",
    sections: [
      ["Decide what the user may see", "A replica can be behind the writer. Read from the leader or carry a minimum version when a user needs to see their own write. During a network partition, state what a healthy node is allowed to return.", ["cap", "pacelc", "consistency"]],
      ["Give each message a stable ID", "A worker may finish a write and crash before acknowledging the message. A retry can then run the same event again. Save a unique event ID and its effect atomically when the effect lives in your own database.", ["kafka", "stripe", "transactions"]],
      ["Plan the cache under load", "Decide when a value expires and how a write removes the old value. If a popular key expires, group overlapping reads for that key to reduce the load on storage.", ["cache", "discord"]]
    ],
    trace: ["Replica lag trace", "The leader stores a new name and confirms the write. ~ A follower has not applied the change yet. A read there returns the old name. ~ A read-your-writes policy sends this user's next read to the leader until the replica catches up.", "ddia"],
    quiz: [
      ["A worker finishes a write, then crashes before it acknowledges the message. What can happen with at-least-once delivery?", ["The message can be delivered again", "The broker reverses the database write", "The retry automatically uses a new event ID"], 0, "The broker can retry the unacknowledged event. Design the effect to tolerate it.", "queues"],
      ["Three overlapping requests miss the same cache key. What cuts identical database work?", ["Give every request a separate retry loop", "Let one request fetch and share its result", "Remove the cache key again"], 1, "All three requests can wait for the same read when they need the same value.", "discord"]
    ],
    code: ["JavaScript", "Count unique event IDs in arrival order. Return the count after ignoring repeated IDs.", "countUnique(['A', 'B', 'A']) → 2\ncountUnique([]) → 0", "A Set keeps one copy of each ID. Production deduplication often needs durable state.", "function countUnique(ids) {\n  return new Set(ids).size;\n}\nconsole.assert(countUnique(['A', 'B', 'A']) === 2);\nconsole.assert(countUnique([]) === 0);", "kafka"]
  },
  {
    goal: "Work through each case from requirements to a request trace. Predict what breaks before you reveal the check.",
    sections: [
      ["Pick a clear scope", "Start with the main user action and one scale or correctness requirement. State the workload you expect. A short-link app needs both creating a link and following it, and most traffic may be redirects.", ["primer", "napkin"]],
      ["Follow one request end to end", "Start at the caller and follow the important reads and writes. Mark which work is synchronous and which can happen later. Then repeat for one failure or retry.", ["primer", "sre"]],
      ["Find the hardest shared limit", "Examples include one popular cache key, the last seat, and a payment with an uncertain result. Explain what protects the important data and what latency or complexity the protection adds.", ["discord", "transactions", "stripe"]]
    ],
    trace: ["Case interview trace", "Clarify how a short link is created and how long it lasts. ~ Design a unique code store and trace a redirect with a cache miss. ~ Simulate a collision and use a unique insert plus retry to protect the mapping.", "primer"],
    quiz: [
      ["What protects a seat when two buyers click it at the same time?", ["A fast client refresh", "An atomic reservation rule", "A cached list of available seats"], 1, "The database or reservation service must accept only one hold for the same seat at a time.", "transactions"],
      ["The same payment attempt times out before its reply. What should a retry use?", ["A new key each time", "The customer name as a unique key for every order", "The same key for the same operation"], 2, "A stable key lets the provider recognize the earlier attempt under its idempotency rules.", "stripe"]
    ],
    code: ["Python", "Write encode62(n) for a nonnegative integer. Use digits, uppercase letters, then lowercase letters as the alphabet.", "encode62(0) → '0'\nencode62(61) → 'z'\nencode62(62) → '10'\nencode62(3844) → '100'", "Use divmod(n, 62). Each remainder is the next digit from right to left.", "ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'\n\ndef encode62(n):\n    if n == 0:\n        return ALPHABET[0]\n    digits = []\n    while n > 0:\n        n, digit = divmod(n, 62)\n        digits.append(ALPHABET[digit])\n    return ''.join(reversed(digits))\n\nassert encode62(0) == '0'\nassert encode62(61) == 'z'\nassert encode62(62) == '10'\nassert encode62(3844) == '100'", "primer"]
  },
  {
    goal: "Explain how you notice a failure, how the service responds, and how you measure recovery.",
    sections: [
      ["Decide what users get during a failure", "Set a time limit on calls and bound the retry count. Keep essential routes usable when optional work fails. Choose how to release queued work only as fast as the downstream service can handle it.", ["retry", "overload", "breaker"]],
      ["Measure the service from the user's side", "Use success and latency for key operations like checkout. Look at metrics to spot movement, traces to locate slow hops, and related logs to understand the event.", ["slo", "otel", "alerts"]],
      ["Put access checks at the resource", "Verify the caller and check which resources they can use. Rotate secrets and protect connections and saved data. Plan how to remove data when the retention rule says it should go.", ["auth", "secrets", "tls", "lifecycle"]]
    ],
    trace: ["Circuit breaker trace", "In the closed state, traffic reaches the dependency. Three calls time out. ~ The breaker opens for a cooldown, so new calls fail fast or use the allowed fallback. ~ After the cooldown, allow a probe. Close the breaker after recovery or open it again after another failure.", "breaker"],
    quiz: [
      ["A 99.9% success target covers 10,000 eligible requests. How many may fail?", ["1", "10", "100"], 1, "0.1% of 10,000 is 10 requests.", "slo"],
      ["An API has started but config is still loading. Which check should stay false?", ["Readiness", "The database constraint", "The user's session expiry"], 0, "A failed readiness check keeps new requests away until the API can handle them.", "probes"]
    ],
    code: ["JavaScript", "Write a function that returns the next retry delay for a nonnegative integer step. Start at 100 ms, double each step, and cap the result at 800 ms.", "retryDelay(0) → 100\nretryDelay(2) → 400\nretryDelay(9) → 800", "Use a power of two and clamp the result. The practice function models a cap before adding optional jitter.", "function retryDelay(step) {\n  return Math.min(800, 100 * 2 ** step);\n}\nconsole.assert(retryDelay(0) === 100);\nconsole.assert(retryDelay(2) === 400);\nconsole.assert(retryDelay(9) === 800);", "retry"]
  },
  {
    goal: "Turn requirements into objects with clear responsibilities, and learn what changes when a design reaches production.",
    sections: [
      ["Give classes one clear job", "Draw the objects behind a parking lot. A Lot assigns a Spot and issues a Ticket. A pricing strategy computes the fee. A gate can call those objects without knowing how the fee is calculated.", ["solid", "patterns", "uml"]],
      ["Write the invariant first", "An invariant is a rule that must always hold. Two clients must never own one spot at the same time. In one process, use the same lock for every read-and-assign operation on the shared state.", ["threads", "lld"]],
      ["Read for the engineering decision", "Start with what broke or what became expensive. Find the team's new design, its measured result, and what the article does not measure. The field notes group posts so you can compare related choices.", ["discord", "slack", "cloudflare"]]
    ],
    trace: ["Parking allocation trace", "Two gates see spot S1 as available. ~ Gate A enters the locked section, marks S1 occupied and gets the spot. ~ Gate B enters after A, reads the latest state and receives no spot.", "threads"],
    quiz: [
      ["Which pattern lets you choose hourly or daily parking fees through the same interface?", ["Strategy", "Singleton", "Adapter"], 0, "Strategy makes the fee algorithm replaceable.", "patterns"],
      ["Which action needs one protected section when two gates share a spot?", ["Writing a welcome message", "Checking and marking the spot as occupied", "Reading the printed price list"], 1, "The availability check and the assignment must happen together.", "threads"]
    ],
    code: ["Java", "Write a Spot class with tryOccupy(). The first call on a free spot returns true. Later calls return false. Make the operation safe for two threads that share one Spot.", "new Spot().tryOccupy() → true\nSecond call on the same Spot → false", "Synchronize the method so both threads use the same object's lock.", "class Spot {\n    private boolean occupied;\n\n    synchronized boolean tryOccupy() {\n        if (occupied) return false;\n        occupied = true;\n        return true;\n    }\n}", "threads"]
  }
];

const readingTopics = [
  {
    title: "Data storage and caching",
    rows: [9, 16, 29, 37],
    ref: "discord",
    heading: "How Discord stores trillions of messages",
    summary: "A small number of busy channels could concentrate reads on the same partitions. Discord moved message storage to ScyllaDB and added a data service that shares work for overlapping requests for the same row. It also changed its storage hardware and layout, so the reported latency reflects the overall change.",
    flow: ["Three requests for one row", "One in-progress fetch", "One read serves all three"],
    chart: ["Historical message fetch p99 · milliseconds", 125, [["Cassandra", 40, 125], ["ScyllaDB", 15, 15]]],
    question: "If two of three overlapping requests ask for the same row and the third asks for a different row, the teaching example needs two database reads."
  },
  {
    title: "Real-time messaging",
    rows: [10, 28, 32, 33],
    ref: "slack",
    heading: "How Slack sends live messages",
    summary: "Gateway servers hold WebSocket connections to clients. Channel servers own groups of channel IDs. When a message arrives, its channel server sends it to subscribed gateways. Each gateway forwards it to connected clients for that channel.",
    flow: ["API and channel server", "Subscribed gateways", "Connected clients"],
    chart: ["Teaching estimate · sends between services", 12, [["One send for each client", 0, 12], ["One send per gateway", 0, 3]]],
    question: "In this example, three gateways have four listeners each. Three upstream sends still result in twelve downstream client deliveries."
  },
  {
    title: "Edge and media",
    rows: [5, 17, 25, 27],
    ref: "netflix",
    heading: "How Netflix serves video close to viewers",
    summary: "Netflix works with internet providers to place some Open Connect appliances inside their networks and interconnect with other Open Connect locations. Keeping popular content nearby can reduce traffic on longer links. Deployment depends on traffic and what the partner network can support.",
    flow: ["Netflix content fills", "Open Connect appliance", "Viewer requests video"],
    chart: ["Teaching estimate · long-link transfers per 10 views", 10, [["Remote only", 0, 10], ["8 views use the local copy", 0, 2]]],
    question: "The teaching chart counts view requests only. A production comparison should also account for the traffic used to fill edge storage."
  },
  {
    title: "Maps and matching",
    rows: [6, 18, 20, 21],
    ref: "h3",
    heading: "How Uber groups locations with H3",
    summary: "H3 gives locations cell IDs at several resolutions. Engineers can group records by cell and widen a search to nearby cells. A cell search can narrow the candidates. Actual distance and travel time can still decide which candidate is best.",
    flow: ["Driver coordinates", "Cell and neighboring cells", "Candidate drivers"],
    chart: ["Teaching estimate · candidates checked", 21, [["Three populated cells", 0, 21], ["Only center cell", 0, 7]]],
    question: "Using only the center cell can miss a driver across the cell boundary. The counts are invented for this example."
  },
  {
    title: "Payments and commerce",
    rows: [11, 12, 19, 22, 23, 24, 26],
    ref: "stripeBlog",
    heading: "How Stripe makes retries predictable",
    summary: "A timeout can leave the client unsure whether a change happened. A caller can attach an idempotency key to an operation and reuse it for a retry. The server can then recognize that attempt and return its saved result under the documented rules.",
    flow: ["Request K9 succeeds, reply lost", "Client retries K9", "Server returns saved result"],
    chart: ["Teaching estimate · requests vs. effects", 3, [["Attempts for key K9", 0, 3], ["Effects under deduplication", 0, 1]]],
    question: "The same key belongs to the same intended operation. A new key represents a separate attempt and may cause a second effect."
  },
  {
    title: "Reliability and rollouts",
    rows: [13, 30, 34, 35, 38, 39],
    ref: "cloudflare",
    heading: "What Cloudflare learned from a global rollout",
    summary: "A firewall rule change exhausted CPU serving requests after it was deployed broadly. Cloudflare reported a 27-minute outage. The report describes how alerts arrived and how the team disabled the failing logic. It treats how a change spreads as part of the failure story.",
    flow: ["Broad rule rollout", "CPU exhaustion and errors", "Failure isolated and service restored"],
    chart: ["Reported timing · minutes", 27, [["Rollout to first alert", 0, 3], ["Outage duration", 0, 27]]],
    question: "Which measure could stop a bad change early? A small rollout with automatic checks on errors and resource use can reduce the scope of a failure."
  },
  {
    title: "Data streams and analytics",
    rows: [7, 8, 14, 15, 31, 36],
    ref: "log",
    heading: "Why LinkedIn builds around a log",
    summary: "An ordered log gives producers a common place to record changes. Consumers can read at their own speed and use positions to find where to resume. Adding a consumer can leave the writer unchanged when the existing events carry the needed information.",
    flow: ["Application publishes changes", "Ordered event log", "Independent consumers replay"],
    chart: ["Teaching estimate · saved consumer positions", 9, [["Log end", 0, 9], ["Consumer A processed", 0, 7], ["Consumer B processed", 0, 4]]],
    question: "In this simplified count, A has two entries left and B has five. Each maintains its own progress."
  }
];

/* Engineering blog notes. Phase workshops live in src/content/workshops. */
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

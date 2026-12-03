/* Additional teaching models. Inputs, rates and service times are hypothetical. */
const packExtraLabs = (() => {
  const amount = (key, label, value, min, max, step = 1) => ({ key, label, value, min, max, step });
  const choice = (key, label, value, options) => ({ key, label, value, options });
  function chart(title, unit, bars, stats, status) {
    return { chart: title, unit, scale: Math.max(1, ...bars.map(([, value]) => value)), bars, stats, status };
  }

  return {
    5: {
      title: "Find the capacity limit",
      description: "One larger API handles 500 requests/s. Each small API handles 250 requests/s. Both designs use the same database and each request uses it once.",
      fields: [
        amount("demand", "Incoming requests/s", 650, 0, 2000, 10),
        amount("servers", "Small API servers", 3, 1, 8),
        amount("db", "Database limit (requests/s)", 450, 0, 2000, 10),
        { key: "failure", label: "Lose one API server in each design", value: false }
      ],
      measure: ({ demand, servers, db, failure }) => {
        const { vertical, horizontal } = scalingOutcome(demand, servers, db, failure);
        return chart("Requests served in one second", "requests",
          [["Demand", demand], ["Vertical scaling", vertical.served], ["Horizontal scaling", horizontal.served]],
          [["Unserved, vertical", vertical.excess], ["Unserved, horizontal", horizontal.excess]],
          "Effective capacity is the smaller of API capacity and database capacity. This model has no queue between seconds.");
      }
    },
    22: {
      title: "Route the next connection",
      description: "Compare the next choice by rotation with the choice based on active connections. A tie goes to the rotation target in this model.",
      fields: [
        amount("a", "Active connections on A", 6, 0, 50),
        amount("b", "Active connections on B", 2, 0, 50),
        choice("turn", "Round-robin turn", "A", [["A", "Server A"], ["B", "Server B"]])
      ],
      measure: ({ a, b, turn }) => {
        const least = a === b ? turn : (a < b ? "A" : "B");
        return chart("Connections before and after least-connections assignment", "connections",
          [["A before", a], ["A after", a + Number(least === "A")], ["B before", b], ["B after", b + Number(least === "B")]],
          [["Round robin chooses", turn], ["Least connections chooses", least]],
          "Active connections are a rough signal. Two connections can use different amounts of server work.");
      }
    },
    31: {
      title: "One expired key, many callers",
      description: "All callers arrive before the first refresh finishes. The database can serve one successful refresh for the group if requests are coalesced.",
      fields: [amount("callers", "Simultaneous requests", 100, 1, 1000)],
      measure: ({ callers }) => chart("Database lookups during the burst", "lookups",
        [["Refresh per request", callers], ["One shared refresh", 1]], [["Lookups avoided", callers - 1]],
        "Coalescing helps most when many callers ask for the same key at the same time.")
    },
    34: {
      title: "Compare lookup work",
      description: "This rough model counts rows visited in a full scan and matches fetched with an index. It omits index traversal and random page I/O.",
      fields: [
        amount("rows", "Rows in the table", 100000, 100, 1000000, 100),
        amount("pct", "Matching rows (%)", 1, 0, 100, 0.1)
      ],
      measure: ({ rows, pct }) => {
        const matches = Math.round(rows * pct / 100);
        return chart("Illustrative table rows visited", "rows",
          [["Full scan", rows], ["Rows fetched via index", matches]], [["Rows matched", matches]],
          "As more rows match, random accesses through the index can cost more than scanning the table.");
      }
    },
    36: {
      title: "Can a follower show a save yet?",
      description: "The leader saves at time zero. The follower applies that change once the replication delay passes.",
      fields: [
        amount("lag", "Replication delay (ms)", 300, 0, 1000, 10),
        amount("at", "Read happens after (ms)", 150, 0, 1000, 10)
      ],
      measure: ({ lag, at }) => {
        const caughtUp = at >= lag;
        return chart("Time after write", "ms", [["Follower applies write", lag], ["User reads", at]],
          [["Follower shows", caughtUp ? "New name" : "Old name"], ["Leader shows", "New name"]],
          caughtUp ? "The follower has applied the write." : "Route to a system that has applied this write to keep read-your-writes.");
      }
    },
    39: {
      title: "Split a hot partition",
      description: "This model divides traffic evenly across N independent partitions. Actual room bucketing can be uneven and may need read merging.",
      fields: [
        amount("writes", "Room writes/s", 900, 0, 5000, 10),
        amount("parts", "Partitions for the room", 2, 1, 10),
        amount("limit", "Capacity per partition", 500, 1, 2000)
      ],
      measure: ({ writes, parts, limit }) => {
        const hottest = Math.ceil(writes / parts);
        return chart("Demand and capacity per partition", "writes/s",
          [["Busiest partition", hottest], ["Capacity per partition", limit]],
          [["Headroom per busiest partition", limit - hottest, "writes/s"]],
          hottest > limit ? "The busiest partition is overloaded." : "The busiest partition can keep up in this even-split model.");
      }
    },
    45: {
      title: "Handle one database request burst",
      description: "All requests arrive before the first connection is returned. The pool can hold a limited wait queue.",
      fields: [
        amount("arrivals", "Incoming requests", 60, 0, 250),
        amount("connections", "Available connections", 20, 1, 100),
        amount("queue", "Queue slots", 30, 0, 200)
      ],
      measure: ({ arrivals, connections, queue }) => {
        const served = Math.min(arrivals, connections);
        const waiting = Math.min(arrivals - served, queue);
        const refused = arrivals - served - waiting;
        return chart("First action after arrival", "requests", [["Borrow", served], ["Wait", waiting], ["Refused", refused]],
          [["Total arrivals", arrivals]], "More connections reduce wait at the pool and can increase concurrency pressure on the database.");
      }
    },
    55: {
      title: "Allow a finite number of attempts",
      description: "The malformed message always fails. Each retry waits the same interval in this example. The first attempt is at time zero.",
      fields: [
        amount("attempts", "Maximum delivery attempts", 3, 1, 20),
        amount("delay", "Delay between attempts (s)", 5, 0, 120)
      ],
      measure: ({ attempts, delay }) => chart("Seconds until failed message moves aside", "seconds",
        [["First attempt", 0], ["Final failure / DLQ", (attempts - 1) * delay]], [["Failed attempts", attempts]],
        "A lower retry limit frees worker capacity sooner for this poison message.")
    },
    64: {
      title: "Price a write fan-out",
      description: "Every follower gets one feed entry on write in the first option. The second option stores one post and does work on reads instead.",
      fields: [amount("followers", "Followers", 1000, 0, 1000000)],
      measure: ({ followers }) => chart("Writes caused by publishing a single post", "writes",
        [["Post plus feed entries", 1 + followers], ["Post only", 1]], [["Extra feed entries on write", followers]],
        "Precomputed feeds cost more at publish time. Fetching and merging at read time shifts work onto readers.")
    },
    70: {
      title: "Try a token bucket",
      description: "Start full. A burst at time zero is followed by one request after a wait. One request uses one token.",
      fields: [
        amount("capacity", "Bucket capacity", 3, 1, 20),
        amount("refill", "Tokens refilled per second", 1, 0, 10),
        amount("burst", "Burst requests", 4, 1, 30),
        amount("wait", "Seconds until next request", 1, 0, 30)
      ],
      measure: ({ capacity, refill, burst, wait }) => {
        const accepted = Math.min(capacity, burst);
        const afterWait = Math.min(capacity, capacity - accepted + refill * wait);
        return chart("Requests in initial burst", "requests", [["Accepted", accepted], ["Limited", burst - accepted]],
          [["Tokens before the next request", afterWait], ["Next request", afterWait >= 1 ? "Accepted" : "Limited"]],
          "Capacity sets the burst size. Refill rate sets how fast an empty bucket can serve again.");
      }
    },
    72: {
      title: "Watch a backlog grow or drain",
      description: "This fluid model adds arrivals and subtracts completions each minute, with a minimum backlog of zero. It starts with 50 jobs waiting.",
      fields: [
        amount("produce", "Producer jobs/min", 120, 0, 200),
        amount("consume", "Consumer jobs/min", 80, 0, 200),
        amount("minutes", "Observe for (min)", 5, 1, 12)
      ],
      measure: ({ produce, consume, minutes }) => {
        const delta = produce - consume;
        const timeline = Array.from({ length: minutes + 1 }, (_, t) => [t + " min", Math.max(0, 50 + t * delta)]);
        return chart("Queue backlog", "jobs", timeline, [["Arrival minus service", delta, "jobs/min"]],
          delta > 0 ? "Backlog grows. Slow input or add processing capacity." : "This arrival rate does not increase the backlog.");
      }
    },
    73: {
      title: "Score a restore drill",
      description: "Compare the time until service returns and the age gap in recovered data with their separate targets.",
      fields: [
        amount("rto", "RTO target (min)", 30, 0, 120),
        amount("rpo", "RPO target (min)", 5, 0, 60),
        amount("restore", "Measured restore time (min)", 25, 0, 180),
        amount("gap", "Recovered data gap (min)", 12, 0, 120)
      ],
      measure: ({ rto, rpo, restore, gap }) => chart("Recovery targets versus measured results", "minutes",
        [["RTO target", rto], ["Measured restore time", restore], ["RPO target", rpo], ["Measured data gap", gap]],
        [["Time target", restore <= rto ? "Pass" : "Miss"], ["Data gap target", gap <= rpo ? "Pass" : "Miss"]],
        "Record both outcomes for the same drill. A fast restore can still leave a large data gap.")
    },
    77: {
      title: "Spend an error budget",
      description: "Only eligible requests count. The allowed number of failures is rounded down so it cannot exceed the fractional budget.",
      fields: [
        amount("total", "Eligible requests", 100000, 1, 1000000),
        amount("failed", "Failed requests", 40, 0, 100000),
        amount("slo", "Success target (%)", 99.9, 90, 100, 0.01)
      ],
      measure: ({ total, failed, slo }) => {
        const observed = Math.min(total, failed);
        const allowed = Math.floor(total * (10000 - Math.round(slo * 100)) / 10000);
        return chart("Allowed and observed failures", "requests", [["Allowed", allowed], ["Observed", observed]],
          [["Budget remaining", allowed - observed], ["Observed success", (100 * (total - observed) / total).toFixed(3), "%"]],
          observed > allowed ? "The window exceeds its error budget." : "This window stays within its error budget.");
      }
    },
    86: {
      title: "Find the first failing test point",
      description: "The data below are illustrative results from one load test. Adjust the acceptance targets, then decide which points passed both.",
      fields: [
        amount("p95", "Target p95 latency (ms)", 250, 50, 600, 10),
        amount("errors", "Target error rate (%)", 1, 0, 5, 0.1)
      ],
      measure: ({ p95, errors }) => {
        const points = [[100, 120, 0], [200, 180, 0.1], [300, 420, 2], [400, 590, 4]];
        const passes = points.filter(([, latency, error]) => latency <= p95 && error <= errors);
        return chart("Measured p95 by tested rate", "ms",
          points.map(([rps, latency, error]) => [rps + " req/s · " + error + "% errors", latency]),
          [["Highest tested rate meeting both targets", passes.length ? passes.at(-1)[0] + " req/s" : "None"]],
          "A passing point is evidence for this workload and test setup. Keep some capacity for changes in real traffic.");
      }
    },
    87: {
      title: "Count connection setup work",
      description: "All requests use one origin and are sequential. Assume the reused connection stays open and ignore HTTP multiplexing.",
      fields: [amount("requests", "Requests on the page", 3, 1, 60), amount("setup", "Cost of one setup (ms)", 80, 0, 500)],
      measure: ({ requests, setup }) => chart("Connection setup time", "ms",
        [["Fresh setup per request", requests * setup], ["Reuse one connection", setup]],
        [["Setups avoided", requests - 1], ["Setup time saved", (requests - 1) * setup, "ms"]],
        "Reusing one connection reduces repeated setup. Request processing and transfer time remain.")
    },
    88: {
      title: "Balance compressed bytes against time",
      description: "Use decimal units. Both paths transfer at the same fixed rate. The compressed path adds a combined encoding and decoding time.",
      fields: [
        amount("kb", "Original size (KB)", 100, 1, 10000),
        amount("ratio", "Compressed size (% of original)", 25, 1, 110),
        amount("mbps", "Link bandwidth (Mbit/s)", 10, 1, 1000),
        amount("cpu", "Encode + decode time (ms)", 12, 0, 500)
      ],
      measure: ({ kb, ratio, mbps, cpu }) => {
        const compressed = kb * ratio / 100;
        const plainTime = 8 * kb / mbps;
        const compressedTime = 8 * compressed / mbps + cpu;
        return chart("Transfer plus encode/decode time", "ms",
          [["Original", Number(plainTime.toFixed(2))], ["Compressed", Number(compressedTime.toFixed(2))]],
          [["Size sent when compressed", Number(compressed.toFixed(2)), "KB"]],
          compressedTime < plainTime ? "Compression saves total time in this model." : "The transfer savings do not cover processing time here.");
      }
    },
    98: {
      title: "Budget the 45-minute interview",
      description: "Hold five minutes for the recap. Move time between clarifying, estimating, and drawing the design. The time left goes to the deep dive.",
      fields: [
        amount("scope", "Requirements (min)", 5, 1, 25),
        amount("estimates", "Estimates (min)", 5, 1, 25),
        amount("diagram", "Main design (min)", 15, 1, 30)
      ],
      measure: ({ scope, estimates, diagram }) => {
        const remaining = 40 - scope - estimates - diagram;
        return chart("Time per segment", "minutes",
          [["Requirements", scope], ["Estimates", estimates], ["Main design", diagram], ["Deep dive", Math.max(0, remaining)], ["Recap", 5]],
          [["Time left for deep dive", Math.max(0, remaining), "min"], ["Plan overrun", Math.max(0, -remaining), "min"]],
          remaining < 5 ? "Shorten an earlier segment to give the hard part time." : "Use the deep dive to trace a failure and explain your choices.");
      }
    }
  };
})();

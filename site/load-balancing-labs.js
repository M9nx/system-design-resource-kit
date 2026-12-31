const loadBalancingLabs = {
  21: {
    title: "Find the tier that is still full",
    description: "Each API copy finishes 120 requests/s. Each served API request makes 2 inventory calls, and each inventory copy finishes 200 calls/s. Inventory copies are spread evenly. These rates belong to this lab only.",
    fields: [
      { key: "apiRequests", label: "Public API requests/s", value: 300, min: 0, max: 2000 },
      { key: "apiCopies", label: "API copies", value: 3, min: 1, max: 8 },
      { key: "inventoryCopies", label: "Inventory copies", value: 1, min: 1, max: 8 }
    ],
    measure: ({ apiRequests, apiCopies, inventoryCopies }) => {
      const result = placementLoad(apiRequests, apiCopies, 120, 2, inventoryCopies, 200);
      const apiFull = result.apiServed < apiRequests;
      const inventoryFull = result.inventoryUnserved > 0;
      const status = apiFull
        ? "The public group serves " + result.apiServed + " of " + apiRequests + " API requests/s. Inventory then sees " + result.inventoryDemand + " calls/s and leaves " + result.inventoryUnserved + " unserved."
        : inventoryFull
          ? "The public group serves all " + apiRequests + " API requests/s. " + inventoryCopies + " inventory " + (inventoryCopies === 1 ? "copy finishes" : "copies finish") + " " + result.inventoryServed + " of " + result.inventoryDemand + " calls/s, so " + result.inventoryUnserved + " calls/s are unserved."
          : "The public group serves all " + apiRequests + " API requests/s. " + inventoryCopies + " inventory " + (inventoryCopies === 1 ? "copy finishes" : "copies finish") + " all " + result.inventoryDemand + " calls/s.";
      return {
        chart: "Work finished at each tier",
        unit: "requests/s",
        scale: Math.max(apiRequests, result.inventoryDemand, 1),
        bars: [
          ["API requests served", result.apiServed],
          ["Inventory calls served", result.inventoryServed],
          ["Inventory calls unserved", result.inventoryUnserved]
        ],
        stats: [
          ["API capacity", result.apiCapacity, "requests/s"],
          ["Inventory demand", result.inventoryDemand, "calls/s"],
          ["Inventory capacity", result.inventoryCapacity, "calls/s"]
        ],
        status
      };
    }
  },
  23: {
    title: "Compare a connection rule with a path rule",
    description: "Both rates arrive on one port. The orders pool finishes 100 requests/s and the media pool finishes 50. Connection level sends every request to orders. Request level sends each path to its own pool. These caps belong to this lab only.",
    fields: [
      { key: "layer", label: "Routing rule", value: "l4", options: [["l4", "Connection level (layer 4)"], ["l7", "Request path (layer 7)"]] },
      { key: "orders", label: "Order requests/s", value: 80, min: 0, max: 500 },
      { key: "images", label: "Image requests/s", value: 40, min: 0, max: 500 }
    ],
    measure: ({ layer, orders, images }) => {
      const result = pathRouting(layer, orders, images);
      const total = orders + images;
      const status = layer === "l7"
        ? "The path rule sends " + result.ordersReceived + " requests/s to orders and " + result.mediaReceived + " to media. " + (result.unserved ? result.unserved + " requests/s are over a pool cap." : "Both pools are within their caps.")
        : "The connection-level rule sends all " + total + " requests/s to the orders pool, which leaves " + result.unserved + " over its " + result.ordersCap + " requests/s cap. The media pool receives " + result.mediaReceived + ".";
      return {
        chart: "Requests received by each pool",
        unit: "requests/s",
        scale: Math.max(total, 1),
        bars: [
          ["Orders pool", result.ordersReceived],
          ["Media pool", result.mediaReceived]
        ],
        stats: [
          ["Unserved", result.unserved, "requests/s"],
          ["Orders cap", result.ordersCap, "requests/s"],
          ["Media cap", result.mediaCap, "requests/s"]
        ],
        status
      };
    }
  },
  24: {
    title: "Watch B leave and rejoin",
    description: "B leaves after 2 consecutive failed probes and rejoins after 2 consecutive successes. The successes are counted after that failure streak. A stays healthy. New requests split evenly while B is in, and an odd leftover goes to A. This is the lab's return count of 2, not the Application Load Balancer HealthyThresholdCount default of 5.",
    fields: [
      { key: "failures", label: "Consecutive failures on B", value: 3, min: 0, max: 10 },
      { key: "successes", label: "Successes after those failures", value: 1, min: 0, max: 10 },
      { key: "requests", label: "New requests", value: 12, min: 0, max: 60 }
    ],
    measure: ({ failures, successes, requests }) => {
      const result = rotationShare(failures, 2, successes, 2, requests);
      const status = result.accepting
        ? "B " + (failures >= 2 ? "rejoins" : "stays in") + " rotation. The " + requests + " new " + (requests === 1 ? "request splits " : "requests split ") + result.a + " to A and " + result.b + " to B."
        : "B is out after " + failures + " failures and " + successes + " " + (successes === 1 ? "success" : "successes") + ". All " + requests + " new requests go to A.";
      return {
        chart: "New requests accepted by each server",
        unit: "requests",
        scale: Math.max(requests, 1),
        bars: [
          ["Server A", result.a],
          ["Server B", result.b]
        ],
        stats: [
          ["B accepts traffic", result.accepting ? "Yes" : "No"],
          ["Removal threshold", 2, "failures"],
          ["Return threshold", 2, "successes"]
        ],
        status
      };
    }
  },
  22: {
    title: "Compare routing algorithms across active connections and server churn",
    description: "Server A starts with 2 long-running connections (5 s teaching duration) and Server B starts with 0. Four short 20 ms HTTP requests arrive together, before any finishes (or 5 requests for weighted 3:1:1). Least connections assigns B, B, A, B in this default case. If the default starting counts stay the same and the 20 ms requests arrive one after another, each finishing before the next arrives, all 4 would go to B. Toggle Server C to see how modulo hashing and consistent hashing remap keys.",
    fields: [
      { key: "algorithm", label: "Algorithm", value: "rr", options: [
        ["rr", "Round robin"],
        ["lc", "Least connections"],
        ["hash", "Plain modulo hash"],
        ["chash", "Consistent hash"],
        ["wrr", "Weighted round robin (3:1:1)"]
      ] },
      { key: "activeA", label: "Server A starting active connections", value: 2, min: 0, max: 20 },
      { key: "activeB", label: "Server B starting active connections", value: 0, min: 0, max: 20 },
      { key: "hashKey", label: "Hash key", value: "user=7", options: [["user=7", "user=7"], ["user=8", "user=8"]] },
      { key: "addC", label: "Add Server C", value: false }
    ],
    measure: ({ algorithm, activeA, activeB, hashKey, addC }) => {
      const plan = lbAlgorithmPlan(algorithm, activeA, activeB, hashKey, addC);
      const seq = plan.rows.map(r => r.chosen).join(", ");
      const algoNames = {
        rr: "Round robin",
        lc: "Least connections",
        hash: "Plain modulo hash",
        chash: "Consistent hash",
        wrr: "Weighted round robin (3:1:1)"
      };
      let status = "";
      if (algorithm === "rr") {
        status = "Round robin sends the " + plan.totalRequests + " requests in order (" + seq + "), ignoring A's " + activeA + " and B's " + activeB + " active connections.";
      } else if (algorithm === "lc") {
        status = "Least connections assumes the requests arrive together, before any finishes, checks active counts before each request and routes (" + seq + "), finishing with A=" + plan.active.A + ", B=" + plan.active.B + (addC ? ", C=" + plan.active.C : "") + " active connections.";
      } else if (algorithm === "hash") {
        status = "Plain modulo hash sends every " + hashKey + " request to Server " + plan.rows[0].chosen + ". Adding Server C remaps " + plan.movedKeys + " of 6 sample keys (" + Math.round(plan.movedKeys * 100 / 6) + "%).";
      } else if (algorithm === "chash") {
        status = "Consistent hash sends every " + hashKey + " request to Server " + plan.rows[0].chosen + ". Adding Server C remaps " + plan.movedKeys + " of 6 sample keys (about 1/3). Ring positions: A=10, B=50" + (addC ? ", C=80" : "") + " (teaching values).";
      } else {
        status = "Weighted round robin sends " + plan.counts.A + " to A, " + plan.counts.B + " to B" + (addC ? ", and " + plan.counts.C + " to C" : "") + " over " + plan.totalRequests + " requests (" + seq + ").";
      }
      const bars = [
        ["Server A requests", plan.counts.A],
        ["Server B requests", plan.counts.B]
      ];
      if (addC) bars.push(["Server C requests", plan.counts.C]);
      return {
        chart: "Requests routed to each server",
        unit: "requests",
        scale: Math.max(plan.totalRequests, 1),
        bars,
        stats: [
          ["Algorithm", algoNames[algorithm]],
          ["Route order", seq],
          ["A / B active end", plan.active.A + " / " + plan.active.B + (addC ? " (C: " + plan.active.C + ")" : "")]
        ],
        status
      };
    }
  },
  25: {
    title: "Test cart C7 failover under sticky sessions vs a shared store",
    description: "Compare keeping cart C7 in Server A's local memory with a sticky cookie against storing C7 in a shared session store (5 ms teaching read). Toggle Fail Server A to watch what happens to the next request.",
    fields: [
      { key: "mode", label: "Session storage", value: "sticky", options: [
        ["sticky", "Sticky cookie + Server A memory"],
        ["shared", "Shared session store"]
      ] },
      { key: "failA", label: "Fail Server A", value: false }
    ],
    measure: ({ mode, failA }) => {
      const res = stickySessionOutcome(mode, failA);
      const status = res.mode === "sticky"
        ? (res.failA
          ? "Server A failed. The load balancer routes the next request to Server B even with the sticky cookie, and cart C7 in A's memory is lost."
          : "Sticky cookie pins requests to Server A while healthy, where cart C7 lives in A's local memory (0 ms store read).")
        : (res.failA
          ? "Server A failed. The load balancer routes the next request to Server B, which reads cart C7 from the shared store in 5 ms. The cart stays intact."
          : "Server A saves cart C7 in the shared store (5 ms read). Requests do not need to be pinned to A.");
      return {
        chart: "Session state and read overhead",
        unit: "",
        scale: 10,
        bars: [
          ["Cart C7 preserved (10 = yes, 0 = lost)", res.cartAvailable ? 10 : 0],
          ["Shared-store read latency (ms)", res.storeReadMs]
        ],
        stats: [
          ["Serving host", "Server " + res.target],
          ["Cart C7 status", res.cartAvailable ? "Available" : "Lost"],
          ["State location", res.cartLocation]
        ],
        status
      };
    }
  }
};

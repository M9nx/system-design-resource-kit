const databaseLabs = {
  32: {
    title: "Count rows for one customer and for all of them",
    description: "The relational side stores one customer row and ordersEach order rows per customer. One customer's read opens the customer plus that customer's orders. The session side stores one key per customer, not one key per order. These counts are the lab's model, not a PostgreSQL cost.",
    fields: [
      { key: "model", label: "Store", value: "tables", options: [["tables", "Relational tables"], ["session", "One session key per customer"]] },
      { key: "customers", label: "Customers", value: 4, min: 1, max: 20 },
      { key: "ordersEach", label: "Orders per customer", value: 3, min: 0, max: 20 }
    ],
    measure: ({ model, customers, ordersEach }) => {
      const result = accessRows(model, customers, ordersEach);
      const status = model === "session"
        ? "One customer reads 1 session key. All " + customers + " customers read " + result.all + " keys."
        : "One customer reads " + result.one + " rows. All customers read " + result.all + " rows.";
      return {
        chart: "Records opened",
        unit: "records",
        scale: Math.max(customers * (1 + ordersEach), customers, 1),
        bars: [
          ["One customer", result.one],
          ["Every customer", result.all]
        ],
        stats: [
          ["Orders", customers * ordersEach, ""],
          ["Store", model === "session" ? "Session keys" : "Tables"]
        ],
        status
      };
    }
  },
  35: {
    title: "Count writers and conflicting edits",
    description: "Leader-follower lets one region write. Multi-leader lets every region write and counts 1 conflict when more than one region can edit the same profile. Leaderless also lets every region coordinate and waits for 2 acknowledgements, the W in Dynamo's common (3, 2, 2). The region count is this lab's input. PostgreSQL's 'typically under one second' streaming note is not an input.",
    fields: [
      { key: "mode", label: "Replication", value: "leader", options: [["leader", "Leader-follower"], ["multi", "Multi-leader"], ["leaderless", "Leaderless"]] },
      { key: "regions", label: "Regions", value: 2, min: 1, max: 6 }
    ],
    measure: ({ mode, regions }) => {
      const result = replicationPlan(mode, regions);
      const status = mode === "leader"
        ? "Only " + result.writers + " region accepts writes. This lab counts " + result.conflicts + " conflicts."
        : mode === "multi"
          ? result.writers + " regions can write. This lab counts " + result.conflicts + " conflict on the shared profile."
          : result.writers + " regions can coordinate a write. It waits for " + result.acks + " acknowledgements and counts " + result.conflicts + " conflicts.";
      return {
        chart: "Writers, acknowledgements, and conflicts",
        unit: "",
        scale: Math.max(regions, 2, 1),
        bars: [
          ["Regions that can write", result.writers],
          ["Acknowledgements required", result.acks],
          ["Conflicting edits", result.conflicts]
        ],
        stats: [
          ["Mode", mode],
          ["Regions", regions, ""]
        ],
        status
      };
    }
  },
  37: {
    title: "See which key keeps a customer on one partition",
    description: "Customer partitioning puts each customer's orders in 1 partition, so the whole shop touches one partition per customer. Month partitioning keeps one partition per month, and this model sends one customer's year across every month. The 4 and 12 are inputs. PostgreSQL's range example, where 10 belongs to the next range, is a separate bound rule.",
    fields: [
      { key: "strategy", label: "Partition key", value: "customer", options: [["customer", "Customer"], ["month", "Month"]] },
      { key: "customers", label: "Customers", value: 4, min: 1, max: 20 },
      { key: "months", label: "Month partitions", value: 12, min: 1, max: 24 }
    ],
    measure: ({ strategy, customers, months }) => {
      const result = partitionTouch(strategy, customers, months);
      const status = strategy === "customer"
        ? "One customer touches " + result.one + " partition. The whole shop touches " + result.all + "."
        : "One customer's year touches " + result.one + " month partitions. The whole shop touches " + result.all + ".";
      return {
        chart: "Partitions touched",
        unit: "partitions",
        scale: Math.max(customers, months, 1),
        bars: [
          ["One customer", result.one],
          ["Whole shop", result.all]
        ],
        stats: [
          ["Key", strategy === "customer" ? "Customer" : "Month"],
          ["Customers", customers, ""],
          ["Months", months, ""]
        ],
        status
      };
    }
  },
  38: {
    title: "Watch key 10 and key 50 after a new node",
    description: "Nodes start at 40 and 80. A key uses the first node position strictly larger than the key, then wraps. Adding the node at 30 takes key 10 and leaves key 50. These positions are the lesson's ring. Cassandra 2.x's default of 256 tokens per node is not used here.",
    fields: [
      { key: "addNode", label: "Add a node at 30", value: true }
    ],
    measure: ({ addNode }) => {
      const before = [40, 80];
      const after = addNode ? [30, 40, 80] : before;
      const result = ringMove([10, 50], before, after);
      const status = addNode
        ? "Key 10 moves from 40 to 30. Key 50 stays at 80."
        : "Key 10 stays at 40. Key 50 stays at 80.";
      return {
        chart: "Keys on this two-key ring",
        unit: "keys",
        scale: 2,
        bars: [
          ["Keys that move", result.moved],
          ["Keys that stay", result.stayed]
        ],
        stats: [
          ["Owner of 10", clockwiseOwner(10, after), ""],
          ["Owner of 50", clockwiseOwner(50, after), ""]
        ],
        status
      };
    }
  }
};

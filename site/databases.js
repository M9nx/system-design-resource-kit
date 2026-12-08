const databaseLessons = {
  32: {
    summary: "Count the rows a customer report reads in tables, then the keys a session lookup reads.",
    art: ["An arch sending browser windows toward several servers", "The question is which records one request has to open."],
    artTile: 6,
    heading: "Pick the store from the query",
    intro: "A relational table can require that an order name a customer row that exists, and a query can combine those rows. A key-value session store answers by the session id and does not join another record. The customer and order counts below are this lesson's example, not a benchmark.",
    terms: [
      ["Foreign key", "PostgreSQL's constraint documentation says a foreign key requires that the values in a column match the values appearing in some row of another table. It calls that referential integrity. The orders example there uses a foreign key so the orders table only contains orders of products that exist."],
      ["A join", "When the report needs the customer and that customer's orders, the relational query reads the customer row and the matching order rows. In this lab that is 1 plus the orders per customer. PostgreSQL does not publish that sum as a cost."],
      ["A key lookup", "The session example stores one value per customer id. Fetching that session reads 1 key. Listing every customer session reads one key per customer. It does not read each order row, because those rows are not the session record."]
    ],
    example: ["Four customers, three orders each", [
      "There are 4 customers and 3 orders for each, so 12 orders.",
      "A relational read of one customer opens that customer and 3 orders: 4 rows in this model.",
      "A relational read of everyone opens 4 customer rows and 12 order rows: 16 rows.",
      "A session lookup for one customer opens 1 key. Reading every customer's session opens 4 keys."
    ]],
    takeaway: ["Start from the read you run most", "Use a relational table with a foreign key when an order must name a real customer and reports combine the two. Use a key-value record when the request already has the id and does not need the related rows. The 4 and 3 in the lab are inputs you can change. They are not PostgreSQL defaults."],
    refs: ["pgConstraints", "postgres", "dynamo"],
    quiz: [
      ["What does a PostgreSQL foreign key require of the referenced value?", ["It appears in some row of the other table", "It is stored only in the cache", "It is unique inside the referencing table"], 0, "The constraint keeps referential integrity between the two tables.", "pgConstraints"],
      ["In this lab, 4 customers have 3 orders each. How many rows does a relational read of one customer open?", ["1", "4", "16"], 1, "That is the customer row plus that customer's 3 orders.", "postgres"]
    ],
    code: ["JavaScript", "Return how many rows a relational read of one customer opens. Count the customer row plus ordersEach order rows.", "customerRows(3) → 4\ncustomerRows(0) → 1", "Add one to the order count.", "function customerRows(ordersEach) {\n  return 1 + ordersEach;\n}\n\nconsole.assert(customerRows(3) === 4);\nconsole.assert(customerRows(0) === 1);\nconsole.assert(customerRows(1) === 2);", "pgConstraints"]
  },
  35: {
    summary: "See how many regions can accept a write, and whether two of them can disagree.",
    art: ["An arch sending browser windows toward several servers", "Copies can follow one writer, or more than one writer can accept a change."],
    artTile: 6,
    heading: "Decide who is allowed to write",
    intro: "PostgreSQL log shipping has one primary that produces WAL and standby servers that apply it. A hot standby can answer read-only queries. Dynamo is a different design: any node may receive a write, a node in the key's preference list coordinates it, and a common configuration waits for 2 of 3 replicas. Multi-leader, where two regions both accept writes, is this lesson's third model.",
    terms: [
      ["One primary", "PostgreSQL's warm-standby documentation says the primary operates in continuous archiving mode and each standby reads WAL from the primary. Streaming replication sends WAL as it is generated. It is asynchronous by default. The same page says a standby used for read-only queries is a hot standby. File-based shipping moves WAL one segment at a time. The default segment size is 16 MB, and it can be set at initdb with --wal-segsize."],
      ["Several leaders", "This lab's multi-leader mode lets every region accept a write. If two regions both edit one profile, the lab counts 1 conflict for the application to resolve. That count is the model. It is not a PostgreSQL setting."],
      ["No leader", "The Dynamo paper says the common (N, R, W) configuration used by several instances is (3, 2, 2): replicate to 3 hosts, and wait for 2 acknowledgements on a write and 2 replies on a read. A write can succeed before every replica has it. This lab uses that W of 2 and does not treat the quorum itself as a conflict."]
    ],
    example: ["Two regions, one profile", [
      "Leader-follower: only the primary's region accepts the write. The other region applies that WAL. The lab counts 0 conflicts.",
      "PostgreSQL says streaming replication's delay is typically under one second when the standby keeps up. This lab does not use that second as an input.",
      "Multi-leader: both regions accept an edit. The lab counts 1 conflict because both changed the same profile.",
      "Leaderless: both regions can coordinate, and the write waits for 2 acknowledgements, the W in Dynamo's common (3, 2, 2)."
    ]],
    takeaway: ["Name the writer before you name the copies", "A PostgreSQL standby applies the primary's WAL. It is not a second primary in that log-shipping design. If two places must accept writes while disconnected, you need a conflict rule; the lab only counts that one overlapping edit. Dynamo's (3, 2, 2) is the paper's common configuration, not a value this lab invents, and N, R, and W are set per instance."],
    refs: ["pgStandby", "pgInitdb", "dynamo"],
    quiz: [
      ["In PostgreSQL log shipping, which server produces the WAL the standby applies?", ["The primary", "Every hot standby", "Whichever region the client picks"], 0, "Standbys read WAL that the primary produced.", "pgStandby"],
      ["What is the common (N, R, W) configuration the Dynamo paper reports?", ["(3, 2, 2)", "(3, 1, 1)", "(2, 2, 2)"], 0, "Several Dynamo instances used three replicas and waited for two on read and write.", "dynamo"]
    ],
    code: ["JavaScript", "Return how many regions can accept a write during a split. mode \"leader\" allows 1. \"multi\" and \"leaderless\" allow every region.", "splitWriters('leader', 2) → 1\nsplitWriters('multi', 2) → 2", "Return 1 only for the single primary.", "function splitWriters(mode, regions) {\n  if (mode === \"leader\") return 1;\n  return regions;\n}\n\nconsole.assert(splitWriters(\"leader\", 2) === 1);\nconsole.assert(splitWriters(\"multi\", 2) === 2);\nconsole.assert(splitWriters(\"leaderless\", 3) === 3);", "pgStandby"]
  },
  37: {
    summary: "Choose a partition key and count how many partitions one customer and the whole shop touch.",
    art: ["An arch sending browser windows toward several servers", "The key decides whether one request stays on one partition."],
    artTile: 6,
    heading: "Partition for the query you run",
    intro: "PostgreSQL routes each row of a partitioned table to one partition by the partition key. A range can follow dates. A hash uses a modulus and a remainder. The customer and month counts here are the lab's inputs.",
    terms: [
      ["Where a row goes", "PostgreSQL says all rows inserted into a partitioned table are routed by the partition key. Range bounds are inclusive at the lower end and exclusive at the upper end. If one range is from 1 to 10 and the next is from 10 to 20, the value 10 belongs to the second partition."],
      ["By customer", "In this lab, every order for a customer lives in that customer's partition. One customer's orders touch 1 partition. A shop-wide read touches one partition per customer."],
      ["By month", "The same orders use the month as the key, and this model keeps a partition for each month in the year. One customer's orders across that year touch every month partition. A unique key on a partitioned table must include every partition-key column, because each partition can enforce uniqueness only inside itself."]
    ],
    example: ["Four customers and twelve months", [
      "There are 4 customers and 12 month partitions.",
      "Partition by customer: one customer's orders touch 1 partition. All customers touch 4.",
      "Partition by month: one customer's orders across the year touch all 12 month partitions in this model.",
      "The whole shop also touches those 12 month partitions. A one-month report would be the narrower query. This lab does not draw that report."
    ]],
    takeaway: ["The cheap query is the one that names the key", "Put the column you look up in the partition key. A customer key makes one customer's orders local and a full report wide. A month key makes a date range local and a customer's year wide. The 4 and 12 are lab inputs. PostgreSQL's 1-to-10 example is only the documented bound rule, not this lab's size."],
    refs: ["pgPartition"],
    quiz: [
      ["In PostgreSQL, a range ends at 10 and the next range starts at 10. Which partition holds the value 10?", ["The first, because 10 is its upper bound", "The second, because the upper bound is exclusive", "Both partitions"], 1, "Range upper bounds are exclusive.", "pgPartition"],
      ["In this lab, 12 month partitions exist. How many does one customer's full year touch when the key is the month?", ["1", "4", "12"], 2, "The model spreads that customer across every month partition.", "pgPartition"]
    ],
    code: ["JavaScript", "Return how many partitions one customer's orders touch. strategy \"customer\" is always 1. strategy \"month\" is the month count.", "customerPartitions('customer', 12) → 1\ncustomerPartitions('month', 12) → 12", "Return 1 unless the key is the month.", "function customerPartitions(strategy, months) {\n  if (strategy === \"customer\") return 1;\n  return months;\n}\n\nconsole.assert(customerPartitions(\"customer\", 12) === 1);\nconsole.assert(customerPartitions(\"month\", 12) === 12);\nconsole.assert(customerPartitions(\"customer\", 1) === 1);", "pgPartition"]
  },
  38: {
    summary: "Place keys at 10 and 50, then add a node at 30 and see which key moves.",
    art: ["An arch sending browser windows toward several servers", "A new server on the ring takes only the keys that now fall before it."],
    artTile: 6,
    heading: "Move only the keys next to the new node",
    intro: "Consistent hashing places keys and nodes on one ring. A key belongs to the first node clockwise whose position is larger than the key, wrapping to the first node after the end. Adding a node changes owners only for keys in the new node's range. The positions 10, 30, 40, 50, and 80 are this lesson's ring, not a production token list.",
    terms: [
      ["Clockwise owner", "The Dynamo paper treats the hash output as a ring. A key goes to the first node with a position larger than the key's position. Cassandra's architecture page describes the same clockwise walk. This lab uses that rule on the numbers you set. It does not hash them first."],
      ["What moves", "Dynamo says the arrival or departure of a node affects its immediate neighbors. Cassandra says that, unlike hash modulo the node count, consistent hashing moves only a small fraction of the keys when the node count changes. In this ring, a node at 30 takes key 10 from 40 and leaves key 50 at 80."],
      ["Many tokens", "Dynamo assigns each physical node several positions, called virtual nodes, so the split is more even. Cassandra 2.x picked tokens at random, and the architecture page says the default number of tokens per node was 256. Cassandra 3.x added a deterministic allocator so fewer tokens can stay balanced. This lab uses one position per node."]
    ],
    example: ["Nodes at 40 and 80, then a node at 30", [
      "Start with nodes at 40 and 80. Key 10 walks clockwise to 40. Key 50 walks to 80.",
      "Add a node at 30. Key 10 now stops at 30, because 30 is the first position larger than 10.",
      "Key 50 still stops at 80. One of the two keys moved.",
      "A key that lands past every node wraps to the first node. Key 90 would belong to 40 before the new node, and to 30 after it."
    ]],
    takeaway: ["Add a node when you can name which keys it takes", "Clockwise ownership limits the move to one arc of the ring. Virtual nodes, and Cassandra's later token allocator, exist because one random position per machine splits the ring unevenly. The 256-token default is Cassandra 2.x's random-token default, not this lab. Dynamo's common replication setting (3, 2, 2) is a separate choice from where the key sits on the ring."],
    refs: ["dynamo", "cassandraDynamo"],
    quiz: [
      ["Nodes sit at 40 and 80. Using the first larger position clockwise, who owns key 10?", ["40", "80", "10"], 0, "40 is the first node position greater than 10.", "dynamo"],
      ["After a node is added at 30, which of keys 10 and 50 moves?", ["Only key 10", "Only key 50", "Both keys"], 0, "30 is between the old owner of 10 and the key. Key 50 still meets 80 first.", "cassandraDynamo"]
    ],
    code: ["JavaScript", "Return the clockwise owner of key among two node positions. Choose the first position strictly larger than key, and wrap to the lower position after both.", "clockwiseOwner(10, 40, 80) → 40\nclockwiseOwner(90, 40, 80) → 40", "Order the two positions, then wrap when the key is past the higher one.", "function clockwiseOwner(key, first, second) {\n  const low = Math.min(first, second);\n  const high = Math.max(first, second);\n  if (key < low) return low;\n  if (key < high) return high;\n  return low;\n}\n\nconsole.assert(clockwiseOwner(10, 40, 80) === 40);\nconsole.assert(clockwiseOwner(50, 40, 80) === 80);\nconsole.assert(clockwiseOwner(90, 40, 80) === 40);", "dynamo"]
  }
};

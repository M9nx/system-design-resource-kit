# Simulation integration matrix

How the site chooses among visual and numeric teaching layers. **Do not merge teaching numbers across tiers** — each tier states its own RPS/caps in UI copy.

## Tiers

| Tier | Mechanism | Typical location | Row 5 example rates |
|------|-----------|------------------|---------------------|
| **A — Request Flow** | `RequestFlow` SVG + GSAP | `site/simulations/request-flow.js`, `home-architecture.js`, `scalability.js` | Store launch: 250 / 500 / 650; step-through: 180 / 240 / 140; lab flow cards: user-driven (default 600 / 3×250 / 650). Shared arrival rules in [request-flow.md](./request-flow.md) (DB `+1 · N waiting` only when DB-limited). |
| **B — Site numeric labs** | `models.js` + lesson-specific JS | `scalability.js` capacity lab, Fundamentals/Networking `*-labs.js` | `scalingOutcome(600, 3, 650, false)` |
| **C — Pack workbench** | `SkillStudyPack` walkthrough + optional numeric | `site/skill-pack/simulations/workbench.js` | Text steps from manifest; charts when `showNumeric` |
| **D — Case studies** | Step narratives + quizzes | `site/cases.js`, case routes | Per-case; adopt Tier A only when a case needs request-path motion |

## When to use Tier A (Request Flow)

- Learner must **see** requests move along a path (balancer → APIs → DB).
- Bottleneck or failure should be visible on the **diagram** (down server, dashed wire, red drop).
- You need compare-two-designs (`mountFlowPair`) or staged reveal (`reveal` + `mountFlowStep`).

## When to use Tier B

- Adjustable sliders and bar/meter results matter more than motion.
- Math must match `scripts/check.mjs` assertions (e.g. `scalingOutcome`).

## When to use Tier C

- Skill pack manifest drives multi-step scenarios and optional pack numeric labs.
- Rows 5–20: site may already have Tier B labs; pack charts often gated with `{ showNumeric: record.row > 20 }` in `app.js`.

## When to use Tier D

- Case study pages today are quiz/step driven; use static or simple HTML topology first.
- Port to Tier A when motion clearly improves the case (same `flow-*` contract).

## Curriculum scale (99 skills)

1. **Default:** cover + concept + example SVG from skill pack; workbench for steps.
2. **Add Tier A** only where request-path motion is on the learning goal (reuse `RequestFlow`, new scene data + connector).
3. **Add Tier B** when the skill needs a site-native lab already patterned in Fundamentals/Networking.
4. One connector file per skill max; shared logic stays in `request-flow.js`.

## Home roadmap hero

| Section | Rates (illustrative) |
|---------|----------------------|
| Roadmap hero tabs | 120 / 220 / 280 demand; API 140–250; DB 180–500 |

Copy links to `#skills/5` and `request-lab.html`. Uses `site/simulations/home-architecture.js`.

## Load-balancing labs (rows 21, 23, 24)

Tier B only. These rates are not the row 5 or networking-lesson rates. The networking sprite has no empty cell, so each lesson reuses that sheet's gateway cell (`artTile: 6`). The skill-pack figures carry the comparison drawing.

| Skill | Illustrative rates |
|-------|--------------------|
| 21 Placement | API 120 requests/s per copy. Inventory 200 calls/s per copy. Default 300 API requests/s, 3 API copies, 1 inventory copy, 2 inventory calls per API request. |
| 23 Path routing | Orders cap 100 requests/s. Media cap 50 requests/s. Default 80 orders/s and 40 images/s. |
| 24 Rotation | Lab thresholds are 2 consecutive failures and 2 consecutive successes. Default inputs are 3 failures, 1 later success, and 12 new requests. |

## Caching labs (rows 26, 28, 31)

Tier B only. These rates are not the row 5, networking, or load-balancing rates. The networking sprite has no empty cell, so each lesson reuses that sheet's CDN cell (`artTile: 5`). The skill-pack figures carry the comparison drawing.

| Skill | Illustrative rates |
|-------|--------------------|
| 26 Write strategy | Old price 100, new price 80. Default strategy is cache-aside, with the write-behind flush off. |
| 28 Refill | Version 1 is price 100. A version at or above the current generation is price 80. Default reader version is 1, generation is 2, and the guard is off. |
| 31 Stampede | Default burst is 100 requests, with no shared refresh. A successful shared refresh is 1 database read and 99 waiters. |

The 300 second and 5 minute sample TTLs, the Facebook 10 second lease interval, and the 17,000 and 1,300 queries per second are cited measurements. They are not inputs to these labs.

## Database labs (rows 32, 35, 37, 38)

Tier B only. These inputs are not the row 5, networking, load-balancing, or caching rates. The networking sprite has no empty cell, so each lesson reuses that sheet's gateway cell (`artTile: 6`). The skill-pack figures carry the comparison drawing.

| Skill | Illustrative inputs |
|-------|---------------------|
| 32 SQL or session | 4 customers, 3 orders each. Relational one-customer read is 4 rows. Session lookup is 1 key. |
| 35 Replication | 2 regions. Leader-follower has 1 writer. Multi-leader counts 1 conflict. Leaderless waits for 2 acknowledgements. |
| 37 Partition key | 4 customers and 12 month partitions. Customer key: 1 and 4 partitions. Month key: 12 and 12. |
| 38 Consistent hash | Nodes at 40 and 80, keys at 10 and 50, optional node at 30. One of the two keys moves. |

PostgreSQL's 16 MB WAL segment, its "typically under one second" streaming note, Dynamo's common (3, 2, 2), and Cassandra 2.x's 256 tokens per node are cited documentation. They are not lab inputs.

## Teaching-number isolation (row 5)

| Section | Rates (illustrative) |
|---------|----------------------|
| Store launch scenes | 200–600 demand; API 250 or 500; DB 650 |
| Step-through (`scaleStepScenes`) | 200 demand; API 180 or 3×80; DB **140** |
| Interactive example cards | Same as step-through summary (140 served of 200) |
| Capacity lab | 600 default demand; 3×250 API; DB 650 (independent story) |

Lesson prose must say when numbers differ (already on capacity lab section).

## Agent checklist

- Pick tier before coding; read [request-flow.md](./request-flow.md) for Tier A.
- Run `node scripts/check.mjs` before finishing.
- Update this matrix when a new skill adds Tier A or changes rate sets.
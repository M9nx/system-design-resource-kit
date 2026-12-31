globalThis.skillPack = {
  "version": 3,
  "source": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331#gid=1620504331",
  "sourceCommit": "d7adae63c46ee65e400c2470da90f6b55438c26c",
  "categories": [
    "Fundamentals",
    "Networking",
    "Load Balancing",
    "Caching",
    "Databases",
    "Storage",
    "Messaging",
    "Architecture",
    "Reliability",
    "Observability",
    "Security",
    "Performance",
    "Low Level Design",
    "Practice"
  ],
  "skills": [
    {
      "id": "skill-001",
      "number": 1,
      "row": 5,
      "title": "Scalability: vertical versus horizontal",
      "category": "Fundamentals",
      "level": "Foundation",
      "question": "What limits a book API as demand grows?",
      "definition": "Scale up by giving one server more power. Scale out by adding servers and dividing the work.",
      "workedExample": "One server with 8 CPUs is scaling up. Four servers with 2 CPUs each is scaling out. A shared database can still limit both.",
      "stages": [
        "Arrival",
        "API capacity",
        "Database and result"
      ],
      "scenarios": [
        {
          "label": "Scale up",
          "steps": [
            "200 requests arrive in one second.",
            "One larger API can handle 180 requests/s.",
            "Database limit is 140/s. Serve 140 and leave 60 unserved in this window."
          ]
        },
        {
          "label": "Scale out",
          "steps": [
            "The same 200 requests arrive.",
            "Three APIs handle 80 each, or 240 requests/s total.",
            "The database still caps service at 140/s. Adding API servers alone does not raise it."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-001.webp",
          "alt": "Scalability: vertical versus horizontal, skill 1, Fundamentals."
        },
        "concept": {
          "src": "assets/concepts/skill-001.svg",
          "alt": "One large API handles 180 requests per second. Three small APIs handle 240 together. Both share a 140-requests-per-second database and serve 140 out of 200 arrivals in one second."
        },
        "example": {
          "src": "assets/examples/skill-001.svg",
          "alt": "Worked example comparison. Scale up. Database limit is 140/s. Serve 140 and leave 60 unserved in this window. Scale out. The database still caps service at 140/s. Adding API servers alone does not raise it."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 5",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A5#gid=1620504331"
        },
        {
          "title": "Donne Martin · Horizontal scaling",
          "url": "https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md#horizontal-scaling"
        },
        {
          "title": "Donne Martin · Load balancer",
          "url": "https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md#load-balancer"
        },
        {
          "title": "Donne Martin · Scaling a relational database",
          "url": "https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md#relational-database-management-system-rdbms"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "scale-up-out",
        "scaling-out"
      ]
    },
    {
      "id": "skill-002",
      "number": 2,
      "row": 6,
      "title": "Latency versus throughput",
      "category": "Fundamentals",
      "level": "Foundation",
      "question": "Do more workers make one job faster?",
      "definition": "Latency is the time one request takes. Throughput is the amount of work completed per unit of time.",
      "workedExample": "Two independent workers each finish one 100 ms job at a time. Together they can finish 20 jobs per second while each job still takes 100 ms.",
      "stages": [
        "Arrival",
        "Processing",
        "Measure"
      ],
      "scenarios": [
        {
          "label": "One worker",
          "steps": [
            "Four jobs arrive together. Each takes 100 ms of work.",
            "One worker finishes at 100, 200, 300 and 400 ms.",
            "The burst takes 400 ms. Average throughput is 10 jobs/s."
          ]
        },
        {
          "label": "Two workers",
          "steps": [
            "The same four jobs arrive together.",
            "Two finish at 100 ms and two at 200 ms.",
            "The burst takes 200 ms. Throughput doubles to 20 jobs/s. Each job still needs 100 ms of work."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-002.webp",
          "alt": "Latency versus throughput, skill 2, Fundamentals."
        },
        "concept": {
          "src": "assets/concepts/skill-002.svg",
          "alt": "Latency is the time one request takes. Throughput is the amount of work completed per unit of time. Follow the stages: Arrival, Processing, Measure."
        },
        "example": {
          "src": "assets/examples/skill-002.svg",
          "alt": "Worked example comparison. One worker. The burst takes 400 ms. Average throughput is 10 jobs/s. Two workers. The burst takes 200 ms. Throughput doubles to 20 jobs/s. Each job still needs 100 ms of work."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 6",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A6#gid=1620504331"
        },
        {
          "title": "Donne Martin · Latency and throughput",
          "url": "https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md#latency-vs-throughput"
        },
        {
          "title": "Google SRE · Monitoring distributed systems",
          "url": "https://sre.google/sre-book/monitoring-distributed-systems/"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "patterns-request-batching"
      ]
    },
    {
      "id": "skill-003",
      "number": 3,
      "row": 7,
      "title": "Availability, reliability and durability",
      "category": "Fundamentals",
      "level": "Foundation",
      "question": "Which promise broke during a file upload?",
      "definition": "Availability is whether the service is usable. Reliability is whether the system keeps behaving correctly. Durability is whether saved data survives failures.",
      "workedExample": "The upload page loads, a retry saves the file twice, and both copies survive a disk failure. Those events tell you different things about the three guarantees.",
      "stages": [
        "Request",
        "Incident",
        "Evidence"
      ],
      "scenarios": [
        {
          "label": "Service offline",
          "steps": [
            "A user asks to open their file.",
            "The service rejects reads for 30 seconds.",
            "Availability dropped. All stored files are still present after recovery."
          ]
        },
        {
          "label": "Duplicate save",
          "steps": [
            "The upload endpoint responds successfully.",
            "A retry creates a second copy. The system was meant to save only once.",
            "The correct-behavior promise broke. Both copies survived the storage incident."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-003.webp",
          "alt": "Availability, reliability and durability, skill 3, Fundamentals."
        },
        "concept": {
          "src": "assets/concepts/skill-003.svg",
          "alt": "Availability is whether the service is usable. Reliability is whether the system keeps behaving correctly. Durability is whether saved data survives failures. Follow the stages: Request, Incident, Evidence."
        },
        "example": {
          "src": "assets/examples/skill-003.svg",
          "alt": "Worked example comparison. Service offline. Availability dropped. All stored files are still present after recovery. Duplicate save. The correct-behavior promise broke. Both copies survived the storage incident."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 7",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A7#gid=1620504331"
        },
        {
          "title": "Donne Martin · Availability patterns",
          "url": "https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md#availability-patterns"
        },
        {
          "title": "Amazon S3 · Data protection",
          "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/DataDurability.html"
        },
        {
          "title": "Google SRE · Service level objectives",
          "url": "https://sre.google/sre-book/service-level-objectives/"
        }
      ],
      "referenceFigures": [
        "kubernetes-ha"
      ]
    },
    {
      "id": "skill-004",
      "number": 4,
      "row": 8,
      "title": "CAP theorem and PACELC",
      "category": "Fundamentals",
      "level": "Core",
      "question": "What does each region do when the link breaks?",
      "definition": "During a network partition, a replicated system cannot guarantee both linearizable access and a successful response to every request at a healthy node. PACELC also asks what happens to latency and consistency during normal operation.",
      "workedExample": "When region A cannot reach B, a bank may reject a write. A news feed may serve older data so readers can continue.",
      "stages": [
        "Link state",
        "Write policy",
        "Reader result"
      ],
      "scenarios": [
        {
          "label": "Keep one current balance",
          "steps": [
            "The link between A and B breaks.",
            "A policy requiring both regions declines a write on this link failure.",
            "Users cannot complete that operation, but the service avoids acknowledging a change it cannot safely coordinate."
          ]
        },
        {
          "label": "Allow stale reads",
          "steps": [
            "The link breaks between the same two regions.",
            "A accepts a local update and saves it for later replication.",
            "B serves its older value until it receives the update. On a healthy link, waiting for B would add network time."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-004.webp",
          "alt": "CAP theorem and PACELC, skill 4, Fundamentals."
        },
        "concept": {
          "src": "assets/concepts/skill-004.svg",
          "alt": "During a network partition, a replicated system cannot guarantee both linearizable access and a successful response to every request at a healthy node. PACELC also asks what happens to latency and consistency during normal operation. Follow the stages: Link state, Write policy, Reader result."
        },
        "example": {
          "src": "assets/examples/skill-004.svg",
          "alt": "Worked example comparison. Keep one current balance. Users cannot complete that operation, but the service avoids acknowledging a change it cannot safely coordinate. Allow stale reads. B serves its older value until it receives the update. On a healthy link, waiting for B would add network time."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 8",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A8#gid=1620504331"
        },
        {
          "title": "Daniel Abadi · PACELC",
          "url": "https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf"
        },
        {
          "title": "Gilbert and Lynch · Brewer's conjecture",
          "url": "https://dl.acm.org/doi/10.1145/564585.564601"
        }
      ],
      "referenceFigures": [
        "pacelc-decision"
      ]
    },
    {
      "id": "skill-005",
      "number": 5,
      "row": 9,
      "title": "Consistency models (strong, eventual, causal)",
      "category": "Fundamentals",
      "level": "Core",
      "question": "Can a reply be visible before its parent post?",
      "definition": "A strong model such as linearizability makes a read see the latest completed write. Eventual consistency allows stale reads while replicas converge. Causal consistency preserves the order of related events.",
      "workedExample": "A reply should appear after its parent post. Two unrelated posts can arrive in different orders for different users under causal consistency.",
      "stages": [
        "Write order",
        "Delivery order",
        "Reader view"
      ],
      "scenarios": [
        {
          "label": "Eventual only",
          "steps": [
            "The leader saves a post and then a reply to it.",
            "In this example the follower receives the reply first.",
            "A reader may see the reply before the post. The follower eventually receives the post."
          ]
        },
        {
          "label": "Causal order",
          "steps": [
            "The leader saves the same post and reply.",
            "The follower gets the reply first, with a dependency on the post.",
            "The follower hides the reply until the post is visible."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-005.webp",
          "alt": "Consistency models (strong, eventual, causal), skill 5, Fundamentals."
        },
        "concept": {
          "src": "assets/concepts/skill-005.svg",
          "alt": "A strong model such as linearizability makes a read see the latest completed write. Eventual consistency allows stale reads while replicas converge. Causal consistency preserves the order of related events. Follow the stages: Write order, Delivery order, Reader view."
        },
        "example": {
          "src": "assets/examples/skill-005.svg",
          "alt": "Worked example comparison. Eventual only. A reader may see the reply before the post. The follower eventually receives the post. Causal order. The follower hides the reply until the post is visible."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 9",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A9#gid=1620504331"
        },
        {
          "title": "Jepsen · Causal consistency",
          "url": "https://jepsen.io/consistency/models/causal"
        },
        {
          "title": "Jepsen · Linearizability",
          "url": "https://jepsen.io/consistency/models/linearizable"
        },
        {
          "title": "Jepsen · Consistency models",
          "url": "https://jepsen.io/consistency"
        }
      ],
      "referenceFigures": [
        "patterns-vector-clock-comparison"
      ]
    },
    {
      "id": "skill-006",
      "number": 6,
      "row": 10,
      "title": "Back-of-the-envelope estimation",
      "category": "Fundamentals",
      "level": "Foundation",
      "question": "How much work should the service be ready to handle?",
      "definition": "Estimate demand with round numbers and state the unit and assumptions for each number.",
      "workedExample": "864,000 requests per day ÷ 86,400 seconds per day gives 10 average requests per second. A 3× peak assumption gives 30 requests per second.",
      "stages": [
        "Daily count",
        "Convert units",
        "Estimate peak"
      ],
      "scenarios": [
        {
          "label": "Normal traffic",
          "steps": [
            "864,000 requests arrive per day.",
            "Divide by 86,400 seconds per day to get 10 requests/s average.",
            "A peak of 3 times average gives 30 requests/s."
          ]
        },
        {
          "label": "Promotion",
          "steps": [
            "The daily count remains 864,000 requests.",
            "The same daily average is 10 requests/s.",
            "With a 10 times peak assumption, plan around 100 requests/s, then test."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-006.webp",
          "alt": "Back-of-the-envelope estimation, skill 6, Fundamentals."
        },
        "concept": {
          "src": "assets/concepts/skill-006.svg",
          "alt": "Estimate demand with round numbers and state the unit and assumptions for each number. Follow the stages: Daily count, Convert units, Estimate peak."
        },
        "example": {
          "src": "assets/examples/skill-006.svg",
          "alt": "Worked example comparison. Normal traffic. A peak of 3 times average gives 30 requests/s. Promotion. With a 10 times peak assumption, plan around 100 requests/s, then test."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 10",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A10#gid=1620504331"
        },
        {
          "title": "Donne Martin · Back-of-the-envelope calculations",
          "url": "https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md#back-of-the-envelope-calculations"
        },
        {
          "title": "Napkin Math · Back-of-the-envelope estimates",
          "url": "https://github.com/sirupsen/napkin-math"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-007",
      "number": 7,
      "row": 11,
      "title": "Functional versus non-functional requirements",
      "category": "Fundamentals",
      "level": "Foundation",
      "question": "Did the book save meet the feature and speed requirements?",
      "definition": "Functional requirements say what the user can do. Non-functional requirements say how well the system should do it.",
      "workedExample": "“A reader can save a book” describes a feature. “99% of saves finish within 300 ms over 30 days” gives a measurable target.",
      "stages": [
        "Define",
        "Try",
        "Decide"
      ],
      "scenarios": [
        {
          "label": "Feature works and meets speed target",
          "steps": [
            "Users need to save a book. The SLO is 99% of saves within 300 ms over the window.",
            "A sample for the window has 1,000 saves. All work and 995 meet the speed target.",
            "Feature works and 99.5% meet the time target."
          ]
        },
        {
          "label": "Feature works but saves are slow",
          "steps": [
            "Keep the same feature and time target.",
            "All 1,000 saves work, but only 980 take at most 300 ms.",
            "Feature works. With 98% on time, the speed target is missed."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-007.webp",
          "alt": "Functional versus non-functional requirements, skill 7, Fundamentals."
        },
        "concept": {
          "src": "assets/concepts/skill-007.svg",
          "alt": "Functional requirements say what the user can do. Non-functional requirements say how well the system should do it. Follow the stages: Define, Try, Decide."
        },
        "example": {
          "src": "assets/examples/skill-007.svg",
          "alt": "Worked example comparison. Feature works and meets speed target. Feature works and 99.5% meet the time target. Feature works but saves are slow. Feature works. With 98% on time, the speed target is missed."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 11",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A11#gid=1620504331"
        },
        {
          "title": "Microsoft · Non-functional requirements capture guide",
          "url": "https://github.com/microsoft/code-with-engineering-playbook/blob/main/docs/design/design-patterns/non-functional-requirements-capture-guide.md"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-008",
      "number": 8,
      "row": 12,
      "title": "Single points of failure",
      "category": "Fundamentals",
      "level": "Core",
      "question": "Which component can stop the book feature on its own?",
      "definition": "A single point of failure is a part whose failure stops the service you are trying to keep available.",
      "workedExample": "Two API servers share one database. If both APIs need that database to respond, losing it can still stop the whole feature.",
      "stages": [
        "Map paths",
        "Lose one component",
        "Check impact"
      ],
      "scenarios": [
        {
          "label": "Lose one API",
          "steps": [
            "The browser can reach API A or B. Both use one database.",
            "API A stops. An available load balancer routes to B.",
            "The book feature stays up if B can carry the work."
          ]
        },
        {
          "label": "Lose the database",
          "steps": [
            "Both APIs are running and still depend on one database.",
            "The shared database stops accepting queries.",
            "A and B both fail book lookups. The database is a single point of failure for this feature."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-008.webp",
          "alt": "Single points of failure, skill 8, Fundamentals."
        },
        "concept": {
          "src": "assets/concepts/skill-008.svg",
          "alt": "A single point of failure is a part whose failure stops the service you are trying to keep available. Follow the stages: Map paths, Lose one component, Check impact."
        },
        "example": {
          "src": "assets/examples/skill-008.svg",
          "alt": "Worked example comparison. Lose one API. The book feature stays up if B can carry the work. Lose the database. A and B both fail book lookups. The database is a single point of failure for this feature."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 12",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A12#gid=1620504331"
        },
        {
          "title": "AWS Well-Architected · Fault isolation",
          "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/rel10.html"
        },
        {
          "title": "Google · Site Reliability Engineering",
          "url": "https://sre.google/sre-book/table-of-contents/"
        }
      ],
      "referenceFigures": [
        "failover-cluster"
      ]
    },
    {
      "id": "skill-009",
      "number": 9,
      "row": 13,
      "title": "Trade-off thinking",
      "category": "Fundamentals",
      "level": "Core",
      "question": "Is a faster catalog worth showing an old price?",
      "definition": "Pick a design by stating which requirement it helps and which cost it adds.",
      "workedExample": "Adding a cache can cut search read time. An old value may stay visible for 60 seconds, so use it only where that delay is acceptable.",
      "stages": [
        "Requirement",
        "Design choice",
        "Cost"
      ],
      "scenarios": [
        {
          "label": "60-second staleness allowed",
          "steps": [
            "The browse page can display a price up to 60 seconds old.",
            "The page caches prices for 60 seconds. Cache hits avoid a store read.",
            "A shopper might see the old price until expiry. Checkout checks the live price."
          ]
        },
        {
          "label": "Current price required",
          "steps": [
            "Checkout must charge the live, approved price.",
            "Checkout reads the authoritative price before placing the order.",
            "The read adds database work. That cost protects the price guarantee."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-009.webp",
          "alt": "Trade-off thinking, skill 9, Fundamentals."
        },
        "concept": {
          "src": "assets/concepts/skill-009.svg",
          "alt": "Pick a design by stating which requirement it helps and which cost it adds. Follow the stages: Requirement, Design choice, Cost."
        },
        "example": {
          "src": "assets/examples/skill-009.svg",
          "alt": "Worked example comparison. 60-second staleness allowed. A shopper might see the old price until expiry. Checkout checks the live price. Current price required. The read adds database work. That cost protects the price guarantee."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 13",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A13#gid=1620504331"
        },
        {
          "title": "Azure Well-Architected · Architecture decision records",
          "url": "https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "patterns-monolith-structure",
        "patterns-microservices-structure"
      ]
    },
    {
      "id": "skill-010",
      "number": 10,
      "row": 14,
      "title": "DNS and how requests are routed",
      "category": "Networking",
      "level": "Foundation",
      "question": "What changes when a DNS answer is cached?",
      "definition": "DNS helps a client look up an IP address for a name.",
      "workedExample": "Resolve books.example to 192.0.2.10 in the lab, then use that address to start connecting.",
      "stages": [
        "Name query",
        "Resolver path",
        "Connection target"
      ],
      "scenarios": [
        {
          "label": "Cold DNS cache",
          "steps": [
            "Browser asks for books.example.",
            "The recursive resolver has no answer and follows referrals to an authoritative answer.",
            "It returns 192.0.2.10 with a TTL. The client can then connect to it."
          ]
        },
        {
          "label": "Warm DNS cache",
          "steps": [
            "Browser asks for the same name before cached data expires.",
            "The resolver uses its saved answer. It skips the upstream lookup.",
            "The client gets the same address even if the authoritative record changed after caching it."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-010.webp",
          "alt": "DNS and how requests are routed, skill 10, Networking."
        },
        "concept": {
          "src": "assets/concepts/skill-010.svg",
          "alt": "DNS helps a client look up an IP address for a name. Follow the stages: Name query, Resolver path, Connection target."
        },
        "example": {
          "src": "assets/examples/skill-010.svg",
          "alt": "Worked example comparison. Cold DNS cache. It returns 192.0.2.10 with a TTL. The client can then connect to it. Warm DNS cache. The client gets the same address even if the authoritative record changed after caching it."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 14",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A14#gid=1620504331"
        },
        {
          "title": "RFC 1034 · DNS concepts and facilities",
          "url": "https://www.rfc-editor.org/rfc/rfc1034.html"
        },
        {
          "title": "MDN · How the web works",
          "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works"
        }
      ],
      "referenceFigures": [
        "dns-lookup"
      ]
    },
    {
      "id": "skill-011",
      "number": 11,
      "row": 15,
      "title": "HTTP, HTTPS and TLS",
      "category": "Networking",
      "level": "Foundation",
      "question": "Why might a browser never send GET /books/7?",
      "definition": "HTTP defines requests and replies. HTTPS uses TLS to protect HTTP traffic and authenticate the server.",
      "workedExample": "The browser accepts the server certificate, asks for /books/7, then receives HTTP 200. An expired certificate can stop the request earlier.",
      "stages": [
        "Connect",
        "Verify",
        "HTTP result"
      ],
      "scenarios": [
        {
          "label": "Valid server certificate",
          "steps": [
            "The browser opens a connection for books.example.",
            "TLS verifies the certificate and establishes protected keys.",
            "The browser requests /books/7 over TLS and can receive HTTP 200."
          ]
        },
        {
          "label": "Expired certificate",
          "steps": [
            "The browser starts the same connection.",
            "Certificate verification fails because its expiry date passed.",
            "With normal validation enforced, the browser ends the handshake before sending the request."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-011.webp",
          "alt": "HTTP, HTTPS and TLS, skill 11, Networking."
        },
        "concept": {
          "src": "assets/concepts/skill-011.svg",
          "alt": "HTTP defines requests and replies. HTTPS uses TLS to protect HTTP traffic and authenticate the server. Follow the stages: Connect, Verify, HTTP result."
        },
        "example": {
          "src": "assets/examples/skill-011.svg",
          "alt": "Worked example comparison. Valid server certificate. The browser requests /books/7 over TLS and can receive HTTP 200. Expired certificate. With normal validation enforced, the browser ends the handshake before sending the request."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 15",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A15#gid=1620504331"
        },
        {
          "title": "RFC 8446 · TLS 1.3",
          "url": "https://www.rfc-editor.org/rfc/rfc8446.html"
        },
        {
          "title": "RFC 9110 · HTTP Semantics",
          "url": "https://www.rfc-editor.org/rfc/rfc9110"
        }
      ],
      "referenceFigures": [
        "tls-handshake"
      ]
    },
    {
      "id": "skill-012",
      "number": 12,
      "row": 16,
      "title": "TCP versus UDP",
      "category": "Networking",
      "level": "Core",
      "question": "What happens if a position update is lost?",
      "definition": "TCP provides a reliable, ordered byte stream. UDP sends separate datagrams with no built-in delivery or ordering guarantee.",
      "workedExample": "For a live position update, an older lost packet may be less useful than a newer one. An application using UDP decides what to resend.",
      "stages": [
        "Send",
        "Loss handling",
        "Application view"
      ],
      "scenarios": [
        {
          "label": "TCP stream",
          "steps": [
            "Positions 10, 11 and 12 are sent as records on a TCP stream.",
            "Bytes for record 11 go missing. TCP retransmits and preserves byte order.",
            "The app waits for those bytes before it can read later stream data in order."
          ]
        },
        {
          "label": "UDP datagrams",
          "steps": [
            "Each position is sent in its own UDP datagram.",
            "Datagram 11 is lost. UDP does not request a retry.",
            "If 12 arrives, the app can show it and ignore the old gap."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-012.webp",
          "alt": "TCP versus UDP, skill 12, Networking."
        },
        "concept": {
          "src": "assets/concepts/skill-012.svg",
          "alt": "TCP provides a reliable, ordered byte stream. UDP sends separate datagrams with no built-in delivery or ordering guarantee. Follow the stages: Send, Loss handling, Application view."
        },
        "example": {
          "src": "assets/examples/skill-012.svg",
          "alt": "Worked example comparison. TCP stream. The app waits for those bytes before it can read later stream data in order. UDP datagrams. If 12 arrives, the app can show it and ignore the old gap."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 16",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A16#gid=1620504331"
        },
        {
          "title": "RFC 9293 · Transmission Control Protocol",
          "url": "https://www.rfc-editor.org/rfc/rfc9293.html"
        },
        {
          "title": "RFC 768 · User Datagram Protocol",
          "url": "https://www.rfc-editor.org/rfc/rfc768.html"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "tcp-handshake"
      ]
    },
    {
      "id": "skill-013",
      "number": 13,
      "row": 17,
      "title": "WebSockets, long polling and Server-Sent Events",
      "category": "Networking",
      "level": "Core",
      "question": "Which connection fits a live feature?",
      "definition": "WebSockets support two-way messages. Server-sent events stream from server to browser. Long polling returns when data arrives or the request times out.",
      "workedExample": "A live score board can receive SSE updates. A chat app can send and receive through the same WebSocket connection.",
      "stages": [
        "Need",
        "Open connection",
        "Data flow"
      ],
      "scenarios": [
        {
          "label": "Scoreboard using SSE",
          "steps": [
            "A scoreboard only needs updates from server to browser.",
            "The browser opens an EventSource connection.",
            "The server pushes each score. The browser uses a separate request if it needs to send data."
          ]
        },
        {
          "label": "Chat using WebSocket",
          "steps": [
            "A chat client sends and receives messages live.",
            "The browser opens a WebSocket connection.",
            "Both client and server send messages on that connection."
          ]
        },
        {
          "label": "Updates using long polling",
          "steps": [
            "A client uses ordinary HTTP for a simple feed.",
            "It sends a request that the server holds until an update or timeout.",
            "The client reads the response and starts the next request."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-013.webp",
          "alt": "WebSockets, long polling and Server-Sent Events, skill 13, Networking."
        },
        "concept": {
          "src": "assets/concepts/skill-013.svg",
          "alt": "WebSockets support two-way messages. Server-sent events stream from server to browser. Long polling returns when data arrives or the request times out. Follow the stages: Need, Open connection, Data flow."
        },
        "example": {
          "src": "assets/examples/skill-013.svg",
          "alt": "Worked example comparison. Scoreboard using SSE. The server pushes each score. The browser uses a separate request if it needs to send data. Chat using WebSocket. Both client and server send messages on that connection. Updates using long polling. The client reads the response and starts the next request."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 17",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A17#gid=1620504331"
        },
        {
          "title": "MDN · Using server-sent events",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events"
        },
        {
          "title": "RFC 6202 · HTTP long polling and streaming",
          "url": "https://www.rfc-editor.org/rfc/rfc6202.html"
        },
        {
          "title": "MDN · WebSocket API",
          "url": "https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API"
        }
      ],
      "referenceFigures": [
        "websocket"
      ]
    },
    {
      "id": "skill-014",
      "number": 14,
      "row": 18,
      "title": "gRPC and protocol buffers",
      "category": "Networking",
      "level": "Core",
      "question": "Can a new response field break an older gRPC client?",
      "definition": "gRPC defines remote calls, often with Protocol Buffers describing the messages and generating client and server code.",
      "workedExample": "A service defines GetBook(id). Both teams generate code from the same schema, and the response can add a new field without renumbering previous fields.",
      "stages": [
        "Define schema",
        "Send response",
        "Decode"
      ],
      "scenarios": [
        {
          "label": "Add an unused field number",
          "steps": [
            "GetBook returns title as field 1 and author as field 2.",
            "The server adds pages as field 3 and sends all three fields.",
            "An older client still decodes the title and author. It has no code to use pages."
          ]
        },
        {
          "label": "Change an existing field number",
          "steps": [
            "Old clients still expect title as field 1.",
            "The server moves title to field 4 and stops sending field 1.",
            "The older client sees no title at its expected field number."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-014.webp",
          "alt": "gRPC and protocol buffers, skill 14, Networking."
        },
        "concept": {
          "src": "assets/concepts/skill-014.svg",
          "alt": "gRPC defines remote calls, often with Protocol Buffers describing the messages and generating client and server code. Follow the stages: Define schema, Send response, Decode."
        },
        "example": {
          "src": "assets/examples/skill-014.svg",
          "alt": "Worked example comparison. Add an unused field number. An older client still decodes the title and author. It has no code to use pages. Change an existing field number. The older client sees no title at its expected field number."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 18",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A18#gid=1620504331"
        },
        {
          "title": "Protocol Buffers · Wire encoding",
          "url": "https://protobuf.dev/programming-guides/encoding/"
        },
        {
          "title": "gRPC · Core concepts",
          "url": "https://grpc.io/docs/what-is-grpc/core-concepts/"
        }
      ],
      "referenceFigures": [
        "grpc-client-server"
      ]
    },
    {
      "id": "skill-015",
      "number": 15,
      "row": 19,
      "title": "Content Delivery Networks",
      "category": "Networking",
      "level": "Core",
      "question": "Where does a video segment come from?",
      "definition": "A CDN brings cacheable content closer to users through servers in different locations.",
      "workedExample": "A viewer in Cairo asks for a video segment. A nearby edge copy can serve it and spare the origin server a trip.",
      "stages": [
        "Edge lookup",
        "Upstream path",
        "Result"
      ],
      "scenarios": [
        {
          "label": "Fresh edge copy",
          "steps": [
            "A viewer requests segment A from the nearby edge.",
            "The edge finds a fresh copy and sends it directly.",
            "This hit avoids an origin request."
          ]
        },
        {
          "label": "First edge request",
          "steps": [
            "A viewer asks for segment B, which is not cached there.",
            "The edge fetches the segment from the origin and stores it if allowed.",
            "The viewer gets the segment after that fetch. A later request may hit the cache."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-015.webp",
          "alt": "Content Delivery Networks, skill 15, Networking."
        },
        "concept": {
          "src": "assets/concepts/skill-015.svg",
          "alt": "A CDN brings cacheable content closer to users through servers in different locations. Follow the stages: Edge lookup, Upstream path, Result."
        },
        "example": {
          "src": "assets/examples/skill-015.svg",
          "alt": "Worked example comparison. Fresh edge copy. This hit avoids an origin request. First edge request. The viewer gets the segment after that fetch. A later request may hit the cache."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 19",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A19#gid=1620504331"
        },
        {
          "title": "RFC 9111 · HTTP Caching",
          "url": "https://www.rfc-editor.org/rfc/rfc9111.html"
        },
        {
          "title": "MDN · CDN",
          "url": "https://developer.mozilla.org/en-US/docs/Glossary/CDN"
        }
      ],
      "referenceFigures": [
        "cdn-edge"
      ]
    },
    {
      "id": "skill-016",
      "number": 16,
      "row": 20,
      "title": "Proxies: forward, reverse and API gateway",
      "category": "Networking",
      "level": "Core",
      "question": "Who does a proxy act for in this flow?",
      "definition": "A forward proxy acts for a client. A reverse proxy receives traffic for servers. A gateway can apply shared API policies.",
      "workedExample": "A company sends employee traffic through a forward proxy. The book app directs incoming requests through a gateway that checks tokens.",
      "stages": [
        "Caller",
        "Proxy action",
        "Destination"
      ],
      "scenarios": [
        {
          "label": "Forward proxy",
          "steps": [
            "An employee's browser requests an external docs site via its configured proxy.",
            "The proxy sends the outbound request on behalf of the browser.",
            "The docs site responds to the proxy, which returns it to the browser."
          ]
        },
        {
          "label": "Reverse proxy and API gateway",
          "steps": [
            "A customer sends an API request to the book app's gateway.",
            "The gateway checks the token and looks up the matching backend route.",
            "A valid request reaches the book service. The client uses the gateway's public address."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-016.webp",
          "alt": "Proxies: forward, reverse and API gateway, skill 16, Networking."
        },
        "concept": {
          "src": "assets/concepts/skill-016.svg",
          "alt": "A forward proxy acts for a client. A reverse proxy receives traffic for servers. A gateway can apply shared API policies. Follow the stages: Caller, Proxy action, Destination."
        },
        "example": {
          "src": "assets/examples/skill-016.svg",
          "alt": "Worked example comparison. Forward proxy. The docs site responds to the proxy, which returns it to the browser. Reverse proxy and API gateway. A valid request reaches the book service. The client uses the gateway's public address."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 20",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A20#gid=1620504331"
        },
        {
          "title": "Cloudflare · Forward and reverse proxies",
          "url": "https://www.cloudflare.com/learning/cdn/glossary/reverse-proxy/"
        },
        {
          "title": "Azure Architecture Center · Gateway routing",
          "url": "https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-routing"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "reverse-proxy",
        "photo-app-proxy"
      ]
    },
    {
      "id": "skill-017",
      "number": 17,
      "row": 21,
      "title": "Load balancer types and placement",
      "category": "Load Balancing",
      "level": "Foundation",
      "question": "Where should a load balancer go?",
      "definition": "Load balancers spread traffic across servers. Their placement depends on the layer that needs capacity or redundancy.",
      "workedExample": "Place one in front of three API servers. Add a separate balancing layer for internal services only when their traffic needs it.",
      "stages": [
        "Traffic path",
        "Placement",
        "Effect"
      ],
      "scenarios": [
        {
          "label": "Balance public traffic",
          "steps": [
            "Many users use one public address to call the API.",
            "A public load balancer distributes calls across API A, B and C.",
            "It distributes public requests. Internal inventory calls still use their own route."
          ]
        },
        {
          "label": "Balance internal traffic",
          "steps": [
            "API servers call a busy inventory service with three copies.",
            "An internal balancer or discovery policy directs inventory calls to those copies.",
            "Inventory load is spread at the layer with the bottleneck."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-017.webp",
          "alt": "Load balancer types and placement, skill 17, Load Balancing."
        },
        "concept": {
          "src": "assets/concepts/skill-017.svg",
          "alt": "Load balancers spread traffic across servers. Their placement depends on the layer that needs capacity or redundancy. Follow the stages: Traffic path, Placement, Effect."
        },
        "example": {
          "src": "assets/examples/skill-017.svg",
          "alt": "Worked example comparison. Balance public traffic. It distributes public requests. Internal inventory calls still use their own route. Balance internal traffic. Inventory load is spread at the layer with the bottleneck."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 21",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A21#gid=1620504331"
        },
        {
          "title": "Amazon Route 53 · Routing policies",
          "url": "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html"
        },
        {
          "title": "NGINX · HTTP load balancing",
          "url": "https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/"
        }
      ],
      "referenceFigures": [
        "load-balancing"
      ]
    },
    {
      "id": "skill-018",
      "number": 18,
      "row": 22,
      "title": "Algorithms (round robin, least connections, hashing)",
      "category": "Load Balancing",
      "level": "Core",
      "question": "How does the next request pick a server?",
      "definition": "Round robin rotates through servers. Least connections favors a server with fewer active connections. Hashing maps a value to a predictable server.",
      "workedExample": "For four equal requests, round robin sends A, B, A, B. For two long-running connections already on A, least connections can prefer B.",
      "stages": [
        "Current load",
        "Choose",
        "Assign"
      ],
      "scenarios": [
        {
          "label": "Round robin",
          "steps": [
            "A has two active connections. B has zero. The rotation is at A.",
            "The balancer takes the next server in the rotation.",
            "The new connection goes to A and the next turn goes to B."
          ]
        },
        {
          "label": "Least connections",
          "steps": [
            "A has two active connections. B has zero.",
            "The balancer compares their active connection counts.",
            "The new connection goes to B. Connection count is an estimate of load."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-018.webp",
          "alt": "Algorithms (round robin, least connections, hashing), skill 18, Load Balancing."
        },
        "concept": {
          "src": "assets/concepts/skill-018.svg",
          "alt": "Round robin rotates through servers. Least connections favors a server with fewer active connections. Hashing maps a value to a predictable server. Follow the stages: Current load, Choose, Assign."
        },
        "example": {
          "src": "assets/examples/skill-018.svg",
          "alt": "Worked example comparison. Round robin. The new connection goes to A and the next turn goes to B. Least connections. The new connection goes to B. Connection count is an estimate of load."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 22",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A22#gid=1620504331"
        },
        {
          "title": "NGINX · HTTP load balancing",
          "url": "https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/"
        }
      ],
      "referenceFigures": [
        "load-balancing"
      ]
    },
    {
      "id": "skill-019",
      "number": 19,
      "row": 23,
      "title": "Layer 4 versus Layer 7 load balancing",
      "category": "Load Balancing",
      "level": "Core",
      "question": "Which routing layer can read an HTTP path?",
      "definition": "Layer 4 routing uses connection information such as addresses and ports. Layer 7 routing can inspect HTTP details such as paths or hostnames.",
      "workedExample": "A Layer 7 proxy sends /images to the media service and /orders to the order service.",
      "stages": [
        "Incoming data",
        "Routing rule",
        "Destination"
      ],
      "scenarios": [
        {
          "label": "Layer 4",
          "steps": [
            "An encrypted connection reaches the proxy on port 443.",
            "The proxy decides from connection information such as addresses and ports.",
            "Both /orders and /images use the same rule when sent over the same connection."
          ]
        },
        {
          "label": "Layer 7",
          "steps": [
            "A proxy terminates TLS and can read the HTTP request.",
            "It matches /images or /orders against a path rule.",
            "The media service handles /images. The order service handles /orders."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-019.webp",
          "alt": "Layer 4 versus Layer 7 load balancing, skill 19, Load Balancing."
        },
        "concept": {
          "src": "assets/concepts/skill-019.svg",
          "alt": "Layer 4 routing uses connection information such as addresses and ports. Layer 7 routing can inspect HTTP details such as paths or hostnames. Follow the stages: Incoming data, Routing rule, Destination."
        },
        "example": {
          "src": "assets/examples/skill-019.svg",
          "alt": "Worked example comparison. Layer 4. Both /orders and /images use the same rule when sent over the same connection. Layer 7. The media service handles /images. The order service handles /orders."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 23",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A23#gid=1620504331"
        },
        {
          "title": "NGINX · HTTP load balancing",
          "url": "https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/"
        }
      ],
      "referenceFigures": [
        "network-layers"
      ]
    },
    {
      "id": "skill-020",
      "number": 20,
      "row": 24,
      "title": "Health checks and failover",
      "category": "Load Balancing",
      "level": "Core",
      "question": "What happens after an unhealthy server is removed?",
      "definition": "A health check gives a load balancer a signal about which servers can receive traffic. Failover redirects traffic to another target.",
      "workedExample": "Server B fails its health check. The balancer sends new requests to A while B recovers.",
      "stages": [
        "Probe",
        "Route",
        "Recover"
      ],
      "scenarios": [
        {
          "label": "B fails the required checks",
          "steps": [
            "The balancer receives enough failed probe results from B.",
            "New requests go to A while B is marked unhealthy.",
            "After B passes the recovery threshold, the balancer can use it again."
          ]
        },
        {
          "label": "B recovers before threshold",
          "steps": [
            "The balancer sees one failure, below its removal threshold.",
            "New requests may still go to B at this point.",
            "A later successful probe clears the consecutive failure count in this policy."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-020.webp",
          "alt": "Health checks and failover, skill 20, Load Balancing."
        },
        "concept": {
          "src": "assets/concepts/skill-020.svg",
          "alt": "A health check gives a load balancer a signal about which servers can receive traffic. Failover redirects traffic to another target. Follow the stages: Probe, Route, Recover."
        },
        "example": {
          "src": "assets/examples/skill-020.svg",
          "alt": "Worked example comparison. B fails the required checks. After B passes the recovery threshold, the balancer can use it again. B recovers before threshold. A later successful probe clears the consecutive failure count in this policy."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 24",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A24#gid=1620504331"
        },
        {
          "title": "Kubernetes · Liveness, readiness and startup probes",
          "url": "https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/"
        },
        {
          "title": "NGINX · HTTP load balancing",
          "url": "https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/"
        }
      ],
      "referenceFigures": [
        "failover-cluster"
      ]
    },
    {
      "id": "skill-021",
      "number": 21,
      "row": 25,
      "title": "Sticky sessions and why to avoid them",
      "category": "Load Balancing",
      "level": "Core",
      "question": "Will a user's cart survive a server change?",
      "definition": "Sticky sessions keep a client on the same server. Shared session state makes it easier for another server to take over.",
      "workedExample": "If cart state is only in server A's memory, a failover to B loses the cart. A shared store lets B load it.",
      "stages": [
        "Save cart",
        "Failover",
        "Reload cart"
      ],
      "scenarios": [
        {
          "label": "Cart only on A",
          "steps": [
            "A sticky cookie sends the user to A, where the cart lives in memory.",
            "Server A fails. The balancer routes the user to B.",
            "B cannot load the old cart from A's memory."
          ]
        },
        {
          "label": "Shared cart store",
          "steps": [
            "Server A saves the cart under ID C7 in a shared store.",
            "A fails and the next request reaches B with cart ID C7.",
            "B reads the saved cart from the shared store."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-021.webp",
          "alt": "Sticky sessions and why to avoid them, skill 21, Load Balancing."
        },
        "concept": {
          "src": "assets/concepts/skill-021.svg",
          "alt": "Sticky sessions keep a client on the same server. Shared session state makes it easier for another server to take over. Follow the stages: Save cart, Failover, Reload cart."
        },
        "example": {
          "src": "assets/examples/skill-021.svg",
          "alt": "Worked example comparison. Cart only on A. B cannot load the old cart from A's memory. Shared cart store. B reads the saved cart from the shared store."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 25",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A25#gid=1620504331"
        },
        {
          "title": "NGINX · HTTP load balancing",
          "url": "https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-022",
      "number": 22,
      "row": 26,
      "title": "Cache strategies (cache-aside, write-through, write-back)",
      "category": "Caching",
      "level": "Core",
      "question": "When does a change reach durable storage?",
      "definition": "Cache-aside loads on a miss. Write-through updates the cache as part of the write path. Write-back saves to cache first and sends changes to storage later.",
      "workedExample": "After updating a book with cache-aside, delete its cache key so the next read loads the updated value.",
      "stages": [
        "Write price",
        "Cache action",
        "Next read"
      ],
      "scenarios": [
        {
          "label": "Cache-aside plus invalidate",
          "steps": [
            "The database stores the new price 80.",
            "The app removes cached price 100 after the database update.",
            "The next cache miss loads 80 into the cache."
          ]
        },
        {
          "label": "Write-back with later flush",
          "steps": [
            "The cache accepts price 80 and schedules a write to storage.",
            "A read through the cache sees 80 while the database can still have 100.",
            "A successful flush saves 80 durably. A cache failure before flush can lose the pending write."
          ]
        },
        {
          "label": "Write-through",
          "steps": [
            "The write path updates the cache and backing store before confirming success in this example.",
            "The operation confirms only after the new price reaches both.",
            "A later cache hit reads 80 without going to the store."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-022.webp",
          "alt": "Cache strategies (cache-aside, write-through, write-back), skill 22, Caching."
        },
        "concept": {
          "src": "assets/concepts/skill-022.svg",
          "alt": "Cache-aside loads on a miss. Write-through updates the cache as part of the write path. Write-back saves to cache first and sends changes to storage later. Follow the stages: Write price, Cache action, Next read."
        },
        "example": {
          "src": "assets/examples/skill-022.svg",
          "alt": "Worked example comparison. Cache-aside plus invalidate. The next cache miss loads 80 into the cache. Write-back with later flush. A successful flush saves 80 durably. A cache failure before flush can lose the pending write. Write-through. A later cache hit reads 80 without going to the store."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 26",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A26#gid=1620504331"
        },
        {
          "title": "Azure Architecture Center · Cache-aside",
          "url": "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"
        }
      ],
      "referenceFigures": [
        "proxy-cache"
      ]
    },
    {
      "id": "skill-023",
      "number": 23,
      "row": 27,
      "title": "Cache eviction policies (LRU, LFU, TTL)",
      "category": "Caching",
      "level": "Core",
      "question": "When the third key arrives, which entry leaves?",
      "definition": "LRU evicts data used least recently, LFU evicts data used least often, and TTL sets when an entry expires.",
      "workedExample": "With a two-entry LRU cache, read A, B, A, then C. B is removed because its last access was oldest.",
      "stages": [
        "Access history",
        "Pressure",
        "Remaining keys"
      ],
      "scenarios": [
        {
          "label": "Least recently used",
          "steps": [
            "A two-entry cache sees A, A, A, B, then C.",
            "B is newer than A by last access. C needs a slot.",
            "Evict A. Keep B and C."
          ]
        },
        {
          "label": "Least frequently used",
          "steps": [
            "The same cache sees A, A, A, B, then C.",
            "A has three accesses and B has one. C needs a slot.",
            "Evict B. Keep A and C."
          ]
        },
        {
          "label": "Expiry by TTL",
          "steps": [
            "A expires 10 seconds after it is written. B has longer to live.",
            "The app asks for A after 11 seconds.",
            "A is expired even without capacity pressure."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-023.webp",
          "alt": "Cache eviction policies (LRU, LFU, TTL), skill 23, Caching."
        },
        "concept": {
          "src": "assets/concepts/skill-023.svg",
          "alt": "LRU evicts data used least recently, LFU evicts data used least often, and TTL sets when an entry expires. Follow the stages: Access history, Pressure, Remaining keys."
        },
        "example": {
          "src": "assets/examples/skill-023.svg",
          "alt": "Worked example comparison. Least recently used. Evict A. Keep B and C. Least frequently used. Evict B. Keep A and C. Expiry by TTL. A is expired even without capacity pressure."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 27",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A27#gid=1620504331"
        },
        {
          "title": "Redis · Key eviction",
          "url": "https://redis.io/docs/latest/develop/reference/eviction/"
        }
      ],
      "referenceFigures": [
        "lru-example"
      ]
    },
    {
      "id": "skill-024",
      "number": 24,
      "row": 28,
      "title": "Cache invalidation",
      "category": "Caching",
      "level": "Advanced",
      "question": "Can an outdated read refill the cache after deletion?",
      "definition": "Invalidation removes or updates an old cached value when the main data changes.",
      "workedExample": "After a price changes from 100 to 80, invalidate the old key. Design for a racing read that may try to put 100 back.",
      "stages": [
        "Read starts",
        "Writer finishes",
        "Refill"
      ],
      "scenarios": [
        {
          "label": "Store late value without checking",
          "steps": [
            "A reader misses and reads old price 100 from the store.",
            "A writer saves 80 and invalidates the cache.",
            "The delayed reader caches 100. Users can see that stale value again."
          ]
        },
        {
          "label": "Guard refill with a version",
          "steps": [
            "A reader obtains price 100 and version 1.",
            "The writer commits 80 and advances the cache generation to version 2.",
            "A refill guarded by the generation rejects the reader's stale v1 value."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-024.webp",
          "alt": "Cache invalidation, skill 24, Caching."
        },
        "concept": {
          "src": "assets/concepts/skill-024.svg",
          "alt": "Invalidation removes or updates an old cached value when the main data changes. Follow the stages: Read starts, Writer finishes, Refill."
        },
        "example": {
          "src": "assets/examples/skill-024.svg",
          "alt": "Worked example comparison. Store late value without checking. The delayed reader caches 100. Users can see that stale value again. Guard refill with a version. A refill guarded by the generation rejects the reader's stale v1 value."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 28",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A28#gid=1620504331"
        },
        {
          "title": "Azure Architecture Center · Cache-aside",
          "url": "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"
        }
      ],
      "referenceFigures": [
        "patterns-cache-aside-flow"
      ]
    },
    {
      "id": "skill-025",
      "number": 25,
      "row": 29,
      "title": "Redis and Memcached",
      "category": "Caching",
      "level": "Core",
      "question": "What kind of data operation does the feature need?",
      "definition": "Redis and Memcached can both store fast cache entries. Redis also offers structures such as sorted sets and uses RDB snapshots by default.",
      "workedExample": "A rendered page can be plain cached bytes. A ranking feature can use a Redis sorted set to update scores and read ordered results.",
      "stages": [
        "Feature",
        "Data shape",
        "Result"
      ],
      "scenarios": [
        {
          "label": "Cache rendered page",
          "steps": [
            "An app needs to fetch already-rendered HTML by cache key.",
            "It stores a byte value under book:7. A key-value cache fits.",
            "The next request retrieves the page without rendering it again."
          ]
        },
        {
          "label": "Maintain a ranking",
          "steps": [
            "A game needs to update scores and list the top 10.",
            "The service stores player IDs with scores in a Redis sorted set.",
            "The service requests the highest-scoring members directly."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-025.webp",
          "alt": "Redis and Memcached, skill 25, Caching."
        },
        "concept": {
          "src": "assets/concepts/skill-025.svg",
          "alt": "Redis and Memcached can both store fast cache entries. Redis also offers structures such as sorted sets and uses RDB snapshots by default. Follow the stages: Feature, Data shape, Result."
        },
        "example": {
          "src": "assets/examples/skill-025.svg",
          "alt": "Worked example comparison. Cache rendered page. The next request retrieves the page without rendering it again. Maintain a ranking. The service requests the highest-scoring members directly."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 29",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A29#gid=1620504331"
        },
        {
          "title": "Redis · Sorted sets",
          "url": "https://redis.io/docs/latest/develop/data-types/sorted-sets/"
        },
        {
          "title": "Memcached · Overview",
          "url": "https://docs.memcached.org/"
        },
        {
          "title": "Azure Architecture Center · Cache-aside",
          "url": "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-026",
      "number": 26,
      "row": 30,
      "title": "Multi-level caching (browser, CDN, application, database)",
      "category": "Caching",
      "level": "Core",
      "question": "Which cache layer can answer a cover request?",
      "definition": "A request can hit more than one cache layer. Each layer has its own key and freshness rules.",
      "workedExample": "A browser asks an edge server for a cover image. An edge hit avoids the origin. An edge miss may still hit the origin's application cache.",
      "stages": [
        "Browser cache",
        "CDN cache",
        "Origin application"
      ],
      "scenarios": [
        {
          "label": "Edge hit",
          "steps": [
            "The browser has no fresh copy of the book cover.",
            "The CDN edge has a fresh copy and returns it.",
            "The origin and its application cache see no request."
          ]
        },
        {
          "label": "Edge miss and application hit",
          "steps": [
            "The browser has no fresh copy of the cover.",
            "The CDN edge misses and forwards to the API.",
            "The API's own cache replies. No database lookup is needed."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-026.webp",
          "alt": "Multi-level caching (browser, CDN, application, database), skill 26, Caching."
        },
        "concept": {
          "src": "assets/concepts/skill-026.svg",
          "alt": "A request can hit more than one cache layer. Each layer has its own key and freshness rules. Follow the stages: Browser cache, CDN cache, Origin application."
        },
        "example": {
          "src": "assets/examples/skill-026.svg",
          "alt": "Worked example comparison. Edge hit. The origin and its application cache see no request. Edge miss and application hit. The API's own cache replies. No database lookup is needed."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 30",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A30#gid=1620504331"
        },
        {
          "title": "MDN · CDN",
          "url": "https://developer.mozilla.org/en-US/docs/Glossary/CDN"
        }
      ],
      "referenceFigures": [
        "cdn-edge",
        "proxy-cache"
      ]
    },
    {
      "id": "skill-027",
      "number": 27,
      "row": 31,
      "title": "Thundering herd and cache stampede",
      "category": "Caching",
      "level": "Advanced",
      "question": "How many storage reads happen when one popular key expires?",
      "definition": "A cache stampede happens when many requests miss the same key and all ask the database.",
      "workedExample": "A book key expires during a sale. Let one request fetch the new value while the others wait for that result.",
      "stages": [
        "Burst",
        "Miss handling",
        "Database reads"
      ],
      "scenarios": [
        {
          "label": "Each caller reloads",
          "steps": [
            "100 requests arrive for the same expired book entry.",
            "Each request observes a miss before any replacement is stored.",
            "The database can receive 100 duplicate reads."
          ]
        },
        {
          "label": "One refresh in flight",
          "steps": [
            "The same 100 requests arrive for the expired key.",
            "The first request refreshes it while 99 wait for that result.",
            "The database gets one read for this burst if that refresh succeeds."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-027.webp",
          "alt": "Thundering herd and cache stampede, skill 27, Caching."
        },
        "concept": {
          "src": "assets/concepts/skill-027.svg",
          "alt": "A cache stampede happens when many requests miss the same key and all ask the database. Follow the stages: Burst, Miss handling, Database reads."
        },
        "example": {
          "src": "assets/examples/skill-027.svg",
          "alt": "Worked example comparison. Each caller reloads. The database can receive 100 duplicate reads. One refresh in flight. The database gets one read for this burst if that refresh succeeds."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 31",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A31#gid=1620504331"
        },
        {
          "title": "Amazon Builders' Library · Timeouts, retries and backoff",
          "url": "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
        },
        {
          "title": "Discord Engineering · How Discord Stores Trillions of Messages",
          "url": "https://discord.com/blog/how-discord-stores-trillions-of-messages"
        }
      ],
      "referenceFigures": [
        "patterns-thundering-herd-problem"
      ]
    },
    {
      "id": "skill-028",
      "number": 28,
      "row": 32,
      "title": "SQL versus NoSQL selection",
      "category": "Databases",
      "level": "Foundation",
      "question": "Does the application need relationships or direct lookup?",
      "definition": "Choose storage based on access patterns and guarantees. A relational database supports joins and constraints. Other data models fit different queries.",
      "workedExample": "Use a relational table to connect orders and customers. A simple temporary session lookup can use a key-value store.",
      "stages": [
        "Access pattern",
        "Choose model",
        "Typical query"
      ],
      "scenarios": [
        {
          "label": "Relational orders",
          "steps": [
            "Orders link to customers. An order must refer to an existing customer.",
            "Use tables with customer IDs and a foreign key.",
            "Join orders to customers when the report needs both sets of fields."
          ]
        },
        {
          "label": "Session by key",
          "steps": [
            "The app receives a session ID and needs its current record.",
            "Store each session as a value under its ID, with expiry if supported.",
            "Look up the ID directly. No cross-record join is needed for this request."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-028.webp",
          "alt": "SQL versus NoSQL selection, skill 28, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-028.svg",
          "alt": "Choose storage based on access patterns and guarantees. A relational database supports joins and constraints. Other data models fit different queries. Follow the stages: Access pattern, Choose model, Typical query."
        },
        "example": {
          "src": "assets/examples/skill-028.svg",
          "alt": "Worked example comparison. Relational orders. Join orders to customers when the report needs both sets of fields. Session by key. Look up the ID directly. No cross-record join is needed for this request."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 32",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A32#gid=1620504331"
        },
        {
          "title": "PostgreSQL · Tutorial",
          "url": "https://www.postgresql.org/docs/current/tutorial.html"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "property-graph"
      ]
    },
    {
      "id": "skill-029",
      "number": 29,
      "row": 33,
      "title": "Relational modelling and normalisation",
      "category": "Databases",
      "level": "Foundation",
      "question": "How many places hold an author's name?",
      "definition": "Relational modeling describes entities and relationships in tables. Normalization reduces repeated facts and inconsistent updates.",
      "workedExample": "Store author names once in authors. Each book carries an author_id, so a name correction changes one row.",
      "stages": [
        "Model",
        "Rename",
        "Result"
      ],
      "scenarios": [
        {
          "label": "Repeated names",
          "steps": [
            "Three book records each contain the author's full name.",
            "The author corrects their name. The app must update all three records.",
            "A missed update can leave two names for one author."
          ]
        },
        {
          "label": "Author table",
          "steps": [
            "Three books store one author ID. Only the author row stores the full name.",
            "The app updates the one author row.",
            "All three book queries get the new name after joining to that row."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-029.webp",
          "alt": "Relational modelling and normalisation, skill 29, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-029.svg",
          "alt": "Relational modeling describes entities and relationships in tables. Normalization reduces repeated facts and inconsistent updates. Follow the stages: Model, Rename, Result."
        },
        "example": {
          "src": "assets/examples/skill-029.svg",
          "alt": "Worked example comparison. Repeated names. A missed update can leave two names for one author. Author table. All three book queries get the new name after joining to that row."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 33",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A33#gid=1620504331"
        },
        {
          "title": "PostgreSQL · Tutorial",
          "url": "https://www.postgresql.org/docs/current/tutorial.html"
        }
      ],
      "referenceFigures": [
        "relational-model"
      ]
    },
    {
      "id": "skill-030",
      "number": 30,
      "row": 34,
      "title": "Indexing and query performance",
      "category": "Databases",
      "level": "Core",
      "question": "What changes when email lookups have an index?",
      "definition": "An index helps a database find matching rows faster. It uses storage and adds work to each change it tracks.",
      "workedExample": "For many lookups by email, index email. An index on unused columns adds maintenance with little read benefit.",
      "stages": [
        "Query",
        "Find rows",
        "Pay for writes"
      ],
      "scenarios": [
        {
          "label": "No email index",
          "steps": [
            "Look up an exact email in 1 million users.",
            "The database may scan the table and compare many email values.",
            "The lookup reads more data. Inserts have no email index to maintain."
          ]
        },
        {
          "label": "Useful email index",
          "steps": [
            "Run the same selective lookup with an email index.",
            "The planner can choose an index lookup and fetch the matching row.",
            "Reads can touch fewer pages. Inserts and email changes also update the index."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-030.webp",
          "alt": "Indexing and query performance, skill 30, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-030.svg",
          "alt": "An index helps a database find matching rows faster. It uses storage and adds work to each change it tracks. Follow the stages: Query, Find rows, Pay for writes."
        },
        "example": {
          "src": "assets/examples/skill-030.svg",
          "alt": "Worked example comparison. No email index. The lookup reads more data. Inserts have no email index to maintain. Useful email index. Reads can touch fewer pages. Inserts and email changes also update the index."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 34",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A34#gid=1620504331"
        },
        {
          "title": "PostgreSQL · Indexes",
          "url": "https://www.postgresql.org/docs/current/indexes.html"
        }
      ],
      "referenceFigures": [
        "btree"
      ]
    },
    {
      "id": "skill-031",
      "number": 31,
      "row": 35,
      "title": "Replication (leader-follower, multi-leader, leaderless)",
      "category": "Databases",
      "level": "Core",
      "question": "Who may write a profile during a network split?",
      "definition": "Leader-follower sends writes through a leader. Multi-leader accepts writes at several leaders and needs conflict handling. Leaderless designs coordinate with several replicas.",
      "workedExample": "If two regions both update the same profile while disconnected, a multi-leader system needs a rule for which values survive.",
      "stages": [
        "Client writes",
        "Replication",
        "Copy after recovery"
      ],
      "scenarios": [
        {
          "label": "Single leader",
          "steps": [
            "Region A owns the leader. Region B's follower loses access to A.",
            "A can accept a write if its durability policy allows it. B cannot independently write as leader.",
            "B applies A's accepted version once it reconnects."
          ]
        },
        {
          "label": "Multiple leaders",
          "steps": [
            "A and B both accept edits to the same profile during the split.",
            "Each leader records a different change.",
            "On recovery, the application needs a conflict policy, such as field merge or an ordered winner."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-031.webp",
          "alt": "Replication (leader-follower, multi-leader, leaderless), skill 31, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-031.svg",
          "alt": "Leader-follower sends writes through a leader. Multi-leader accepts writes at several leaders and needs conflict handling. Leaderless designs coordinate with several replicas. Follow the stages: Client writes, Replication, Copy after recovery."
        },
        "example": {
          "src": "assets/examples/skill-031.svg",
          "alt": "Worked example comparison. Single leader. B applies A's accepted version once it reconnects. Multiple leaders. On recovery, the application needs a conflict policy, such as field merge or an ordered winner."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 35",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A35#gid=1620504331"
        },
        {
          "title": "Amazon · Dynamo paper",
          "url": "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf"
        },
        {
          "title": "Designing Data-Intensive Applications · Replication",
          "url": "https://dataintensive.net/"
        }
      ],
      "referenceFigures": [
        "active-replication",
        "leader-replication"
      ]
    },
    {
      "id": "skill-032",
      "number": 32,
      "row": 36,
      "title": "Replication lag and read-your-writes",
      "category": "Databases",
      "level": "Advanced",
      "question": "Will the person who just edited their profile see it?",
      "definition": "Replication lag is the delay before a replica applies a change. Read-your-writes means a user can see their own completed update.",
      "workedExample": "After saving a profile name, route that user's next read to the leader until a follower has caught up.",
      "stages": [
        "Save",
        "Route read",
        "Displayed value"
      ],
      "scenarios": [
        {
          "label": "Read from lagging follower",
          "steps": [
            "A user changes the name Ana to Aya at the leader.",
            "The next read hits a follower that has not applied the write.",
            "The user sees Ana even though the save succeeded."
          ]
        },
        {
          "label": "Wait for own write",
          "steps": [
            "The leader saves Aya and returns the write position.",
            "The app checks whether the follower has reached that position and uses the leader if needed.",
            "The user sees Aya. After the follower catches up it can serve the read."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-032.webp",
          "alt": "Replication lag and read-your-writes, skill 32, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-032.svg",
          "alt": "Replication lag is the delay before a replica applies a change. Read-your-writes means a user can see their own completed update. Follow the stages: Save, Route read, Displayed value."
        },
        "example": {
          "src": "assets/examples/skill-032.svg",
          "alt": "Worked example comparison. Read from lagging follower. The user sees Ana even though the save succeeded. Wait for own write. The user sees Aya. After the follower catches up it can serve the read."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 36",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A36#gid=1620504331"
        },
        {
          "title": "Jepsen · Consistency models",
          "url": "https://jepsen.io/consistency"
        },
        {
          "title": "Designing Data-Intensive Applications · Replication",
          "url": "https://dataintensive.net/"
        }
      ],
      "referenceFigures": [
        "leader-replication"
      ]
    },
    {
      "id": "skill-033",
      "number": 33,
      "row": 37,
      "title": "Sharding and partitioning strategies",
      "category": "Databases",
      "level": "Core",
      "question": "What does the partition key make cheap?",
      "definition": "A partition key decides where a record lives. A good key spreads traffic and supports common queries.",
      "workedExample": "Partition orders by customer when most reads list one customer's orders. A report for all customers will need multiple partitions.",
      "stages": [
        "Key choice",
        "Route",
        "Read cost"
      ],
      "scenarios": [
        {
          "label": "Partition by customer",
          "steps": [
            "All orders for a customer use that customer's partition key.",
            "Customer C7 asks for their orders.",
            "The query can go to one partition. A whole-shop report may need many."
          ]
        },
        {
          "label": "Partition by month",
          "steps": [
            "Each order uses its month as the partition key.",
            "Customer C7 asks for orders across a year.",
            "The query may scan or fan out across months. One-month reporting can be easier."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-033.webp",
          "alt": "Sharding and partitioning strategies, skill 33, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-033.svg",
          "alt": "A partition key decides where a record lives. A good key spreads traffic and supports common queries. Follow the stages: Key choice, Route, Read cost."
        },
        "example": {
          "src": "assets/examples/skill-033.svg",
          "alt": "Worked example comparison. Partition by customer. The query can go to one partition. A whole-shop report may need many. Partition by month. The query may scan or fan out across months. One-month reporting can be easier."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 37",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A37#gid=1620504331"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "cassandra-ring"
      ]
    },
    {
      "id": "skill-034",
      "number": 34,
      "row": 38,
      "title": "Consistent hashing",
      "category": "Databases",
      "level": "Advanced",
      "question": "Which keys move after adding a node to the ring?",
      "definition": "Consistent hashing puts keys and nodes on a shared ring. Adding a node usually changes the owner of only part of the key space.",
      "workedExample": "Keys at 10 and 50 go to the next node clockwise. A new node at 30 takes key 10 from its old owner but leaves key 50 alone.",
      "stages": [
        "Ring lookup",
        "Add node",
        "New owners"
      ],
      "scenarios": [
        {
          "label": "Before adding a node",
          "steps": [
            "Ring has nodes at 40 and 80. Place keys at 10 and 50.",
            "Each key moves clockwise to the first node.",
            "Key 10 goes to 40. Key 50 goes to 80."
          ]
        },
        {
          "label": "Add node at 30",
          "steps": [
            "Start with the same nodes and the same two keys.",
            "Put a node at 30, in the interval from 80 through 0 to 40.",
            "Key 10 moves to 30. Key 50 stays at 80."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-034.webp",
          "alt": "Consistent hashing, skill 34, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-034.svg",
          "alt": "Consistent hashing puts keys and nodes on a shared ring. Adding a node usually changes the owner of only part of the key space. Follow the stages: Ring lookup, Add node, New owners."
        },
        "example": {
          "src": "assets/examples/skill-034.svg",
          "alt": "Worked example comparison. Before adding a node. Key 10 goes to 40. Key 50 goes to 80. Add node at 30. Key 10 moves to 30. Key 50 stays at 80."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 38",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A38#gid=1620504331"
        },
        {
          "title": "Amazon · Dynamo paper",
          "url": "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf"
        }
      ],
      "referenceFigures": [
        "hash-ring"
      ]
    },
    {
      "id": "skill-035",
      "number": 35,
      "row": 39,
      "title": "Hot partitions and skew",
      "category": "Databases",
      "level": "Advanced",
      "question": "Can the busiest room still fit on one partition?",
      "definition": "A hot partition receives much more work than the others. The busiest partition can set the whole system's limit.",
      "workedExample": "Partition chat by room and day. A live sports room can overwhelm today's partition even when most rooms are quiet.",
      "stages": [
        "Arrival",
        "Key distribution",
        "Measure"
      ],
      "scenarios": [
        {
          "label": "One room on one partition",
          "steps": [
            "A large chat room gets 900 writes/s and the others are quiet.",
            "Room ID sends all 900 writes/s to one partition that handles 500/s.",
            "The busiest partition is overloaded even if the other partitions have spare capacity."
          ]
        },
        {
          "label": "Split the hot room",
          "steps": [
            "Use two suffix buckets for the same room. Assume an even split.",
            "Each bucket gets 450 writes/s on a separate 500/s partition.",
            "The writes fit this time. Reading the complete room history now needs a merge and an ordering rule."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-035.webp",
          "alt": "Hot partitions and skew, skill 35, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-035.svg",
          "alt": "A hot partition receives much more work than the others. The busiest partition can set the whole system's limit. Follow the stages: Arrival, Key distribution, Measure."
        },
        "example": {
          "src": "assets/examples/skill-035.svg",
          "alt": "Worked example comparison. One room on one partition. The busiest partition is overloaded even if the other partitions have spare capacity. Split the hot room. The writes fit this time. Reading the complete room history now needs a merge and an ordering rule."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 39",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A39#gid=1620504331"
        },
        {
          "title": "Amazon · Dynamo paper",
          "url": "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf"
        },
        {
          "title": "Discord Engineering · How Discord Stores Trillions of Messages",
          "url": "https://discord.com/blog/how-discord-stores-trillions-of-messages"
        }
      ],
      "referenceFigures": [
        "cassandra-ring"
      ]
    },
    {
      "id": "skill-036",
      "number": 36,
      "row": 40,
      "title": "ACID transactions and isolation levels",
      "category": "Databases",
      "level": "Core",
      "question": "Does a failed transfer leave both balances correct?",
      "definition": "ACID describes transaction guarantees. Isolation sets what overlapping transactions can observe or change.",
      "workedExample": "A money transfer subtracts from A and adds to B in one transaction. If a step fails, roll back both changes.",
      "stages": [
        "Start",
        "Transfer",
        "Commit or rollback"
      ],
      "scenarios": [
        {
          "label": "Both updates succeed",
          "steps": [
            "A has 100 and B has 50. Start a transaction to move 20.",
            "Subtract 20 from A and add 20 to B within the transaction.",
            "Commit both. A has 80 and B has 70. The total remains 150."
          ]
        },
        {
          "label": "Credit step fails",
          "steps": [
            "Start with A at 100 and B at 50.",
            "The debit runs, but the credit fails before commit.",
            "Roll back the transaction. A has 100 and B has 50."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-036.webp",
          "alt": "ACID transactions and isolation levels, skill 36, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-036.svg",
          "alt": "ACID describes transaction guarantees. Isolation sets what overlapping transactions can observe or change. Follow the stages: Start, Transfer, Commit or rollback."
        },
        "example": {
          "src": "assets/examples/skill-036.svg",
          "alt": "Worked example comparison. Both updates succeed. Commit both. A has 80 and B has 70. The total remains 150. Credit step fails. Roll back the transaction. A has 100 and B has 50."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 40",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A40#gid=1620504331"
        },
        {
          "title": "PostgreSQL · Transaction isolation",
          "url": "https://www.postgresql.org/docs/current/transaction-iso.html"
        }
      ],
      "referenceFigures": [
        "patterns-mvcc-versions"
      ]
    },
    {
      "id": "skill-037",
      "number": 37,
      "row": 41,
      "title": "Distributed transactions and two-phase commit",
      "category": "Databases",
      "level": "Advanced",
      "question": "What if one 2PC participant cannot promise to commit?",
      "definition": "Two-phase commit first asks participants to prepare and then tells them to commit or abort. Prepared participants may block while waiting for the decision.",
      "workedExample": "Inventory and billing both prepare. If billing votes no, the coordinator tells inventory to abort instead of keeping the stock change.",
      "stages": [
        "Prepare requests",
        "Votes",
        "Coordinator decision"
      ],
      "scenarios": [
        {
          "label": "Both vote yes",
          "steps": [
            "Coordinator asks stock and billing to prepare their local work.",
            "Both record that they can commit and vote yes.",
            "Coordinator records commit and tells both participants to commit."
          ]
        },
        {
          "label": "Billing votes no",
          "steps": [
            "Coordinator sends the same two prepare requests.",
            "Stock votes yes. Billing votes no after a validation error.",
            "Coordinator records abort and tells stock to roll back the prepared change."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-037.webp",
          "alt": "Distributed transactions and two-phase commit, skill 37, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-037.svg",
          "alt": "Two-phase commit first asks participants to prepare and then tells them to commit or abort. Prepared participants may block while waiting for the decision. Follow the stages: Prepare requests, Votes, Coordinator decision."
        },
        "example": {
          "src": "assets/examples/skill-037.svg",
          "alt": "Worked example comparison. Both vote yes. Coordinator records commit and tells both participants to commit. Billing votes no. Coordinator records abort and tells stock to roll back the prepared change."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 41",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A41#gid=1620504331"
        },
        {
          "title": "PostgreSQL · Two-phase transactions",
          "url": "https://www.postgresql.org/docs/current/two-phase.html"
        },
        {
          "title": "PostgreSQL · Transaction isolation",
          "url": "https://www.postgresql.org/docs/current/transaction-iso.html"
        }
      ],
      "referenceFigures": [
        "two-phase-commit",
        "two-phase-abort"
      ]
    },
    {
      "id": "skill-038",
      "number": 38,
      "row": 42,
      "title": "Saga pattern and compensating transactions",
      "category": "Databases",
      "level": "Advanced",
      "question": "How does booking recover from a rejected payment?",
      "definition": "A saga breaks a long workflow into local transactions and uses later actions to handle failures.",
      "workedExample": "Reserve a seat, then try payment. If payment fails, release the seat. The release is a new action and can itself need a retry.",
      "stages": [
        "Reserve",
        "Charge",
        "Resolve"
      ],
      "scenarios": [
        {
          "label": "Payment succeeds",
          "steps": [
            "The booking service saves a temporary seat reservation.",
            "The payment service charges the passenger successfully.",
            "Booking confirms the reserved seat."
          ]
        },
        {
          "label": "Payment fails",
          "steps": [
            "The booking service reserves a seat.",
            "Payment is rejected. The reservation is already committed locally.",
            "Booking issues a new release action. If release fails, it must be retried safely."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-038.webp",
          "alt": "Saga pattern and compensating transactions, skill 38, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-038.svg",
          "alt": "A saga breaks a long workflow into local transactions and uses later actions to handle failures. Follow the stages: Reserve, Charge, Resolve."
        },
        "example": {
          "src": "assets/examples/skill-038.svg",
          "alt": "Worked example comparison. Payment succeeds. Booking confirms the reserved seat. Payment fails. Booking issues a new release action. If release fails, it must be retried safely."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 42",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A42#gid=1620504331"
        },
        {
          "title": "Microservices.io · Saga pattern",
          "url": "https://microservices.io/patterns/data/saga.html"
        }
      ],
      "referenceFigures": [
        "patterns-saga-compensation"
      ]
    },
    {
      "id": "skill-039",
      "number": 39,
      "row": 43,
      "title": "NoSQL types (key-value, document, wide-column, graph)",
      "category": "Databases",
      "level": "Core",
      "question": "Which shape fits the access pattern?",
      "definition": "A key-value store retrieves by key. A document store holds structured records. Wide-column stores suit planned partition queries. Graph stores focus on relationships.",
      "workedExample": "Use a graph when the question is which friend connects two people. Use a key-value store when you already have the session token.",
      "stages": [
        "Question",
        "Choose store",
        "Read"
      ],
      "scenarios": [
        {
          "label": "Get a session by ID",
          "steps": [
            "A request carries session ID S7.",
            "Choose a key-value store keyed by the session ID.",
            "Read S7 directly to find the session fields."
          ]
        },
        {
          "label": "Find who connects two people",
          "steps": [
            "The query looks for a chain of friends between Ana and Bo.",
            "Model people as vertices and friendships as edges in a graph store.",
            "Follow the relationships to search for a path."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-039.webp",
          "alt": "NoSQL types (key-value, document, wide-column, graph), skill 39, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-039.svg",
          "alt": "A key-value store retrieves by key. A document store holds structured records. Wide-column stores suit planned partition queries. Graph stores focus on relationships. Follow the stages: Question, Choose store, Read."
        },
        "example": {
          "src": "assets/examples/skill-039.svg",
          "alt": "Worked example comparison. Get a session by ID. Read S7 directly to find the session fields. Find who connects two people. Follow the relationships to search for a path."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 43",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A43#gid=1620504331"
        },
        {
          "title": "MongoDB · Data modeling",
          "url": "https://www.mongodb.com/docs/manual/data-modeling/"
        },
        {
          "title": "Apache Cassandra · Data modeling",
          "url": "https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/intro.html"
        },
        {
          "title": "Neo4j · Graph database concepts",
          "url": "https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "property-graph"
      ]
    },
    {
      "id": "skill-040",
      "number": 40,
      "row": 44,
      "title": "Time-series and analytical databases",
      "category": "Databases",
      "level": "Advanced",
      "question": "Is the query recent telemetry or a long analytical scan?",
      "definition": "Time-series storage is designed for timestamped measurements. Analytical storage is designed for large scans and group calculations.",
      "workedExample": "Store CPU readings by minute. A warehouse can later group a year of readings by region and day.",
      "stages": [
        "Question",
        "Read data",
        "Answer"
      ],
      "scenarios": [
        {
          "label": "Live machine dashboard",
          "steps": [
            "A screen needs CPU percent for one machine over the last 15 minutes.",
            "A time-series store reads the selected metric and time range.",
            "The dashboard plots recent samples. Time and labels help narrow the read."
          ]
        },
        {
          "label": "Yearly regional report",
          "steps": [
            "A team needs average CPU by region and month for a year.",
            "An analytical store scans selected historical columns and groups rows.",
            "The report returns grouped averages."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-040.webp",
          "alt": "Time-series and analytical databases, skill 40, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-040.svg",
          "alt": "Time-series storage is designed for timestamped measurements. Analytical storage is designed for large scans and group calculations. Follow the stages: Question, Read data, Answer."
        },
        "example": {
          "src": "assets/examples/skill-040.svg",
          "alt": "Worked example comparison. Live machine dashboard. The dashboard plots recent samples. Time and labels help narrow the read. Yearly regional report. The report returns grouped averages."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 44",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A44#gid=1620504331"
        },
        {
          "title": "Google Cloud · BigQuery overview",
          "url": "https://cloud.google.com/bigquery/docs/introduction"
        },
        {
          "title": "Prometheus · Data model",
          "url": "https://prometheus.io/docs/concepts/data_model/"
        }
      ],
      "referenceFigures": [
        "patterns-materialized-view"
      ]
    },
    {
      "id": "skill-041",
      "number": 41,
      "row": 45,
      "title": "Database connection pooling",
      "category": "Databases",
      "level": "Core",
      "question": "How many requests can borrow a database connection at once?",
      "definition": "A connection pool reuses a fixed number of database connections. It can also limit how much work reaches the database at once.",
      "workedExample": "If 60 requests arrive and the pool has 20 available connections, 20 can borrow one while the others wait or time out.",
      "stages": [
        "Arrival",
        "Borrow",
        "Finish"
      ],
      "scenarios": [
        {
          "label": "20 connections, 60 requests",
          "steps": [
            "60 requests reach a pool with 20 available database connections.",
            "20 get connections. Up to 40 wait if the queue can hold them.",
            "Returned connections go to waiting requests. Some may time out if wait is too long."
          ]
        },
        {
          "label": "60 connections, 60 requests",
          "steps": [
            "The same 60 requests reach a pool with 60 available connections.",
            "Each request can borrow immediately if the database accepts that concurrency.",
            "The database now has to handle work from 60 connections at once."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-041.webp",
          "alt": "Database connection pooling, skill 41, Databases."
        },
        "concept": {
          "src": "assets/concepts/skill-041.svg",
          "alt": "A connection pool reuses a fixed number of database connections. It can also limit how much work reaches the database at once. Follow the stages: Arrival, Borrow, Finish."
        },
        "example": {
          "src": "assets/examples/skill-041.svg",
          "alt": "Worked example comparison. 20 connections, 60 requests. Returned connections go to waiting requests. Some may time out if wait is too long. 60 connections, 60 requests. The database now has to handle work from 60 connections at once."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 45",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A45#gid=1620504331"
        },
        {
          "title": "PgBouncer · Features",
          "url": "https://www.pgbouncer.org/features.html"
        },
        {
          "title": "PostgreSQL · Tutorial",
          "url": "https://www.postgresql.org/docs/current/tutorial.html"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-042",
      "number": 42,
      "row": 46,
      "title": "Object storage versus block versus file",
      "category": "Storage",
      "level": "Core",
      "question": "How should an app access stored data?",
      "definition": "Object storage uses named objects. Block storage exposes a disk-like volume. File storage exposes shared files and directories.",
      "workedExample": "Put videos in object storage, use a volume for a database engine, and use a shared file system for an application that needs paths.",
      "stages": [
        "Need",
        "Storage interface",
        "I/O result"
      ],
      "scenarios": [
        {
          "label": "Video downloads",
          "steps": [
            "The app wants a whole video by key and may also request a byte range.",
            "Use object storage and request video/A by object key.",
            "The store returns the object or the requested range."
          ]
        },
        {
          "label": "Database with random disk writes",
          "steps": [
            "The engine needs to update pages in a disk-like volume.",
            "Use block storage, with a filesystem or volume layout chosen for the engine.",
            "The engine reads and writes pages through its storage stack."
          ]
        },
        {
          "label": "Shared project files",
          "steps": [
            "Several workers expect a common directory of input files.",
            "Mount a shared file system on the workers.",
            "Each worker opens a filename through the same path hierarchy."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-042.webp",
          "alt": "Object storage versus block versus file, skill 42, Storage."
        },
        "concept": {
          "src": "assets/concepts/skill-042.svg",
          "alt": "Object storage uses named objects. Block storage exposes a disk-like volume. File storage exposes shared files and directories. Follow the stages: Need, Storage interface, I/O result."
        },
        "example": {
          "src": "assets/examples/skill-042.svg",
          "alt": "Worked example comparison. Video downloads. The store returns the object or the requested range. Database with random disk writes. The engine reads and writes pages through its storage stack. Shared project files. Each worker opens a filename through the same path hierarchy."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 46",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A46#gid=1620504331"
        },
        {
          "title": "AWS · Cloud storage types",
          "url": "https://aws.amazon.com/what-is/cloud-storage/"
        }
      ],
      "referenceFigures": [
        "object-store",
        "storage-network"
      ]
    },
    {
      "id": "skill-043",
      "number": 43,
      "row": 47,
      "title": "Blob storage and presigned URLs",
      "category": "Storage",
      "level": "Core",
      "question": "When can a browser use a signed upload link?",
      "definition": "A presigned URL grants time-limited access to a specific storage operation.",
      "workedExample": "The API checks that you may upload a cover image. It returns a signed upload link so the browser sends the file directly to storage.",
      "stages": [
        "Ask for access",
        "Send file",
        "Storage decision"
      ],
      "scenarios": [
        {
          "label": "Link still valid",
          "steps": [
            "API checks the user's upload permission and signs one object key for PUT.",
            "The browser uploads the cover using that URL before expiry.",
            "Storage checks the signature and accepts the allowed request."
          ]
        },
        {
          "label": "Link expired",
          "steps": [
            "API signs the same type of URL with a 5-minute lifetime.",
            "The browser tries the PUT after expiry.",
            "Storage rejects the request. The client can ask the API for another link."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-043.webp",
          "alt": "Blob storage and presigned URLs, skill 43, Storage."
        },
        "concept": {
          "src": "assets/concepts/skill-043.svg",
          "alt": "A presigned URL grants time-limited access to a specific storage operation. Follow the stages: Ask for access, Send file, Storage decision."
        },
        "example": {
          "src": "assets/examples/skill-043.svg",
          "alt": "Worked example comparison. Link still valid. Storage checks the signature and accepts the allowed request. Link expired. Storage rejects the request. The client can ask the API for another link."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 47",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A47#gid=1620504331"
        },
        {
          "title": "Amazon S3 · Presigned URLs",
          "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html"
        }
      ],
      "referenceFigures": [
        "object-store"
      ]
    },
    {
      "id": "skill-044",
      "number": 44,
      "row": 48,
      "title": "Data retention, archival and tiering",
      "category": "Storage",
      "level": "Advanced",
      "question": "How does log access change as data ages?",
      "definition": "Retention sets how long to keep data. Archival moves old data to slower or cheaper storage, with a possible restore wait.",
      "workedExample": "Keep 30 days of logs ready to search and move older logs to an archive. Delete them after the approved retention time.",
      "stages": [
        "Log age",
        "Lifecycle rule",
        "Read later"
      ],
      "scenarios": [
        {
          "label": "Read after 7 days",
          "steps": [
            "A log is 7 days old. The policy keeps 30 days ready to query.",
            "The log is still in the hot tier.",
            "The reader can query it immediately under this policy."
          ]
        },
        {
          "label": "Read after 60 days",
          "steps": [
            "The log is 60 days old. It transitioned after day 30 and is still inside retention.",
            "For this cold tier the user requests a restore.",
            "The log can be read after the restore finishes, until the access window closes."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-044.webp",
          "alt": "Data retention, archival and tiering, skill 44, Storage."
        },
        "concept": {
          "src": "assets/concepts/skill-044.svg",
          "alt": "Retention sets how long to keep data. Archival moves old data to slower or cheaper storage, with a possible restore wait. Follow the stages: Log age, Lifecycle rule, Read later."
        },
        "example": {
          "src": "assets/examples/skill-044.svg",
          "alt": "Worked example comparison. Read after 7 days. The reader can query it immediately under this policy. Read after 60 days. The log can be read after the restore finishes, until the access window closes."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 48",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A48#gid=1620504331"
        },
        {
          "title": "Amazon S3 · Object lifecycle",
          "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html"
        }
      ],
      "referenceFigures": [
        "patterns-multi-tier-storage"
      ]
    },
    {
      "id": "skill-045",
      "number": 45,
      "row": 49,
      "title": "Message queues and why they exist",
      "category": "Messaging",
      "level": "Core",
      "question": "Does checkout have to wait for email?",
      "definition": "A message queue lets one part of a system submit work that another part can process later.",
      "workedExample": "Checkout places an email task on a queue. A worker sends it even when checkout has already returned a receipt.",
      "stages": [
        "Place order",
        "Hand off",
        "Send email"
      ],
      "scenarios": [
        {
          "label": "Email inline",
          "steps": [
            "Checkout saves an order, then calls the mail service before replying.",
            "The mail service is slow for three seconds.",
            "The buyer waits for the mail call on the checkout path."
          ]
        },
        {
          "label": "Email queued",
          "steps": [
            "Checkout commits the order and durably records a task to send email.",
            "Checkout returns once the order and task are safe under this design.",
            "A worker sends the email after a delay. The worker must handle possible repeated delivery."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-045.webp",
          "alt": "Message queues and why they exist, skill 45, Messaging."
        },
        "concept": {
          "src": "assets/concepts/skill-045.svg",
          "alt": "A message queue lets one part of a system submit work that another part can process later. Follow the stages: Place order, Hand off, Send email."
        },
        "example": {
          "src": "assets/examples/skill-045.svg",
          "alt": "Worked example comparison. Email inline. The buyer waits for the mail call on the checkout path. Email queued. A worker sends the email after a delay. The worker must handle possible repeated delivery."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 49",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A49#gid=1620504331"
        },
        {
          "title": "RabbitMQ · Work queues",
          "url": "https://www.rabbitmq.com/tutorials/tutorial-two-python"
        }
      ],
      "referenceFigures": [
        "message-broker",
        "rabbit-work-queue"
      ]
    },
    {
      "id": "skill-046",
      "number": 46,
      "row": 50,
      "title": "Kafka and log-based streaming",
      "category": "Messaging",
      "level": "Core",
      "question": "Can analytics and alerts read the same Kafka record?",
      "definition": "Kafka keeps records in an ordered log per partition. Consumers track offsets and can replay retained records.",
      "workedExample": "Two consumer groups read the same order events independently. One builds sales totals and the other sends alerts.",
      "stages": [
        "Append event",
        "Read offset",
        "Keep place"
      ],
      "scenarios": [
        {
          "label": "Independent groups",
          "steps": [
            "An order record is written at offset 42 in partition 0.",
            "Analytics and alerts use different consumer groups and both read 42.",
            "Each group commits its own progress for the partition."
          ]
        },
        {
          "label": "Replay retained records",
          "steps": [
            "Analytics wants to rebuild a sold-items count.",
            "It resets a separate rebuild consumer to an earlier retained offset.",
            "It can process order records again without resetting the alerts group's progress."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-046.webp",
          "alt": "Kafka and log-based streaming, skill 46, Messaging."
        },
        "concept": {
          "src": "assets/concepts/skill-046.svg",
          "alt": "Kafka keeps records in an ordered log per partition. Consumers track offsets and can replay retained records. Follow the stages: Append event, Read offset, Keep place."
        },
        "example": {
          "src": "assets/examples/skill-046.svg",
          "alt": "Worked example comparison. Independent groups. Each group commits its own progress for the partition. Replay retained records. It can process order records again without resetting the alerts group's progress."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 50",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A50#gid=1620504331"
        },
        {
          "title": "Apache Kafka · Documentation",
          "url": "https://kafka.apache.org/documentation/"
        }
      ],
      "referenceFigures": [
        "kafka-queue"
      ]
    },
    {
      "id": "skill-047",
      "number": 47,
      "row": 51,
      "title": "RabbitMQ, SQS and traditional brokers",
      "category": "Messaging",
      "level": "Core",
      "question": "What if a worker stops before it confirms a job?",
      "definition": "A broker accepts messages and delivers them to workers. Acknowledgments tell it which work can be removed or moved past.",
      "workedExample": "A worker crashes before acknowledging a task. With a broker configured for redelivery, another worker can process it.",
      "stages": [
        "Delivery",
        "Worker action",
        "Broker result"
      ],
      "scenarios": [
        {
          "label": "Process then acknowledge",
          "steps": [
            "The broker delivers job J7 and the worker completes the task.",
            "The worker sends its acknowledgment after durable completion.",
            "A RabbitMQ queue can remove the acknowledged job. SQS uses a delete call for this step."
          ]
        },
        {
          "label": "Worker crashes first",
          "steps": [
            "The worker receives J7 but never confirms it.",
            "RabbitMQ can requeue an unacknowledged delivery after connection loss. In SQS the visibility timeout can expire.",
            "A worker can receive J7 again. The operation needs to tolerate repeats."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-047.webp",
          "alt": "RabbitMQ, SQS and traditional brokers, skill 47, Messaging."
        },
        "concept": {
          "src": "assets/concepts/skill-047.svg",
          "alt": "A broker accepts messages and delivers them to workers. Acknowledgments tell it which work can be removed or moved past. Follow the stages: Delivery, Worker action, Broker result."
        },
        "example": {
          "src": "assets/examples/skill-047.svg",
          "alt": "Worked example comparison. Process then acknowledge. A RabbitMQ queue can remove the acknowledged job. SQS uses a delete call for this step. Worker crashes first. A worker can receive J7 again. The operation needs to tolerate repeats."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 51",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A51#gid=1620504331"
        },
        {
          "title": "Amazon SQS · Visibility timeout",
          "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html"
        },
        {
          "title": "RabbitMQ · Work queues",
          "url": "https://www.rabbitmq.com/tutorials/tutorial-two-python"
        }
      ],
      "referenceFigures": [
        "message-broker",
        "rabbit-work-queue"
      ]
    },
    {
      "id": "skill-048",
      "number": 48,
      "row": 52,
      "title": "Pub/sub versus point-to-point",
      "category": "Messaging",
      "level": "Core",
      "question": "Does shipping share work or get its own copy?",
      "definition": "In a work queue, workers share jobs. In publish-subscribe, independent subscriptions can each receive the same event.",
      "workedExample": "One order event is used by both shipping and analytics. Three shipping workers share the shipping workload.",
      "stages": [
        "Publish",
        "Broker routing",
        "Consumers"
      ],
      "scenarios": [
        {
          "label": "One work queue",
          "steps": [
            "Publish the order job to one work queue with two workers.",
            "One available worker receives the job on that delivery attempt.",
            "The other worker is free for a later job."
          ]
        },
        {
          "label": "Publish and subscribe",
          "steps": [
            "Publish OrderPlaced to a topic with shipping and analytics subscriptions.",
            "The broker gives each matching subscription a copy of the event.",
            "Shipping workers share their copy. Analytics separately updates its reports."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-048.webp",
          "alt": "Pub/sub versus point-to-point, skill 48, Messaging."
        },
        "concept": {
          "src": "assets/concepts/skill-048.svg",
          "alt": "In a work queue, workers share jobs. In publish-subscribe, independent subscriptions can each receive the same event. Follow the stages: Publish, Broker routing, Consumers."
        },
        "example": {
          "src": "assets/examples/skill-048.svg",
          "alt": "Worked example comparison. One work queue. The other worker is free for a later job. Publish and subscribe. Shipping workers share their copy. Analytics separately updates its reports."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 52",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A52#gid=1620504331"
        },
        {
          "title": "RabbitMQ · Publish and subscribe",
          "url": "https://www.rabbitmq.com/tutorials/tutorial-three-python"
        }
      ],
      "referenceFigures": [
        "message-broker",
        "dds-pubsub",
        "rabbit-work-queue",
        "rabbit-fanout"
      ]
    },
    {
      "id": "skill-049",
      "number": 49,
      "row": 53,
      "title": "Delivery guarantees (at-most, at-least, exactly-once)",
      "category": "Messaging",
      "level": "Advanced",
      "question": "What happens if a consumer crashes in the gap?",
      "definition": "At-most-once can lose a message. At-least-once can deliver duplicates. Exactly-once guarantees apply within a defined boundary.",
      "workedExample": "A broker may repeat a payment event. The consumer needs a saved idempotency key before calling payment an exactly-once effect.",
      "stages": [
        "Receive",
        "Crash point",
        "Effect"
      ],
      "scenarios": [
        {
          "label": "Record progress first",
          "steps": [
            "A consumer saves its progress before sending a notification.",
            "It crashes before sending and restarts after that record.",
            "This sequence can lose the notification when processing at most once."
          ]
        },
        {
          "label": "Do work first",
          "steps": [
            "The consumer sends the notification before saving progress.",
            "It crashes before committing progress, so the event is read again.",
            "Delivery is at least once in this example. Use an idempotent effect to avoid a repeat."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-049.webp",
          "alt": "Delivery guarantees (at-most, at-least, exactly-once), skill 49, Messaging."
        },
        "concept": {
          "src": "assets/concepts/skill-049.svg",
          "alt": "At-most-once can lose a message. At-least-once can deliver duplicates. Exactly-once guarantees apply within a defined boundary. Follow the stages: Receive, Crash point, Effect."
        },
        "example": {
          "src": "assets/examples/skill-049.svg",
          "alt": "Worked example comparison. Record progress first. This sequence can lose the notification when processing at most once. Do work first. Delivery is at least once in this example. Use an idempotent effect to avoid a repeat."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 53",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A53#gid=1620504331"
        },
        {
          "title": "Stripe · Idempotent requests",
          "url": "https://docs.stripe.com/api/idempotent_requests"
        },
        {
          "title": "Apache Kafka · Documentation",
          "url": "https://kafka.apache.org/documentation/"
        }
      ],
      "referenceFigures": [
        "patterns-idempotent-consumer"
      ]
    },
    {
      "id": "skill-050",
      "number": 50,
      "row": 54,
      "title": "Idempotency and deduplication",
      "category": "Messaging",
      "level": "Core",
      "question": "Will retrying an order create a second one?",
      "definition": "An idempotent operation has the same intended effect when repeated. Deduplication identifies work already seen.",
      "workedExample": "The client retries an order using key A17 after a timeout. The server returns the saved result instead of creating a second order.",
      "stages": [
        "Submit",
        "Lose reply",
        "Retry"
      ],
      "scenarios": [
        {
          "label": "Same idempotency key",
          "steps": [
            "The client submits the order with key K7. The server stores the order and result for K7.",
            "The response is lost before the client sees it.",
            "Retry K7 with the same payload. The server returns the saved result."
          ]
        },
        {
          "label": "Different key after timeout",
          "steps": [
            "The first order is stored with key K7 and the response is lost.",
            "The client retries with a new key K8.",
            "The server treats K8 as a new operation. Another order may be created."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-050.webp",
          "alt": "Idempotency and deduplication, skill 50, Messaging."
        },
        "concept": {
          "src": "assets/concepts/skill-050.svg",
          "alt": "An idempotent operation has the same intended effect when repeated. Deduplication identifies work already seen. Follow the stages: Submit, Lose reply, Retry."
        },
        "example": {
          "src": "assets/examples/skill-050.svg",
          "alt": "Worked example comparison. Same idempotency key. Retry K7 with the same payload. The server returns the saved result. Different key after timeout. The server treats K8 as a new operation. Another order may be created."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 54",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A54#gid=1620504331"
        },
        {
          "title": "Stripe · Idempotent requests",
          "url": "https://docs.stripe.com/api/idempotent_requests"
        }
      ],
      "referenceFigures": [
        "patterns-idempotent-consumer"
      ]
    },
    {
      "id": "skill-051",
      "number": 51,
      "row": 55,
      "title": "Dead letter queues and poison messages",
      "category": "Messaging",
      "level": "Core",
      "question": "How can a queue move on after one malformed job?",
      "definition": "A poison message keeps failing. A dead-letter queue holds failed messages for inspection after a retry limit.",
      "workedExample": "A malformed order fails three times. Move it aside so a worker can continue with valid orders.",
      "stages": [
        "Consume",
        "Retry policy",
        "Queue progress"
      ],
      "scenarios": [
        {
          "label": "Retry forever",
          "steps": [
            "Job J7 is missing a required field. The first try fails.",
            "The retry policy returns it to the queue without a limit.",
            "Repeated failures waste worker time and can delay valid jobs."
          ]
        },
        {
          "label": "Limited attempts and DLQ",
          "steps": [
            "The same malformed job fails each of three attempts.",
            "The broker moves it to a dead-letter queue under the retry policy.",
            "Workers continue other jobs. A responder can inspect J7 and correct the issue before replay."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-051.webp",
          "alt": "Dead letter queues and poison messages, skill 51, Messaging."
        },
        "concept": {
          "src": "assets/concepts/skill-051.svg",
          "alt": "A poison message keeps failing. A dead-letter queue holds failed messages for inspection after a retry limit. Follow the stages: Consume, Retry policy, Queue progress."
        },
        "example": {
          "src": "assets/examples/skill-051.svg",
          "alt": "Worked example comparison. Retry forever. Repeated failures waste worker time and can delay valid jobs. Limited attempts and DLQ. Workers continue other jobs. A responder can inspect J7 and correct the issue before replay."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 55",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A55#gid=1620504331"
        },
        {
          "title": "Amazon SQS · Dead-letter queues",
          "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-052",
      "number": 52,
      "row": 56,
      "title": "Event-driven architecture and event sourcing",
      "category": "Messaging",
      "level": "Advanced",
      "question": "What data is used to reconstruct an account?",
      "definition": "Event-driven systems react to messages about changes. Event sourcing stores the events as the main record and rebuilds state from them.",
      "workedExample": "Replay Deposit 50, Withdraw 20 to rebuild a balance of 30. An email notification after a normal database write is event-driven without event sourcing.",
      "stages": [
        "Change occurs",
        "Record choice",
        "Rebuild"
      ],
      "scenarios": [
        {
          "label": "Event-driven notifications",
          "steps": [
            "The account row changes from 50 to 30.",
            "The system saves balance 30, then publishes a withdrawal notification.",
            "Read the account row for balance. The notification transport is not the primary history."
          ]
        },
        {
          "label": "Event sourcing",
          "steps": [
            "The system records Deposit 50 and Withdraw 20 in the account event stream.",
            "It treats the ordered events as the source of truth.",
            "Replay the stream to get balance 30. A snapshot can shorten a long replay."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-052.webp",
          "alt": "Event-driven architecture and event sourcing, skill 52, Messaging."
        },
        "concept": {
          "src": "assets/concepts/skill-052.svg",
          "alt": "Event-driven systems react to messages about changes. Event sourcing stores the events as the main record and rebuilds state from them. Follow the stages: Change occurs, Record choice, Rebuild."
        },
        "example": {
          "src": "assets/examples/skill-052.svg",
          "alt": "Worked example comparison. Event-driven notifications. Read the account row for balance. The notification transport is not the primary history. Event sourcing. Replay the stream to get balance 30. A snapshot can shorten a long replay."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 56",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A56#gid=1620504331"
        },
        {
          "title": "Azure Architecture Center · Event sourcing",
          "url": "https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing"
        }
      ],
      "referenceFigures": [
        "wikimedia-events"
      ]
    },
    {
      "id": "skill-053",
      "number": 53,
      "row": 57,
      "title": "Monolith versus microservices",
      "category": "Architecture",
      "level": "Core",
      "question": "What does it take to release image processing?",
      "definition": "A monolith deploys features together. Microservices deploy parts independently and raise the cost of communication and operations.",
      "workedExample": "Start a small shop in one deployable application. Split the image pipeline if it later needs separate scaling and ownership.",
      "stages": [
        "Feature split",
        "Deploy",
        "Operate"
      ],
      "scenarios": [
        {
          "label": "Modular monolith",
          "steps": [
            "Checkout and image processing are modules in one application.",
            "A change in image processing requires deploying a new build of that application.",
            "Operations manage one release unit. The modules can still keep separate code boundaries."
          ]
        },
        {
          "label": "Separate image service",
          "steps": [
            "The image pipeline has its own process and API or queue contract.",
            "The image team deploys and scales its service independently.",
            "Checkout waits on a remote dependency or asynchronous result. Operators now manage more components."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-053.webp",
          "alt": "Monolith versus microservices, skill 53, Architecture."
        },
        "concept": {
          "src": "assets/concepts/skill-053.svg",
          "alt": "A monolith deploys features together. Microservices deploy parts independently and raise the cost of communication and operations. Follow the stages: Feature split, Deploy, Operate."
        },
        "example": {
          "src": "assets/examples/skill-053.svg",
          "alt": "Worked example comparison. Modular monolith. Operations manage one release unit. The modules can still keep separate code boundaries. Separate image service. Checkout waits on a remote dependency or asynchronous result. Operators now manage more components."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 57",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A57#gid=1620504331"
        },
        {
          "title": "Martin Fowler · Monolith first",
          "url": "https://martinfowler.com/bliki/MonolithFirst.html"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "patterns-monolith-structure",
        "patterns-microservices-structure"
      ]
    },
    {
      "id": "skill-054",
      "number": 54,
      "row": 58,
      "title": "Service boundaries and domain-driven design",
      "category": "Architecture",
      "level": "Advanced",
      "question": "Which service owns the stock rule?",
      "definition": "A service boundary should follow a business capability with its own rules and data ownership.",
      "workedExample": "Inventory owns stock counts. Payments owns charges. A checkout API asks each service for its part of the work.",
      "stages": [
        "Business rule",
        "Ownership",
        "Checkout path"
      ],
      "scenarios": [
        {
          "label": "Ownership in inventory",
          "steps": [
            "Only available stock may be reserved.",
            "Inventory owns stock counts and the operation reserve(item, quantity).",
            "Checkout requests a reservation. Payment does not change stock directly."
          ]
        },
        {
          "label": "Rule copied into checkout",
          "steps": [
            "Checkout keeps its own stock count and approval rule.",
            "Inventory and checkout read different versions during an update.",
            "Both may give different answers. Move the decision to the service that owns stock."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-054.webp",
          "alt": "Service boundaries and domain-driven design, skill 54, Architecture."
        },
        "concept": {
          "src": "assets/concepts/skill-054.svg",
          "alt": "A service boundary should follow a business capability with its own rules and data ownership. Follow the stages: Business rule, Ownership, Checkout path."
        },
        "example": {
          "src": "assets/examples/skill-054.svg",
          "alt": "Worked example comparison. Ownership in inventory. Checkout requests a reservation. Payment does not change stock directly. Rule copied into checkout. Both may give different answers. Move the decision to the service that owns stock."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 58",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A58#gid=1620504331"
        },
        {
          "title": "Microsoft · Domain-driven analysis",
          "url": "https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis"
        }
      ],
      "referenceFigures": [
        "patterns-decomposition-example"
      ]
    },
    {
      "id": "skill-055",
      "number": 55,
      "row": 59,
      "title": "API design (REST, GraphQL, gRPC)",
      "category": "Architecture",
      "level": "Core",
      "question": "Which contract does the caller use?",
      "definition": "REST uses resources and a uniform interface. GraphQL lets clients ask for fields from a schema. gRPC describes remote methods with typed contracts.",
      "workedExample": "A browser calls GET /books/7, a mobile GraphQL client asks for title only, and internal code calls GetBook through gRPC.",
      "stages": [
        "Caller need",
        "Call",
        "Result"
      ],
      "scenarios": [
        {
          "label": "REST resource",
          "steps": [
            "A browser wants book number 7 and expects a resource representation.",
            "It sends GET /books/7.",
            "The server returns the book data and an HTTP status."
          ]
        },
        {
          "label": "GraphQL fields",
          "steps": [
            "A mobile screen needs the title alone.",
            "It sends a query that selects book(id: 7) and title.",
            "The response has the requested field. Server work still depends on its resolvers."
          ]
        },
        {
          "label": "Typed gRPC call",
          "steps": [
            "An internal client wants a typed GetBook method.",
            "The client stub sends a request matching the service schema.",
            "The stub decodes the typed reply and reports the call status."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-055.webp",
          "alt": "API design (REST, GraphQL, gRPC), skill 55, Architecture."
        },
        "concept": {
          "src": "assets/concepts/skill-055.svg",
          "alt": "REST uses resources and a uniform interface. GraphQL lets clients ask for fields from a schema. gRPC describes remote methods with typed contracts. Follow the stages: Caller need, Call, Result."
        },
        "example": {
          "src": "assets/examples/skill-055.svg",
          "alt": "Worked example comparison. REST resource. The server returns the book data and an HTTP status. GraphQL fields. The response has the requested field. Server work still depends on its resolvers. Typed gRPC call. The stub decodes the typed reply and reports the call status."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 59",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A59#gid=1620504331"
        },
        {
          "title": "GraphQL · Learn",
          "url": "https://graphql.org/learn/"
        },
        {
          "title": "gRPC · Core concepts",
          "url": "https://grpc.io/docs/what-is-grpc/core-concepts/"
        },
        {
          "title": "Fielding · REST architectural style",
          "url": "https://www.ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm"
        }
      ],
      "referenceFigures": [
        "grpc-client-server",
        "rabbit-rpc-diagram"
      ]
    },
    {
      "id": "skill-056",
      "number": 56,
      "row": 60,
      "title": "API gateway and backend for frontend",
      "category": "Architecture",
      "level": "Core",
      "question": "Where should shared checks and mobile response shaping live?",
      "definition": "A gateway handles shared entry policies. A backend for frontend shapes data for one type of client.",
      "workedExample": "The gateway checks tokens. A mobile backend combines book and author details into one short response.",
      "stages": [
        "Receive",
        "Shared check",
        "Client response"
      ],
      "scenarios": [
        {
          "label": "Gateway only",
          "steps": [
            "The client asks for a book and its author.",
            "The gateway checks policy and routes calls to the book and author APIs.",
            "The mobile client combines the payloads if the APIs return them separately."
          ]
        },
        {
          "label": "Gateway with mobile BFF",
          "steps": [
            "Mobile asks for its book details screen.",
            "The gateway applies the shared access policy. The mobile BFF fetches book and author details.",
            "The BFF returns one payload containing the fields needed by that screen."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-056.webp",
          "alt": "API gateway and backend for frontend, skill 56, Architecture."
        },
        "concept": {
          "src": "assets/concepts/skill-056.svg",
          "alt": "A gateway handles shared entry policies. A backend for frontend shapes data for one type of client. Follow the stages: Receive, Shared check, Client response."
        },
        "example": {
          "src": "assets/examples/skill-056.svg",
          "alt": "Worked example comparison. Gateway only. The mobile client combines the payloads if the APIs return them separately. Gateway with mobile BFF. The BFF returns one payload containing the fields needed by that screen."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 60",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A60#gid=1620504331"
        },
        {
          "title": "Azure Architecture Center · Gateway routing",
          "url": "https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-routing"
        },
        {
          "title": "Azure Architecture Center · Backends for frontends",
          "url": "https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends"
        }
      ],
      "referenceFigures": [
        "patterns-bff-pattern"
      ]
    },
    {
      "id": "skill-057",
      "number": 57,
      "row": 61,
      "title": "Service discovery and service mesh",
      "category": "Architecture",
      "level": "Advanced",
      "question": "What happens when a new inventory replica starts?",
      "definition": "Service discovery finds current service instances. A service mesh can apply traffic rules and observability across services.",
      "workedExample": "A new inventory instance gets an address. Discovery exposes it to callers, and the mesh can record request latency.",
      "stages": [
        "Instance change",
        "Discover route",
        "Traffic behavior"
      ],
      "scenarios": [
        {
          "label": "Discovery only",
          "steps": [
            "A new inventory instance registers when ready.",
            "Discovery makes the new instance address available to callers.",
            "A caller can choose that instance. No mesh-level metrics are assumed in this example."
          ]
        },
        {
          "label": "Discovery plus service mesh",
          "steps": [
            "The same instance becomes discoverable.",
            "The mesh receives the endpoint and its traffic policy.",
            "The mesh can route to the new instance and measure the request latency."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-057.webp",
          "alt": "Service discovery and service mesh, skill 57, Architecture."
        },
        "concept": {
          "src": "assets/concepts/skill-057.svg",
          "alt": "Service discovery finds current service instances. A service mesh can apply traffic rules and observability across services. Follow the stages: Instance change, Discover route, Traffic behavior."
        },
        "example": {
          "src": "assets/examples/skill-057.svg",
          "alt": "Worked example comparison. Discovery only. A caller can choose that instance. No mesh-level metrics are assumed in this example. Discovery plus service mesh. The mesh can route to the new instance and measure the request latency."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 61",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A61#gid=1620504331"
        },
        {
          "title": "Kubernetes · Service discovery",
          "url": "https://kubernetes.io/docs/concepts/services-networking/service/#discovering-services"
        },
        {
          "title": "Istio · What is a service mesh?",
          "url": "https://istio.io/latest/about/service-mesh/"
        }
      ],
      "referenceFigures": [
        "pod-networking",
        "kube-components"
      ]
    },
    {
      "id": "skill-058",
      "number": 58,
      "row": 62,
      "title": "Stateless services and externalised state",
      "category": "Architecture",
      "level": "Core",
      "question": "Can another API server take over the next request?",
      "definition": "A stateless server can handle a new request without relying on memory from an earlier one. Long-lived state lives somewhere shared or is carried by the request.",
      "workedExample": "Switch a request from A to B. B can load the shopping cart from shared storage using the cart ID.",
      "stages": [
        "First request",
        "Server switch",
        "Second request"
      ],
      "scenarios": [
        {
          "label": "Server memory only",
          "steps": [
            "Server A creates a draft and keeps it only in process memory.",
            "A load balancer sends the next edit to B.",
            "B lacks the draft and cannot continue the edit."
          ]
        },
        {
          "label": "Shared draft data",
          "steps": [
            "Server A writes the draft to shared storage and returns its ID.",
            "Server B receives the next edit with that ID.",
            "B loads the draft and applies the edit. Both servers use the same saved data."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-058.webp",
          "alt": "Stateless services and externalised state, skill 58, Architecture."
        },
        "concept": {
          "src": "assets/concepts/skill-058.svg",
          "alt": "A stateless server can handle a new request without relying on memory from an earlier one. Long-lived state lives somewhere shared or is carried by the request. Follow the stages: First request, Server switch, Second request."
        },
        "example": {
          "src": "assets/examples/skill-058.svg",
          "alt": "Worked example comparison. Server memory only. B lacks the draft and cannot continue the edit. Shared draft data. B loads the draft and applies the edit. Both servers use the same saved data."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 62",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A62#gid=1620504331"
        },
        {
          "title": "The Twelve-Factor App · Stateless processes",
          "url": "https://www.12factor.net/processes"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-059",
      "number": 59,
      "row": 63,
      "title": "Read-heavy versus write-heavy design",
      "category": "Architecture",
      "level": "Core",
      "question": "Where does most of the work happen?",
      "definition": "Read-heavy systems spend more work on reads. Write-heavy systems need to accept and store many changes quickly.",
      "workedExample": "A catalog may read a title 100 times for each edit. Sensor ingestion may write thousands of new readings before anyone asks for a report.",
      "stages": [
        "Workload",
        "Main pressure",
        "Design response"
      ],
      "scenarios": [
        {
          "label": "Catalog with many reads",
          "steps": [
            "The catalog serves 100 reads per book edit.",
            "Repeated reads of unchanged titles dominate the workload.",
            "Cache popular catalog entries or add read capacity, and define how fresh prices must be."
          ]
        },
        {
          "label": "Sensor stream with many writes",
          "steps": [
            "Thousands of sensor readings arrive for every report query.",
            "Frequent inserts dominate the workload.",
            "Batch inserts or partition by a suitable key. Avoid extra indexes that add write work without useful queries."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-059.webp",
          "alt": "Read-heavy versus write-heavy design, skill 59, Architecture."
        },
        "concept": {
          "src": "assets/concepts/skill-059.svg",
          "alt": "Read-heavy systems spend more work on reads. Write-heavy systems need to accept and store many changes quickly. Follow the stages: Workload, Main pressure, Design response."
        },
        "example": {
          "src": "assets/examples/skill-059.svg",
          "alt": "Worked example comparison. Catalog with many reads. Cache popular catalog entries or add read capacity, and define how fresh prices must be. Sensor stream with many writes. Batch inserts or partition by a suitable key. Avoid extra indexes that add write work without useful queries."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 63",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A63#gid=1620504331"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "patterns-cqrs-architecture"
      ]
    },
    {
      "id": "skill-060",
      "number": 60,
      "row": 64,
      "title": "Fan-out on read versus fan-out on write",
      "category": "Architecture",
      "level": "Advanced",
      "question": "Who pays for a large fan-out?",
      "definition": "Fan-out on write prepares results for readers in advance. Fan-out on read gathers the results when a reader asks.",
      "workedExample": "An ordinary account can push posts to 90 feeds. A celebrity account with millions of followers can be merged into feeds when followers open them.",
      "stages": [
        "Post",
        "Store feeds",
        "Read timeline"
      ],
      "scenarios": [
        {
          "label": "Fan-out on write",
          "steps": [
            "A creator with 90 followers posts once.",
            "Write one feed entry per follower, assuming a fully precomputed feed.",
            "Readers load their prepared timelines. The post created 90 feed updates."
          ]
        },
        {
          "label": "Fan-out on read",
          "steps": [
            "A creator with one million followers posts once.",
            "Save one post and avoid immediate writes to a million timelines.",
            "When a follower opens their feed, the reader must fetch and merge that creator's latest posts."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-060.webp",
          "alt": "Fan-out on read versus fan-out on write, skill 60, Architecture."
        },
        "concept": {
          "src": "assets/concepts/skill-060.svg",
          "alt": "Fan-out on write prepares results for readers in advance. Fan-out on read gathers the results when a reader asks. Follow the stages: Post, Store feeds, Read timeline."
        },
        "example": {
          "src": "assets/examples/skill-060.svg",
          "alt": "Worked example comparison. Fan-out on write. Readers load their prepared timelines. The post created 90 feed updates. Fan-out on read. When a follower opens their feed, the reader must fetch and merge that creator's latest posts."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 64",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A64#gid=1620504331"
        },
        {
          "title": "Slack Engineering · Real-time Messaging",
          "url": "https://slack.engineering/real-time-messaging/"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "rabbit-fanout"
      ]
    },
    {
      "id": "skill-061",
      "number": 61,
      "row": 65,
      "title": "Multi-region and geo-distribution",
      "category": "Architecture",
      "level": "Advanced",
      "question": "Can every region accept writes to the same order?",
      "definition": "Multi-region design spreads services and data across locations. Latency, failover, and conflicting updates depend on how writes are coordinated.",
      "workedExample": "A reader reaches a nearby replica in Europe. A payment still goes to its home region to avoid concurrent conflicting writes.",
      "stages": [
        "User request",
        "Coordination",
        "Failover tradeoff"
      ],
      "scenarios": [
        {
          "label": "Home region writes",
          "steps": [
            "A user reaches a nearby European API but the order belongs to another home region.",
            "The European API sends the write to the order's home leader.",
            "One write authority simplifies conflicts. Distance adds time, and leader loss needs a failover plan."
          ]
        },
        {
          "label": "Two writing regions",
          "steps": [
            "Each region accepts an edit to the order while links are healthy or split.",
            "Writes replicate and may disagree if made concurrently.",
            "A defined conflict rule or coordination protocol is needed to protect order rules."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-061.webp",
          "alt": "Multi-region and geo-distribution, skill 61, Architecture."
        },
        "concept": {
          "src": "assets/concepts/skill-061.svg",
          "alt": "Multi-region design spreads services and data across locations. Latency, failover, and conflicting updates depend on how writes are coordinated. Follow the stages: User request, Coordination, Failover tradeoff."
        },
        "example": {
          "src": "assets/examples/skill-061.svg",
          "alt": "Worked example comparison. Home region writes. One write authority simplifies conflicts. Distance adds time, and leader loss needs a failover plan. Two writing regions. A defined conflict rule or coordination protocol is needed to protect order rules."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 65",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A65#gid=1620504331"
        },
        {
          "title": "Amazon · Dynamo paper",
          "url": "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf"
        },
        {
          "title": "Designing Data-Intensive Applications · Replication",
          "url": "https://dataintensive.net/"
        }
      ],
      "referenceFigures": [
        "patterns-geode-pattern"
      ]
    },
    {
      "id": "skill-062",
      "number": 62,
      "row": 66,
      "title": "Lambda and Kappa architectures",
      "category": "Architecture",
      "level": "Advanced",
      "question": "How can a dashboard rebuild historical totals?",
      "definition": "Lambda architecture combines batch and speed paths. Kappa uses an event stream and replays it to rebuild results.",
      "workedExample": "A dashboard can combine a daily batch with new events, or compute both from a retained stream when replay is practical.",
      "stages": [
        "Input",
        "Rebuild",
        "Live result"
      ],
      "scenarios": [
        {
          "label": "Lambda architecture",
          "steps": [
            "Keep raw events and compute a batch view each day.",
            "A separate stream path computes recent totals quickly.",
            "The dashboard merges the batch and live views without counting overlaps twice."
          ]
        },
        {
          "label": "Kappa architecture",
          "steps": [
            "Save events in a durable, retained stream.",
            "Run an updated stream job against the retained records to rebuild its output.",
            "Switch readers when the rebuilt view catches up. Retention must cover data needed for replay."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-062.webp",
          "alt": "Lambda and Kappa architectures, skill 62, Architecture."
        },
        "concept": {
          "src": "assets/concepts/skill-062.svg",
          "alt": "Lambda architecture combines batch and speed paths. Kappa uses an event stream and replays it to rebuild results. Follow the stages: Input, Rebuild, Live result."
        },
        "example": {
          "src": "assets/examples/skill-062.svg",
          "alt": "Worked example comparison. Lambda architecture. The dashboard merges the batch and live views without counting overlaps twice. Kappa architecture. Switch readers when the rebuilt view catches up. Retention must cover data needed for replay."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 66",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A66#gid=1620504331"
        },
        {
          "title": "Azure Architecture Center · Big data architectures",
          "url": "https://learn.microsoft.com/en-us/azure/architecture/data-guide/big-data/"
        }
      ],
      "referenceFigures": [
        "lambda-architecture"
      ]
    },
    {
      "id": "skill-063",
      "number": 63,
      "row": 67,
      "title": "Redundancy and failover",
      "category": "Reliability",
      "level": "Core",
      "question": "What keeps a recovered old leader from accepting writes?",
      "definition": "Redundancy gives a service another part that can do the same work. Failover moves the work when the first part fails.",
      "workedExample": "A standby database is promoted after the primary fails. Protect the system from both databases accepting writes as primary.",
      "stages": [
        "Detect",
        "Promote",
        "Prevent split brain"
      ],
      "scenarios": [
        {
          "label": "Promotion without fencing",
          "steps": [
            "Primary A stops responding to the failover system.",
            "Standby B starts accepting writes. A later returns and still thinks it is primary.",
            "Two leaders can accept different changes and corrupt assumptions."
          ]
        },
        {
          "label": "Promotion with fencing",
          "steps": [
            "The failover system detects A as unreachable.",
            "It ensures the old primary loses write authority before B serves as primary.",
            "A's writes are rejected when it returns. Investigate and rejoin it as a replica."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-063.webp",
          "alt": "Redundancy and failover, skill 63, Reliability."
        },
        "concept": {
          "src": "assets/concepts/skill-063.svg",
          "alt": "Redundancy gives a service another part that can do the same work. Failover moves the work when the first part fails. Follow the stages: Detect, Promote, Prevent split brain."
        },
        "example": {
          "src": "assets/examples/skill-063.svg",
          "alt": "Worked example comparison. Promotion without fencing. Two leaders can accept different changes and corrupt assumptions. Promotion with fencing. A's writes are rejected when it returns. Investigate and rejoin it as a replica."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 67",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A67#gid=1620504331"
        },
        {
          "title": "Ongaro and Ousterhout · Raft paper",
          "url": "https://raft.github.io/raft.pdf"
        },
        {
          "title": "Google · Site Reliability Engineering",
          "url": "https://sre.google/sre-book/table-of-contents/"
        }
      ],
      "referenceFigures": [
        "failover-cluster"
      ]
    },
    {
      "id": "skill-064",
      "number": 64,
      "row": 68,
      "title": "Circuit breakers, retries and exponential backoff",
      "category": "Reliability",
      "level": "Core",
      "question": "Do retries add pressure or reduce it?",
      "definition": "Retries can recover from temporary failures. Backoff waits longer, jitter spreads retries out, and a circuit breaker temporarily stops calls to a failing service.",
      "workedExample": "After repeated payment timeouts, wait before another try and reuse the order's idempotency key when retrying.",
      "stages": [
        "Failure",
        "Retry policy",
        "Next call"
      ],
      "scenarios": [
        {
          "label": "Immediate retries",
          "steps": [
            "The downstream service times out. 100 callers see the error together.",
            "All retry immediately after the timeout.",
            "Another burst reaches the service while it is struggling."
          ]
        },
        {
          "label": "Backoff and circuit breaker",
          "steps": [
            "The downstream service repeatedly times out.",
            "Callers use limited backoff with jitter. The breaker opens at its failure threshold.",
            "During the open period calls fail quickly. A small probe after cooldown tests recovery."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-064.webp",
          "alt": "Circuit breakers, retries and exponential backoff, skill 64, Reliability."
        },
        "concept": {
          "src": "assets/concepts/skill-064.svg",
          "alt": "Retries can recover from temporary failures. Backoff waits longer, jitter spreads retries out, and a circuit breaker temporarily stops calls to a failing service. Follow the stages: Failure, Retry policy, Next call."
        },
        "example": {
          "src": "assets/examples/skill-064.svg",
          "alt": "Worked example comparison. Immediate retries. Another burst reaches the service while it is struggling. Backoff and circuit breaker. During the open period calls fail quickly. A small probe after cooldown tests recovery."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 68",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A68#gid=1620504331"
        },
        {
          "title": "Martin Fowler · Circuit breaker",
          "url": "https://martinfowler.com/bliki/CircuitBreaker.html"
        },
        {
          "title": "Amazon Builders' Library · Timeouts, retries and backoff",
          "url": "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
        }
      ],
      "referenceFigures": [
        "patterns-circuit-breaker-states"
      ]
    },
    {
      "id": "skill-065",
      "number": 65,
      "row": 69,
      "title": "Timeouts and bulkheads",
      "category": "Reliability",
      "level": "Core",
      "question": "Can a slow upload use resources checkout needs?",
      "definition": "A timeout stops waiting after a limit. A bulkhead isolates resources so one failing part does not consume them all.",
      "workedExample": "Give image uploads and checkout separate worker pools. Slow uploads cannot use every checkout worker.",
      "stages": [
        "Shared demand",
        "Isolation",
        "Checkout path"
      ],
      "scenarios": [
        {
          "label": "Single worker pool",
          "steps": [
            "Slow uploads occupy 20 shared workers.",
            "Checkout joins the same queue and waits for a worker.",
            "Checkout may miss its deadline while uploads are slow."
          ]
        },
        {
          "label": "Separate pools and deadlines",
          "steps": [
            "Uploads and checkout each have a separate worker pool in this model.",
            "An upload deadline ends long waits and releases resources if cancellation propagates.",
            "Checkout still has available workers even while upload users wait."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-065.webp",
          "alt": "Timeouts and bulkheads, skill 65, Reliability."
        },
        "concept": {
          "src": "assets/concepts/skill-065.svg",
          "alt": "A timeout stops waiting after a limit. A bulkhead isolates resources so one failing part does not consume them all. Follow the stages: Shared demand, Isolation, Checkout path."
        },
        "example": {
          "src": "assets/examples/skill-065.svg",
          "alt": "Worked example comparison. Single worker pool. Checkout may miss its deadline while uploads are slow. Separate pools and deadlines. Checkout still has available workers even while upload users wait."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 69",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A69#gid=1620504331"
        },
        {
          "title": "Amazon Builders' Library · Timeouts, retries and backoff",
          "url": "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
        }
      ],
      "referenceFigures": [
        "patterns-bulkhead"
      ]
    },
    {
      "id": "skill-066",
      "number": 66,
      "row": 70,
      "title": "Rate limiting and throttling algorithms",
      "category": "Reliability",
      "level": "Core",
      "question": "How does a token bucket handle a burst?",
      "definition": "A rate limiter restricts how much work a caller can submit. A token bucket allows a burst up to its capacity and refills over time.",
      "workedExample": "A 3-token bucket accepts three requests at once. The next request waits or gets 429 until a token returns.",
      "stages": [
        "Start bucket",
        "Make requests",
        "Refill"
      ],
      "scenarios": [
        {
          "label": "Four arrivals at once",
          "steps": [
            "Start with 3 tokens. Each request costs 1 token.",
            "The first three requests spend all 3. The fourth sees an empty bucket.",
            "The fourth gets HTTP 429 under this policy."
          ]
        },
        {
          "label": "Fourth arrival after refill",
          "steps": [
            "Start with 3 tokens and refill at 1 token/s.",
            "Three requests arrive at time zero. The fourth arrives at one second.",
            "The new token pays for the fourth request."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-066.webp",
          "alt": "Rate limiting and throttling algorithms, skill 66, Reliability."
        },
        "concept": {
          "src": "assets/concepts/skill-066.svg",
          "alt": "A rate limiter restricts how much work a caller can submit. A token bucket allows a burst up to its capacity and refills over time. Follow the stages: Start bucket, Make requests, Refill."
        },
        "example": {
          "src": "assets/examples/skill-066.svg",
          "alt": "Worked example comparison. Four arrivals at once. The fourth gets HTTP 429 under this policy. Fourth arrival after refill. The new token pays for the fourth request."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 70",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A70#gid=1620504331"
        },
        {
          "title": "RFC 2697 · Token bucket metering",
          "url": "https://www.rfc-editor.org/rfc/rfc2697"
        }
      ],
      "referenceFigures": [
        "token-bucket"
      ]
    },
    {
      "id": "skill-067",
      "number": 67,
      "row": 71,
      "title": "Graceful degradation and load shedding",
      "category": "Reliability",
      "level": "Advanced",
      "question": "What does the catalog do during overload?",
      "definition": "Graceful degradation keeps a useful reduced service. Load shedding rejects some work to protect remaining capacity.",
      "workedExample": "During a surge, show the basic book list without recommendations and turn away extra expensive reports.",
      "stages": [
        "Surge",
        "Protect capacity",
        "User experience"
      ],
      "scenarios": [
        {
          "label": "Degrade recommendations",
          "steps": [
            "A spike makes recommendations too costly for every page.",
            "Turn off recommendations with a feature switch.",
            "Visitors still see basic lists. The system does less work for each visit."
          ]
        },
        {
          "label": "Shed costly reports",
          "steps": [
            "Requests exceed capacity even after reducing optional work.",
            "Reject new expensive reports beyond a limit and return a retry signal.",
            "Reports wait or fail for some users. Capacity stays available for basic browsing."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-067.webp",
          "alt": "Graceful degradation and load shedding, skill 67, Reliability."
        },
        "concept": {
          "src": "assets/concepts/skill-067.svg",
          "alt": "Graceful degradation keeps a useful reduced service. Load shedding rejects some work to protect remaining capacity. Follow the stages: Surge, Protect capacity, User experience."
        },
        "example": {
          "src": "assets/examples/skill-067.svg",
          "alt": "Worked example comparison. Degrade recommendations. Visitors still see basic lists. The system does less work for each visit. Shed costly reports. Reports wait or fail for some users. Capacity stays available for basic browsing."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 71",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A71#gid=1620504331"
        },
        {
          "title": "Google SRE · Handling overload",
          "url": "https://sre.google/sre-book/handling-overload/"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-068",
      "number": 68,
      "row": 72,
      "title": "Backpressure",
      "category": "Reliability",
      "level": "Advanced",
      "question": "What happens when a producer sends faster than a worker can consume?",
      "definition": "Backpressure tells a faster producer to slow down when a consumer cannot keep up.",
      "workedExample": "A queue reaches 90% full. The importer pauses new batches while workers finish what is already queued.",
      "stages": [
        "Flow",
        "Queue pressure",
        "Response"
      ],
      "scenarios": [
        {
          "label": "Unbounded intake",
          "steps": [
            "Producer adds 120 jobs/minute. Workers complete 80 jobs/minute.",
            "Backlog grows by 40 jobs per minute.",
            "Waiting and queue size continue to rise under sustained load."
          ]
        },
        {
          "label": "Slow the producer",
          "steps": [
            "Same producer and consumer rates. Queue hits a high watermark.",
            "Pause or reduce intake below 80 jobs/minute until the backlog drains.",
            "Resume gradually near a safe rate and limit the queue size."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-068.webp",
          "alt": "Backpressure, skill 68, Reliability."
        },
        "concept": {
          "src": "assets/concepts/skill-068.svg",
          "alt": "Backpressure tells a faster producer to slow down when a consumer cannot keep up. Follow the stages: Flow, Queue pressure, Response."
        },
        "example": {
          "src": "assets/examples/skill-068.svg",
          "alt": "Worked example comparison. Unbounded intake. Waiting and queue size continue to rise under sustained load. Slow the producer. Resume gradually near a safe rate and limit the queue size."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 72",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A72#gid=1620504331"
        },
        {
          "title": "Reactive Streams · Specification",
          "url": "https://www.reactive-streams.org/"
        },
        {
          "title": "Google SRE · Handling overload",
          "url": "https://sre.google/sre-book/handling-overload/"
        }
      ],
      "referenceFigures": [
        "patterns-backpressure"
      ]
    },
    {
      "id": "skill-069",
      "number": 69,
      "row": 73,
      "title": "Disaster recovery, RTO and RPO",
      "category": "Reliability",
      "level": "Advanced",
      "question": "Does a restore meet both recovery targets?",
      "definition": "RTO is the target time to restore service. RPO is the maximum targeted gap in recovered data measured in time.",
      "workedExample": "If RTO is 30 minutes and RPO is 5 minutes, rehearse restoring within 30 minutes using data at most 5 minutes behind.",
      "stages": [
        "Set targets",
        "Restore",
        "Compare"
      ],
      "scenarios": [
        {
          "label": "Within RTO and RPO",
          "steps": [
            "Target restore time is 30 min and target maximum data gap is 5 min.",
            "The service is back in 25 min. Recovered data is 3 min behind the outage.",
            "Both targets are met in this rehearsal."
          ]
        },
        {
          "label": "Within RTO, missed RPO",
          "steps": [
            "Targets remain 30 min to restore and 5 min for data gap.",
            "The service returns in 25 min from a backup 12 min behind.",
            "RTO passes and RPO misses by 7 min."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-069.webp",
          "alt": "Disaster recovery, RTO and RPO, skill 69, Reliability."
        },
        "concept": {
          "src": "assets/concepts/skill-069.svg",
          "alt": "RTO is the target time to restore service. RPO is the maximum targeted gap in recovered data measured in time. Follow the stages: Set targets, Restore, Compare."
        },
        "example": {
          "src": "assets/examples/skill-069.svg",
          "alt": "Worked example comparison. Within RTO and RPO. Both targets are met in this rehearsal. Within RTO, missed RPO. RTO passes and RPO misses by 7 min."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 73",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A73#gid=1620504331"
        },
        {
          "title": "AWS Well-Architected · Disaster recovery",
          "url": "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html"
        }
      ],
      "referenceFigures": [
        "recovery-objectives"
      ]
    },
    {
      "id": "skill-070",
      "number": 70,
      "row": 74,
      "title": "Chaos engineering",
      "category": "Reliability",
      "level": "Advanced",
      "question": "Does redundancy work during a controlled loss?",
      "definition": "Chaos engineering tests a failure hypothesis with a controlled experiment and measures recovery.",
      "workedExample": "In a test environment, stop one API instance. Check whether error rate returns to normal within the expected time.",
      "stages": [
        "Hypothesis",
        "Experiment",
        "Measure"
      ],
      "scenarios": [
        {
          "label": "Hypothesis holds",
          "steps": [
            "With one API offline, errors should return to baseline within 10 seconds.",
            "Stop one test instance while sending a controlled test load.",
            "Health routing returns errors to baseline in 6 seconds. Record the result and restore the instance."
          ]
        },
        {
          "label": "Hypothesis fails",
          "steps": [
            "Test the same 10-second recovery target.",
            "Stop one instance while the other instance is near capacity.",
            "Errors are still high at 10 seconds. End the test at the stop condition and review capacity."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-070.webp",
          "alt": "Chaos engineering, skill 70, Reliability."
        },
        "concept": {
          "src": "assets/concepts/skill-070.svg",
          "alt": "Chaos engineering tests a failure hypothesis with a controlled experiment and measures recovery. Follow the stages: Hypothesis, Experiment, Measure."
        },
        "example": {
          "src": "assets/examples/skill-070.svg",
          "alt": "Worked example comparison. Hypothesis holds. Health routing returns errors to baseline in 6 seconds. Record the result and restore the instance. Hypothesis fails. Errors are still high at 10 seconds. End the test at the stop condition and review capacity."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 74",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A74#gid=1620504331"
        },
        {
          "title": "Principles of Chaos Engineering",
          "url": "https://principlesofchaos.org/"
        }
      ],
      "referenceFigures": [
        "patterns-chaos-engineering"
      ]
    },
    {
      "id": "skill-071",
      "number": 71,
      "row": 75,
      "title": "Logging, metrics and traces",
      "category": "Observability",
      "level": "Core",
      "question": "How do three signals explain a slow checkout?",
      "definition": "Logs record events, metrics summarize numbers over time, and traces follow one request through its parts.",
      "workedExample": "A latency graph rises at 10:00. A slow trace shows the database wait, and a related log explains the failing query.",
      "stages": [
        "Start with metrics",
        "Follow a trace",
        "Read related logs"
      ],
      "scenarios": [
        {
          "label": "Slow database call",
          "steps": [
            "Checkout p95 rises at 10:00.",
            "A slow trace spends most of its time in the database span.",
            "A log tied to that span reports a lock wait. Investigate the writer holding the lock."
          ]
        },
        {
          "label": "Slow downstream payment",
          "steps": [
            "Checkout p95 rises again at noon.",
            "A different trace points to an outgoing payment span.",
            "A log records a downstream timeout. The database took its usual time on that trace."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-071.webp",
          "alt": "Logging, metrics and traces, skill 71, Observability."
        },
        "concept": {
          "src": "assets/concepts/skill-071.svg",
          "alt": "Logs record events, metrics summarize numbers over time, and traces follow one request through its parts. Follow the stages: Start with metrics, Follow a trace, Read related logs."
        },
        "example": {
          "src": "assets/examples/skill-071.svg",
          "alt": "Worked example comparison. Slow database call. A log tied to that span reports a lock wait. Investigate the writer holding the lock. Slow downstream payment. A log records a downstream timeout. The database took its usual time on that trace."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 75",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A75#gid=1620504331"
        },
        {
          "title": "OpenTelemetry · Signals",
          "url": "https://opentelemetry.io/docs/concepts/signals/"
        }
      ],
      "referenceFigures": [
        "otel-context"
      ]
    },
    {
      "id": "skill-072",
      "number": 72,
      "row": 76,
      "title": "Distributed tracing and correlation IDs",
      "category": "Observability",
      "level": "Core",
      "question": "Can you follow checkout through inventory?",
      "definition": "A trace ID connects spans for one request. Carry the ID across service boundaries and include it in related logs.",
      "workedExample": "Checkout and inventory use trace ID 804. You can find both when debugging a failed reservation.",
      "stages": [
        "Start trace",
        "Pass context",
        "Find request"
      ],
      "scenarios": [
        {
          "label": "Context propagated",
          "steps": [
            "Checkout starts trace T804 and creates a span for reserving stock.",
            "The request carries the trace context. Inventory creates a child span with trace ID T804.",
            "Search the trace ID to see both service spans and correlated logs."
          ]
        },
        {
          "label": "Context dropped",
          "steps": [
            "Checkout starts trace T804.",
            "Inventory receives the call without its trace context and starts a different trace.",
            "The two traces do not join automatically. Follow other evidence to match the calls."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-072.webp",
          "alt": "Distributed tracing and correlation IDs, skill 72, Observability."
        },
        "concept": {
          "src": "assets/concepts/skill-072.svg",
          "alt": "A trace ID connects spans for one request. Carry the ID across service boundaries and include it in related logs. Follow the stages: Start trace, Pass context, Find request."
        },
        "example": {
          "src": "assets/examples/skill-072.svg",
          "alt": "Worked example comparison. Context propagated. Search the trace ID to see both service spans and correlated logs. Context dropped. The two traces do not join automatically. Follow other evidence to match the calls."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 76",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A76#gid=1620504331"
        },
        {
          "title": "W3C · Trace Context",
          "url": "https://www.w3.org/TR/trace-context/"
        },
        {
          "title": "OpenTelemetry · Signals",
          "url": "https://opentelemetry.io/docs/concepts/signals/"
        }
      ],
      "referenceFigures": [
        "otel-context"
      ]
    },
    {
      "id": "skill-073",
      "number": 73,
      "row": 77,
      "title": "SLIs, SLOs and error budgets",
      "category": "Observability",
      "level": "Advanced",
      "question": "How much error budget is left?",
      "definition": "An SLI is a measured signal, an SLO is its target, and an error budget is the allowed miss rate for the measurement window.",
      "workedExample": "A 99.9% success SLO over 100,000 eligible requests allows 100 unsuccessful requests in that window.",
      "stages": [
        "Set SLO",
        "Count failures",
        "Spend budget"
      ],
      "scenarios": [
        {
          "label": "40 failures",
          "steps": [
            "Target 99.9% success over 100,000 eligible requests.",
            "100 failures are allowed. Observe 40 failures.",
            "Success is 99.96%. 60 failures remain in the budget for this sample."
          ]
        },
        {
          "label": "160 failures",
          "steps": [
            "Keep the same target and denominator.",
            "Observe 160 failures, 60 beyond the budget of 100.",
            "Success is 99.84%. The sample missed the SLO."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-073.webp",
          "alt": "SLIs, SLOs and error budgets, skill 73, Observability."
        },
        "concept": {
          "src": "assets/concepts/skill-073.svg",
          "alt": "An SLI is a measured signal, an SLO is its target, and an error budget is the allowed miss rate for the measurement window. Follow the stages: Set SLO, Count failures, Spend budget."
        },
        "example": {
          "src": "assets/examples/skill-073.svg",
          "alt": "Worked example comparison. 40 failures. Success is 99.96%. 60 failures remain in the budget for this sample. 160 failures. Success is 99.84%. The sample missed the SLO."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 77",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A77#gid=1620504331"
        },
        {
          "title": "Google SRE Workbook · Alerting on SLOs",
          "url": "https://sre.google/workbook/alerting-on-slos/"
        },
        {
          "title": "Google SRE · Service level objectives",
          "url": "https://sre.google/sre-book/service-level-objectives/"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-074",
      "number": 74,
      "row": 78,
      "title": "Alerting and on-call design",
      "category": "Observability",
      "level": "Core",
      "question": "When does on-call need a page?",
      "definition": "An alert should tell a responder about a problem that needs action. An on-call plan says who responds and how.",
      "workedExample": "Page a person when failed checkout requests quickly consume the error budget. Send a normal ticket for a slow, low-risk trend.",
      "stages": [
        "Observe",
        "Evaluate burn",
        "Respond"
      ],
      "scenarios": [
        {
          "label": "Fast checkout failures",
          "steps": [
            "A checkout deployment causes enough failed requests to burn the SLO budget fast.",
            "The alert window confirms a sustained rapid burn under the paging policy.",
            "Page the checkout responder and include the failed signal and runbook."
          ]
        },
        {
          "label": "Slow sustained trend",
          "steps": [
            "Success still meets the SLO and a lower-priority trend needs investigation.",
            "The policy sees no urgent burn over its paging windows.",
            "Send a ticket to the owner so they can investigate during work hours."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-074.webp",
          "alt": "Alerting and on-call design, skill 74, Observability."
        },
        "concept": {
          "src": "assets/concepts/skill-074.svg",
          "alt": "An alert should tell a responder about a problem that needs action. An on-call plan says who responds and how. Follow the stages: Observe, Evaluate burn, Respond."
        },
        "example": {
          "src": "assets/examples/skill-074.svg",
          "alt": "Worked example comparison. Fast checkout failures. Page the checkout responder and include the failed signal and runbook. Slow sustained trend. Send a ticket to the owner so they can investigate during work hours."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 78",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A78#gid=1620504331"
        },
        {
          "title": "Google SRE Workbook · Alerting on SLOs",
          "url": "https://sre.google/workbook/alerting-on-slos/"
        }
      ],
      "referenceFigures": [
        "patterns-application-metrics"
      ]
    },
    {
      "id": "skill-075",
      "number": 75,
      "row": 79,
      "title": "Health checks and readiness probes",
      "category": "Observability",
      "level": "Core",
      "question": "Which probe removes traffic and which restarts the process?",
      "definition": "Readiness checks if a service can handle traffic. Liveness checks if it needs a restart. Startup probes can give a slow start time to finish.",
      "workedExample": "An API starts but cannot read its config yet. Readiness stays false so traffic waits while the process keeps running.",
      "stages": [
        "Service state",
        "Probe",
        "Platform decision"
      ],
      "scenarios": [
        {
          "label": "Not ready yet",
          "steps": [
            "The process is alive but its configuration has not loaded.",
            "Readiness fails while liveness stays healthy.",
            "The service receives no new Kubernetes service traffic while unready. It keeps running to finish startup."
          ]
        },
        {
          "label": "Process stuck",
          "steps": [
            "The already-started process stops responding to its liveness probe.",
            "The liveness failure reaches its configured threshold.",
            "Kubernetes can restart the container. Startup probes can delay liveness checks during boot."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-075.webp",
          "alt": "Health checks and readiness probes, skill 75, Observability."
        },
        "concept": {
          "src": "assets/concepts/skill-075.svg",
          "alt": "Readiness checks if a service can handle traffic. Liveness checks if it needs a restart. Startup probes can give a slow start time to finish. Follow the stages: Service state, Probe, Platform decision."
        },
        "example": {
          "src": "assets/examples/skill-075.svg",
          "alt": "Worked example comparison. Not ready yet. The service receives no new Kubernetes service traffic while unready. It keeps running to finish startup. Process stuck. Kubernetes can restart the container. Startup probes can delay liveness checks during boot."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 79",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A79#gid=1620504331"
        },
        {
          "title": "Kubernetes · Liveness, readiness and startup probes",
          "url": "https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/"
        }
      ],
      "referenceFigures": [
        "kube-components"
      ]
    },
    {
      "id": "skill-076",
      "number": 76,
      "row": 80,
      "title": "Authentication and authorisation at scale",
      "category": "Security",
      "level": "Core",
      "question": "Is the caller allowed to read this order?",
      "definition": "Authentication checks who the caller is. Authorization checks what that caller is allowed to do.",
      "workedExample": "Both Alice and Bob can sign in. Alice can read her own order, and the API denies Bob access to that order if he lacks permission.",
      "stages": [
        "Authenticate",
        "Authorize",
        "Reply"
      ],
      "scenarios": [
        {
          "label": "Order owner",
          "steps": [
            "Alice signs in and the server verifies her session.",
            "The order policy checks that Alice owns order 7.",
            "The server returns the order because the owner has permission."
          ]
        },
        {
          "label": "Another signed-in user",
          "steps": [
            "Bob signs in and his session is valid.",
            "The order belongs to Alice and Bob has no grant for it.",
            "The API denies access under its policy."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-076.webp",
          "alt": "Authentication and authorisation at scale, skill 76, Security."
        },
        "concept": {
          "src": "assets/concepts/skill-076.svg",
          "alt": "Authentication checks who the caller is. Authorization checks what that caller is allowed to do. Follow the stages: Authenticate, Authorize, Reply."
        },
        "example": {
          "src": "assets/examples/skill-076.svg",
          "alt": "Worked example comparison. Order owner. The server returns the order because the owner has permission. Another signed-in user. The API denies access under its policy."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 80",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A80#gid=1620504331"
        },
        {
          "title": "OWASP · Authorization Cheat Sheet",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
        },
        {
          "title": "OpenID Foundation · OpenID Connect Core",
          "url": "https://openid.net/specs/openid-connect-core-1_0.html"
        }
      ],
      "referenceFigures": [
        "patterns-api-gateway-structure"
      ]
    },
    {
      "id": "skill-077",
      "number": 77,
      "row": 81,
      "title": "OAuth2, OIDC and JWT in system design",
      "category": "Security",
      "level": "Core",
      "question": "When can the API trust a JWT access token?",
      "definition": "OAuth 2.0 delegates access. OpenID Connect adds an identity layer. JWT is a token format whose claims need validation.",
      "workedExample": "A service checks the token signature, issuer, audience and expiry before using it to decide access.",
      "stages": [
        "Receive",
        "Validate",
        "Apply policy"
      ],
      "scenarios": [
        {
          "label": "Right issuer and audience",
          "steps": [
            "The API gets an access token intended for its own audience.",
            "It verifies the approved algorithm, signature, issuer, audience and expiry.",
            "It then checks scopes and resource permissions before serving the request."
          ]
        },
        {
          "label": "Wrong audience",
          "steps": [
            "The token has a valid signature but targets a different API.",
            "The audience check fails, even if the user has a valid login elsewhere.",
            "The API rejects the token. OIDC identity tokens and OAuth access tokens have different roles."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-077.webp",
          "alt": "OAuth2, OIDC and JWT in system design, skill 77, Security."
        },
        "concept": {
          "src": "assets/concepts/skill-077.svg",
          "alt": "OAuth 2.0 delegates access. OpenID Connect adds an identity layer. JWT is a token format whose claims need validation. Follow the stages: Receive, Validate, Apply policy."
        },
        "example": {
          "src": "assets/examples/skill-077.svg",
          "alt": "Worked example comparison. Right issuer and audience. It then checks scopes and resource permissions before serving the request. Wrong audience. The API rejects the token. OIDC identity tokens and OAuth access tokens have different roles."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 81",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A81#gid=1620504331"
        },
        {
          "title": "IETF · JWT Best Current Practices",
          "url": "https://www.rfc-editor.org/rfc/rfc8725.html"
        },
        {
          "title": "OpenID Foundation · OpenID Connect Core",
          "url": "https://openid.net/specs/openid-connect-core-1_0.html"
        }
      ],
      "referenceFigures": [
        "oauth-pkce"
      ]
    },
    {
      "id": "skill-078",
      "number": 78,
      "row": 82,
      "title": "Encryption in transit and at rest",
      "category": "Security",
      "level": "Core",
      "question": "Which protection covers data in each place?",
      "definition": "Encryption in transit protects data while it moves. Encryption at rest protects stored data from access without the key.",
      "workedExample": "HTTPS protects a request to upload a report. Storage encryption protects the saved object when the storage key is kept separate.",
      "stages": [
        "Send",
        "Store",
        "Try to read"
      ],
      "scenarios": [
        {
          "label": "Transport encryption",
          "steps": [
            "Client sends a report over verified TLS.",
            "Traffic is encrypted on the connection. The server can read it after termination.",
            "Storage access still depends on the storage controls and whether at-rest encryption is enabled."
          ]
        },
        {
          "label": "At-rest encryption too",
          "steps": [
            "Client sends over verified TLS.",
            "The service stores encrypted report bytes. A disk copy alone contains ciphertext in this model.",
            "Decryption needs the right key. Authorized service access can still read the report."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-078.webp",
          "alt": "Encryption in transit and at rest, skill 78, Security."
        },
        "concept": {
          "src": "assets/concepts/skill-078.svg",
          "alt": "Encryption in transit protects data while it moves. Encryption at rest protects stored data from access without the key. Follow the stages: Send, Store, Try to read."
        },
        "example": {
          "src": "assets/examples/skill-078.svg",
          "alt": "Worked example comparison. Transport encryption. Storage access still depends on the storage controls and whether at-rest encryption is enabled. At-rest encryption too. Decryption needs the right key. Authorized service access can still read the report."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 82",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A82#gid=1620504331"
        },
        {
          "title": "Amazon S3 · Protecting data with encryption",
          "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html"
        },
        {
          "title": "High Performance Browser Networking · TLS",
          "url": "https://hpbn.co/transport-layer-security-tls/"
        }
      ],
      "referenceFigures": [
        "tls-handshake",
        "symmetric-key"
      ]
    },
    {
      "id": "skill-079",
      "number": 79,
      "row": 83,
      "title": "Secrets management",
      "category": "Security",
      "level": "Core",
      "question": "Can workers keep running during a password rotation?",
      "definition": "A secrets manager stores keys and passwords with restricted access and supports rotation.",
      "workedExample": "A worker reads a database password through its runtime identity. Rotate the password and let the worker fetch the replacement.",
      "stages": [
        "Read secret",
        "Rotate",
        "Reconnect"
      ],
      "scenarios": [
        {
          "label": "Fetch from manager",
          "steps": [
            "Worker uses a runtime identity to request the allowed password from a manager.",
            "Operator enables a new credential during a rotation window.",
            "Workers refresh to the new value before the old credential is revoked."
          ]
        },
        {
          "label": "Fixed credential at launch",
          "steps": [
            "The worker reads the credential only once at process start.",
            "Operator revokes that password without a refresh or restart plan.",
            "New database connections fail until workers load a valid credential."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-079.webp",
          "alt": "Secrets management, skill 79, Security."
        },
        "concept": {
          "src": "assets/concepts/skill-079.svg",
          "alt": "A secrets manager stores keys and passwords with restricted access and supports rotation. Follow the stages: Read secret, Rotate, Reconnect."
        },
        "example": {
          "src": "assets/examples/skill-079.svg",
          "alt": "Worked example comparison. Fetch from manager. Workers refresh to the new value before the old credential is revoked. Fixed credential at launch. New database connections fail until workers load a valid credential."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 83",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A83#gid=1620504331"
        },
        {
          "title": "OWASP · Secrets Management Cheat Sheet",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-080",
      "number": 80,
      "row": 84,
      "title": "DDoS protection and WAF",
      "category": "Security",
      "level": "Advanced",
      "question": "Which layer helps keep the service available?",
      "definition": "DDoS protection absorbs or rejects floods. A WAF applies rules to web requests near the application edge.",
      "workedExample": "During a traffic surge, an edge provider filters unwanted traffic while application limits protect a costly report endpoint.",
      "stages": [
        "Traffic symptom",
        "Defense",
        "Result"
      ],
      "scenarios": [
        {
          "label": "Large flood",
          "steps": [
            "Traffic arrives faster than the app's network link can carry.",
            "An upstream edge absorbs or filters traffic before it reaches that link.",
            "Legitimate traffic can still reach the service if the provider has enough capacity."
          ]
        },
        {
          "label": "Costly valid requests",
          "steps": [
            "A large volume of valid-looking report requests reaches the application.",
            "Use a WAF for applicable HTTP rules and application limits for expensive report work.",
            "The origin can preserve capacity for other features when reports exceed their share."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-080.webp",
          "alt": "DDoS protection and WAF, skill 80, Security."
        },
        "concept": {
          "src": "assets/concepts/skill-080.svg",
          "alt": "DDoS protection absorbs or rejects floods. A WAF applies rules to web requests near the application edge. Follow the stages: Traffic symptom, Defense, Result."
        },
        "example": {
          "src": "assets/examples/skill-080.svg",
          "alt": "Worked example comparison. Large flood. Legitimate traffic can still reach the service if the provider has enough capacity. Costly valid requests. The origin can preserve capacity for other features when reports exceed their share."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 84",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A84#gid=1620504331"
        },
        {
          "title": "Google SRE · Handling overload",
          "url": "https://sre.google/sre-book/handling-overload/"
        },
        {
          "title": "Cloudflare · What is a WAF?",
          "url": "https://www.cloudflare.com/learning/ddos/glossary/web-application-firewall-waf/"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-081",
      "number": 81,
      "row": 85,
      "title": "Data privacy, GDPR and DPDP in design",
      "category": "Security",
      "level": "Advanced",
      "question": "Which copies remain after a data deletion request?",
      "definition": "Privacy requirements affect which data is collected, how long it is kept, who can access it, and how it can be removed.",
      "workedExample": "Keep only the fields needed for an order. Add a documented deletion flow that reaches application stores and accounts for backup retention.",
      "stages": [
        "Collect",
        "Delete",
        "Check remaining copies"
      ],
      "scenarios": [
        {
          "label": "Track all stores",
          "steps": [
            "An order service records only the fields required for its workflow.",
            "A reviewed deletion process handles supported records, cache keys and related indexes.",
            "The team verifies the affected systems and records when backups age out under policy."
          ]
        },
        {
          "label": "Primary table only",
          "steps": [
            "A support tool deletes the record from the primary table.",
            "Search and cached copies are still present elsewhere.",
            "Complete the other approved steps and verify them before reporting the result."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-081.webp",
          "alt": "Data privacy, GDPR and DPDP in design, skill 81, Security."
        },
        "concept": {
          "src": "assets/concepts/skill-081.svg",
          "alt": "Privacy requirements affect which data is collected, how long it is kept, who can access it, and how it can be removed. Follow the stages: Collect, Delete, Check remaining copies."
        },
        "example": {
          "src": "assets/examples/skill-081.svg",
          "alt": "Worked example comparison. Track all stores. The team verifies the affected systems and records when backups age out under policy. Primary table only. Complete the other approved steps and verify them before reporting the result."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 85",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A85#gid=1620504331"
        },
        {
          "title": "NIST · Privacy Framework",
          "url": "https://www.nist.gov/privacy-framework"
        },
        {
          "title": "EUR-Lex · GDPR text",
          "url": "https://eur-lex.europa.eu/eli/reg/2016/679/oj"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-082",
      "number": 82,
      "row": 86,
      "title": "Capacity planning and load testing",
      "category": "Performance",
      "level": "Core",
      "question": "What rate can the system serve within its targets?",
      "definition": "Capacity planning estimates the resources needed for expected demand. A load test measures behavior as demand increases.",
      "workedExample": "Test 100, 200, then 300 requests per second. Watch latency and errors to find a useful operating limit.",
      "stages": [
        "Test rate",
        "Measure",
        "Decide"
      ],
      "scenarios": [
        {
          "label": "200 requests/s",
          "steps": [
            "The load test holds 200 requests/s after warmup.",
            "p95 is 180 ms and error rate is 0.1%. Targets are 250 ms and 1%.",
            "This test point passes. Test a range and leave room for traffic variation."
          ]
        },
        {
          "label": "300 requests/s",
          "steps": [
            "The same load test raises traffic to 300 requests/s.",
            "p95 is 420 ms and error rate is 2%.",
            "This test point misses both targets. Inspect the saturated resource before increasing the limit."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-082.webp",
          "alt": "Capacity planning and load testing, skill 82, Performance."
        },
        "concept": {
          "src": "assets/concepts/skill-082.svg",
          "alt": "Capacity planning estimates the resources needed for expected demand. A load test measures behavior as demand increases. Follow the stages: Test rate, Measure, Decide."
        },
        "example": {
          "src": "assets/examples/skill-082.svg",
          "alt": "Worked example comparison. 200 requests/s. This test point passes. Test a range and leave room for traffic variation. 300 requests/s. This test point misses both targets. Inspect the saturated resource before increasing the limit."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 86",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A86#gid=1620504331"
        },
        {
          "title": "Google SRE · Capacity planning",
          "url": "https://sre.google/sre-book/service-best-practices/#capacity-planning"
        },
        {
          "title": "Grafana k6 · Load testing",
          "url": "https://grafana.com/docs/k6/latest/testing-guides/load-testing-websites/"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-083",
      "number": 83,
      "row": 87,
      "title": "Connection management and keep-alive",
      "category": "Performance",
      "level": "Advanced",
      "question": "How many connection setups does one page need?",
      "definition": "A persistent connection can carry more than one request, saving repeated setup work.",
      "workedExample": "A browser requests HTML, CSS and an image from one origin. Reusing a connection can avoid two extra setups.",
      "stages": [
        "Page requests",
        "Connection policy",
        "Setup count"
      ],
      "scenarios": [
        {
          "label": "New connection each time",
          "steps": [
            "A page needs HTML, CSS and an image from one origin.",
            "Model three sequential requests with a fresh connection each time.",
            "The three requests cause three setups."
          ]
        },
        {
          "label": "Reuse one connection",
          "steps": [
            "The same origin serves the same three files.",
            "All three requests fit on one open connection in this case.",
            "The page pays for one setup. Connection reuse saves two in this example."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-083.webp",
          "alt": "Connection management and keep-alive, skill 83, Performance."
        },
        "concept": {
          "src": "assets/concepts/skill-083.svg",
          "alt": "A persistent connection can carry more than one request, saving repeated setup work. Follow the stages: Page requests, Connection policy, Setup count."
        },
        "example": {
          "src": "assets/examples/skill-083.svg",
          "alt": "Worked example comparison. New connection each time. The three requests cause three setups. Reuse one connection. The page pays for one setup. Connection reuse saves two in this example."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 87",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A87#gid=1620504331"
        },
        {
          "title": "RFC 9110 · HTTP Semantics",
          "url": "https://www.rfc-editor.org/rfc/rfc9110"
        }
      ],
      "referenceFigures": [
        "tls-handshake",
        "tcp-handshake"
      ]
    },
    {
      "id": "skill-084",
      "number": 84,
      "row": 88,
      "title": "Compression and payload optimisation",
      "category": "Performance",
      "level": "Core",
      "question": "When does compression help a response?",
      "definition": "Compression and smaller response bodies can reduce transfer size. CPU time and compatibility still matter.",
      "workedExample": "If a text payload falls from 100 KB to 25 KB, 75 KB less travels on the wire. Benchmark CPU cost as well.",
      "stages": [
        "Payload",
        "Encoding work",
        "Cost"
      ],
      "scenarios": [
        {
          "label": "100 KB compressible text",
          "steps": [
            "100 KB of text is ready to send.",
            "The chosen codec reduces it to 25 KB in this example.",
            "75 KB less crosses the network, at the cost of compression and decoding work."
          ]
        },
        {
          "label": "Already compressed picture",
          "steps": [
            "A 100 KB image was already encoded with a compressed image format.",
            "Another encoding pass shrinks it by only 1 KB in this example.",
            "The small transfer saving may not cover extra CPU time. Measure before enabling it."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-084.webp",
          "alt": "Compression and payload optimisation, skill 84, Performance."
        },
        "concept": {
          "src": "assets/concepts/skill-084.svg",
          "alt": "Compression and smaller response bodies can reduce transfer size. CPU time and compatibility still matter. Follow the stages: Payload, Encoding work, Cost."
        },
        "example": {
          "src": "assets/examples/skill-084.svg",
          "alt": "Worked example comparison. 100 KB compressible text. 75 KB less crosses the network, at the cost of compression and decoding work. Already compressed picture. The small transfer saving may not cover extra CPU time. Measure before enabling it."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 88",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A88#gid=1620504331"
        },
        {
          "title": "MDN · Content-Encoding",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Encoding"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-085",
      "number": 85,
      "row": 89,
      "title": "Batching and request coalescing",
      "category": "Performance",
      "level": "Advanced",
      "question": "Do requests ask for many keys or the same key?",
      "definition": "Batching groups several items in one call. Request coalescing groups overlapping requests for the same item.",
      "workedExample": "Fetch 20 book IDs in one batch. If three users ask for ID 7 while a read is already running, share that result.",
      "stages": [
        "Incoming work",
        "Grouping",
        "Downstream calls"
      ],
      "scenarios": [
        {
          "label": "Batch different IDs",
          "steps": [
            "One screen needs 20 distinct book IDs.",
            "Send one batch request with those 20 IDs.",
            "There is one network call. The backend still needs to read the 20 records."
          ]
        },
        {
          "label": "Coalesce the same ID",
          "steps": [
            "Three readers ask for book 7 at the same time.",
            "Share an in-flight lookup for key 7 until it completes.",
            "One backend read supplies three responses."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-085.webp",
          "alt": "Batching and request coalescing, skill 85, Performance."
        },
        "concept": {
          "src": "assets/concepts/skill-085.svg",
          "alt": "Batching groups several items in one call. Request coalescing groups overlapping requests for the same item. Follow the stages: Incoming work, Grouping, Downstream calls."
        },
        "example": {
          "src": "assets/examples/skill-085.svg",
          "alt": "Worked example comparison. Batch different IDs. There is one network call. The backend still needs to read the 20 records. Coalesce the same ID. One backend read supplies three responses."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 89",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A89#gid=1620504331"
        },
        {
          "title": "Go · singleflight package",
          "url": "https://pkg.go.dev/golang.org/x/sync/singleflight"
        },
        {
          "title": "Discord Engineering · How Discord Stores Trillions of Messages",
          "url": "https://discord.com/blog/how-discord-stores-trillions-of-messages"
        }
      ],
      "referenceFigures": [
        "patterns-request-batching"
      ]
    },
    {
      "id": "skill-086",
      "number": 86,
      "row": 90,
      "title": "Database query optimisation at scale",
      "category": "Performance",
      "level": "Core",
      "question": "How do you tell if a query change helped?",
      "definition": "Database tuning starts by measuring the slow query and inspecting its execution plan.",
      "workedExample": "A report scans 1 million rows to find today's orders. Check an index on the time column and compare the plan and time again.",
      "stages": [
        "Measure baseline",
        "Change one thing",
        "Compare"
      ],
      "scenarios": [
        {
          "label": "Selective time filter",
          "steps": [
            "A test query scans 1 million orders to find 1,000 recent rows.",
            "Add a matching index and inspect EXPLAIN ANALYZE on a safe test dataset.",
            "Compare plan, rows read and elapsed time. A selective index scan may read much less."
          ]
        },
        {
          "label": "Most rows match",
          "steps": [
            "A report now reads most of the 1 million rows.",
            "Compare the planner's sequential scan with alternatives on the same data.",
            "A sequential scan can be faster than many indexed row lookups for this query."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-086.webp",
          "alt": "Database query optimisation at scale, skill 86, Performance."
        },
        "concept": {
          "src": "assets/concepts/skill-086.svg",
          "alt": "Database tuning starts by measuring the slow query and inspecting its execution plan. Follow the stages: Measure baseline, Change one thing, Compare."
        },
        "example": {
          "src": "assets/examples/skill-086.svg",
          "alt": "Worked example comparison. Selective time filter. Compare plan, rows read and elapsed time. A selective index scan may read much less. Most rows match. A sequential scan can be faster than many indexed row lookups for this query."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 90",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A90#gid=1620504331"
        },
        {
          "title": "PostgreSQL · Using EXPLAIN",
          "url": "https://www.postgresql.org/docs/current/using-explain.html"
        },
        {
          "title": "PostgreSQL · Indexes",
          "url": "https://www.postgresql.org/docs/current/indexes.html"
        }
      ],
      "referenceFigures": [
        "btree"
      ]
    },
    {
      "id": "skill-087",
      "number": 87,
      "row": 91,
      "title": "SOLID principles",
      "category": "Low Level Design",
      "level": "Core",
      "question": "Does changing the fee require editing gate logic?",
      "definition": "SOLID principles help classes change with less impact on other code. For example, a class should have a clear reason to change.",
      "workedExample": "Separate parking fees from gate control. Changing the fee schedule leaves the gate logic alone.",
      "stages": [
        "Structure",
        "New requirement",
        "Change surface"
      ],
      "scenarios": [
        {
          "label": "Gate calculates fees",
          "steps": [
            "One Gate class opens the barrier and computes parking fees.",
            "The business adds a weekend pricing rule.",
            "Gate must change and needs fee tests as well as barrier control tests."
          ]
        },
        {
          "label": "Separate pricing policy",
          "steps": [
            "Gate asks a PricingPolicy for the fee.",
            "Add weekend pricing behind that boundary.",
            "Change or replace the pricing policy. Gate logic can keep the existing contract."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-087.webp",
          "alt": "SOLID principles, skill 87, Low Level Design."
        },
        "concept": {
          "src": "assets/concepts/skill-087.svg",
          "alt": "SOLID principles help classes change with less impact on other code. For example, a class should have a clear reason to change. Follow the stages: Structure, New requirement, Change surface."
        },
        "example": {
          "src": "assets/examples/skill-087.svg",
          "alt": "Worked example comparison. Gate calculates fees. Gate must change and needs fee tests as well as barrier control tests. Separate pricing policy. Change or replace the pricing policy. Gate logic can keep the existing contract."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 91",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A91#gid=1620504331"
        },
        {
          "title": "Robert C. Martin · Design principles and patterns",
          "url": "https://web.archive.org/web/20150906130600/http://www.objectmentor.com/resources/articles/Principles_and_Patterns.pdf"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-088",
      "number": 88,
      "row": 92,
      "title": "Creational patterns (factory, builder, singleton)",
      "category": "Low Level Design",
      "level": "Core",
      "question": "Is the caller choosing an object or assembling one?",
      "definition": "Factories choose and create objects. Builders assemble objects in steps. Singletons give one shared instance in a defined scope.",
      "workedExample": "A vehicle factory returns a Bike or Car from the type. Use a builder when setting many optional vehicle details.",
      "stages": [
        "Request",
        "Creation pattern",
        "Result"
      ],
      "scenarios": [
        {
          "label": "Factory chooses a vehicle",
          "steps": [
            "Input says the driver has a bike.",
            "VehicleFactory creates a Bike that meets the Vehicle interface.",
            "Caller uses a Vehicle without selecting its concrete class."
          ]
        },
        {
          "label": "Builder assembles settings",
          "steps": [
            "A vehicle needs a plate, optional dimensions and a charging flag.",
            "Build up those options and validate them when building.",
            "The result is one valid VehicleConfig. The caller avoids a long argument list."
          ]
        },
        {
          "label": "Shared instance in a scope",
          "steps": [
            "A program needs one configuration service per app process.",
            "A container creates one instance in that scope and injects it.",
            "Two objects use that instance. Another process has its own."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-088.webp",
          "alt": "Creational patterns (factory, builder, singleton), skill 88, Low Level Design."
        },
        "concept": {
          "src": "assets/concepts/skill-088.svg",
          "alt": "Factories choose and create objects. Builders assemble objects in steps. Singletons give one shared instance in a defined scope. Follow the stages: Request, Creation pattern, Result."
        },
        "example": {
          "src": "assets/examples/skill-088.svg",
          "alt": "Worked example comparison. Factory chooses a vehicle. Caller uses a Vehicle without selecting its concrete class. Builder assembles settings. The result is one valid VehicleConfig. The caller avoids a long argument list. Shared instance in a scope. Two objects use that instance. Another process has its own."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 92",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A92#gid=1620504331"
        },
        {
          "title": "Refactoring.Guru · Design patterns catalog",
          "url": "https://refactoring.guru/design-patterns/catalog"
        }
      ],
      "referenceFigures": [
        "factory-method",
        "singleton"
      ]
    },
    {
      "id": "skill-089",
      "number": 89,
      "row": 93,
      "title": "Structural patterns (adapter, decorator, facade)",
      "category": "Low Level Design",
      "level": "Core",
      "question": "How does the caller gain a simpler or compatible interface?",
      "definition": "Adapters translate an interface. Decorators add behavior around an object. Facades give a simpler interface to a subsystem.",
      "workedExample": "Wrap a payment provider with an adapter so checkout can call charge(amount) even when providers use different APIs.",
      "stages": [
        "Existing pieces",
        "Wrap",
        "Caller's view"
      ],
      "scenarios": [
        {
          "label": "Adapter",
          "steps": [
            "Checkout calls charge(amount). The provider expects makePayment(total).",
            "An adapter translates the call, units and result.",
            "Checkout keeps its charge interface while the provider uses makePayment."
          ]
        },
        {
          "label": "Decorator",
          "steps": [
            "Checkout already has a working payment implementation.",
            "Wrap it with a decorator that records duration around charge.",
            "Callers still use the charge interface and get both payment and timing behavior."
          ]
        },
        {
          "label": "Facade",
          "steps": [
            "Reserving a spot takes lookups, policy checks and a ticket write.",
            "A ParkingFacade offers one reserve call and coordinates the parts.",
            "Clients use the simpler operation without calling each subsystem themselves."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-089.webp",
          "alt": "Structural patterns (adapter, decorator, facade), skill 89, Low Level Design."
        },
        "concept": {
          "src": "assets/concepts/skill-089.svg",
          "alt": "Adapters translate an interface. Decorators add behavior around an object. Facades give a simpler interface to a subsystem. Follow the stages: Existing pieces, Wrap, Caller's view."
        },
        "example": {
          "src": "assets/examples/skill-089.svg",
          "alt": "Worked example comparison. Adapter. Checkout keeps its charge interface while the provider uses makePayment. Decorator. Callers still use the charge interface and get both payment and timing behavior. Facade. Clients use the simpler operation without calling each subsystem themselves."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 93",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A93#gid=1620504331"
        },
        {
          "title": "Refactoring.Guru · Design patterns catalog",
          "url": "https://refactoring.guru/design-patterns/catalog"
        }
      ],
      "referenceFigures": [
        "adapter"
      ]
    },
    {
      "id": "skill-090",
      "number": 90,
      "row": 94,
      "title": "Behavioural patterns (strategy, observer, state)",
      "category": "Low Level Design",
      "level": "Core",
      "question": "Which behavior changes and who needs to hear about it?",
      "definition": "Strategy swaps an algorithm, observer informs subscribers about changes, and state changes behavior based on an object's current state.",
      "workedExample": "A parking fee calculator switches between hourly and daily policies using the same interface.",
      "stages": [
        "Trigger",
        "Pattern",
        "Outcome"
      ],
      "scenarios": [
        {
          "label": "Strategy",
          "steps": [
            "A car leaves after seven hours. Different lots charge differently.",
            "Choose hourly or daily pricing behind the same fee interface.",
            "The payment flow uses that result without needing the fee algorithm's rules."
          ]
        },
        {
          "label": "Observer",
          "steps": [
            "The lot status changes when the last space fills.",
            "The lot publishes the state change to interested subscribers.",
            "A display updates its available count. Another subscriber can log the event."
          ]
        },
        {
          "label": "State",
          "steps": [
            "A ticket changes from unpaid to paid.",
            "The current ticket state controls which actions are allowed.",
            "A paid ticket can open the exit gate under this model."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-090.webp",
          "alt": "Behavioural patterns (strategy, observer, state), skill 90, Low Level Design."
        },
        "concept": {
          "src": "assets/concepts/skill-090.svg",
          "alt": "Strategy swaps an algorithm, observer informs subscribers about changes, and state changes behavior based on an object's current state. Follow the stages: Trigger, Pattern, Outcome."
        },
        "example": {
          "src": "assets/examples/skill-090.svg",
          "alt": "Worked example comparison. Strategy. The payment flow uses that result without needing the fee algorithm's rules. Observer. A display updates its available count. Another subscriber can log the event. State. A paid ticket can open the exit gate under this model."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 94",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A94#gid=1620504331"
        },
        {
          "title": "Refactoring.Guru · Design patterns catalog",
          "url": "https://refactoring.guru/design-patterns/catalog"
        }
      ],
      "referenceFigures": [
        "observer",
        "strategy"
      ]
    },
    {
      "id": "skill-091",
      "number": 91,
      "row": 95,
      "title": "Class diagrams and UML basics",
      "category": "Low Level Design",
      "level": "Core",
      "question": "What does class multiplicity say about parking tickets?",
      "definition": "A class diagram shows classes, important fields and methods, and their relationships.",
      "workedExample": "A Ticket refers to one Spot. A parking lot has many Spots. Mark how many instances each relationship allows.",
      "stages": [
        "Classes",
        "Relationship",
        "Check"
      ],
      "scenarios": [
        {
          "label": "Historical tickets",
          "steps": [
            "Draw Ticket and Spot as classes.",
            "Each Ticket refers to one Spot. One Spot can have zero or more historical Tickets.",
            "Many past tickets for spot S1 are valid. Show active-ticket rules separately."
          ]
        },
        {
          "label": "Active ticket view",
          "steps": [
            "Draw Spot and ActiveTicket as classes or roles.",
            "One Spot has zero or one ActiveTicket. Each ActiveTicket has one Spot.",
            "Two active tickets for the same spot break this model's rule."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-091.webp",
          "alt": "Class diagrams and UML basics, skill 91, Low Level Design."
        },
        "concept": {
          "src": "assets/concepts/skill-091.svg",
          "alt": "A class diagram shows classes, important fields and methods, and their relationships. Follow the stages: Classes, Relationship, Check."
        },
        "example": {
          "src": "assets/examples/skill-091.svg",
          "alt": "Worked example comparison. Historical tickets. Many past tickets for spot S1 are valid. Show active-ticket rules separately. Active ticket view. Two active tickets for the same spot break this model's rule."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 95",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A95#gid=1620504331"
        },
        {
          "title": "OMG · UML specification",
          "url": "https://www.omg.org/spec/UML/"
        }
      ],
      "referenceFigures": [
        "uml"
      ]
    },
    {
      "id": "skill-092",
      "number": 92,
      "row": 96,
      "title": "Concurrency in object design",
      "category": "Low Level Design",
      "level": "Advanced",
      "question": "Can both gates assign the last space?",
      "definition": "Shared state needs coordination when two operations can update it at the same time.",
      "workedExample": "Two gates see the last spot as empty. Protect the check and assignment together so only one gate assigns it.",
      "stages": [
        "Read state",
        "Try reserve",
        "End state"
      ],
      "scenarios": [
        {
          "label": "Separate read and write",
          "steps": [
            "Gate A and B both read spot S1 before either updates it.",
            "Both see free and each creates a ticket for S1.",
            "Two active tickets can exist. The rule is broken."
          ]
        },
        {
          "label": "Atomic reserve",
          "steps": [
            "Both gates try to reserve the same spot with a lock or conditional update.",
            "A changes free to reserved. B gets no matching free row or loses the lock-protected check.",
            "Only A creates a ticket for the spot. B reports no space."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-092.webp",
          "alt": "Concurrency in object design, skill 92, Low Level Design."
        },
        "concept": {
          "src": "assets/concepts/skill-092.svg",
          "alt": "Shared state needs coordination when two operations can update it at the same time. Follow the stages: Read state, Try reserve, End state."
        },
        "example": {
          "src": "assets/examples/skill-092.svg",
          "alt": "Worked example comparison. Separate read and write. Two active tickets can exist. The rule is broken. Atomic reserve. Only A creates a ticket for the spot. B reports no space."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 96",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A96#gid=1620504331"
        },
        {
          "title": "Oracle Java · Synchronized methods",
          "url": "https://docs.oracle.com/javase/tutorial/essential/concurrency/syncmeth.html"
        }
      ],
      "referenceFigures": [
        "patterns-singular-update-queue"
      ]
    },
    {
      "id": "skill-093",
      "number": 93,
      "row": 97,
      "title": "Common LLD problems (parking lot, elevator, BookMyShow)",
      "category": "Low Level Design",
      "level": "Core",
      "question": "How do object rules shape the parking API?",
      "definition": "Start an object design with use cases, main objects, public methods and rules that must always hold.",
      "workedExample": "For parking, define Lot, Spot and Ticket. A spot can have at most one active ticket.",
      "stages": [
        "Use case",
        "Choose objects",
        "Protect invariant"
      ],
      "scenarios": [
        {
          "label": "Take a ticket on entry",
          "steps": [
            "A car enters and asks for an open spot.",
            "Lot.reserve assigns a Spot and creates an active Ticket together.",
            "The returned Ticket refers to exactly one reserved Spot."
          ]
        },
        {
          "label": "Free a space on exit",
          "steps": [
            "A driver leaves after the ticket is settled.",
            "Lot.release closes the active Ticket and marks its Spot free.",
            "A repeated exit cannot close another ticket or free a spot that changed owner."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-093.webp",
          "alt": "Common LLD problems (parking lot, elevator, BookMyShow), skill 93, Low Level Design."
        },
        "concept": {
          "src": "assets/concepts/skill-093.svg",
          "alt": "Start an object design with use cases, main objects, public methods and rules that must always hold. Follow the stages: Use case, Choose objects, Protect invariant."
        },
        "example": {
          "src": "assets/examples/skill-093.svg",
          "alt": "Worked example comparison. Take a ticket on entry. The returned Ticket refers to exactly one reserved Spot. Free a space on exit. A repeated exit cannot close another ticket or free a spot that changed owner."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 97",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A97#gid=1620504331"
        },
        {
          "title": "Awesome Low Level Design",
          "url": "https://github.com/ashishps1/awesome-low-level-design"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-094",
      "number": 94,
      "row": 98,
      "title": "Structuring the 45-minute interview",
      "category": "Practice",
      "level": "Core",
      "question": "How does the 45-minute answer stay on track?",
      "definition": "Give a timed answer a clear order. Clarify, estimate, design, then work through the hardest part and its failures.",
      "workedExample": "Try 5 minutes for requirements, 5 for estimates, 15 for design, 15 for a deep dive and 5 for a recap.",
      "stages": [
        "Opening ten minutes",
        "Main design and deep dive",
        "Close"
      ],
      "scenarios": [
        {
          "label": "45-minute plan",
          "steps": [
            "Use 5 minutes for requirements and 5 to estimate demand.",
            "Spend 15 minutes on the main design and 15 on the risky part and failures.",
            "Use the last 5 minutes to recap one tradeoff, open risk and next measurement."
          ]
        },
        {
          "label": "Deep dive starts late",
          "steps": [
            "Requirements and estimates take 15 minutes instead of 10.",
            "Shorten diagram detail and keep a focused deep dive on the highest risk.",
            "Preserve time for a recap and say which detail you would test next."
          ]
        }
      ],
      "numericLab": true,
      "images": {
        "cover": {
          "src": "assets/covers/skill-094.webp",
          "alt": "Structuring the 45-minute interview, skill 94, Practice."
        },
        "concept": {
          "src": "assets/concepts/skill-094.svg",
          "alt": "Give a timed answer a clear order. Clarify, estimate, design, then work through the hardest part and its failures. Follow the stages: Opening ten minutes, Main design and deep dive, Close."
        },
        "example": {
          "src": "assets/examples/skill-094.svg",
          "alt": "Worked example comparison. 45-minute plan. Use the last 5 minutes to recap one tradeoff, open risk and next measurement. Deep dive starts late. Preserve time for a recap and say which detail you would test next."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 98",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A98#gid=1620504331"
        },
        {
          "title": "Donne Martin · Use cases, constraints, and assumptions",
          "url": "https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md#step-1-outline-use-cases-constraints-and-assumptions"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-095",
      "number": 95,
      "row": 99,
      "title": "Driving the conversation",
      "category": "Practice",
      "level": "Core",
      "question": "How can a question guide an editor design?",
      "definition": "Ask a few focused questions and explain your assumptions. Guide the conversation toward choices that matter.",
      "workedExample": "Ask whether losing a draft is acceptable before choosing how the editor saves and syncs changes.",
      "stages": [
        "Clarify behavior",
        "Set assumption",
        "Proceed"
      ],
      "scenarios": [
        {
          "label": "No acknowledged draft loss",
          "steps": [
            "Ask whether users may lose edits they were told were saved.",
            "Assume acknowledged saves must survive a process failure.",
            "Explain what durable save must finish before saying Saved to the user."
          ]
        },
        {
          "label": "Temporary offline drafts allowed",
          "steps": [
            "Ask if users need to type while offline and what happens before sync.",
            "Local drafts may stay on the device until they sync.",
            "Show local and synced states separately. Explain what happens if two devices edit."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-095.webp",
          "alt": "Driving the conversation, skill 95, Practice."
        },
        "concept": {
          "src": "assets/concepts/skill-095.svg",
          "alt": "Ask a few focused questions and explain your assumptions. Guide the conversation toward choices that matter. Follow the stages: Clarify behavior, Set assumption, Proceed."
        },
        "example": {
          "src": "assets/examples/skill-095.svg",
          "alt": "Worked example comparison. No acknowledged draft loss. Explain what durable save must finish before saying Saved to the user. Temporary offline drafts allowed. Show local and synced states separately. Explain what happens if two devices edit."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 99",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A99#gid=1620504331"
        },
        {
          "title": "Donne Martin · Use cases, constraints, and assumptions",
          "url": "https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md#step-1-outline-use-cases-constraints-and-assumptions"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-096",
      "number": 96,
      "row": 100,
      "title": "Drawing clear diagrams",
      "category": "Practice",
      "level": "Core",
      "question": "Can a reader trace one request through the drawing?",
      "definition": "Draw boxes with responsibilities and arrows with actions. Trace a real request through the picture.",
      "workedExample": "Label the link from browser to API as GET /books/7 and the link from API to storage as read book 7.",
      "stages": [
        "Draw boxes",
        "Label arrows",
        "Follow request"
      ],
      "scenarios": [
        {
          "label": "Read path marked",
          "steps": [
            "Draw Client, Books API and Book Store, each with a distinct job.",
            "Label Client to API GET /books/7. Label API to store read book 7.",
            "Trace the result back and identify where a missing book becomes a 404."
          ]
        },
        {
          "label": "Add a cache hit and miss",
          "steps": [
            "Insert a cache owned by the book service.",
            "Label a lookup, a hit return, and a miss read to the store.",
            "Follow both paths. Only the miss needs a store lookup in this drawing."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-096.webp",
          "alt": "Drawing clear diagrams, skill 96, Practice."
        },
        "concept": {
          "src": "assets/concepts/skill-096.svg",
          "alt": "Draw boxes with responsibilities and arrows with actions. Trace a real request through the picture. Follow the stages: Draw boxes, Label arrows, Follow request."
        },
        "example": {
          "src": "assets/examples/skill-096.svg",
          "alt": "Worked example comparison. Read path marked. Trace the result back and identify where a missing book becomes a 404. Add a cache hit and miss. Follow both paths. Only the miss needs a store lookup in this drawing."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 100",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A100#gid=1620504331"
        },
        {
          "title": "C4 model · Dynamic diagram",
          "url": "https://c4model.com/diagrams/dynamic"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": [
        "uml"
      ]
    },
    {
      "id": "skill-097",
      "number": 97,
      "row": 101,
      "title": "Handling a topic you do not know",
      "category": "Practice",
      "level": "Core",
      "question": "How do you get started on an unfamiliar elevator question?",
      "definition": "When a topic is new, ask what behavior is needed and reason from small examples.",
      "workedExample": "If you have never built an elevator system, start with one cabin, a request button and rules for safe movement.",
      "stages": [
        "Ask constraints",
        "Small model",
        "Test situation"
      ],
      "scenarios": [
        {
          "label": "One elevator cabin",
          "steps": [
            "Ask which floors exist and when the doors may open.",
            "Model floor, movement and door state for one cabin.",
            "A request for floor 4 enters a queue. Doors open after the cabin stops at floor 4."
          ]
        },
        {
          "label": "Add a second cabin",
          "steps": [
            "With one cabin modeled, ask what changes with two.",
            "Add a dispatcher with a stated rule such as closest eligible cabin.",
            "Try two overlapping requests. Revise the rule if it leaves one call waiting too long."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-097.webp",
          "alt": "Handling a topic you do not know, skill 97, Practice."
        },
        "concept": {
          "src": "assets/concepts/skill-097.svg",
          "alt": "When a topic is new, ask what behavior is needed and reason from small examples. Follow the stages: Ask constraints, Small model, Test situation."
        },
        "example": {
          "src": "assets/examples/skill-097.svg",
          "alt": "Worked example comparison. One elevator cabin. A request for floor 4 enters a queue. Doors open after the cabin stops at floor 4. Add a second cabin. Try two overlapping requests. Revise the rule if it leaves one call waiting too long."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 101",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A101#gid=1620504331"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-098",
      "number": 98,
      "row": 102,
      "title": "Justifying every choice with a trade-off",
      "category": "Practice",
      "level": "Core",
      "question": "What requirement justifies the queue?",
      "definition": "Connect each design choice to a requirement and name its cost or failure mode.",
      "workedExample": "A queue helps checkout return sooner, but the email now arrives later and the worker must handle retries.",
      "stages": [
        "Target",
        "Design choice",
        "Tradeoff"
      ],
      "scenarios": [
        {
          "label": "Emails can wait",
          "steps": [
            "Checkout needs to return quickly. Receipt email may arrive later.",
            "Store the task and process email outside the request path.",
            "Checkout can return sooner. The system must handle delay, retries and duplicates."
          ]
        },
        {
          "label": "Receipt must be ready in checkout",
          "steps": [
            "The requirement says the user must see proof before leaving checkout.",
            "Return the receipt from the order response. Send optional email separately.",
            "This keeps proof on the checkout path and leaves asynchronous work for email delivery."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-098.webp",
          "alt": "Justifying every choice with a trade-off, skill 98, Practice."
        },
        "concept": {
          "src": "assets/concepts/skill-098.svg",
          "alt": "Connect each design choice to a requirement and name its cost or failure mode. Follow the stages: Target, Design choice, Tradeoff."
        },
        "example": {
          "src": "assets/examples/skill-098.svg",
          "alt": "Worked example comparison. Emails can wait. Checkout can return sooner. The system must handle delay, retries and duplicates. Receipt must be ready in checkout. This keeps proof on the checkout path and leaves asynchronous work for email delivery."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 102",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A102#gid=1620504331"
        },
        {
          "title": "Azure Well-Architected · Architecture decision records",
          "url": "https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record"
        },
        {
          "title": "System Design Primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        }
      ],
      "referenceFigures": []
    },
    {
      "id": "skill-099",
      "number": 99,
      "row": 103,
      "title": "Reading real engineering blogs",
      "category": "Practice",
      "level": "Core",
      "question": "What can a p99 comparison in an engineering article tell you?",
      "definition": "Read an engineering article for the problem, constraints, choices, measurements and remaining questions.",
      "workedExample": "Discord reported historical message fetch p99 before and after its migration. Ask which other changes were made at the same time.",
      "stages": [
        "Read context",
        "Compare evidence",
        "Judge the claim"
      ],
      "scenarios": [
        {
          "label": "Comparable samples",
          "steps": [
            "An article reports p99 before and after a database change. List the endpoint and time windows.",
            "Check whether traffic, cache and query paths were comparable. Mark other changes the authors describe.",
            "Treat the result as evidence for that system and identify a measurement to repeat for yours."
          ]
        },
        {
          "label": "Several changes at once",
          "steps": [
            "An article compares old and new p99 after a migration and a cache redesign.",
            "The final outcome measures both changes together. Look for an isolated test or more detail.",
            "Avoid crediting the database alone. Record which question remains unanswered."
          ]
        }
      ],
      "numericLab": false,
      "images": {
        "cover": {
          "src": "assets/covers/skill-099.webp",
          "alt": "Reading real engineering blogs, skill 99, Practice."
        },
        "concept": {
          "src": "assets/concepts/skill-099.svg",
          "alt": "Read an engineering article for the problem, constraints, choices, measurements and remaining questions. Follow the stages: Read context, Compare evidence, Judge the claim."
        },
        "example": {
          "src": "assets/examples/skill-099.svg",
          "alt": "Worked example comparison. Comparable samples. Treat the result as evidence for that system and identify a measurement to repeat for yours. Several changes at once. Avoid crediting the database alone. Record which question remains unanswered."
        }
      },
      "references": [
        {
          "title": "Skills Matrix · row 103",
          "url": "https://docs.google.com/spreadsheets/d/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/edit?gid=1620504331&range=A103#gid=1620504331"
        },
        {
          "title": "Discord Engineering · How Discord Stores Trillions of Messages",
          "url": "https://discord.com/blog/how-discord-stores-trillions-of-messages"
        }
      ],
      "referenceFigures": []
    }
  ],
  "referenceFigures": {
    "scale-up-out": {
      "title": "Vertical and horizontal scaling",
      "originalTitle": "Horizontal vs vertical scaling.svg",
      "caption": "Vertical growth adds resources to a node. Horizontal growth adds more nodes.",
      "alt": "Grouped bars compare CPU cores and RAM for multiple computers. Arrows mark adding systems horizontally and raising capacity vertically.",
      "creator": "FynnFreyer",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Horizontal_vs_vertical_scaling.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/6/6f/Horizontal_vs_vertical_scaling.svg",
      "width": 1450,
      "height": 1080,
      "changes": "Rendered as PNG.",
      "sourceSha256": "14af6328d603d0d3fbbaaa44ee3777c661f9b8c9907926714ce8447a4851369f",
      "src": "assets/public/scale-up-out.png"
    },
    "scaling-out": {
      "title": "Scaling out with multiple servers",
      "originalTitle": "Scaling out.svg",
      "caption": "Follow requests through the shared entry point to several servers.",
      "alt": "A browser reaches a distributor that can use three application servers connected to one database.",
      "creator": "User:Ebraminio",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Scaling_out.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/0/0a/Scaling_out.svg",
      "width": 1450,
      "height": 791,
      "changes": "Rendered as PNG.",
      "sourceSha256": "8afac9a3de4e69474a3da129dc4c1c5f040dda12ac2bee8fafced9ff8bb12613",
      "src": "assets/public/scaling-out.png"
    },
    "failover-cluster": {
      "title": "Failover cluster",
      "originalTitle": "Failover cluster.png",
      "caption": "The French label « Pulsations » means heartbeats. The two nodes use shared data. Ask what happens if that shared storage fails.",
      "alt": "Clients reach application servers. Two cluster nodes exchange heartbeats and use shared data.",
      "creator": "Saiens",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:Failover_cluster.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/f/f8/Failover_cluster.png",
      "width": 382,
      "height": 283,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "8dea87813e4800b2534f01054ef5080698aa2bdcb353d86a2ee10f62dd42f186",
      "src": "assets/public/failover-cluster.png"
    },
    "active-replication": {
      "title": "Active replication",
      "originalTitle": "Active Replication Consistency Model.png",
      "caption": "Compare where copies of the same operation go when replicas process updates.",
      "alt": "A multicast sends an update to several replicas that each process the operation.",
      "creator": "Pcjohn (talk) (Uploads)",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Active_Replication_Consistency_Model.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/f/fe/Active_Replication_Consistency_Model.png",
      "width": 1058,
      "height": 794,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "1e9f35f7c4703650ecaf5737b0ddd1eab8549b5f904347cf72910a72082e15cd",
      "src": "assets/public/active-replication.png"
    },
    "dns-lookup": {
      "title": "Iterative DNS lookup",
      "originalTitle": "Example of an iterative DNS resolver.svg",
      "caption": "Follow the lookups from a resolver to root, top-level domain, and authoritative servers.",
      "alt": "A resolver follows DNS referrals from the root to the org nameserver and then obtains the address from the authoritative nameserver.",
      "creator": "Lion Kimbro",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Example_of_an_iterative_DNS_resolver.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/a/a5/Example_of_an_iterative_DNS_resolver.svg",
      "width": 1450,
      "height": 516,
      "changes": "Rendered as PNG.",
      "sourceSha256": "8551575ccaab2f55690cc81539fa142351300922d7824032cd3de3ab30a57577",
      "src": "assets/public/dns-lookup.png"
    },
    "tls-handshake": {
      "title": "Full TLS 1.3 handshake",
      "originalTitle": "Full TLS 1.3 Handshake.svg",
      "caption": "Follow the messages that set up a protected connection before the application sends data.",
      "alt": "Client and server exchange hello, authentication, and finished messages before application data is sent.",
      "creator": "Fleshgrinder and The People from The Tango! Desktop Project.",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Full_TLS_1.3_Handshake.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/7/73/Full_TLS_1.3_Handshake.svg",
      "width": 1450,
      "height": 994,
      "changes": "Rendered as PNG.",
      "sourceSha256": "317c1bcfa1eb8c755c05b2e1733a62eeda6f402c76e3a909ff8ff49d6aec420d",
      "src": "assets/public/tls-handshake.png"
    },
    "tcp-handshake": {
      "title": "TCP three-way handshake",
      "originalTitle": "Tcp-handshake.svg",
      "caption": "Read SYN, SYN-ACK, and ACK in order. Reusing an open connection avoids repeating this setup.",
      "alt": "The client sends SYN. The server replies SYN-ACK, and the client sends ACK before data transfer.",
      "creator": "300px-Tcp-handshake.png: ??? derivative work: Snubcube (talk)",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Tcp-handshake.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/9/98/Tcp-handshake.svg",
      "width": 1450,
      "height": 1297,
      "changes": "Rendered as PNG.",
      "sourceSha256": "619dad8bb7275ffb5bfe5bf9b846c8f40cb111421f9fa68d296c37ee2c14aa58",
      "src": "assets/public/tcp-handshake.png"
    },
    "websocket": {
      "title": "WebSocket connection",
      "originalTitle": "Websocket.png",
      "caption": "Look at what happens after the opening HTTP request.",
      "alt": "Client/server sequence diagram from the opening handshake into message exchange and connection closure.",
      "creator": "Mrharispe",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Websocket.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/c/ca/Websocket.png",
      "width": 767,
      "height": 1053,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "77bf28cc26b75e97e5ea40d2430d5dbf2f5f7cb4ecc7ac4f6ebdf3474152bb97",
      "src": "assets/public/websocket.png"
    },
    "grpc-client-server": {
      "title": "gRPC client and server",
      "originalTitle": "Grpc-client-server-communication.svg",
      "caption": "Notice where the client stub and server code sit around the network call.",
      "alt": "A gRPC server connects to client stubs for Ruby and Android Java. Requests and responses use protocol-buffer messages.",
      "creator": "Google",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Grpc-client-server-communication.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/4/4a/Grpc-client-server-communication.svg",
      "width": 1450,
      "height": 859,
      "changes": "Rendered as PNG.",
      "sourceSha256": "12a3552cc1f9c0f0c155d46edf65367c9e042220abc30c516f67b67bef825760",
      "src": "assets/public/grpc-client-server.png"
    },
    "cdn-edge": {
      "title": "CDN edge servers",
      "originalTitle": "Content Distribution Network diagram.svg",
      "caption": "Find the origin and the edge servers that serve requests nearer to users.",
      "alt": "An origin server in the middle connects to edge caches, which are closer to the client computers.",
      "creator": "Avelludo",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Content_Distribution_Network_diagram.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/f/f6/Content_Distribution_Network_diagram.svg",
      "width": 1450,
      "height": 1450,
      "changes": "Rendered as PNG.",
      "sourceSha256": "b7aa0681e1f4a81e35da4db599796739c5c7809a0a21ec35e468dca239413bcc",
      "src": "assets/public/cdn-edge.png"
    },
    "reverse-proxy": {
      "title": "Reverse proxy",
      "originalTitle": "Reverse proxy h2g2bob.svg",
      "caption": "Clients contact a shared entry point, which forwards requests to backend servers.",
      "alt": "Traffic for example.com reaches a reverse proxy from the internet before it reaches the internal web server.",
      "creator": "H2g2bob",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:Reverse_proxy_h2g2bob.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/6/67/Reverse_proxy_h2g2bob.svg",
      "width": 1450,
      "height": 544,
      "changes": "Rendered as PNG.",
      "sourceSha256": "83d603a248789329e138cf446d180b27f57d5047670a05e2420aad9548ea0935",
      "src": "assets/public/reverse-proxy.png"
    },
    "photo-app-proxy": {
      "title": "Reverse proxy in a photo app deployment",
      "originalTitle": "Diagram of how a website proxy works.svg",
      "caption": "Follow HTTPS from the client to the shared reverse proxy, then to the internal application.",
      "alt": "Web browsers and mobile devices connect by HTTPS to a reverse proxy, which forwards traffic to an internal photo application.",
      "creator": "hidadue",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Diagram_of_how_a_website_proxy_works.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/7/7c/Diagram_of_how_a_website_proxy_works.svg",
      "width": 1450,
      "height": 863,
      "changes": "Rendered as PNG.",
      "sourceSha256": "60a537e1278cf62f69638aef5217941fad41561a7f3bfb20bd8ee3335101c211",
      "src": "assets/public/photo-app-proxy.png"
    },
    "load-balancing": {
      "title": "Distributing jobs across servers",
      "originalTitle": "Loadbalancing.png",
      "caption": "Compare the groups of jobs on each server. A balanced number of jobs can still leave different amounts of work.",
      "alt": "Four sequences of colored jobs show different ways to distribute work across server timelines.",
      "creator": "Jomaa Narjes",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:Loadbalancing.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/b/b2/Loadbalancing.png",
      "width": 637,
      "height": 560,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "d524b70e2bb24913a2ee82097ac0588b37717fdab5b37d35e39ae96b54e1b3c3",
      "src": "assets/public/load-balancing.png"
    },
    "network-layers": {
      "title": "OSI and TCP/IP layers",
      "originalTitle": "OSI vs TCP models.svg",
      "caption": "Find TCP at the transport layer and HTTP at the application layer to anchor the L4 and L7 distinction.",
      "alt": "The seven OSI layers line up with the four broad TCP/IP layers, including transport and application.",
      "creator": "Jm3",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:OSI_vs_TCP_models.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/1/15/OSI_vs_TCP_models.svg",
      "width": 1450,
      "height": 1450,
      "changes": "Rendered as PNG.",
      "sourceSha256": "5a00188fb49f7a6894f98250fe9dac3a42c8c3cd33ed45e2a560892ef412ad0d",
      "src": "assets/public/network-layers.png"
    },
    "proxy-cache": {
      "title": "Cache miss and cache hit at an HTTP proxy",
      "originalTitle": "HTTP Proxy Caching.svg",
      "caption": "The first request reaches the origin and the proxy stores the response. A later fresh hit stops at the proxy.",
      "alt": "Two request timelines compare an HTTP cache miss that reaches the origin and a fresh cache hit served at the proxy.",
      "creator": "CharlyBorkly",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:HTTP_Proxy_Caching.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/a/a5/HTTP_Proxy_Caching.svg",
      "width": 1450,
      "height": 1305,
      "changes": "Rendered as PNG.",
      "sourceSha256": "b3df868672dbb351b64839b8b80738cc3aeffb8cd38230b409aedd46d6768bb3",
      "src": "assets/public/proxy-cache.png"
    },
    "property-graph": {
      "title": "Property graph model",
      "originalTitle": "GraphDatabase PropertyGraph.svg",
      "caption": "Find the nodes, typed relationships and example properties.",
      "alt": "Three people are drawn as nodes with properties and labeled relationships between them.",
      "creator": "Ole Mussmann",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:GraphDatabase_PropertyGraph.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/5/53/GraphDatabase_PropertyGraph.svg",
      "width": 1450,
      "height": 1402,
      "changes": "Rendered as PNG.",
      "sourceSha256": "351d4e32ce016ed409b29f05254538f8a50494283e33f744cba338dbce687a28",
      "src": "assets/public/property-graph.png"
    },
    "relational-model": {
      "title": "Relational database model",
      "originalTitle": "Pubs ER diagram.jpg",
      "caption": "Look for how entities connect and which keys connect them.",
      "alt": "Tables for publishers, titles, stores, and related records are linked by keys.",
      "creator": "Cmiller1137",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Pubs_ER_diagram.jpg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/c/c9/Pubs_ER_diagram.jpg",
      "width": 1158,
      "height": 693,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "5547b5739b33c1d61e646a38f94b59bc9c539b23625857f3d33bea2303d1382a",
      "src": "assets/public/relational-model.png"
    },
    "btree": {
      "title": "A B-tree index",
      "originalTitle": "B-tree.svg",
      "caption": "Start at the root and follow one branch to find a key.",
      "alt": "The root contains keys 7 and 16. Its child nodes are grouped by values below, between, and above the root keys.",
      "creator": "CyHawk",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:B-tree.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/6/65/B-tree.svg",
      "width": 1450,
      "height": 403,
      "changes": "Rendered as PNG.",
      "sourceSha256": "495618bfae889c55acc896623853b58496a4597eac547f1cfef1dcd8d150d247",
      "src": "assets/public/btree.png"
    },
    "leader-replication": {
      "title": "Primary and replica replication",
      "originalTitle": "Master-Slave-Replikation.svg",
      "caption": "This older figure uses master and slave for primary and replica. Trace how changes flow away from the write node.",
      "alt": "A central primary sends data changes to two replicas. Older primary and replica labels appear in the source.",
      "creator": "— MovGP0",
      "license": "CC BY-SA 3.0 de",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/de/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:Master-Slave-Replikation.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/6/65/Master-Slave-Replikation.svg",
      "width": 1450,
      "height": 1795,
      "changes": "Rendered as PNG.",
      "sourceSha256": "68e20b7e3e43083a6faa56514173d7c7e3e26895889bac403c4832cde50fd23a",
      "src": "assets/public/leader-replication.png"
    },
    "cassandra-ring": {
      "title": "The coordinator in a Cassandra ring",
      "originalTitle": "Cassandra node structure.jpg",
      "caption": "The client sends the request to a coordinator. Follow the dashed lines to see where the coordinator may send work.",
      "alt": "A client reaches a coordinator node, which relays operations to selected nodes arranged on a ring.",
      "creator": "lparant",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Cassandra_node_structure.jpg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/8/8d/Cassandra_node_structure.jpg",
      "width": 975,
      "height": 491,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "55d55161e1f6eda621789393c49e2b1d6e234dfe447fa6396178a7fbf4a3cbc9",
      "src": "assets/public/cassandra-ring.png"
    },
    "hash-ring": {
      "title": "Consistent hashing ring",
      "originalTitle": "Consistent hashing.pdf",
      "caption": "Trace a key to the node responsible for that part of the ring.",
      "alt": "Several objects and servers sit on the same circular hash space. The arcs show which server takes each object.",
      "creator": "Ramesh K. Sitaraman",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Consistent_hashing.pdf",
      "original": "https://upload.wikimedia.org/wikipedia/commons/7/7a/Consistent_hashing.pdf",
      "width": 1500,
      "height": 1125,
      "changes": "First page rendered as PNG.",
      "sourceSha256": "9a67a1fb2a24bdb065225be183c05632fda25a7c02c2ca269cb840ca035aad5d",
      "src": "assets/public/hash-ring.png"
    },
    "object-store": {
      "title": "Object storage architecture",
      "originalTitle": "High level object storage architecture.svg",
      "caption": "Locate the object-facing API and the layer that holds the data.",
      "alt": "An application uses an object API, with separate internal nodes for metadata and object bytes.",
      "creator": "Leoinspace, Predatorix",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:High_level_object_storage_architecture.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/5/5d/High_level_object_storage_architecture.svg",
      "width": 1450,
      "height": 839,
      "changes": "Rendered as PNG.",
      "sourceSha256": "72a6613d8c3c7b22737a831b855acda2eff946a4628949fd3d63a5a5aa6bbe86",
      "src": "assets/public/object-store.png"
    },
    "storage-network": {
      "title": "Networked block storage topology",
      "originalTitle": "Nvme-storage-network-topology-illustration.jpg",
      "caption": "Notice how compute reaches networked NVMe storage.",
      "alt": "Compute nodes reach shared NVMe devices through a network fabric.",
      "creator": "Cplatz",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Nvme-storage-network-topology-illustration.jpg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/6/67/Nvme-storage-network-topology-illustration.jpg",
      "width": 1187,
      "height": 482,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "cae865de2df369f34ae2c01c4c423462b8baf50ab01222016d852ea0c7eaa40f",
      "src": "assets/public/storage-network.png"
    },
    "message-broker": {
      "title": "Message broker between producers and consumers",
      "originalTitle": "Message Broker.png",
      "caption": "Follow a message from a sender through the broker to a receiver.",
      "alt": "A message sequence diagram shows sender, broker, and receiver taking part in asynchronous delivery.",
      "creator": "UlrichAAB",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Message_Broker.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/9/91/Message_Broker.png",
      "width": 627,
      "height": 809,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "f0659f4bbf46f267cccfc407c5d0b8bd3591f847b14a99d463c9c7152b3633b6",
      "src": "assets/public/message-broker.png"
    },
    "kafka-queue": {
      "title": "Kafka as part of a job queue",
      "originalTitle": "Kafka Job Queue Architecture diagram.svg",
      "caption": "This is one architecture using Kafka. Follow the producer and consumer path.",
      "alt": "Producers, Kafka broker, and consumer group components are shown as parts of a job-processing design.",
      "creator": "Pchelolo",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Kafka_Job_Queue_Architecture_diagram.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/a/af/Kafka_Job_Queue_Architecture_diagram.svg",
      "width": 1450,
      "height": 1374,
      "changes": "Rendered as PNG.",
      "sourceSha256": "614ac95f374a718c981c8dc991911c9870b5e95891c2d16632676f40f37250c8",
      "src": "assets/public/kafka-queue.png"
    },
    "dds-pubsub": {
      "title": "Publish and subscribe in DDS",
      "originalTitle": "DDS pub sub.png",
      "caption": "See how publishers and subscribers are linked without a direct call between applications.",
      "alt": "Two publisher topics appear in a shared data space and reach interested readers.",
      "creator": "VincenzoCaruso",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:DDS_pub_sub.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/b/b4/DDS_pub_sub.png",
      "width": 1133,
      "height": 431,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "46ff29709c2b7a15726f68231469947da45c53251eb99a1333e060ec44085011",
      "src": "assets/public/dds-pubsub.png"
    },
    "wikimedia-events": {
      "title": "Wikimedia event stream example",
      "originalTitle": "Wikimedia evolving architecture event stream.svg",
      "caption": "Identify the components connected by an event stream. This is a specific design example.",
      "alt": "Wikimedia producers send signals through a shared event architecture used by multiple consumers.",
      "creator": "APaskulin (WMF)",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Wikimedia_evolving_architecture_event_stream.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/d/d0/Wikimedia_evolving_architecture_event_stream.svg",
      "width": 1450,
      "height": 1096,
      "changes": "Rendered as PNG.",
      "sourceSha256": "a52c21847d2cedb44a31dc97e11cb0763d0db420d59ad1932536aacf94acd321",
      "src": "assets/public/wikimedia-events.png"
    },
    "pod-networking": {
      "title": "Pod communication",
      "originalTitle": "Pod-networking.png",
      "caption": "See which pieces communicate within a pod. Service discovery uses stable endpoints on top of changing pods.",
      "alt": "The illustration shows a Kubernetes service, nodes, pods, and containers.",
      "creator": "Marvin The Paranoid",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Pod-networking.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/6/63/Pod-networking.png",
      "width": 881,
      "height": 389,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "f5c0f9c0ac3b57938289339e4f0a506d90bf0954ca47236f5392610451b895ae",
      "src": "assets/public/pod-networking.png"
    },
    "lambda-architecture": {
      "title": "Lambda architecture batch and speed layers",
      "originalTitle": "Diagram of Lambda Architecture (generic).png",
      "caption": "Follow the batch and speed paths. The picture shows a design with both paths.",
      "alt": "The same input feeds speed and batch processing paths that serve the newest and historical results.",
      "creator": "Textractor",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Diagram_of_Lambda_Architecture_(generic).png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/1/14/Diagram_of_Lambda_Architecture_%28generic%29.png",
      "width": 532,
      "height": 287,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "5216afd180f96420877fe55318e9711fe2c64f4ae21cc17c92f1b55d8c8019c6",
      "src": "assets/public/lambda-architecture.png"
    },
    "symmetric-key": {
      "title": "Symmetric key encryption",
      "originalTitle": "Symmetric key encryption.svg",
      "caption": "Find which key is used on both sides to encrypt and decrypt a message.",
      "alt": "Bob and Alice use the same secret key to encrypt and decrypt a message.",
      "creator": "Phayzfaustyn",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:Symmetric_key_encryption.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/2/27/Symmetric_key_encryption.svg",
      "width": 1450,
      "height": 1415,
      "changes": "Rendered as PNG.",
      "sourceSha256": "45982c58b9daf494aedb27636c8b247561a4a2a922f7301a1185e7a2714822ed",
      "src": "assets/public/symmetric-key.png"
    },
    "factory-method": {
      "title": "Factory method class diagram",
      "originalTitle": "Factory Method design pattern.png",
      "caption": "Find where object creation is delegated and which interface clients depend on.",
      "alt": "The creator declares a factory method. A concrete creator returns a concrete product through a product interface.",
      "creator": "Kostyantyn Kolesnichenko",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Factory_Method_design_pattern.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/1/1a/Factory_Method_design_pattern.png",
      "width": 573,
      "height": 202,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "3437b87c12b477129f46ee3603ee6415649c37356003b95ea92aa583541db885",
      "src": "assets/public/factory-method.png"
    },
    "singleton": {
      "title": "Singleton class diagram",
      "originalTitle": "Singleton pattern uml.png",
      "caption": "Look for the shared instance and the method that returns it.",
      "alt": "The Singleton class holds a private instance and provides a method that returns it.",
      "creator": "Hpesoj00",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Singleton_pattern_uml.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/d/dc/Singleton_pattern_uml.png",
      "width": 300,
      "height": 162,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "9b86c604cc90285a71ff5509ac3e040d9d80d2ab3346a47544f9c0251db1a5c1",
      "src": "assets/public/singleton.png"
    },
    "adapter": {
      "title": "Adapter using delegation",
      "originalTitle": "Adapter using delegation UML class diagram.svg",
      "caption": "Follow how the adapter receives a call and invokes a different interface.",
      "alt": "The client calls the Target interface. An adapter forwards the work to an Adaptee object.",
      "creator": "Trashtoy",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Adapter_using_delegation_UML_class_diagram.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/8/8c/Adapter_using_delegation_UML_class_diagram.svg",
      "width": 1450,
      "height": 725,
      "changes": "Rendered as PNG.",
      "sourceSha256": "93b84532e852ab8e1e763eb53a83510ff3a092395f92a85070032fa60febb63c",
      "src": "assets/public/adapter.png"
    },
    "observer": {
      "title": "Observer pattern class diagram",
      "originalTitle": "W3sDesign Observer Design Pattern UML.jpg",
      "caption": "Find the subject, the collection of observers, and the notification path.",
      "alt": "A subject registers observers and sends an update to each observer after a change.",
      "creator": "Vanderjoe",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:W3sDesign_Observer_Design_Pattern_UML.jpg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/0/01/W3sDesign_Observer_Design_Pattern_UML.jpg",
      "width": 600,
      "height": 240,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "629e735313b6d3ed5daf32b748dd0f9f7d9400fcc2fcfb0b48c749057e8ec154",
      "src": "assets/public/observer.png"
    },
    "strategy": {
      "title": "Strategy pattern class diagram",
      "originalTitle": "StrategyUML.w3sDesign.jpg",
      "caption": "Find the common method and the interchangeable implementations.",
      "alt": "The context holds a strategy interface. Concrete strategies implement the same operation differently.",
      "creator": "Vanderjoe",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:StrategyUML.w3sDesign.jpg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/8/86/StrategyUML.w3sDesign.jpg",
      "width": 1200,
      "height": 400,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "5ceb5f35ebc59cfda7861b433f0ead0c73554bc823e6cb9565cb4a4686449642",
      "src": "assets/public/strategy.png"
    },
    "uml": {
      "title": "UML diagram example",
      "originalTitle": "Uml diagram.svg",
      "caption": "Read a parent class and trace its branches to more specific classes.",
      "alt": "An inheritance tree shows a hierarchy of classes connected to more specific subclasses.",
      "creator": "Dave A Ryan",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Uml_diagram.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/7/74/Uml_diagram.svg",
      "width": 1450,
      "height": 725,
      "changes": "Rendered as PNG.",
      "sourceSha256": "6d031055dde1b51450bc5b5005711c5355286c4eb8ca451ab71d73d1494a583d",
      "src": "assets/public/uml.png"
    },
    "two-phase-commit": {
      "title": "Two-phase commit completes",
      "originalTitle": "Two phase commit seq diagram success 01.png",
      "caption": "Follow the votes in the prepare phase and the decision in the commit phase.",
      "alt": "Coordinator and participants exchange prepare and yes votes before the coordinator sends commit.",
      "creator": "Jayaprabhakar",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:Two_phase_commit_seq_diagram_success_01.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/8/86/Two_phase_commit_seq_diagram_success_01.png",
      "width": 1400,
      "height": 1284,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "88355b8ddd19bcd32ea2cd7caeb8680f7c09767793c728efdc25a98401597305",
      "src": "assets/public/two-phase-commit.png"
    },
    "two-phase-abort": {
      "title": "Two-phase commit aborts",
      "originalTitle": "Two phase commit seq diagram - a participant aborted.png",
      "caption": "Find which participant votes against committing and how the coordinator tells the others to abort.",
      "alt": "One participant votes against committing and the coordinator tells the group to abort.",
      "creator": "Jayaprabhakar",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:Two_phase_commit_seq_diagram_-_a_participant_aborted.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/b/b1/Two_phase_commit_seq_diagram_-_a_participant_aborted.png",
      "width": 1402,
      "height": 1256,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "23aa25882e7b33f22fefc8e5c3a4e5739e8fb2e4275b200c4ce5ce74f6c26b3e",
      "src": "assets/public/two-phase-abort.png"
    },
    "token-bucket": {
      "title": "Token bucket for network traffic",
      "originalTitle": "QoS tocken bucket.svg",
      "caption": "A packet needs tokens to pass. Notice how refill rate and bucket capacity control sustained traffic and short bursts.",
      "alt": "A bucket holds at most b tokens and refills at r tokens per second. Packets wait for tokens before entering the network.",
      "creator": "Lorenzo David, Luca Ghio",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:QoS_tocken_bucket.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/9/9f/QoS_tocken_bucket.svg",
      "width": 1450,
      "height": 868,
      "changes": "Rendered as PNG.",
      "sourceSha256": "931c7fad1419dd05626a2b9de780ab81dc78f0530f4a44321b9928adc8d7addf",
      "src": "assets/public/token-bucket.png"
    },
    "kube-components": {
      "title": "Kubernetes components",
      "originalTitle": "Kubernetes components",
      "caption": "Find the control plane, worker nodes, and kubelet. Keep the diagram beside the lesson to locate the pieces that run and report on pods.",
      "alt": "Kubernetes control plane with API server, scheduler, controllers and etcd, above worker nodes containing kubelets and pods.",
      "creator": "The Kubernetes Authors",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "source": "https://kubernetes.io/docs/concepts/overview/components/",
      "original": "https://kubernetes.io/images/docs/components-of-kubernetes.svg",
      "width": 1450,
      "height": 696,
      "changes": "Rendered as PNG.",
      "sourceSha256": "78f007894bfc5d0eed047777da3ea0f6f8b15e5d656ef24b21675b3ffae3bb5e",
      "licenseEvidence": "https://github.com/kubernetes/website/blob/main/LICENSE",
      "src": "assets/public/kube-components.png"
    },
    "otel-context": {
      "title": "Trace context across services",
      "originalTitle": "Trace context across services",
      "caption": "Trace the shared context as a call goes from one service to the next. The trace ID stays linked as spans change.",
      "alt": "A request moves across services, with the trace context carried at each step to correlate spans.",
      "creator": "The OpenTelemetry Authors",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "source": "https://opentelemetry.io/docs/concepts/context-propagation/",
      "original": "https://opentelemetry.io/docs/concepts/context-propagation/context-propagation-example.svg",
      "width": 1450,
      "height": 751,
      "changes": "Rendered as PNG.",
      "sourceSha256": "bbfe3a957584f1e89c8a9cb5d86ac4309b27dae42f3da3e25b27db07ce9e2039",
      "licenseEvidence": "https://github.com/open-telemetry/opentelemetry.io/blob/main/LICENSE",
      "src": "assets/public/otel-context.png"
    },
    "rabbit-work-queue": {
      "title": "RabbitMQ work queue",
      "originalTitle": "RabbitMQ work queue",
      "caption": "Follow one job from the producer through the queue to one of two workers.",
      "alt": "One producer points to a queue that can deliver work to consumer C1 or consumer C2.",
      "creator": "Broadcom and RabbitMQ contributors",
      "license": "Apache-2.0",
      "licenseUrl": "https://www.apache.org/licenses/LICENSE-2.0",
      "source": "https://www.rabbitmq.com/tutorials/tutorial-two-python",
      "original": "https://github.com/rabbitmq/rabbitmq-website/blob/main/src/components/Tutorials/T2DiagramToC.md",
      "width": 1560,
      "height": 334,
      "changes": "Upstream Mermaid diagram rendered as PNG with a neutral theme.",
      "sourceSha256": "a75e61fe023b03e8db12e16f10dabea34ff7795f8fae9ce90c0d99bd0400e833",
      "licenseEvidence": "https://github.com/rabbitmq/rabbitmq-website/blob/main/README.md#copyright-and-license",
      "src": "assets/public/rabbit-work-queue.png"
    },
    "rabbit-fanout": {
      "title": "RabbitMQ fanout exchange",
      "originalTitle": "RabbitMQ fanout exchange",
      "caption": "Follow how the exchange sends a copy to each bound queue. In a news feed, this kind of fan-out adds work when a message is published.",
      "alt": "One publisher sends to an exchange. Two separate bound queues each send to their own consumer.",
      "creator": "Broadcom and RabbitMQ contributors",
      "license": "Apache-2.0",
      "licenseUrl": "https://www.apache.org/licenses/LICENSE-2.0",
      "source": "https://www.rabbitmq.com/tutorials/tutorial-three-python",
      "original": "https://github.com/rabbitmq/rabbitmq-website/blob/main/src/components/Tutorials/T3DiagramFull.md",
      "width": 1560,
      "height": 336,
      "changes": "Upstream Mermaid diagram rendered as PNG with a neutral theme.",
      "sourceSha256": "afc210ba6f049e8c656807eb838b9c0376cc19fdbb6106791e02fc07ed9b0901",
      "licenseEvidence": "https://github.com/rabbitmq/rabbitmq-website/blob/main/README.md#copyright-and-license",
      "src": "assets/public/rabbit-fanout.png"
    },
    "rabbit-rpc-diagram": {
      "title": "Request and reply over RabbitMQ",
      "originalTitle": "Request and reply over RabbitMQ",
      "caption": "Find the correlation ID. It lets the client match each reply to a request.",
      "alt": "Client sends a request with a reply address and correlation ID. Server sends a reply with the matching ID to the reply queue.",
      "creator": "Broadcom and RabbitMQ contributors",
      "license": "Apache-2.0",
      "licenseUrl": "https://www.apache.org/licenses/LICENSE-2.0",
      "source": "https://www.rabbitmq.com/tutorials/tutorial-six-python",
      "original": "https://github.com/rabbitmq/rabbitmq-website/blob/main/src/components/Tutorials/T6DiagramFull.md",
      "width": 2052,
      "height": 312,
      "changes": "Upstream Mermaid diagram rendered as PNG with a neutral theme.",
      "sourceSha256": "c681aebcf955d335c1ce7aef971ca5fba49f2196ec1571266aaca326927a941f",
      "licenseEvidence": "https://github.com/rabbitmq/rabbitmq-website/blob/main/README.md#copyright-and-license",
      "src": "assets/public/rabbit-rpc-diagram.png"
    },
    "patterns-vector-clock-comparison": {
      "title": "Comparing two vector clocks",
      "originalTitle": "Comparing two vector clocks",
      "caption": "Check the numbers in each position. If one clock is ahead in every position where they differ, its event can follow the other. If both are ahead in different positions, the events are concurrent.",
      "alt": "Three panels compare ordered, concurrent, and identical pairs of vector clocks.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/block/vector-clock.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/vector-clock-comparison.svg",
      "width": 1595,
      "height": 492,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "4a1487414329d675d37266a5638ad7e80c8f1a5dc1d6e67cb6174c9ae78b6653",
      "src": "assets/public/patterns-vector-clock-comparison.png"
    },
    "patterns-cache-aside-flow": {
      "title": "Cache-aside read and invalidation paths",
      "originalTitle": "Cache-aside read and invalidation paths",
      "caption": "On a write, follow the application to the database first. Then find the cache deletion. The next reader can repopulate the key.",
      "alt": "Two paths show a read through the cache and a database update followed by cache invalidation.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/cache/cache-aside.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/cache-aside-flow.svg",
      "width": 2900,
      "height": 500,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "285a3c6d4b2121416c865ab53ec9eb995a56065d9ebd715be2a47e4d5527ca68",
      "src": "assets/public/patterns-cache-aside-flow.png"
    },
    "patterns-thundering-herd-problem": {
      "title": "Concurrent cache misses after expiry",
      "originalTitle": "Concurrent cache misses after expiry",
      "caption": "Start with one popular key. Follow how a single expiry becomes many identical database queries.",
      "alt": "The diagram traces a hot key expiry to concurrent misses, simultaneous database queries, and an overloaded database.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/res/thundering-herd.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/thundering-herd-problem.svg",
      "width": 1300,
      "height": 2482,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "df3e31b492d8c0757b4254a0a6af43673ef6290c8c534246e961f0c079d6353e",
      "src": "assets/public/patterns-thundering-herd-problem.png"
    },
    "patterns-mvcc-versions": {
      "title": "Multiple versions of one database row",
      "originalTitle": "Multiple versions of one database row",
      "caption": "Compare snapshots at 170 and 220. The two readers can see different versions of the same row. This is a teaching model for snapshot visibility.",
      "alt": "Three versions of a row are shown with visibility ranges. The earlier reader sees version 2 and the later reader sees version 3.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/data/mvcc.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/mvcc-versions.svg",
      "width": 1819,
      "height": 1198,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "75490b529e7c20e5392e8f079e06d8a8245b0bcd32579923d08730fb104a8df7",
      "src": "assets/public/patterns-mvcc-versions.png"
    },
    "patterns-saga-compensation": {
      "title": "A saga with compensation",
      "originalTitle": "A saga with compensation",
      "caption": "Follow the successful order and payment steps. When shipping fails, trace the refund and order cancellation in reverse order.",
      "alt": "A sequence diagram shows a saga coordinator calling order, payment, and shipping services, then issuing compensating actions.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/data/saga.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/saga-compensation.svg",
      "width": 1300,
      "height": 1546,
      "changes": "Rendered as PNG.",
      "sourceSha256": "4f678fe952ac11e7e9ae1597a208b2c7967813ab7e6a1073ae7b62509995eab4",
      "src": "assets/public/patterns-saga-compensation.png"
    },
    "patterns-materialized-view": {
      "title": "Precomputed results for analytics",
      "originalTitle": "Precomputed results for analytics",
      "caption": "Find the stored query result. Refreshing it costs work, and readers can get a stale result between refreshes.",
      "alt": "The diagram illustrates persisting an expensive query result and offers ways to refresh that result from its source tables.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/data/materialized-view-index.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/materialized-view.svg",
      "width": 1300,
      "height": 1792,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "784100818017d1db2e39ecf9ddb7ccdd0f7606fac1b0ee3f5bc082fa62fa302e",
      "src": "assets/public/patterns-materialized-view.png"
    },
    "patterns-multi-tier-storage": {
      "title": "Hot, warm, cold, and archive storage tiers",
      "originalTitle": "Hot, warm, cold, and archive storage tiers",
      "caption": "Follow how older or less frequently read data moves toward colder storage. Check which tier may require a restore step.",
      "alt": "Storage tiers are organized by access frequency, retrieval characteristics, and lifecycle policy.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/cache/cache-hierarchy-storage-tiering.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/multi-tier-storage.svg",
      "width": 1300,
      "height": 2690,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "4cdad677d39eebafb9ef3db5ab27a12a7c7be183b5371bd04f4876a17f80234f",
      "src": "assets/public/patterns-multi-tier-storage.png"
    },
    "patterns-idempotent-consumer": {
      "title": "Handling a message that arrives twice",
      "originalTitle": "Handling a message that arrives twice",
      "caption": "Read where the consumer checks the message ID. A duplicate can be acknowledged without doing the same work a second time if the first result was safely recorded.",
      "alt": "The figure compares a repeated side effect with a consumer that checks a durable processed-message record.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/comm/idempotent-consumer.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/idempotent-consumer.svg",
      "width": 1341,
      "height": 1100,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "f4656a780ecd8561fa631ed550d2f1ab62555bc3c36cb75192d704baa7252417",
      "src": "assets/public/patterns-idempotent-consumer.png"
    },
    "patterns-monolith-structure": {
      "title": "One deployable with several modules",
      "originalTitle": "One deployable with several modules",
      "caption": "Find orders, inventory, billing, and users inside one application process. Compare those same roles in the microservices figure for Skill 053.",
      "alt": "One client reaches an application process containing several business modules that share a database.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/arch/monolith.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/monolith-structure.svg",
      "width": 1300,
      "height": 2400,
      "changes": "Rendered as PNG.",
      "sourceSha256": "12fa81be78349a340e3d9e14c5e33af37d9dea76a6fbf9ef4b09f777ae2d890c",
      "src": "assets/public/patterns-monolith-structure.png"
    },
    "patterns-microservices-structure": {
      "title": "Services deployed separately",
      "originalTitle": "Services deployed separately",
      "caption": "Find each service and its database. The gateway routes requests and the event bus carries updates between services.",
      "alt": "Orders, inventory, billing, and users are separate services behind an API gateway, connected by an event bus.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/arch/microservices.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/microservices-structure.svg",
      "width": 1300,
      "height": 2105,
      "changes": "Rendered as PNG.",
      "sourceSha256": "db5e7a30673c892bae03b713003cd192d8272e70b390fd394e55fca81ae95c27",
      "src": "assets/public/patterns-microservices-structure.png"
    },
    "patterns-decomposition-example": {
      "title": "Splitting services by business capability",
      "originalTitle": "Splitting services by business capability",
      "caption": "Look for the data each service owns. Ask which team can change an order rule without changing the inventory service.",
      "alt": "Technical layers on one side are compared with services organized around orders, catalog, inventory, customers, payment, and shipping.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/arch/service-decomposition.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/decomposition-example.svg",
      "width": 2650,
      "height": 1217,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "b88af10a8b3833ffbade473f37431dcfbb0695250400bdd5d95fe408bd7aef70",
      "src": "assets/public/patterns-decomposition-example.png"
    },
    "patterns-bff-pattern": {
      "title": "Backends tailored to different clients",
      "originalTitle": "Backends tailored to different clients",
      "caption": "Trace mobile and web requests. Tailored backends can gather from the same services while returning different payloads.",
      "alt": "The figure compares a general API with web, mobile, and device backends that fetch from shared services.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/comm/bff.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/bff-pattern.svg",
      "width": 1906,
      "height": 828,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "c594ecf10d50309e97e9ef1eebbe669466afd8bee09fdec3efd22aaf79263b07",
      "src": "assets/public/patterns-bff-pattern.png"
    },
    "patterns-cqrs-architecture": {
      "title": "Separate read and write paths",
      "originalTitle": "Separate read and write paths",
      "caption": "Follow a write into the write store. See how the change feeds separate read views for lists, search, and reporting.",
      "alt": "A command API writes records, a projection updates read stores, and a query API reads those views.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/data/cqrs.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/cqrs-architecture.svg",
      "width": 1300,
      "height": 2131,
      "changes": "Rendered as PNG.",
      "sourceSha256": "bb178f89e9321aab594973656a7607fbbe0c2cc72cf3c1a9cc258d13e635e76d",
      "src": "assets/public/patterns-cqrs-architecture.png"
    },
    "patterns-geode-pattern": {
      "title": "The same service in multiple regions",
      "originalTitle": "The same service in multiple regions",
      "caption": "Follow users toward nearby copies of the service. Then identify where the copies need to coordinate their data.",
      "alt": "A geographic routing layer sends users to US, European, and Asia-Pacific deployments that replicate data.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/ops/deployment-stamps.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/geode-pattern.svg",
      "width": 2318,
      "height": 1115,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "b195367293ab4b11332ce3f388fcb934bf630b327caec6447aef53d37c8db547",
      "src": "assets/public/patterns-geode-pattern.png"
    },
    "patterns-circuit-breaker-states": {
      "title": "Circuit breaker state transitions",
      "originalTitle": "Circuit breaker state transitions",
      "caption": "Follow a failed call through the failure threshold, cooldown, and trial request. Check which transition restores normal traffic.",
      "alt": "Closed, open, and half-open states are connected by failure count, cooldown, and trial outcome.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/res/circuit-breaker.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/circuit-breaker-states.svg",
      "width": 1609,
      "height": 376,
      "changes": "Rendered as PNG.",
      "sourceSha256": "0cb785c29bd0e76b91e315bba7a46a4e46f3bd9665b14e338bea1cdd0051bbb0",
      "src": "assets/public/patterns-circuit-breaker-states.png"
    },
    "patterns-bulkhead": {
      "title": "Separating resource pools to contain failures",
      "originalTitle": "Separating resource pools to contain failures",
      "caption": "Compare a slow service that holds a shared pool with one that can only fill its own pool.",
      "alt": "The figure places shared application worker threads beside dedicated pools for three service dependencies.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/res/bulkhead.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/bulkhead.svg",
      "width": 2900,
      "height": 629,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "45a84398075090ad77f56700e478d2335791e2cb16e258e8084423b2f7e0930e",
      "src": "assets/public/patterns-bulkhead.png"
    },
    "patterns-backpressure": {
      "title": "Slowing the producer when the consumer falls behind",
      "originalTitle": "Slowing the producer when the consumer falls behind",
      "caption": "Compare queue growth with and without a signal to slow the producer. Focus on the arrows that carry feedback upstream.",
      "alt": "One producer overloads an unbounded queue. A second path shows feedback from downstream controlling the producer.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/res/backpressure.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/backpressure.svg",
      "width": 2900,
      "height": 858,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "c3769bf5e7046743c1930483e405b7b392b2ba68c3c76af31b7d326226a6fca5",
      "src": "assets/public/patterns-backpressure.png"
    },
    "patterns-chaos-engineering": {
      "title": "Planning a controlled failure experiment",
      "originalTitle": "Planning a controlled failure experiment",
      "caption": "Pick the metric you expect to stay healthy and decide how you will stop the test. Start with a small, controlled environment.",
      "alt": "A flow diagram outlines a steady-state hypothesis, a test failure, containment, observation, and follow-up.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/ops/chaos-engineering.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/chaos-engineering.svg",
      "width": 1427,
      "height": 1514,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "33b89046601cf97fb59f6a6554e046c0843f72c778e2ed96e3308f83c5245d88",
      "src": "assets/public/patterns-chaos-engineering.png"
    },
    "patterns-application-metrics": {
      "title": "Using metrics to decide when to alert",
      "originalTitle": "Using metrics to decide when to alert",
      "caption": "Find where metrics become alerts. An alert rule needs a signal, a threshold, and a measurement window that match the user impact.",
      "alt": "The diagram identifies metric types, service-health signals, and the path from app metrics to dashboards and alerts.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/ops/log-aggregation-metrics.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/application-metrics.svg",
      "width": 2491,
      "height": 1113,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "78339a2ca407460176c5dafecf0eb56108e19424091be908caecea59d400eb17",
      "src": "assets/public/patterns-application-metrics.png"
    },
    "patterns-api-gateway-structure": {
      "title": "Where a gateway checks requests",
      "originalTitle": "Where a gateway checks requests",
      "caption": "Find the gateway's token check, then trace the request to a service. The service can still enforce permissions on its own data.",
      "alt": "Web, mobile, and partner clients reach a gateway that checks tokens and routes to several services.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/comm/api-gateway.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/api-gateway-structure.svg",
      "width": 1300,
      "height": 793,
      "changes": "Rendered as PNG.",
      "sourceSha256": "feff11d569936c8b8854ce668f4314d3ef2e426a10d3d706a45491de42be6065",
      "src": "assets/public/patterns-api-gateway-structure.png"
    },
    "patterns-request-batching": {
      "title": "Batching changes latency and throughput",
      "originalTitle": "Batching changes latency and throughput",
      "caption": "Compare the number of round trips. A batch can move more items per round trip, while the earliest item may wait for the batch to fill.",
      "alt": "Individual request and response pairs are compared with a single batched trip and size or time-based flush rules.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/comm/batching-pipelining.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/request-batching.svg",
      "width": 2735,
      "height": 448,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "5a7bd5eb64dec6d2c4a55745ac836e9ab1b0711c28797d0bf02db6808b4f729b",
      "src": "assets/public/patterns-request-batching.png"
    },
    "patterns-singular-update-queue": {
      "title": "A single updater for shared state",
      "originalTitle": "A single updater for shared state",
      "caption": "Trace multiple writers into a queue and then one updater. Only that updater changes the shared structure in this design.",
      "alt": "Several threads submit work to a thread-safe queue, and a single thread applies mutations to shared state.",
      "creator": "Ashutosh Sanzgiri",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "licenseEvidence": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/LICENSE",
      "source": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/block/singular-update-queue.md",
      "original": "https://github.com/sanzgiri/patterns/blob/78308da8ee5645dd5964cd340fdc6f6aee70c0e8/reference/diagrams/svg/singular-update-queue.svg",
      "width": 1535,
      "height": 1253,
      "changes": "Corrected escaped punctuation in labels and rendered as PNG.",
      "sourceSha256": "1cc517e9f0473be1a58ed874345ab6583ac20aaad69047736a7ed33adbfa7d84",
      "src": "assets/public/patterns-singular-update-queue.png"
    },
    "pacelc-decision": {
      "title": "PACELC decision tree",
      "originalTitle": "PACELC theorem.png",
      "caption": "Start with the partition branch. Then follow the normal-operation branch to see the latency and consistency trade-off.",
      "alt": "Two branches compare availability and consistency during a partition, and latency and consistency when there is no partition.",
      "creator": "Lightsoar",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:PACELC_theorem.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/3/3c/PACELC_theorem.png",
      "width": 672,
      "height": 750,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "5171d2c6ea38e47d096c7c03ac499aa3f7436cf6377cb3da851ddbb6b5457821",
      "src": "assets/public/pacelc-decision.png"
    },
    "lru-example": {
      "title": "Least recently used eviction example",
      "originalTitle": "Lruexample.png",
      "caption": "Follow the order of the cached items. The item used least recently is the candidate for eviction.",
      "alt": "A stack of four cache entries advances after requests, moving recently accessed entries up and replacing the oldest entry when full.",
      "creator": "Advaitjavadekar",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Lruexample.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/8/88/Lruexample.png",
      "width": 756,
      "height": 372,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "1d597fc906d570fe9b7c95eb092e2f22a512a1ed095f87603aec65db1eda4a0b",
      "src": "assets/public/lru-example.png"
    },
    "recovery-objectives": {
      "title": "Recovery point and recovery time on a timeline",
      "originalTitle": "RPO RTO voorbeeld NL.png",
      "caption": "RPO looks back from the outage to the restore point. RTO looks forward from the outage to the recovery target. The original labels are in Dutch.",
      "alt": "A timeline marks the outage in the middle, RPO on the left from the backup point, and RTO on the right through restoration.",
      "creator": "Lex Tollenaar",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:RPO_RTO_voorbeeld_NL.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/6/6f/RPO_RTO_voorbeeld_NL.png",
      "width": 934,
      "height": 379,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "03a3836b1288064c8d67891c67a9ef03bc868f1e3988d73b4f876450ef225a30",
      "src": "assets/public/recovery-objectives.png"
    },
    "oauth-pkce": {
      "title": "OAuth 2.0 authorization code flow with PKCE",
      "originalTitle": "Mediawiki oauth 2 flow with pkce.svg",
      "caption": "Follow the authorization code first, then the exchange that returns tokens. PKCE ties that exchange to the client that started the flow.",
      "alt": "An application asks MediaWiki for authorization, the user approves, then the application exchanges a code and verifier for a token.",
      "creator": "Premeditated",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:Mediawiki_oauth_2_flow_with_pkce.svg",
      "original": "https://upload.wikimedia.org/wikipedia/commons/f/f0/Mediawiki_oauth_2_flow_with_pkce.svg",
      "width": 1450,
      "height": 870,
      "changes": "Rendered as PNG.",
      "sourceSha256": "9d670e25d363254bb665d094d52317cbf9b56a5f4c8928fab1f217801cfc3491",
      "src": "assets/public/oauth-pkce.png"
    },
    "kubernetes-ha": {
      "title": "Highly available Kubernetes control plane",
      "originalTitle": "Kubernetes High-availability.png",
      "caption": "Trace how callers can reach replicated control-plane components. This shows availability design. Data durability also needs storage protections.",
      "alt": "An external load balancer sends requests to multiple Kubernetes control-plane nodes with API servers and local etcd members.",
      "creator": "Natlibfi-arlehiko",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Kubernetes_High-availability.png",
      "original": "https://upload.wikimedia.org/wikipedia/commons/7/7d/Kubernetes_High-availability.png",
      "width": 1123,
      "height": 794,
      "changes": "PNG copy of the source image.",
      "sourceSha256": "b45667e8eab3d7f13cb8aa3340c7742408dd2a88867db8a28b719cb97d4e1398",
      "src": "assets/public/kubernetes-ha.png"
    }
  }
};

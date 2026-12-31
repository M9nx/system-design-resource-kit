const loadBalancingLessons = {
  21: {
    summary: "Compare a DNS answer with an HTTP load balancer, then see which tier is still overloaded.",
    art: ["An arch sending browser windows toward several servers", "One entry can spread traffic across more than one server."],
    artTile: 6,
    heading: "Put the balancer in front of the busy tier",
    intro: "A load balancer gives clients one entry and spreads work across servers. DNS and an HTTP proxy do that at different times. DNS chooses an address before the connection. An HTTP load balancer sits on the request path and can choose a server for a request it receives. A public balancer does not, by itself, spread a downstream service that every request also calls.",
    terms: [
      ["DNS routing", "Amazon Route 53 answers a DNS query according to a routing policy, such as weighted or failover. The client then connects to an address from that answer. A cached answer can keep a client on the previous address until the record expires. That choice is not an HTTP path decision."],
      ["HTTP load balancer", "NGINX can proxy HTTP to an upstream group. When the group names no other method, it uses round robin across the listed servers. AWS describes an Application Load Balancer as the single point of contact that distributes application traffic across targets such as instances or IP addresses."],
      ["Placement", "Put distribution in front of the group that is out of capacity. The lab assumes each served API request makes 2 inventory calls, each API copy finishes 120 requests/s, and each inventory copy finishes 200 calls/s. Even splitting across the copies you select is a teaching model, not a production trace."]
    ],
    example: ["300 API requests, then the inventory fan-out", [
      "Three API copies at 120 requests/s each can finish 360/s. At 300 requests/s, the public group serves every API request.",
      "Each served API request makes 2 inventory calls, so inventory sees 600 calls/s.",
      "One inventory copy finishes 200 calls/s. With only that copy, 400 calls/s are over its cap.",
      "Three inventory copies at 200 calls/s each can finish 600/s. The public API balancer did not change. The extra copies are what cleared the fan-out in this model."
    ]],
    takeaway: ["Balance the tier that is actually full", "Give the public API one stable entry so a failed copy can be skipped. Then count the calls that fan out behind it. DNS routing and an HTTP balancer answer different questions: one selects an address for a name, and the other forwards requests it already received. Client-side discovery can spread the same downstream calls. The lab only compares one copy with an even split across several copies."],
    refs: ["primerBalancer", "nginxHttp", "dnsroute", "alb"],
    quiz: [
      ["When does a Route 53 routing policy choose an endpoint?", ["When it answers the DNS query", "After it reads the HTTP path", "After the API has finished the request"], 0, "The policy selects the DNS answer. HTTP routing, if any, happens later.", "dnsroute"],
      ["300 served API requests each make 2 inventory calls. One inventory server finishes 200 calls/s. How many calls/s are over its cap?", ["200", "400", "600"], 1, "600 calls arrive and 200 can finish, so 400 do not.", "nginxHttp"]
    ],
    code: ["JavaScript", "Return how many inventory calls per second are over capacity. Each served API request makes callsEach inventory calls. copies servers each finish perCopy calls per second.", "inventoryUnserved(300, 2, 1, 200) → 400\ninventoryUnserved(300, 2, 3, 200) → 0", "Multiply first, then subtract capacity from demand. A negative difference means nothing is unserved.", "function inventoryUnserved(apiRequests, callsEach, copies, perCopy) {\n  const demand = apiRequests * callsEach;\n  const capacity = copies * perCopy;\n  return Math.max(0, demand - capacity);\n}\n\nconsole.assert(inventoryUnserved(300, 2, 1, 200) === 400);\nconsole.assert(inventoryUnserved(300, 2, 3, 200) === 0);\nconsole.assert(inventoryUnserved(0, 2, 1, 200) === 0);", "nginxHttp"]
  },
  23: {
    summary: "Send orders and images through a connection-level rule and a path rule, and see which pool fills up.",
    art: ["An arch sending browser windows toward several servers", "One entry can send a connection to a server, or a request path to a different service."],
    artTile: 6,
    heading: "A connection choice is not a path choice",
    intro: "A layer 4 balancer picks a target for a connection. A layer 7 balancer can read the HTTP request and pick a target for that request. AWS describes a Network Load Balancer as operating at the fourth layer of the OSI model, and an Application Load Balancer as operating at the seventh. NGINX documents TCP and UDP proxying separately from HTTP load balancing.",
    terms: [
      ["Connection level", "For TCP, a Network Load Balancer routes each connection to one target for the life of that connection. The documented flow hash uses the protocol, source and destination addresses and ports, and the TCP sequence number. Two connections from one client can reach different targets because their source ports differ. That choice does not apply a URL path rule."],
      ["Request level", "An Application Load Balancer evaluates listener rules against the request. Path and host conditions can send different URLs to different target groups. For HTTPS, it can terminate TLS and decrypt the request before applying those rules. NGINX's HTTP upstream group proxies HTTP requests. Its stream guide is the TCP and UDP proxy."],
      ["Shared connection", "If both paths travel on one connection, a connection-level balancer has already chosen the target. The lab models that as every request going to the orders pool. A path rule can split them. The pool caps, 100 and 50 requests/s, are illustrative."]
    ],
    example: ["80 orders and 40 images on port 443", [
      "The orders pool can finish 100 requests/s. The media pool can finish 50 requests/s.",
      "A connection-level rule sends all 120 requests/s to the orders pool. The media pool receives none.",
      "The orders pool is 20 requests/s over its cap, so 20 requests/s are unserved in this model.",
      "A path rule sends 80 requests/s to orders and 40 to media. Both are inside their caps, so nothing is unserved."
    ]],
    takeaway: ["Use the layer that can see the decision", "Forward TCP or UDP at connection level when you do not need an HTTP rule, and when one connection staying on one target is acceptable. Use request-level routing when the host or path should choose the service. Terminating TLS lets that hop read the request. Passing TLS through leaves the HTTP path hidden from it."],
    refs: ["alb", "nlb", "nginxHttp", "nginxStream"],
    quiz: [
      ["Which listener rules can forward by URL path?", ["Application Load Balancer", "Network Load Balancer flow hash", "A DNS TTL by itself"], 0, "Path conditions are an application-layer feature.", "alb"],
      ["The lab's connection-level rule receives 80 orders/s and 40 images/s. How many requests/s reach the orders pool?", ["80", "40", "120"], 2, "Both paths follow the one connection choice.", "nlb"]
    ],
    code: ["JavaScript", "Return how many requests per second the orders pool receives. A layer value of \"l7\" sends only orders there. Any other layer sends orders and images there.", "ordersPool('l4', 80, 40) → 120\nordersPool('l7', 80, 40) → 80", "Add the two rates only when the balancer cannot split them by path.", "function ordersPool(layer, orders, images) {\n  if (layer === \"l7\") return orders;\n  return orders + images;\n}\n\nconsole.assert(ordersPool(\"l4\", 80, 40) === 120);\nconsole.assert(ordersPool(\"l7\", 80, 40) === 80);\nconsole.assert(ordersPool(\"l4\", 0, 0) === 0);", "nlb"]
  },
  24: {
    summary: "Count consecutive probe failures and successes, then see which server still receives new requests.",
    art: ["An arch sending browser windows toward several servers", "New requests can stay on the servers a health policy still accepts."],
    artTile: 6,
    heading: "Stop sending new requests to a target that fails its checks",
    intro: "A health check is a separate signal from the user's request. An Application Load Balancer sends its own HTTP checks and counts consecutive results. NGINX Open Source can also skip a server after repeated errors on real proxied requests. The lab uses the consecutive-count rule. It does not model NGINX's fail_timeout clock.",
    terms: [
      ["Active checks", "An Application Load Balancer sends an HTTP or HTTPS GET on an interval. For instance and IP targets, the documented defaults are a 30 second interval, a 5 second timeout, and the path /. UnhealthyThresholdCount consecutive failures mark a target unhealthy. The default is 2, and the range is 2 to 10. HealthyThresholdCount consecutive successes mark it healthy again. The default is 5, and the range is 2 to 10."],
      ["Passive checks", "NGINX's HTTP upstream module can mark a server unavailable after max_fails unsuccessful attempts during fail_timeout. The documented defaults are 1 attempt and 10 seconds. max_fails 0 turns that accounting off. If the upstream group has only one server, those parameters are ignored and that server is not marked unavailable."],
      ["When every target fails", "Removing one bad target helps only while another target remains. If every registered target in an Application Load Balancer target group is unhealthy, the load balancer fails open and routes to those targets anyway. The lab keeps A healthy, so requests move to A while B is out."]
    ],
    example: ["Three failures, then one success", [
      "This lab removes B after 2 consecutive failures and returns it after 2 consecutive successes. Those are the lab thresholds. An Application Load Balancer's documented HealthyThresholdCount default is 5, not 2.",
      "B records 3 failures and then 1 success. Three failures are enough to remove it. One success is not enough to return it.",
      "Twelve new requests arrive while B is out. All 12 go to A.",
      "If B had only 1 failure, it would stay in. Those 12 requests would split 6 and 6. An odd leftover goes to A in this model."
    ]],
    takeaway: ["Write down the count and the failure mode", "A check of / does not prove a database is reachable unless that check uses the dependency. Choose how many failures eject a target and how many successes return it. If every registered target in an Application Load Balancer target group is unhealthy, the load balancer fails open and still routes to those targets. If the group has no registered targets, it returns HTTP 503 instead. NGINX does not mark the only server in an upstream group unavailable."],
    refs: ["albHealth", "albTrouble", "nginxUpstream", "nginxHttp"],
    quiz: [
      ["How many consecutive failed checks does an Application Load Balancer require by default before a target is unhealthy?", ["1", "2", "5"], 1, "UnhealthyThresholdCount defaults to 2.", "albHealth"],
      ["B is already out. The return threshold is 2 and B has 1 success. Where do new requests go in this lab?", ["Only to A", "Only to B", "A and B split them"], 0, "One success is below the return threshold, so B stays out.", "albHealth"]
    ],
    code: ["JavaScript", "Return true when the server still accepts new requests. It stays in while failures is below failureLimit. After it is out, it returns only once successes reaches successLimit.", "inRotation(3, 2, 1, 2) → false\ninRotation(1, 2, 0, 2) → true", "Check the failure count first. The success count matters only after removal.", "function inRotation(failures, failureLimit, successes, successLimit) {\n  if (failures < failureLimit) return true;\n  return successes >= successLimit;\n}\n\nconsole.assert(inRotation(3, 2, 1, 2) === false);\nconsole.assert(inRotation(1, 2, 0, 2) === true);\nconsole.assert(inRotation(3, 2, 2, 2) === true);", "albHealth"]
  },
  22: {
  "artTile": 1,
  "summary": "Compare round robin, least connections, weighted round robin, and hashing when request durations differ or servers join.",
  "art": [
    "A load balancer distributing requests across servers A, B, and C using rotation, active connection counts, or key hashing",
    "Each algorithm chooses a target using different state: rotation order, open connections, weights, or a key hash."
  ],
  "heading": "Pick the algorithm that matches how work arrives",
  "intro": "A load balancer chooses which backend server handles each HTTP request. Round robin is the default in NGINX and HAProxy and rotates through servers in order, per request, without looking at how long earlier requests take. Least connections sends the next request to the server with the fewest active connections, which helps when long connections sit alongside short ones. Hashing maps a client key such as a user ID or IP address to a predictable server; plain modulo hashing moves many keys when a server is added, while consistent hashing (such as NGINX ketama or Envoy ring hash and Maglev) keeps moves near 1/N.",
  "terms": [
    [
      "Round robin",
      "Rotates across servers in turn for each HTTP request (A, B, A, B), ignoring active connection counts or request duration."
    ],
    [
      "Weighted round robin",
      "Assigns a weight to each server so stronger hosts receive proportionally more requests. In NGINX, weights 3, 1, 1 split every 5 requests as 3 to A, 1 to B, and 1 to C."
    ],
    [
      "Least connections",
      "Picks the server with the fewest active connections (NGINX least_conn, HAProxy leastconn). Envoy least request with equal weights samples 2 random hosts and picks the one with fewer active requests."
    ],
    [
      "Hashing and consistent hashing",
      "Maps a request key to a server. NGINX ip_hash hashes the first three octets of IPv4, so clients behind one /24 NAT share a server. Plain modulo hash moves many keys when a server joins. HAProxy balance source with the default hash-type map-based remaps many keys; with hash-type consistent only about 1/N move. NGINX hash $key consistent (ketama) is another consistent option, and consistent hashing moves about 1/N of keys."
    ]
  ],
  "example": [
    "Route 4 requests across A and B when A holds 2 long connections",
    [
      "Server A already holds 2 long-running connections (5 s each in this teaching setup), while Server B has 0 active connections. Four short 20 ms HTTP requests arrive together, before any of them finishes.",
      "Under round robin, the load balancer ignores active connections and sends the 4 requests in order: A, B, A, B. Server A receives 2 more requests even though it is already busy.",
      "Under least connections, the load balancer checks active counts before each request. The 4 requests arrive together, before any finishes. Because A starts at 2 and B at 0, the first two requests go to B (bringing B to 2), and the remaining two split between A and B. If the 20 ms requests instead arrive one after another and each finishes before the next arrives, all 4 would go to B, because B still has 0 active connections and A still has 2.",
      "Under key hashing, every request for user=7 maps to the same server while user=8 can map to another. In the lab, the consistent-hash ring positions A=10, B=50 and C=80 are teaching values. If you add Server C under plain modulo hashing, most keys remap; under consistent hashing (or Envoy Maglev with a 65537-slot table), only about 1/3 of keys move to C.",
      "With weighted round robin (weights 3, 1, 1 across A, B, C), every 5 requests split 3 to A, 1 to B, and 1 to C."
    ]
  ],
  "takeaway": [
    "Match the routing rule to request length and server churn",
    "Use round robin when servers are identical and requests finish in similar times. Switch to least connections (or Envoy's two-choice least request) when some connections stay open much longer than others. Reach for consistent hashing only when locality helps, and remember that plain modulo hashing or ip_hash remaps most clients when capacity changes—and ip_hash groups an entire IPv4 /24 behind one NAT onto a single server."
  ],
  "refs": [
    "nginxHttp",
    "f5NginxLb",
    "envoyLb",
    "haproxyConfig",
    "nginxUpstream"
  ],
  "quiz": [
    [
      "Server A has 2 active connections and Server B has 0. Under NGINX least_conn, which server gets the next request?",
      [
        "Server A",
        "Server B",
        "Alternates regardless of active connections"
      ],
      1,
      "Least connections picks the server with the fewest active connections, so B gets the next request.",
      "nginxHttp"
    ],
    [
      "In Envoy least request with equal weights, how does the load balancer choose a host?",
      [
        "Scans every host in the cluster on every request",
        "Samples 2 random hosts and picks the one with fewer active requests",
        "Hashes the first three octets of the client IPv4 address"
      ],
      1,
      "Envoy least request with equal weights picks 2 random hosts and uses the one with fewer active requests.",
      "envoyLb"
    ]
  ],
  "code": [
    "JavaScript",
    "Return 'A' or 'B' for the next request. For 'rr', send even-indexed requests (0, 2, ...) to 'A' and odd to 'B'. For 'lc', pick the server with fewer active connections (ties go to 'A').",
    "pickServer('rr', 0, 2, 0) → 'A'\npickServer('lc', 0, 2, 0) → 'B'\npickServer('lc', 1, 1, 1) → 'A'",
    "Check the algorithm first. Round robin uses only the request index; least connections compares activeA and activeB.",
    "function pickServer(algorithm, index, activeA, activeB) {\n  if (algorithm === 'lc') return activeB < activeA ? 'B' : 'A';\n  return index % 2 === 0 ? 'A' : 'B';\n}\n\nconsole.assert(pickServer('rr', 0, 2, 0) === 'A');\nconsole.assert(pickServer('lc', 0, 2, 0) === 'B');\nconsole.assert(pickServer('lc', 1, 1, 1) === 'A');",
    "nginxHttp"
  ]
},
  25: {
  "artTile": 2,
  "summary": "See why keeping session state in local server memory fails on node replacement and how a shared session store lets any server take over.",
  "art": [
    "A load balancer routing a browser's cart C7 to Server A, then failing over to Server B with either lost local state or a shared session store",
    "Stickiness pins requests while a host is healthy, but only a shared store keeps cart C7 when Server A fails."
  ],
  "heading": "Move session state out of server memory",
  "intro": "Sticky sessions (session affinity) bind a client to one backend server, usually via a load-balancer cookie. In AWS Application Load Balancer, stickiness.enabled defaults to false; when enabled, the cookie duration defaults to 86400 s (1 day, configurable from 1 s to 604800 s / 7 days) and deregistration delay defaults to 300 s. NGINX Plus offers sticky cookie srv_id expires=1h, while open-source NGINX relies on ip_hash or generic hash. Later requests carrying the cookie skip the normal routing algorithm—but if the pinned target becomes unhealthy or is replaced, the load balancer routes the client to a new target anyway, and any cart kept only in the failed server's local memory is lost.",
  "terms": [
    [
      "Sticky session (session affinity)",
      "Routes later requests with a session cookie back to the same server while it stays healthy, skipping the normal routing algorithm."
    ],
    [
      "Failover with local memory",
      "When Server A fails or is deregistered, the load balancer sends the next request to Server B. Stickiness does not preserve cart C7 in A's RAM, so B sees an empty cart."
    ],
    [
      "Shared session store",
      "Stores session state such as cart C7 in an external store with expiry (for example Redis or Memcached, ~5 ms teaching read). Any healthy server can serve the next request."
    ],
    [
      "Twelve-Factor stateless processes",
      "Processes should share nothing locally; sticky sessions should not be used because replacing or scaling nodes drops in-memory state."
    ]
  ],
  "example": [
    "Follow cart C7 when Server A fails",
    [
      "A browser adds an item to cart C7 through the load balancer, which sends the first request to Server A.",
      "In sticky mode, the load balancer sets a session cookie pointing to A and Server A holds cart C7 in local memory.",
      "Server A fails. When the browser sends its next request, the load balancer sees A is unhealthy and routes the request to Server B.",
      "Because Server B does not have A's memory, cart C7 is gone—even though sticky sessions were enabled.",
      "With a shared session store instead, Server A saves cart C7 to the external store. When A fails and B handles the next request, B reads cart C7 from the store in about 5 ms and the cart survives."
    ]
  ],
  "takeaway": [
    "Keep app servers stateless and externalize session state",
    "AWS ALB turns stickiness off by default for a reason: local session memory couples user state to one machine, breaks smooth deploys and autoscaling, and loses carts when a node dies. Store session data with an expiry in a shared store such as Redis or Memcached so any backend server can answer any request."
  ],
  "refs": [
    "albTargetGroups",
    "albSticky",
    "stateless",
    "awsRel05",
    "f5NginxLb"
  ],
  "quiz": [
    [
      "In AWS Application Load Balancer, what happens when a request carries a stickiness cookie for Server A after Server A becomes unhealthy?",
      [
        "The load balancer holds the request until A recovers",
        "The load balancer picks a new healthy target, and any state only in A's memory is lost",
        "The load balancer copies A's RAM to Server B automatically"
      ],
      1,
      "If the target is unhealthy or deregistered, the ALB picks a new target; stickiness does not keep local memory.",
      "albSticky"
    ],
    [
      "What is the default value of stickiness.enabled on an AWS Application Load Balancer target group?",
      [
        "true (86400 s)",
        "false",
        "true (300 s)"
      ],
      1,
      "ALB stickiness.enabled defaults to false (when turned on, cookie duration defaults to 86400 s).",
      "albTargetGroups"
    ]
  ],
  "code": [
    "JavaScript",
    "Return true when cart C7 survives Server A failing. With a shared store ('shared'), the cart survives even when A fails. With 'sticky', the cart is lost if failA is true.",
    "cartSurvives('sticky', false) → true\ncartSurvives('sticky', true) → false\ncartSurvives('shared', true) → true",
    "A shared store keeps cart C7 regardless of whether A fails; sticky mode only keeps it while A stays up.",
    "function cartSurvives(mode, failA) {\n  if (mode === 'shared') return true;\n  return !failA;\n}\n\nconsole.assert(cartSurvives('sticky', false) === true);\nconsole.assert(cartSurvives('sticky', true) === false);\nconsole.assert(cartSurvives('shared', true) === true);",
    "stateless"
  ]
}
};

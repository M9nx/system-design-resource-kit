const networkingLessons = {
  14: {
    summary: "Follow a hostname to its IP address. Change the cache lifetime and see when clients start using a new address.",
    art: ["Directory cards connecting a browser to a server", "DNS helps the browser find a server address before it sends a web request."],
    heading: "How does a browser find the server?",
    intro: "When you open https://books.example/books/7, DNS helps resolve books.example. The browser then connects to an address from the answer. The /books/7 path is sent later in the HTTP request. This example uses reserved names and addresses for teaching.",
    terms: [
      ["Recursive resolver", "A resolver answers the client. It can reuse a cached answer or query other DNS servers. The operating system or browser may also cache answers."],
      ["Delegation and authority", "On a lookup with an empty cache, a root server can point the resolver to the relevant top-level domain server. That server can point it to the zone’s authoritative servers. The authoritative server gives the record for the name."],
      ["Records and TTL", "An A record carries an IPv4 address, an AAAA record carries an IPv6 address, and a CNAME points a name to another name. TTL is the lifetime of a cached record. A resolver may still return a previous address while its cached data remains valid."]
    ],
    example: ["Move the bookstore to a new IP", [
      "At 0 seconds, the resolver caches 192.0.2.10 with a 60-second TTL.",
      "At 20 seconds, the authoritative record changes to 192.0.2.20. The resolver receives no automatic update for its cached address in this model.",
      "At 45 seconds, a client may still get 192.0.2.10 from that resolver. The cached record has 15 seconds left.",
      "At 60 seconds, the old cached record expires. A fresh lookup can return 192.0.2.20. Another resolver with a different cache history may switch at a different time."
    ]],
    takeaway: ["Separate DNS changes from request routing", "Keep an old endpoint available during a planned migration when possible. Lowering a TTL only affects caches that pick up the new TTL. It cannot shorten every previously cached answer. Once clients have an IP, a load balancer or application can still make routing decisions that DNS never sees."],
    refs: ["primerDns", "dnsSpec", "web"],
    quiz: [
      ["Which part of https://books.example/books/7 is normally resolved by DNS?", ["books.example", "/books/7", "https://books.example/books/7"], 0, "DNS resolves the host name. HTTP carries the resource path.", "web"],
      ["An address is cached for 60 seconds at t = 0. A lookup at t = 45 has how much lifetime left?", ["15 seconds", "45 seconds", "60 seconds"], 0, "Subtract the age of the entry from its TTL.", "dnsSpec"]
    ],
    code: ["Python", "Return whether a cached DNS answer remains valid. It expires as soon as its age reaches the TTL.", "is_fresh(0, 45, 60) → True\nis_fresh(0, 60, 60) → False", "The expiry time is the time you cached it plus its TTL.", "def is_fresh(cached_at, now, ttl):\n    return now < cached_at + ttl\n\nassert is_fresh(0, 45, 60)\nassert not is_fresh(0, 60, 60)\nassert not is_fresh(0, 0, 0)", "dnsSpec"]
  },
  15: {
    summary: "Follow a web request from connection setup to its first response byte. Compare a new connection, a reused one, and a certificate error.",
    art: ["A browser document passing behind a padlock", "TLS protects the connection. HTTP still defines the meaning of the request and response."],
    heading: "HTTP describes the message. TLS protects it.",
    intro: "HTTP is the set of rules for web requests and responses. HTTPS uses a secure transport so the client can authenticate the server and protect data in transit. A failure at the security step can stop the browser before an HTTP request reaches the app.",
    terms: [
      ["HTTP messages", "A request specifies a method such as GET, a target, headers, and sometimes a body. A response carries a status code, headers, and sometimes a body. A 404 response means the HTTP server returned a result about the target."],
      ["TLS handshake", "Client and server agree on protection keys. A typical browser checks the server’s certificate and whether it covers the requested hostname. Once established, TLS protects data against reading or modification in transit by other parties on that connection."],
      ["Connection reuse", "Several HTTP requests can use one existing connection. The lab uses HTTP over TCP and a full TLS 1.3 handshake. HTTP/3 uses QUIC, which combines connection setup and security differently."]
    ],
    example: ["Load a book page over HTTPS", [
      "Assume DNS is done, client-to-server round-trip time is 80 ms, and the server needs 120 ms to produce its first response byte.",
      "A new TCP connection takes about one round trip in this model. A full TLS 1.3 handshake takes another.",
      "The HTTP request and first response byte take one more round trip plus server work. The modeled total is 80 + 80 + 80 + 120 = 360 ms.",
      "On a reused, idle connection, setup work is already done. The model gives 200 ms. A certificate failure stops the request during TLS, so the app sends no HTTP status in that scenario."
    ]],
    takeaway: ["Read the waterfall before optimizing", "Check name resolution, connection setup, TLS, and response time separately. A valid certificate does not guarantee a healthy application. An HTTP 500 means a response reached the client, while an invalid certificate is a connection-level failure. The graph ignores transfer time, redirects, DNS, and local handshake processing."],
    refs: ["http", "tls13", "quic"],
    quiz: [
      ["What does a TLS certificate error in this lab mean?", ["The server sent an HTTP 404", "The browser stopped before sending the HTTP request", "The DNS record necessarily expired"], 1, "The browser did not accept the server connection, so the application exchange never started.", "tls13"],
      ["What part of the modeled cost disappears on an already-open idle connection?", ["Server processing", "The HTTP request round trip", "TCP and TLS setup round trips"], 2, "The existing connection already has a transport session and protection keys.", "http"]
    ],
    code: ["JavaScript", "Estimate time to the first response byte using the lesson’s three-round-trip cold path and one-round-trip reused path. The server processing time is the same.", "firstByte(80, 120, false) → 360\nfirstByte(80, 120, true) → 200", "Add server processing to one or three round trips.", "function firstByte(rtt, serverMs, reused) {\n  return (reused ? 1 : 3) * rtt + serverMs;\n}\n\nconsole.assert(firstByte(80, 120, false) === 360);\nconsole.assert(firstByte(80, 120, true) === 200);", "tls13"]
  },
  16: {
    summary: "Drop data in the middle of a transfer and compare what a TCP or UDP receiver can read.",
    art: ["An ordered freight train and several independent paper parcels", "TCP presents an ordered stream. UDP delivers individual datagrams when they arrive."],
    heading: "Which guarantees does the transport provide?",
    intro: "TCP and UDP both help applications send data across a network. TCP provides a reliable, ordered stream of bytes when the connection works. UDP sends individual datagrams with a small set of built-in features. Application protocols decide what to do on top of these services.",
    terms: [
      ["TCP", "Acknowledgments and retransmission let TCP recover from many losses. A receiving application reads bytes in order. If an earlier piece is missing, later bytes can be held behind it. A connection can still fail."],
      ["UDP", "A UDP datagram keeps a message boundary. It can be lost, duplicated, or arrive out of order. UDP has no built-in retransmission or ordered delivery. An application can add those features if it needs them."],
      ["Application framing", "One TCP send is not one message at the receiver. An application normally uses lengths or delimiters to locate messages in the stream. QUIC is an example of a transport that builds reliable streams on top of UDP."]
    ],
    example: ["Deliver three pieces with a loss in the middle", [
      "The sender transmits at 0, 20, and 40 ms. With a 30 ms one-way path, the pieces would arrive at 30, 50, and 70 ms.",
      "Drop piece 2. At 100 ms the modeled TCP app can read piece 1. Piece 3 has arrived but cannot be read after the gap yet.",
      "The modeled UDP app can read datagrams 1 and 3. It chooses to keep going without the missing datagram.",
      "At 150 ms, the missing TCP piece is recovered in this example. The TCP app can then read all three in order. Real loss recovery depends on the sender, network, and observed acknowledgments."
    ]],
    takeaway: ["Choose based on what old data is worth", "A file needs all its bytes and correct ordering. A live position update may lose value when a newer position is available. Pick the application protocol and describe how it handles missing data, retries, and slow receivers. A small UDP header alone does not guarantee faster delivery."],
    refs: ["tcp", "udp", "quic"],
    quiz: [
      ["With a gap in the middle of a TCP stream, what can the app read first?", ["Only the continuous bytes before the gap", "All later bytes in arrival order", "A separate retransmission request as application data"], 0, "The application receives an ordered byte stream.", "tcp"],
      ["Which transport preserves individual datagram boundaries?", ["TCP", "UDP", "Both transports guarantee the same application boundaries"], 1, "TCP presents bytes. UDP presents datagrams.", "udp"]
    ],
    code: ["Python", "Return the largest continuous prefix of received numbered pieces, starting at 1. Ignore later pieces after the first gap.", "prefix_length({1, 3}) → 1\nprefix_length({1, 2, 3}) → 3", "Keep checking the next number while it exists.", "def prefix_length(received):\n    next_piece = 1\n    while next_piece in received:\n        next_piece += 1\n    return next_piece - 1\n\nassert prefix_length({1, 3}) == 1\nassert prefix_length({1, 2, 3}) == 3\nassert prefix_length(set()) == 0", "tcp"]
  },
  17: {
    summary: "Compare three ways of getting live updates. Change the event rate and count the HTTP exchanges.",
    art: ["Two screens linked by a chat cable", "A live score can travel one way. A chat needs both users to send and receive."],
    heading: "How does a browser receive updates?",
    intro: "A site can keep a request open, receive an HTTP stream, or open a two-way WebSocket. Start with the direction of traffic, expected update frequency, and how you will reconnect after the network drops.",
    terms: [
      ["Long polling", "The browser sends an HTTP request. The server holds it until an event or a timeout, then responds. The browser opens the next request. It can send its own updates with a separate HTTP request."],
      ["Server-Sent Events", "The server sends a text event stream over HTTP. The browser’s EventSource API can reconnect. With event IDs and server support it can resume. The stream sends events from server to browser. Browser writes use a separate request."],
      ["WebSocket", "A long-lived connection can carry messages in both directions. After connection setup, messages travel as WebSocket frames. The app still needs rules for reconnecting and catching up after a disconnect."]
    ],
    example: ["Watch the bookstore’s live event schedule", [
      "Imagine an update every 5 seconds. The browser watches for 60 seconds and sends no updates back.",
      "Long polling starts at 0 seconds, returns at the first event, and starts a new poll after each event before 60 seconds. With a 15-second wait limit, that is 12 poll starts.",
      "An SSE stream stays open for those updates in this model. WebSocket can also stay open. Both have one initial HTTP exchange here.",
      "If the page sends 6 messages of its own, the lab adds 6 HTTP requests for SSE or long polling. It sends those messages over the open WebSocket in the third design."
    ]],
    takeaway: ["Plan the connection lifecycle", "SSE suits many feeds and status screens that mostly send updates one way. WebSocket suits frequent two-way updates such as chat. Long polling can be useful when streaming is hard to support. Check intermediary timeouts, resource limits, reconnection, and the cost of replaying missed events. Count requests separately from new transport connections."],
    refs: ["websocket", "sse", "longPoll"],
    quiz: [
      ["Which browser API directly supports a server-to-browser event stream over HTTP?", ["EventSource", "DNS", "A JSON object by itself"], 0, "EventSource receives server-sent events.", "sse"],
      ["What starts a new long poll?", ["The earlier poll ends after an update or timeout", "Each TCP packet arrives", "The page necessarily opens a new TCP connection"], 0, "A new HTTP request can reuse an existing connection.", "longPoll"]
    ],
    code: ["Python", "Return the time an active long poll ends. Pick the earlier of its deadline and the next event. Assume the event time is at or after the poll starts.", "poll_end(0, 15, 5) → 5\npoll_end(0, 15, 25) → 15", "Compare start + timeout with the next event time.", "def poll_end(start, timeout, next_event):\n    return min(start + timeout, next_event)\n\nassert poll_end(0, 15, 5) == 5\nassert poll_end(0, 15, 25) == 15\nassert poll_end(4, 3, 7) == 7", "longPoll"]
  },
  18: {
    summary: "Read a service contract and inspect actual byte counts for one small message in JSON and Protocol Buffers.",
    art: ["Two interlocking machine pieces and compact colored data blocks", "A service contract tells both endpoints how calls and messages fit together."],
    heading: "A remote call needs a contract and a message format",
    intro: "gRPC lets a client call a method that runs on another service. A common gRPC setup uses Protocol Buffers to describe the methods and messages and generate client and server code. The contract, message encoding, and transport each have a different job.",
    terms: [
      ["Service contract", "The method names and input and output message types. A unary call has one request and one response. gRPC can also stream messages from the client, server, or both."],
      ["Protobuf message", "Fields have numbers and types. The wire data carries numeric field tags and encoded values. Preserve field numbers when evolving a message. When deleting a field, reserve its number so an old sender’s data is not read as a different field."],
      ["Transport cost", "The lab counts message bytes and the gRPC per-message prefix. Network time also depends on HTTP/2 framing and headers, connection reuse, TLS, compression, and server work."]
    ],
    example: ["Send a sensor reading", [
      "Use a proto3 Reading with uint32 sensor_id = 1 and uint32 value = 2, with implicit field presence.",
      "For sensor_id = 7, field 1 takes a one-byte tag and a one-byte value. Field 2 with value = 128 needs a one-byte tag and a two-byte value. The Protobuf body is 5 bytes.",
      "The minified JSON body with keys sensorId and value takes 26 ASCII bytes for the same numbers. A gRPC message adds a 5-byte prefix before the Protobuf body, giving 10 bytes in the modeled record.",
      "When value is zero, the proto3 encoder in this lab omits that field. The numbers change with the data and schema."
    ]],
    takeaway: ["Measure the calls you actually use", "A typed contract is useful when separate services evolve together. Smaller messages do not establish that a complete system is faster. Decide which side needs streaming, test backward compatibility, and measure real traffic with comparable requests and connection settings."],
    refs: ["grpc", "protobuf", "protobufWire", "grpcWire"],
    quiz: [
      ["What should you do with a removed field’s number in a Protobuf schema?", ["Reserve it", "Give it to a new unrelated field immediately", "Move every field down by one"], 0, "Old data can still carry the removed field number.", "protobuf"],
      ["A gRPC call sends one request followed by many server messages. What is it?", ["Client streaming", "Server streaming", "Unary"], 1, "The server sends the sequence of messages.", "grpc"]
    ],
    code: ["Python", "Return the number of base-128 varint bytes for a nonnegative integer. One byte can use 7 bits for the value and one bit to signal another byte.", "varint_bytes(127) → 1\nvarint_bytes(128) → 2", "Shift away seven bits while the current value is at least 128.", "def varint_bytes(value):\n    count = 1\n    while value >= 128:\n        value >>= 7\n        count += 1\n    return count\n\nassert varint_bytes(0) == 1\nassert varint_bytes(127) == 1\nassert varint_bytes(128) == 2\nassert varint_bytes(16384) == 3", "protobufWire"]
  },
  19: {
    summary: "Warm an edge cache, wait until entries expire, and measure how many requests reach the origin.",
    art: ["A globe with nearby edge servers and a larger distant origin", "Many readers can use a nearby copy while the origin handles a smaller share of traffic."],
    heading: "Serve reusable content close to users",
    intro: "A content delivery network, or CDN, runs servers in different locations. A nearby edge can serve a reusable response. On a cache miss it may fetch from the original server, called the origin. The aim is to reduce travel time and avoid repeated work at the origin.",
    terms: [
      ["Edge hit and miss", "A hit uses an eligible cached response. A miss requires a fetch or other work upstream. A response can miss because it has never been stored, expired, or has a different cache key."],
      ["Cache key and lifetime", "A cache key identifies which requests can reuse a response. URL and configured request headers can matter. Cache rules such as Cache-Control control storage and reuse. The lab uses a fixed TTL and refills on expiry."],
      ["Shared and private data", "Public cover images or versioned static scripts are common candidates for reuse. A response with user-specific data needs a suitable cache policy so it is not served to someone else. A shared cache respects HTTP rules and its configuration."]
    ],
    example: ["Serve the same cover image eight times", [
      "Start with an empty edge cache. Readers make eight requests, five seconds apart, at times 0 through 35 seconds.",
      "With a 30-second TTL, the edge goes to the origin at 0 and 30 seconds. The other six requests use the cached copy.",
      "If an edge response takes 20 ms and an origin fetch adds 80 ms, the average is 20 + (2 × 80 ÷ 8) = 40 ms in the model.",
      "With no reusable cache, the edge forwards all eight requests to the origin. The same timings give a 100 ms average."
    ]],
    takeaway: ["Check cacheability and freshness before tuning TTL", "Give changed static files a new versioned URL when possible. For mutable data, choose revalidation or expiration based on how old the answer may be. Measure hit rate per region and per asset type. One busy edge and one object do not predict every reader’s latency."],
    refs: ["primerCdn", "httpCache", "cdn"],
    quiz: [
      ["What is a cache hit at the edge?", ["The edge can serve an eligible stored response", "The origin generates a new response on every request", "The browser always uses no network"], 0, "A hit reuses a stored response at that cache.", "httpCache"],
      ["Which is usually the easier first candidate for a shared CDN cache?", ["A personal account statement", "A public, versioned stylesheet", "An individual checkout session"], 1, "Many users can reuse the same public asset.", "primerCdn"]
    ],
    code: ["JavaScript", "Count edge misses over evenly spaced requests. Use a cold cache and refresh the expiry on every miss.", "countMisses(8, 5, 30) → 2\ncountMisses(8, 5, 0) → 8", "A request at or after expiry is a miss. Start with expiry time zero.", "function countMisses(requests, gap, ttl) {\n  let misses = 0;\n  let expiry = 0;\n  for (let i = 0; i < requests; i += 1) {\n    const time = i * gap;\n    if (time < expiry) continue;\n    misses += 1;\n    expiry = time + ttl;\n  }\n  return misses;\n}\n\nconsole.assert(countMisses(8, 5, 30) === 2);\nconsole.assert(countMisses(8, 5, 0) === 8);", "httpCache"]
  },
  20: {
    summary: "Follow who an intermediary acts for, where it sends a request, and what happens when its policy rejects the request.",
    art: ["A gateway arch routing to two server cabinets", "An intermediary can accept one public entry and route traffic to different services."],
    heading: "Which side does the proxy represent?",
    intro: "A proxy sits between endpoints. A forward proxy acts for clients going out to destinations. A reverse proxy acts for services receiving traffic. An API gateway is an API entry point that often works as a reverse proxy and applies shared policies.",
    terms: [
      ["Forward proxy", "Clients or their network send outbound traffic to it. It can allow approved destinations and keep access logs. The client may explicitly connect to the proxy instead of opening a direct connection to the destination."],
      ["Reverse proxy", "Clients connect to one published entry. The reverse proxy chooses an upstream service, for example by host or path. It can also handle TLS termination, caching, or load distribution depending on how it is configured."],
      ["API gateway", "A reverse-facing entry for API calls. It can route requests and enforce shared rules such as authentication or rate limits. A backend still needs to authorize actions using business rules that only it knows."]
    ],
    example: ["Route a bookstore request", [
      "On an office network, the forward proxy may allow a reader to open a documentation site and relay the reply. An outbound policy can deny that request before it reaches the destination.",
      "At the bookstore’s entry, a reverse proxy can send /books to the catalog service and /covers to the image service.",
      "An API gateway can choose the same catalog route and first check the caller’s credentials. In the lab, absent or invalid credentials return 401 before upstream work.",
      "The graph adds client-to-entry time, intermediary work, and upstream time. A rejection leaves out the upstream leg. These are illustrative costs, not performance measurements."
    ]],
    takeaway: ["Choose the intermediary by its job", "Define who operates it, which requests enter it, and which rules it owns. Give it timeouts and useful logs. A shared gateway can simplify policy deployment and also become a bottleneck during a failure. Keep resource ownership and business checks explicit in backend services."],
    refs: ["primerProxy", "proxy", "apiGateway", "http"],
    quiz: [
      ["An office routes employee traffic to external sites through a shared intermediary. Which role is that?", ["Forward proxy", "Reverse proxy", "Origin server for every external site"], 0, "The proxy acts for the clients going out.", "proxy"],
      ["In the lab, a gateway sends 401 before calling the catalog. What is recorded for the upstream leg?", ["No upstream call", "A successful catalog fetch", "A DNS update"], 0, "The gateway’s credential check stopped the request before forwarding.", "apiGateway"]
    ],
    code: ["JavaScript", "Choose an upstream for bookstore paths. Return the catalog for /books or /books/…, the image service for /covers or /covers/…, and null for other paths.", "upstream('/books/7') → 'catalog'\nupstream('/covers/7') → 'images'\nupstream('/bookstore') → null", "Compare the first path segment after the leading slash.", "function upstream(path) {\n  if (!path.startsWith('/')) return null;\n  const [, segment] = path.split('/');\n  if (segment === 'books') return 'catalog';\n  if (segment === 'covers') return 'images';\n  return null;\n}\n\nconsole.assert(upstream('/books/7') === 'catalog');\nconsole.assert(upstream('/covers/7') === 'images');\nconsole.assert(upstream('/bookstore') === null);", "apiGateway"]
  }
};

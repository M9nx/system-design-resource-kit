const networkingLabs = {
  14: {
    title: "Watch a cached DNS record expire",
    description: "The resolver has the old address at t = 0. Try reading before or at expiry. In this model the authoritative change is effective at the chosen time.",
    fields: [
      { key: "ttl", label: "DNS TTL (seconds)", value: 60, min: 5, max: 3600 },
      { key: "moved", label: "Server moves at (seconds)", value: 20, min: 1, max: 7200 },
      { key: "lookup", label: "Reader looks up at (seconds)", value: 45, min: 0, max: 7200 }
    ],
    measure: ({ ttl, moved, lookup }) => {
      const result = dnsLookup(ttl, moved, lookup);
      return {
        chart: "Lifetime of the DNS answer returned",
        unit: "s",
        scale: ttl,
        bars: [["Full lifetime from the record", ttl], ["Remaining lifetime at lookup", result.remaining]],
        stats: [
          ["Resolver result", result.cached ? "Cached answer" : "Fresh lookup"],
          ["IP address returned", result.address]
        ],
        status: result.cached && lookup >= moved
          ? "The authoritative address has changed. This resolver still returns its cached copy."
          : result.cached ? "The resolver can answer from cache."
            : "The old entry has expired. The resolver starts a fresh lookup and caches the answer."
      };
    }
  },
  15: {
    title: "Trace a request to its first byte",
    description: "This lab uses HTTP over TCP. DNS is already complete. Each cold setup stage uses one round trip and the server work applies only after an HTTP request arrives.",
    fields: [
      { key: "mode", label: "Connection scenario", value: "cold", options: [
        ["cold", "New TCP + TLS 1.3 connection"], ["reuse", "Reuse an existing connection"], ["invalid", "New connection fails certificate check"]
      ] },
      { key: "roundTrip", label: "Round-trip time (ms)", value: 80, min: 1, max: 1000 },
      { key: "server", label: "Server work (ms)", value: 120, min: 0, max: 5000 }
    ],
    measure: ({ mode, roundTrip, server }) => {
      const result = requestTiming(mode, roundTrip, server);
      return {
        chart: "Time spent in each stage",
        unit: "ms",
        scale: roundTrip + server,
        bars: [["TCP setup", result.tcp], ["TLS setup or failure", result.tls], ["HTTP request and first byte", result.http, "No HTTP request"]],
        stats: [["Time to first response byte", result.total === null ? "No response" : result.total, "ms"]],
        status: result.total === null
          ? "The modeled attempt stops after " + (result.tcp + result.tls) + " ms of network setup. The app receives no HTTP request."
          : "The total adds setup that had to run, one HTTP round trip, and server work."
      };
    }
  },
  16: {
    title: "Inspect the receiver after a loss",
    description: "With no loss, pieces arrive at 30, 50, and 70 ms. In this teaching model, the dropped TCP piece is recovered a chosen time after its original 50 ms arrival. The UDP app does not retry.",
    fields: [
      { key: "lost", label: "Drop piece 2", value: true },
      { key: "at", label: "Observe at (ms)", value: 100, min: 0, max: 1500 },
      { key: "repair", label: "Extra TCP recovery time (ms)", value: 100, min: 20, max: 1000 }
    ],
    measure: ({ lost, at, repair }) => {
      const result = transportDelivery(at, lost, repair);
      return {
        chart: "Pieces visible to the application",
        unit: "pieces",
        scale: 3,
        bars: [["TCP stream", result.tcp.length], ["UDP datagrams", result.udp.length]],
        stats: [
          ["TCP can read", result.tcp.join(", ") || "Nothing yet"],
          ["UDP can read", result.udp.join(", ") || "Nothing yet"]
        ],
        status: lost && at >= 70 && at < 50 + repair
          ? "Piece 3 reached the receiver. TCP holds it behind the missing piece. The UDP app can already read datagram 3."
          : "The results show which data the application can read at " + at + " ms."
      };
    }
  },
  17: {
    title: "Count HTTP exchanges in one minute",
    description: "The session starts at t = 0 and stops just before t = 60. All connections stay available. Client messages use separate HTTP requests with long polling and SSE. The model counts the WebSocket handshake as one initial HTTP exchange.",
    fields: [
      { key: "events", label: "Seconds between server events", value: 5, min: 1, max: 60 },
      { key: "timeout", label: "Long poll maximum wait (seconds)", value: 15, min: 1, max: 60 },
      { key: "outgoing", label: "Client messages per session", value: 6, min: 0, max: 60 }
    ],
    measure: ({ events, timeout, outgoing }) => {
      const result = streamingExchanges(events, timeout, outgoing);
      return {
        chart: "HTTP exchanges started during the session",
        unit: "exchanges",
        scale: result.longPollHttp,
        bars: [["Long polling and client requests", result.longPollHttp], ["SSE and client requests", result.sseHttp], ["WebSocket handshake", result.socketHttp]],
        stats: [
          ["Server events before t = 60", result.events],
          ["Long poll starts", result.longPolls],
          ["Client messages", outgoing]
        ],
        status: "The counts are HTTP exchanges. They do not count frames, packets, or new TCP connections."
      };
    }
  },
  18: {
    title: "Compare the size of one message",
    description: "Use proto3 uint32 fields numbered 1 and 2. The fields have implicit presence, so default zero values are omitted. The JSON uses minified ASCII. Multiply by identical messages to compare totals.",
    fields: [
      { key: "id", label: "Sensor ID", value: 7, min: 0, max: 4294967295 },
      { key: "reading", label: "Reading value", value: 128, min: 0, max: 4294967295 },
      { key: "count", label: "Message count", value: 1, min: 1, max: 10000 }
    ],
    measure: ({ id, reading, count }) => {
      const result = readingBytes(id, reading, count);
      return {
        chart: "Bytes for the selected number of readings",
        unit: "bytes",
        scale: Math.max(result.json, result.framed),
        bars: [["JSON bodies", result.json], ["Protobuf bodies", result.protobuf], ["Protobuf with gRPC prefixes", result.framed]],
        stats: [["Prefix overhead", 5 * count, "bytes"], ["Value varint alone", reading === 0 ? "Omitted by this schema" : varintBytes(reading), "bytes"]],
        status: "The totals omit transport headers, TLS, compression, and transfer delays."
      };
    }
  },
  19: {
    title: "Warm one edge cache",
    description: "Start with an empty cache and one public asset. Every request can reuse the same cache key. The edge adds 20 ms and a miss adds the modeled origin cost. A zero TTL means no reuse.",
    fields: [
      { key: "requests", label: "Requests to one edge", value: 8, min: 1, max: 200 },
      { key: "gap", label: "Seconds between requests", value: 5, min: 1, max: 3600 },
      { key: "ttl", label: "Cache TTL (seconds)", value: 30, min: 0, max: 86400 },
      { key: "origin", label: "Extra cost of an origin fetch (ms)", value: 80, min: 0, max: 5000 }
    ],
    measure: ({ requests, gap, ttl, origin }) => {
      const result = edgeDelivery(requests, gap, ttl, origin);
      return {
        chart: "Requests forwarded to the origin",
        unit: "requests",
        scale: requests,
        bars: [["Without reusable edge cache", requests], ["With the selected edge TTL", result.misses]],
        stats: [["Edge hits", result.hits], ["Average response time", result.averageMs, "ms"]],
        status: "The edge fetches from the origin when it has no fresh copy."
      };
    }
  },
  20: {
    title: "Route a request through an intermediary",
    description: "The office forward proxy reaches a fixed documentation site. The other two roles route by the selected path. The policy switch controls the forward proxy’s allow rule and the gateway’s credential check.",
    fields: [
      { key: "role", label: "Intermediary", value: "gateway", options: [
        ["forward", "Forward proxy"], ["reverse", "Reverse proxy"], ["gateway", "API gateway"]
      ] },
      { key: "path", label: "Bookstore path", value: "books", options: [
        ["books", "/books/7"], ["covers", "/covers/7"]
      ] },
      { key: "allowed", label: "Policy permits the request", value: true },
      { key: "upstream", label: "Upstream round trip and work (ms)", value: 80, min: 1, max: 5000 }
    ],
    measure: ({ role, path, allowed, upstream }) => {
      const result = proxyRoute(role, path, allowed, upstream);
      return {
        chart: "Modeled time by request stage",
        unit: "ms",
        scale: Math.max(10, upstream),
        bars: [["Client to intermediary and back", 10], ["Intermediary work", result.intermediaryMs], ["Upstream round trip and work", result.upstreamMs, "No upstream call"]],
        stats: [
          ["Upstream destination", result.upstreamMs === null ? "No upstream call" : result.destination],
          ["HTTP result in this scenario", result.status],
          ["Total modeled response time", result.totalMs, "ms"]
        ],
        status: result.upstreamMs === null ? "The intermediary responded before sending traffic upstream." : "The request was forwarded to " + result.destination + "."
      };
    }
  }
};

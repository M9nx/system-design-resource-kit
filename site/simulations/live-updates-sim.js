/**
 * Skill 17 (WebSockets, long polling and Server-Sent Events): UML sequence of the three ways to
 * get live updates, a table of HTTP exchanges, and a FlowSim lab that shows the session timeline.
 * Uses the skill 17 lab model streamingExchanges. Defaults: event every 5 s, 15 s long poll wait,
 * 6 client messages. Session runs from t = 0 to just before t = 60.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const format = value => (globalThis.number?.format ?? String)(value);
  const plural = (n, one, many) => format(n) + " " + (n === 1 ? one : many);

  // Same rules as streamingExchanges in networking-models.js, plus the timeline of each poll.
  function streamingExchanges(eventInterval, timeout, outgoing) {
    let longPolls = 0;
    let sentAt = 0;
    let nextEvent = eventInterval;
    const polls = [];
    while (sentAt < 60) {
      longPolls += 1;
      const deadline = sentAt + timeout;
      const end = Math.min(deadline, nextEvent);
      polls.push({ start: sentAt, end, event: end === nextEvent });
      sentAt = end;
      if (sentAt === nextEvent) nextEvent += eventInterval;
    }
    return {
      events: Math.floor(59 / eventInterval),
      longPolls,
      longPollHttp: longPolls + outgoing,
      sseHttp: 1 + outgoing,
      socketHttp: 1,
      polls
    };
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const read = (key, fallback, min, max) => {
      const control = form?.elements.namedItem(key);
      const value = control?.valueAsNumber;
      if (!Number.isFinite(value) || (control && !control.validity.valid)) return fallback;
      return Math.min(max, Math.max(min, value));
    };
    return { events: read("events", 5, 1, 60), timeout: read("timeout", 15, 1, 60), outgoing: read("outgoing", 6, 0, 60) };
  }

  // ---------- UML sequence ----------

  function head(x, y, w, label, type, kind) {
    return '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<rect class="sd-head ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<text class="sd-head-label" x="' + (x + w / 2) + '" y="' + (y + 25) + '" text-anchor="middle">' + esc(label) + '</text>' +
      '<text class="c4-type" x="' + (x + w / 2) + '" y="' + (y + 45) + '" text-anchor="middle">' + esc(type) + '</text>';
  }

  function message(x1, x2, y, label, dashed, m, cls) {
    const dir = x2 > x1 ? 1 : -1;
    return '<line class="sd-msg' + (dashed ? " is-reply" : "") + (cls ? " " + cls : "") + '" x1="' + (x1 + dir * 7) + '" y1="' + y + '" x2="' + (x2 - dir * 9) + '" y2="' + y + '" marker-end="url(#' + m + ')"></line>' +
      '<text class="sd-msg-label l17-msg" x="' + ((x1 + x2) / 2) + '" y="' + (y - 9) + '" text-anchor="middle">' + esc(label) + '</text>';
  }

  function sequenceDiagram() {
    const W = 960, m = "l17-arrow";
    const lanes = [
      { x: 170, label: "Long polling" },
      { x: 480, label: "Server-Sent Events" },
      { x: 790, label: "WebSocket" }
    ];
    const top = 84, bottom = 640;
    const p = [];
    lanes.forEach(l => {
      p.push(head(l.x - 140, 16, 130, "Browser", "[Client]", "is-client"));
      p.push(head(l.x + 10, 16, 130, "Server", "[Application]", "is-api"));
      p.push('<line class="sd-life" x1="' + (l.x - 75) + '" y1="72" x2="' + (l.x - 75) + '" y2="' + bottom + '"></line>');
      p.push('<line class="sd-life" x1="' + (l.x + 75) + '" y1="72" x2="' + (l.x + 75) + '" y2="' + bottom + '"></line>');
      p.push('<text class="l17-lane" x="' + l.x + '" y="' + (top + 22) + '" text-anchor="middle">' + esc(l.label) + '</text>');
    });
    const L = lanes[0].x, S = lanes[1].x, K = lanes[2].x;
    const c = x => x - 75, s = x => x + 75;

    // Long polling
    p.push(message(c(L), s(L), 160, "GET (poll 1)", false, m));
    p.push('<rect class="sd-activation" x="' + (s(L) - 5) + '" y="160" width="10" height="70"></rect>');
    p.push('<text class="l17-side" x="' + (s(L) + 12) + '" y="200">held</text>');
    p.push(message(s(L), c(L), 230, "Event at 5 s", true, m));
    p.push(message(c(L), s(L), 280, "GET (poll 2)", false, m));
    p.push('<rect class="sd-activation" x="' + (s(L) - 5) + '" y="280" width="10" height="70"></rect>');
    p.push('<text class="l17-side" x="' + (s(L) + 12) + '" y="320">held</text>');
    p.push(message(s(L), c(L), 350, "Event at 10 s", true, m));
    p.push('<text class="l17-side-mid" x="' + L + '" y="392" text-anchor="middle">Each response ends the poll.</text>');
    p.push('<text class="l17-side-mid" x="' + L + '" y="412" text-anchor="middle">The browser opens the next one.</text>');
    p.push(message(c(L), s(L), 470, "Client message: new HTTP request", false, m, "l17-client"));
    p.push('<text class="l17-side-mid" x="' + L + '" y="560" text-anchor="middle">12 poll starts in 60 s,</text>');
    p.push('<text class="l17-side-mid" x="' + L + '" y="580" text-anchor="middle">plus 6 client requests: 18</text>');

    // SSE
    p.push(message(c(S), s(S), 160, "GET (EventSource)", false, m));
    p.push('<rect class="sd-activation" x="' + (s(S) - 5) + '" y="160" width="10" height="250"></rect>');
    p.push(message(s(S), c(S), 220, "event: score", true, m));
    p.push(message(s(S), c(S), 270, "event: score", true, m));
    p.push(message(s(S), c(S), 320, "event: score", true, m));
    p.push('<text class="l17-side-mid" x="' + S + '" y="392" text-anchor="middle">One response stays open.</text>');
    p.push('<text class="l17-side-mid" x="' + S + '" y="412" text-anchor="middle">Events come from the server</text>');
    p.push('<text class="l17-side-mid" x="' + S + '" y="430" text-anchor="middle">to the browser only.</text>');
    p.push(message(c(S), s(S), 470, "Client message: new HTTP request", false, m, "l17-client"));
    p.push('<text class="l17-side-mid" x="' + S + '" y="560" text-anchor="middle">1 stream request,</text>');
    p.push('<text class="l17-side-mid" x="' + S + '" y="580" text-anchor="middle">plus 6 client requests: 7</text>');

    // WebSocket
    p.push(message(c(K), s(K), 160, "GET with Upgrade", false, m));
    p.push(message(s(K), c(K), 205, "101 Switching Protocols", true, m));
    p.push('<rect class="l17-open" x="' + (c(K) - 6) + '" y="222" width="' + (s(K) - c(K) + 12) + '" height="200" rx="3"></rect>');
    p.push(message(s(K), c(K), 262, "frame: score", true, m));
    p.push(message(c(K), s(K), 310, "frame: chat message", false, m, "l17-client"));
    p.push(message(s(K), c(K), 358, "frame: score", true, m));
    p.push('<text class="l17-side-mid" x="' + K + '" y="392" text-anchor="middle">After 101, messages are frames,</text>');
    p.push('<text class="l17-side-mid" x="' + K + '" y="412" text-anchor="middle">not HTTP requests, both ways.</text>');
    p.push('<text class="l17-side-mid" x="' + K + '" y="470" text-anchor="middle">Client messages use the open connection.</text>');
    p.push('<text class="l17-side-mid" x="' + K + '" y="560" text-anchor="middle">1 handshake,</text>');
    p.push('<text class="l17-side-mid" x="' + K + '" y="580" text-anchor="middle">plus 6 frames: 1 HTTP exchange</text>');

    const H = 690;
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.unshift(p.pop());
    p.push('<text class="sd-note l17-note" x="480" y="668" text-anchor="middle">Default session: an event every 5 s for 60 s, and 6 messages from the browser. Counts are HTTP exchanges, not frames or connections.</text>');

    return '<figure class="sd-figure" data-skill-diagram="l17-sequence">' +
      '<figcaption class="sd-caption"><span class="sd-kind">UML sequence</span> Long polling, Server-Sent Events and WebSocket</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l17-title l17-desc">' +
      '<title id="l17-title">UML sequence diagrams of long polling, Server-Sent Events and WebSocket</title>' +
      '<desc id="l17-desc">Long polling: the browser sends a GET that the server holds, the server responds with the event at 5 s, and the browser sends the next poll, which returns the event at 10 s. Each response ends the poll. A client message is a new HTTP request. In 60 s there are 12 poll starts plus 6 client requests, 18 in all. Server-Sent Events: one GET opens an EventSource stream that stays open, and the server sends events to the browser. A client message is a new HTTP request. 1 stream request plus 6 client requests is 7. WebSocket: the browser sends GET with Upgrade, the server answers 101 Switching Protocols, and then frames travel both ways. Client messages use the open connection. The handshake is 1 HTTP exchange.</desc>' +
      '<defs><marker id="' + m + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  function exchangeTable() {
    const rows = [
      ["Long polling", "One per poll: each poll ends with an event or a timeout", "A separate HTTP request for each", "12 + 6 = 18"],
      ["Server-Sent Events", "One GET opens the stream, which stays open", "A separate HTTP request for each", "1 + 6 = 7"],
      ["WebSocket", "One HTTP handshake, then frames", "Frames on the open connection", "1"]
    ];
    return '<figure class="sd-figure lb-types" data-skill-diagram="l17-exchanges">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> HTTP exchanges in the default 60 s session</figcaption><div class="lb-types-scroll" tabindex="0"><table>' +
      '<thead><tr><th scope="col">Design</th><th scope="col">Server updates</th><th scope="col">Messages from the browser</th><th scope="col">HTTP exchanges</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>').join("") +
      '</tbody></table></div></figure>';
  }

  // ---------- simulation ----------

  const COLUMNS = [{ id: "browser", label: "Browser" }, { id: "design", label: "Connection" }, { id: "server", label: "Server" }];

  function buildGraph(s, r) {
    return {
      columns: COLUMNS,
      nodes: [
        { id: "browser", column: "browser", kind: "client", label: "Browser", detail: plural(s.outgoing, "message", "messages") + " to send", width: 170 },
        { id: "lp", column: "design", kind: "balancer", label: "Long polling", detail: plural(r.longPolls, "poll start", "poll starts"), width: 190 },
        { id: "sse", column: "design", kind: "health", label: "SSE stream", detail: "1 stream request", width: 190 },
        { id: "ws", column: "design", kind: "dns", label: "WebSocket", detail: "1 handshake", width: 190 },
        { id: "server", column: "server", kind: "api", label: "Server", detail: plural(r.events, "event", "events") + " before 60 s", width: 180 }
      ],
      edges: [
        { id: "b-lp", from: "browser", to: "lp" },
        { id: "b-sse", from: "browser", to: "sse" },
        { id: "b-ws", from: "browser", to: "ws" },
        { id: "lp-s", from: "lp", to: "server" },
        { id: "sse-s", from: "sse", to: "server" },
        { id: "ws-s", from: "ws", to: "server" }
      ]
    };
  }

  function timelineMarkup(s, r) {
    const x = t => 124 + t / 60 * 800;
    const parts = [];
    parts.push('<svg class="l17-timeline" viewBox="0 0 960 250" role="img" aria-label="Session timeline from 0 to 60 seconds for the three designs">');
    for (let t = 0; t <= 60; t += 10) {
      parts.push('<line class="l17-grid" x1="' + x(t) + '" y1="20" x2="' + x(t) + '" y2="222"></line>');
      parts.push('<text class="l17-tick" x="' + x(t) + '" y="240" text-anchor="middle">' + t + ' s</text>');
    }
    const rows = [["Long polling", 50], ["SSE", 110], ["WebSocket", 170]];
    rows.forEach(([label, y]) => {
      parts.push('<text class="l17-row" x="116" y="' + (y + 5) + '" text-anchor="end">' + label + '</text>');
      parts.push('<line class="l17-axis" x1="' + x(0) + '" y1="' + y + '" x2="' + x(60) + '" y2="' + y + '"></line>');
    });
    // server events on every row
    for (let k = 1; k * s.events < 60; k += 1) {
      rows.forEach(([, y]) => parts.push('<path class="l17-event" d="M' + (x(k * s.events) - 5) + ' ' + (y - 14) + ' l5 8 l5 -8 z"></path>'));
    }
    r.polls.forEach(poll => {
      const x1 = x(poll.start), x2 = x(Math.min(poll.end, 60));
      parts.push('<rect class="l17-poll' + (poll.event ? "" : " is-timeout") + '" x="' + x1 + '" y="42" width="' + Math.max(1.5, x2 - x1) + '" height="16"></rect>');
    });
    parts.push('<rect class="l17-stream" x="' + x(0) + '" y="102" width="' + (x(60) - x(0)) + '" height="16"></rect>');
    parts.push('<rect class="l17-socket" x="' + x(0) + '" y="162" width="' + (x(60) - x(0)) + '" height="16"></rect>');
    parts.push('</svg>');
    return parts.join("");
  }

  function panelsMarkup(s, r) {
    const timeouts = r.polls.filter(p => !p.event).length;
    const card = (id, title, lines, total) => '<div class="l17-card" data-l17-card="' + id + '"><h4>' + esc(title) + '</h4><ul>' +
      lines.map(l => '<li>' + esc(l) + '</li>').join("") + '</ul><p>HTTP exchanges: <b>' + format(total) + '</b></p></div>';
    return '<div class="l17-cards">' +
      card("lp", "Long polling", [
        plural(r.longPolls, "poll start", "poll starts") + (timeouts ? ", " + plural(timeouts, "ended", "ended") + " by timeout" : ", each ended by an event"),
        "Browser messages: " + plural(s.outgoing, "separate HTTP request", "separate HTTP requests")
      ], r.longPollHttp) +
      card("sse", "Server-Sent Events", [
        "1 stream request stays open",
        "Browser messages: " + plural(s.outgoing, "separate HTTP request", "separate HTTP requests")
      ], r.sseHttp) +
      card("ws", "WebSocket", [
        "1 HTTP handshake, then frames",
        "Browser messages: " + plural(s.outgoing, "frame", "frames") + " on the open connection"
      ], r.socketHttp) +
      '</div>';
  }

  function connect(root, row) {
    if (row !== 17 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", sequenceDiagram() + exchangeTable());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-l17-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim l17-sim";
    holder.dataset.l17Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Open each kind of connection and count the HTTP exchanges";
    holder.append(heading);
    const mount = document.createElement("div");
    holder.append(mount);
    const panel = document.createElement("div");
    holder.append(panel);
    output.before(holder);

    let settings = readLabSettings(root);
    let steps = 0;
    const model = s => streamingExchanges(s.events, s.timeout, s.outgoing);
    const designs = [["b-lp", "lp-s", "Long poll"], ["b-sse", "sse-s", "SSE stream"], ["b-ws", "ws-s", "WS handshake"]];

    const sim = globalThis.FlowSim.mount(mount, {
      label: "A browser opens a long polling request, an SSE stream and a WebSocket to the server.",
      ...buildGraph(settings, model(settings)),
      route: () => {
        const [a, b, tag] = designs[steps % 3];
        steps += 1;
        return [{ path: [a, b], tag }];
      },
      legend: [{ key: "request", label: "HTTP exchange" }],
      toggleHint: false,
      downLegend: false,
      counters: [{ id: "server", label: "Reached server", nodes: ["server"] }],
      sentLabel: "Connections opened",
      droppedLabel: "Unserved",
      tickLabel: "Step",
      interval: 1600
    });

    function refresh() {
      settings = readLabSettings(root);
      const r = model(settings);
      sim.update(buildGraph(settings, r));
      panel.innerHTML = timelineMarkup(settings, r) + panelsMarkup(settings, r) +
        '<p class="l17-key">Triangles mark server events. Each long polling bar is one poll, from its start to the event or timeout that ends it.</p>';
    }

    const form = section.querySelector("[data-lesson-lab-form]");
    const afterLab = () => queueMicrotask(refresh);
    form?.addEventListener("input", afterLab);
    form?.addEventListener("change", afterLab);
    form?.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => { steps = 0; sim.reset(); afterLab(); });
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => { steps = 0; });
    refresh();
  }

  globalThis.LiveUpdatesSim = { connect };
})();

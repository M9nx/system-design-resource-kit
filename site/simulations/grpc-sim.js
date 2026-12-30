/**
 * Skill 18 (gRPC and Protocol Buffers): UML sequence of the four RPC types, a byte table for one
 * sensor reading, and a FlowSim lab that shows the encoded message and the chosen RPC type.
 * Uses the skill 18 lab model readingBytes. Defaults: sensor_id 7, value 128, 1 message.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const format = value => (globalThis.number?.format ?? String)(value);
  const plural = (n, one, many) => format(n) + " " + (n === 1 ? one : many);

  function varintBytes(value) {
    let count = 1;
    while (value >= 128) { value = Math.floor(value / 128); count += 1; }
    return count;
  }

  // Same rules as readingBytes in networking-models.js.
  function readingBytes(sensorId, value, messages) {
    const protobuf = (sensorId === 0 ? 0 : 1 + varintBytes(sensorId)) + (value === 0 ? 0 : 1 + varintBytes(value));
    const json = JSON.stringify({ sensorId, value }).length;
    return { protobuf: protobuf * messages, framed: (protobuf + 5) * messages, json: json * messages };
  }

  // Bytes of one proto3 body, as hex, for the field list.
  function varintHex(value) {
    const out = [];
    do {
      let b = value % 128;
      value = Math.floor(value / 128);
      if (value > 0) b += 128;
      out.push(b.toString(16).padStart(2, "0"));
    } while (value > 0);
    return out;
  }

  function fields(sensorId, value) {
    const list = [];
    if (sensorId !== 0) list.push({ field: 1, name: "sensor_id", value: sensorId, bytes: ["08"].concat(varintHex(sensorId)) });
    if (value !== 0) list.push({ field: 2, name: "value", value, bytes: ["10"].concat(varintHex(value)) });
    return list;
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const read = (key, fallback, min, max) => {
      const control = form?.elements.namedItem(key);
      const value = control?.valueAsNumber;
      if (!Number.isFinite(value) || (control && !control.validity.valid)) return fallback;
      return Math.min(max, Math.max(min, value));
    };
    return { id: read("id", 7, 0, 4294967295), reading: read("reading", 128, 0, 4294967295), count: read("count", 1, 1, 10000) };
  }

  const RPC = {
    unary: { label: "Unary", requests: 1, responses: 1, text: "One request, one response." },
    server: { label: "Server streaming", requests: 1, responses: 3, text: "One request, then several responses from the server." },
    client: { label: "Client streaming", requests: 3, responses: 1, text: "Several requests from the client, then one response." },
    bidi: { label: "Bidirectional streaming", requests: 3, responses: 3, text: "Both sides send messages independently." }
  };

  // ---------- UML sequence ----------

  function head(x, y, w, label, type, kind) {
    return '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<rect class="sd-head ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<text class="sd-head-label" x="' + (x + w / 2) + '" y="' + (y + 25) + '" text-anchor="middle">' + esc(label) + '</text>' +
      '<text class="c4-type" x="' + (x + w / 2) + '" y="' + (y + 45) + '" text-anchor="middle">' + esc(type) + '</text>';
  }

  function message(x1, x2, y, label, dashed, m) {
    const dir = x2 > x1 ? 1 : -1;
    return '<line class="sd-msg' + (dashed ? " is-reply" : "") + '" x1="' + (x1 + dir * 7) + '" y1="' + y + '" x2="' + (x2 - dir * 9) + '" y2="' + y + '" marker-end="url(#' + m + ')"></line>' +
      '<text class="sd-msg-label l18-msg" x="' + ((x1 + x2) / 2) + '" y="' + (y - 8) + '" text-anchor="middle">' + esc(label) + '</text>';
  }

  function sequenceDiagram() {
    const W = 960, H = 570, m = "l18-arrow";
    const lanes = [
      { x: 130, label: "Unary" },
      { x: 365, label: "Server streaming" },
      { x: 600, label: "Client streaming" },
      { x: 835, label: "Bidirectional" }
    ];
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    lanes.forEach(l => {
      p.push(head(l.x - 105, 16, 100, "Client", "[Stub]", "is-client"));
      p.push(head(l.x + 5, 16, 100, "Server", "[Service]", "is-api"));
      p.push('<line class="sd-life" x1="' + (l.x - 55) + '" y1="72" x2="' + (l.x - 55) + '" y2="500"></line>');
      p.push('<line class="sd-life" x1="' + (l.x + 55) + '" y1="72" x2="' + (l.x + 55) + '" y2="500"></line>');
      p.push('<text class="l18-lane" x="' + l.x + '" y="104" text-anchor="middle">' + esc(l.label) + '</text>');
    });
    const c = x => x - 55, s = x => x + 55;
    const [U, S, C, B] = lanes.map(l => l.x);

    p.push(message(c(U), s(U), 160, "request", false, m));
    p.push('<rect class="sd-activation" x="' + (s(U) - 5) + '" y="160" width="10" height="60"></rect>');
    p.push(message(s(U), c(U), 220, "response", true, m));
    p.push(message(s(U), c(U), 270, "grpc-status", true, m));

    p.push(message(c(S), s(S), 160, "request", false, m));
    p.push('<rect class="sd-activation" x="' + (s(S) - 5) + '" y="160" width="10" height="190"></rect>');
    p.push(message(s(S), c(S), 215, "response 1", true, m));
    p.push(message(s(S), c(S), 260, "response 2", true, m));
    p.push(message(s(S), c(S), 305, "response 3", true, m));
    p.push(message(s(S), c(S), 350, "grpc-status", true, m));

    p.push(message(c(C), s(C), 160, "request 1", false, m));
    p.push('<rect class="sd-activation" x="' + (s(C) - 5) + '" y="160" width="10" height="190"></rect>');
    p.push(message(c(C), s(C), 210, "request 2", false, m));
    p.push(message(c(C), s(C), 260, "request 3", false, m));
    p.push(message(s(C), c(C), 310, "response", true, m));
    p.push(message(s(C), c(C), 350, "grpc-status", true, m));

    p.push(message(c(B), s(B), 160, "request 1", false, m));
    p.push('<rect class="sd-activation" x="' + (s(B) - 5) + '" y="160" width="10" height="190"></rect>');
    p.push(message(s(B), c(B), 205, "response 1", true, m));
    p.push(message(c(B), s(B), 250, "request 2", false, m));
    p.push(message(s(B), c(B), 295, "response 2", true, m));
    p.push(message(s(B), c(B), 350, "grpc-status", true, m));

    p.push('<text class="l18-side" x="' + U + '" y="420" text-anchor="middle">One request,</text>');
    p.push('<text class="l18-side" x="' + U + '" y="440" text-anchor="middle">one response.</text>');
    p.push('<text class="l18-side" x="' + S + '" y="420" text-anchor="middle">One request,</text>');
    p.push('<text class="l18-side" x="' + S + '" y="440" text-anchor="middle">many responses.</text>');
    p.push('<text class="l18-side" x="' + C + '" y="420" text-anchor="middle">Many requests,</text>');
    p.push('<text class="l18-side" x="' + C + '" y="440" text-anchor="middle">one response.</text>');
    p.push('<text class="l18-side" x="' + B + '" y="420" text-anchor="middle">Both sides send</text>');
    p.push('<text class="l18-side" x="' + B + '" y="440" text-anchor="middle">independently.</text>');

    p.push('<text class="sd-note l18-note" x="480" y="526" text-anchor="middle">All four call types run over HTTP/2 and can share one connection.</text>');
    p.push('<text class="sd-note l18-note" x="480" y="548" text-anchor="middle">The status comes in trailers, so HTTP 200 alone does not mean the call succeeded.</text>');

    return '<figure class="sd-figure" data-skill-diagram="l18-sequence">' +
      '<figcaption class="sd-caption"><span class="sd-kind">UML sequence</span> The four gRPC call types</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l18-title l18-desc">' +
      '<title id="l18-title">UML sequence diagrams of unary, server streaming, client streaming and bidirectional gRPC calls</title>' +
      '<desc id="l18-desc">Unary: the client sends one request and the server sends one response and grpc-status. Server streaming: one request, then response 1, response 2, response 3 and grpc-status. Client streaming: request 1, request 2 and request 3, then one response and grpc-status. Bidirectional: request 1, response 1, request 2 and response 2, sent independently, then grpc-status. All four call types run over HTTP/2 and can share one connection. The status comes in trailers, so HTTP 200 alone does not mean the call succeeded.</desc>' +
      '<defs><marker id="' + m + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  function byteTable() {
    const rows = [
      ["Protobuf body", "Field 1: tag 08, value 07. Field 2: tag 10, value 80 01.", "5 bytes"],
      ["gRPC message prefix", "One compressed flag byte and a 4-byte length, before the body.", "5 bytes"],
      ["Protobuf with gRPC prefix", "The modeled gRPC message record.", "10 bytes"],
      ["Minified JSON body", "The same numbers with the keys sensorId and value.", "26 bytes"]
    ];
    return '<figure class="sd-figure lb-types" data-skill-diagram="l18-bytes">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> One reading with sensor_id 7 and value 128</figcaption><div class="lb-types-scroll" tabindex="0"><table>' +
      '<thead><tr><th scope="col">Part</th><th scope="col">What it holds</th><th scope="col">Size</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join("") +
      '</tbody></table></div></figure>';
  }

  // ---------- simulation ----------

  const COLUMNS = [{ id: "client", label: "Client" }, { id: "connection", label: "HTTP/2 connection" }, { id: "server", label: "Server" }];

  function buildGraph(type) {
    const rpc = RPC[type];
    return {
      columns: COLUMNS,
      nodes: [
        { id: "client", column: "client", kind: "client", label: "Client stub", detail: "Sends " + plural(rpc.requests, "request", "requests"), width: 180 },
        { id: "conn", column: "connection", kind: "balancer", label: "HTTP/2 stream", detail: rpc.label, width: 200 },
        { id: "server", column: "server", kind: "api", label: "Server", detail: "Sends " + plural(rpc.responses, "response", "responses"), width: 180 }
      ],
      edges: [
        { id: "c-h", from: "client", to: "conn" },
        { id: "h-s", from: "conn", to: "server" },
        { id: "s-h", from: "server", to: "conn", offset: 0 },
        { id: "h-c", from: "conn", to: "client" }
      ].slice(0, 2).concat([
        { id: "back", from: "server", to: "client", kind: "bypass", exit: "bottom" }
      ])
    };
  }

  function messageMarkup(s) {
    const list = fields(s.id, s.reading);
    const one = readingBytes(s.id, s.reading, 1);
    const rows = list.map(f => '<li class="is-field"><b>Field ' + f.field + ' (' + esc(f.name) + ' = ' + format(f.value) + ')</b><span>' + f.bytes.join(" ") + '</span></li>').join("");
    const omitted = [];
    if (s.id === 0) omitted.push("sensor_id is 0");
    if (s.reading === 0) omitted.push("value is 0");
    return '<div class="l18-message" data-l18-message>' +
      '<h4>One Protobuf message on the wire</h4>' +
      '<div class="l18-bytes"><span class="l18-prefix">gRPC prefix, 5 bytes</span>' +
      (list.length ? list.map(f => '<span class="l18-field">Field ' + f.field + ': ' + f.bytes.join(" ") + '</span>').join("") : '<span class="l18-field">Empty body</span>') +
      '</div>' +
      '<ul>' + rows +
      (omitted.length ? '<li class="is-omitted"><b>Omitted</b><span>' + esc(omitted.join(" and ")) + ', so the default is not sent</span></li>' : "") +
      '</ul>' +
      '<p>Protobuf body: <b>' + plural(one.protobuf, "byte", "bytes") + '</b>. With the prefix: <b>' + plural(one.framed, "byte", "bytes") + '</b>. JSON body: <b>' + plural(one.json, "byte", "bytes") + '</b>.</p>' +
      '<p class="l18-wire">The wire carries field numbers, not field names.</p>' +
      '</div>';
  }

  function rpcMarkup(type) {
    const rpc = RPC[type];
    return '<div class="l18-rpc" data-l18-rpc="' + type + '"><h4>' + esc(rpc.label) + '</h4><p>' + esc(rpc.text) + '</p>' +
      '<p>Messages in this call: <b>' + plural(rpc.requests, "request", "requests") + '</b>, <b>' + plural(rpc.responses, "response", "responses") + '</b>, then grpc-status in the trailers.</p></div>';
  }

  function connect(root, row) {
    if (row !== 18 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", sequenceDiagram() + byteTable());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-l18-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim l18-sim";
    holder.dataset.l18Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Send the reading over one HTTP/2 connection and read its bytes";
    holder.append(heading);
    const controls = document.createElement("div");
    controls.className = "l18-controls";
    controls.innerHTML = '<label>RPC type <select data-l18-type>' +
      Object.keys(RPC).map(k => '<option value="' + k + '">' + esc(RPC[k].label) + '</option>').join("") +
      '</select></label>';
    holder.append(controls);
    const mount = document.createElement("div");
    holder.append(mount);
    const panel = document.createElement("div");
    holder.append(panel);
    output.before(holder);

    let settings = readLabSettings(root);
    let type = "unary";
    let stepIndex = 0;

    // Messages of the chosen call, in order. Each Step sends one message.
    function callMessages(t) {
      const rpc = RPC[t];
      const list = [];
      if (t === "bidi") {
        for (let i = 1; i <= 3; i += 1) { list.push({ dir: "req", n: i }); list.push({ dir: "res", n: i }); }
      } else {
        for (let i = 1; i <= rpc.requests; i += 1) list.push({ dir: "req", n: i });
        for (let i = 1; i <= rpc.responses; i += 1) list.push({ dir: "res", n: i });
      }
      return list;
    }

    const sim = globalThis.FlowSim.mount(mount, {
      label: "A client stub calls the server over one HTTP/2 connection.",
      ...buildGraph(type),
      route: () => {
        const list = callMessages(type);
        const msg = list[stepIndex % list.length];
        stepIndex += 1;
        const many = list.length > 2;
        if (msg.dir === "req") return [{ path: ["c-h", "h-s"], tag: many ? "Request " + msg.n : "Request" }];
        return [{ path: ["back"], kind: "reply", tag: many && RPC[type].responses > 1 ? "Response " + msg.n : "Response" }];
      },
      legend: [{ key: "request", label: "Request" }, { key: "reply", label: "Response" }],
      toggleHint: false,
      downLegend: false,
      counters: [
        { id: "server", label: "Requests at server", nodes: ["server"] },
        { id: "client", label: "Responses at client", nodes: ["client"] }
      ],
      sentLabel: "Messages sent",
      droppedLabel: "Unserved",
      tickLabel: "Step",
      interval: 1400
    });

    function refresh() {
      settings = readLabSettings(root);
      sim.update(buildGraph(type));
      panel.innerHTML = '<div class="l18-panels">' + rpcMarkup(type) + messageMarkup(settings) + '</div>';
    }

    controls.querySelector("[data-l18-type]").addEventListener("change", event => {
      type = RPC[event.target.value] ? event.target.value : "unary";
      stepIndex = 0;
      sim.reset();
      refresh();
    });

    const form = section.querySelector("[data-lesson-lab-form]");
    const afterLab = () => queueMicrotask(refresh);
    form?.addEventListener("input", afterLab);
    form?.addEventListener("change", afterLab);
    form?.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      type = "unary";
      controls.querySelector("[data-l18-type]").value = "unary";
      stepIndex = 0;
      sim.reset();
      afterLab();
    });
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => { stepIndex = 0; });
    refresh();
  }

  globalThis.GrpcSim = { connect };
})();

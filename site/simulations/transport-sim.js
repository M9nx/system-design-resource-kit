/**
 * Skill 16 (TCP versus UDP): UML sequence of three pieces with a loss, a TCP versus UDP table,
 * and a FlowSim lab showing what each receiving application can read.
 * Uses the skill 16 lab model transportDelivery. Pieces are sent at 0, 20 and 40 ms and would
 * arrive at 30, 50 and 70 ms. Defaults: piece 2 dropped, observe at 100 ms, TCP recovery 100 ms later.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const format = value => (globalThis.number?.format ?? String)(value);
  const SENT = { 1: 0, 2: 20, 3: 40 };
  const ARRIVE = { 1: 30, 2: 50, 3: 70 };

  // Same rules as transportDelivery in networking-models.js.
  function transportDelivery(readAt, dropped, repairDelay) {
    const first = readAt >= 30;
    const second = !dropped && readAt >= 50;
    const third = readAt >= 70;
    const repaired = dropped && readAt >= 50 + repairDelay;
    return {
      tcp: [...(first ? [1] : []), ...(second || repaired ? [2] : []), ...(third && (second || repaired) ? [3] : [])],
      udp: [...(first ? [1] : []), ...(second ? [2] : []), ...(third ? [3] : [])]
    };
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const lost = form?.elements.namedItem("lost") ? !!form.elements.namedItem("lost").checked : true;
    const read = (key, fallback, min, max) => {
      const control = form?.elements.namedItem(key);
      const value = control?.valueAsNumber;
      if (!Number.isFinite(value) || (control && !control.validity.valid)) return fallback;
      return Math.min(max, Math.max(min, value));
    };
    return { lost, at: read("at", 100, 0, 1500), repair: read("repair", 100, 20, 1000) };
  }

  const list = pieces => pieces.length ? pieces.join(", ") : "nothing yet";

  // Where each piece is at the observe time, for the receiver buffer.
  function pieceState(n, s, proto) {
    if (s.at < SENT[n]) return "Not sent yet";
    if (s.at < ARRIVE[n]) return "On the way";
    if (n === 2 && s.lost) {
      if (proto === "udp") return "Lost, never arrives";
      return s.at >= 50 + s.repair ? "Recovered at " + format(50 + s.repair) + " ms" : "Lost, waiting for resend";
    }
    return "Arrived at " + ARRIVE[n] + " ms";
  }

  // ---------- UML sequence ----------

  function head(x, y, w, label, type, kind) {
    return '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<rect class="sd-head ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<text class="sd-head-label l16-head" x="' + (x + w / 2) + '" y="' + (y + 25) + '" text-anchor="middle">' + esc(label) + '</text>' +
      '<text class="c4-type" x="' + (x + w / 2) + '" y="' + (y + 45) + '" text-anchor="middle">' + esc(type) + '</text>';
  }

  function message(x1, x2, y, label, dashed, m, cls) {
    const dir = x2 > x1 ? 1 : -1;
    return '<line class="sd-msg' + (dashed ? " is-reply" : "") + (cls ? " " + cls : "") + '" x1="' + (x1 + dir * 7) + '" y1="' + y + '" x2="' + (x2 - dir * 9) + '" y2="' + y + '" marker-end="url(#' + m + ')"></line>' +
      '<text class="sd-msg-label l16-msg" x="' + ((x1 + x2) / 2) + '" y="' + (y - 9) + '" text-anchor="middle">' + esc(label) + '</text>';
  }

  function sequenceDiagram() {
    const W = 960, H = 720, m = "l16-arrow";
    const X = { sender: 110, net: 350, buffer: 600, app: 850 };
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.push('<line class="l16-split" x1="480" y1="0" x2="480" y2="0"></line>');
    [["sender", "Sender", "[Application]", "is-client", 130], ["net", "Network", "[Path]", "is-balancer", 120],
     ["buffer", "Receiver buffer", "[Transport]", "is-health", 160], ["app", "Receiving app", "[Application]", "is-api", 150]
    ].forEach(([id, label, type, kind, w]) => p.push(head(X[id] - w / 2, 20, w, label, type, kind)));
    Object.values(X).forEach(cx => p.push('<line class="sd-life" x1="' + cx + '" y1="76" x2="' + cx + '" y2="660"></line>'));

    p.push(message(X.sender, X.net, 130, "Piece 1, sent at 0 ms", false, m));
    p.push(message(X.net, X.buffer, 170, "Piece 1 arrives at 30 ms", false, m));
    p.push(message(X.sender, X.net, 220, "Piece 2, sent at 20 ms", false, m));
    // piece 2 is dropped in the network
    p.push('<line class="sd-msg l16-lost" x1="' + (X.net + 7) + '" y1="260" x2="' + (X.net + 110) + '" y2="260"></line>');
    p.push('<path class="l16-cross" d="M' + (X.net + 104) + ' 252 l16 16 M' + (X.net + 120) + ' 252 l-16 16"></path>');
    p.push('<text class="sd-msg-label l16-msg l16-lost-label" x="' + (X.net + 64) + '" y="250" text-anchor="middle">Piece 2 dropped</text>');
    p.push(message(X.sender, X.net, 310, "Piece 3, sent at 40 ms", false, m));
    p.push(message(X.net, X.buffer, 350, "Piece 3 arrives at 70 ms", false, m));

    p.push('<rect class="sd-frame" x="470" y="380" width="470" height="146" rx="3"></rect>');
    p.push('<path class="sd-frame-tab" d="M470 380 h44 v18 l-10 10 h-34 z"></path>');
    p.push('<text class="sd-frame-label" x="478" y="399">TCP</text>');
    p.push(message(X.buffer, X.app, 430, "At 100 ms: piece 1 only", true, m));
    p.push('<text class="sd-frame-note" x="705" y="458" text-anchor="middle">Piece 3 waits in the buffer behind the gap.</text>');
    p.push(message(X.buffer, X.app, 506, "At 150 ms: pieces 1, 2, 3 in order", true, m));

    p.push('<rect class="sd-frame" x="470" y="540" width="470" height="80" rx="3"></rect>');
    p.push('<path class="sd-frame-tab" d="M470 540 h46 v18 l-10 10 h-36 z"></path>');
    p.push('<text class="sd-frame-label" x="478" y="559">UDP</text>');
    p.push(message(X.buffer, X.app, 596, "Datagrams 1 and 3, no resend", true, m));

    p.push('<text class="sd-note l16-note" x="480" y="690" text-anchor="middle">TCP delivers an ordered byte stream and resends lost data. UDP delivers datagrams as they arrive and does not resend.</text>');

    return '<figure class="sd-figure" data-skill-diagram="l16-sequence">' +
      '<figcaption class="sd-caption"><span class="sd-kind">UML sequence</span> Three pieces with piece 2 dropped</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l16-title l16-desc">' +
      '<title id="l16-title">UML sequence diagram of three pieces sent over TCP and UDP with piece 2 dropped</title>' +
      '<desc id="l16-desc">The sender sends piece 1 at 0 ms, piece 2 at 20 ms and piece 3 at 40 ms. Piece 1 arrives at the receiver buffer at 30 ms and piece 3 at 70 ms. Piece 2 is dropped in the network. With TCP, at 100 ms the receiving app can read only piece 1, and at 150 ms it can read pieces 1, 2 and 3 in order after the resend. With UDP, the app gets datagrams 1 and 3, and datagram 2 is not resent.</desc>' +
      '<defs><marker id="' + m + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  function compareTable() {
    const rows = [
      ["Order", "Delivers bytes in the order they were sent. Later bytes wait behind a gap.", "Datagrams can arrive out of order. UDP does not reorder them."],
      ["Retransmission", "Acknowledgments and retransmission let TCP recover from many losses.", "No built-in retransmission. An application can add it if it needs it."],
      ["Message boundaries", "A byte stream: one send is not one message at the receiver. Applications use lengths or delimiters.", "Each datagram keeps its message boundary."]
    ];
    return '<figure class="sd-figure lb-types" data-skill-diagram="l16-compare">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> TCP versus UDP</figcaption><div class="lb-types-scroll" tabindex="0"><table>' +
      '<thead><tr><th scope="col">Question</th><th scope="col">TCP</th><th scope="col">UDP</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join("") +
      '</tbody></table></div></figure>';
  }

  // ---------- simulation ----------

  const COLUMNS = [{ id: "sender", label: "Sender" }, { id: "receiver", label: "Receiver" }, { id: "app", label: "Receiving apps" }];

  function buildGraph(s) {
    return {
      columns: COLUMNS,
      nodes: [
        { id: "sender", column: "sender", kind: "client", label: "Sender", detail: "Sends at 0, 20, 40 ms", width: 190 },
        { id: "receiver", column: "receiver", kind: "balancer", label: "Receiver buffer", detail: "Holds arrived pieces", width: 180 },
        { id: "tcp", column: "app", kind: "api", label: "TCP app", detail: "Reads in order", width: 170 },
        { id: "udp", column: "app", kind: "inventory", label: "UDP app", detail: "Reads arrivals", width: 170 }
      ],
      edges: [
        { id: "s-r", from: "sender", to: "receiver" },
        { id: "r-tcp", from: "receiver", to: "tcp" },
        { id: "r-udp", from: "receiver", to: "udp" }
      ]
    };
  }

  function bufferMarkup(s, r) {
    const row = proto => [1, 2, 3].map(n => {
      const state = pieceState(n, s, proto);
      const readable = (proto === "tcp" ? r.tcp : r.udp).includes(n);
      const held = proto === "tcp" && n === 3 && state.startsWith("Arrived") && !readable;
      const cls = readable ? "is-read" : held ? "is-held" : state.startsWith("Lost") ? "is-lost" : "is-waiting";
      const note = readable ? "read by app" : held ? "held behind gap" : state;
      return '<li class="' + cls + '"><b>Piece ' + n + '</b><span>' + esc(note) + '</span></li>';
    }).join("");
    return '<div class="l16-buffers">' +
      '<div class="l16-buffer" data-l16-buffer="tcp"><h4>TCP receiver at ' + format(s.at) + ' ms</h4><ul>' + row("tcp") + '</ul><p>TCP app can read: <b>' + esc(list(r.tcp)) + '</b></p></div>' +
      '<div class="l16-buffer" data-l16-buffer="udp"><h4>UDP receiver at ' + format(s.at) + ' ms</h4><ul>' + row("udp") + '</ul><p>UDP app can read: <b>' + esc(list(r.udp)) + '</b></p></div>' +
      '</div>';
  }

  function connect(root, row) {
    if (row !== 16 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", sequenceDiagram() + compareTable());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-l16-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim l16-sim";
    holder.dataset.l16Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Send three pieces and see what each receiving app can read";
    holder.append(heading);
    const mount = document.createElement("div");
    holder.append(mount);
    const panel = document.createElement("div");
    holder.append(panel);
    output.before(holder);

    let settings = readLabSettings(root);
    let sent = 0;

    const sim = globalThis.FlowSim.mount(mount, {
      label: "A sender sends three pieces to a receiver buffer. The panels below show what the TCP app and the UDP app can read.",
      ...buildGraph(settings),
      route: () => {
        settings = readLabSettings(root);
        sent = sent % 3 + 1;
        const lost = sent === 2 && settings.lost;
        return [{ path: ["s-r"], tag: "Piece " + sent, drop: lost }];
      },
      legend: [{ key: "request", label: "Piece" }],
      toggleHint: false,
      downLegend: false,
      counters: [
        { id: "receiver", label: "Reached receiver", nodes: ["receiver"] }
      ],
      sentLabel: "Pieces sent",
      droppedLabel: "Dropped",
      tickLabel: "Piece",
      interval: 1600
    });

    function refresh() {
      settings = readLabSettings(root);
      const r = transportDelivery(settings.at, settings.lost, settings.repair);
      panel.innerHTML = bufferMarkup(settings, r);
    }

    const form = section.querySelector("[data-lesson-lab-form]");
    const afterLab = () => queueMicrotask(refresh);
    form?.addEventListener("input", afterLab);
    form?.addEventListener("change", afterLab);
    form?.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => { sent = 0; sim.reset(); afterLab(); });
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => { sent = 0; });
    refresh();
  }

  globalThis.TransportSim = { connect };
})();

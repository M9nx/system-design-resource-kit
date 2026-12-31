/* Skill 8: C4 Deployment, CAP/PACELC UML sequence diagrams and two-region FlowSim. */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function arrowDefs(prefix) {
    return '<defs>' +
      '<marker id="' + prefix + '-solid" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker>' +
      '<marker id="' + prefix + '-open" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9" class="sd-arrow-open"/></marker>' +
    "</defs>";
  }

  function c4Box(x, y, w, h, kind, title, sub, lines) {
    return '<g>' +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<text class="c4-name" x="' + (x + 12) + '" y="' + (y + 25) + '">' + esc(title) + "</text>" +
      '<text class="c4-type" x="' + (x + 12) + '" y="' + (y + 42) + '">' + esc(sub) + "</text>" +
      lines.map((line, i) => '<text class="c4-desc" x="' + (x + 12) + '" y="' + (y + 61 + i * 16) + '">' + esc(line) + "</text>").join("") +
    "</g>";
  }

  function deploymentDiagram() {
    const p = "cap8-dep";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 320" role="img" aria-label="C4 Deployment diagram showing Region A and Region B, each with an API and seat replica, connected by an inter-region link">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="320"/>',

      // Region A
      '<rect class="c4-deploy" x="20" y="22" width="352" height="244" rx="6"/>',
      '<text class="c4-deploy-title" x="36" y="48">Region A</text>',
      '<text class="c4-type" x="36" y="66">[Local work: 20 ms]</text>',
      c4Box(36, 84, 144, 158, "api", "API A", "[Online]", ["Buyer A writes", "reserve 1 seat", "from 2 -> 1"]),
      c4Box(206, 84, 150, 158, "inventory", "Replica A", "[Seats: 2]", ["Authoritative", "in Region A"]),
      '<path class="c4-arrow" d="M 180 162 L 204 162" marker-end="url(#' + p + '-solid)"/>',

      // Inter-region link
      '<path class="c4-arrow is-dashed" d="M 374 162 L 584 162" marker-end="url(#' + p + '-solid)" marker-start="url(#' + p + '-solid)"/>',
      '<text class="c4-arrow-label" x="480" y="138" text-anchor="middle">Inter-region link</text>',
      '<text class="c4-type" x="480" y="156" text-anchor="middle">[80 ms RTT healthy / can split]</text>',
      '<text class="c4-desc" x="480" y="192" text-anchor="middle">Both regions keep running</text>',
      '<text class="c4-desc" x="480" y="210" text-anchor="middle">when this link breaks</text>',

      // Region B
      '<rect class="c4-deploy" x="588" y="22" width="352" height="244" rx="6"/>',
      '<text class="c4-deploy-title" x="604" y="48">Region B</text>',
      '<text class="c4-type" x="604" y="66">[Reads 10 ms after ack]</text>',
      c4Box(604, 84, 150, 158, "inventory", "Replica B", "[Seats: 2]", ["Sees 1 after sync", "or stale 2 / refused"]),
      c4Box(780, 84, 144, 158, "api", "API B", "[Online]", ["Reader B checks", "seat count"]),
      '<path class="c4-arrow" d="M 780 162 L 756 162" marker-end="url(#' + p + '-solid)"/>',

      '<text class="sd-note" x="20" y="298">There is no permanent "CA" choice: partitions happen to the network link. CAP consistency means linearizability, not ACID.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-cap-deployment"><figcaption class="sd-caption"><span class="sd-kind">C4 Deployment</span> Two regions with replicas joined by a partitionable link</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  const SEQ_LANES = [
    { id: "buyer", label: "Buyer A", kind: "client", x: 100 },
    { id: "regA", label: "Region A", kind: "api", x: 340 },
    { id: "regB", label: "Region B", kind: "inventory", x: 620 },
    { id: "reader", label: "Reader B", kind: "client", x: 860 }
  ];

  function laneX(id) {
    return SEQ_LANES.find(l => l.id === id).x;
  }

  function seqDiagram(id, kind, caption, aria, height, frames, msgs, footer) {
    const heads = SEQ_LANES.map(l => {
      const w = 136;
      const x = l.x - w / 2;
      return '<g>' +
        '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="22" width="' + w + '" height="40" rx="4"/>' +
        '<rect class="sd-head is-' + l.kind + '" x="' + x + '" y="18" width="' + w + '" height="40" rx="4"/>' +
        '<text class="sd-head-label" x="' + l.x + '" y="44" text-anchor="middle">' + esc(l.label) + "</text>" +
        '<line class="sd-life" x1="' + l.x + '" y1="58" x2="' + l.x + '" y2="' + (height - 42) + '"/>' +
      "</g>";
    }).join("");

    const frameHtml = frames.map(f =>
      '<rect class="sd-frame" x="24" y="' + f.y + '" width="912" height="' + f.h + '"/>' +
      '<rect class="sd-frame-tab" x="24" y="' + f.y + '" width="' + f.tabW + '" height="24"/>' +
      '<text class="sd-frame-label" x="32" y="' + (f.y + 17) + '">' + esc(f.label) + "</text>"
    ).join("");

    const msgHtml = msgs.map(m => {
      const x1 = laneX(m.from);
      const x2 = laneX(m.to);
      const mid = (x1 + x2) / 2;
      const marker = m.reply ? id + "-open" : id + "-solid";
      const cls = "sd-msg" + (m.reply ? " is-reply" : "");
      return '<g>' +
        '<line class="' + cls + '" x1="' + x1 + '" y1="' + m.y + '" x2="' + x2 + '" y2="' + m.y + '" marker-end="url(#' + marker + ')"/>' +
        '<text class="sd-msg-label" x="' + mid + '" y="' + (m.y - 7) + '" text-anchor="middle">' + esc(m.label) + "</text>" +
      "</g>";
    }).join("");

    const svg = '<svg class="sd-svg" viewBox="0 0 960 ' + height + '" role="img" aria-label="' + esc(aria) + '">' +
      arrowDefs(id) +
      '<rect class="sd-bg" x="0" y="0" width="960" height="' + height + '"/>' +
      heads + frameHtml + msgHtml +
      '<text class="sd-note" x="24" y="' + (height - 14) + '">' + esc(footer) + "</text>" +
      "</svg>";
    return '<figure class="sd-figure" data-skill-diagram="' + id + '"><figcaption class="sd-caption"><span class="sd-kind">' + esc(kind) + "</span> " + esc(caption) + '</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function capSequence() {
    return seqDiagram(
      "seq-cap-partition",
      "UML Sequence",
      "CAP during a network partition: CP refuses unverified operations vs AP acks locally",
      "UML sequence diagram comparing CP refusal and AP local acknowledgment during a network partition",
      430,
      [
        { y: 78, h: 150, tabW: 280, label: "PARTITION · CP (Consistency)" },
        { y: 240, h: 140, tabW: 270, label: "PARTITION · AP (Availability)" }
      ],
      [
        { from: "buyer", to: "regA", y: 128, label: "Reserve seat (2 -> 1)" },
        { from: "regA", to: "regB", y: 154, label: "Replicate? [LINK SPLIT - blocked]", reply: true },
        { from: "regA", to: "buyer", y: 184, label: "No ack / refused (fast error != availability)", reply: true },
        { from: "reader", to: "regB", y: 210, label: "Read seats -> Refused (cannot verify)" },
        { from: "buyer", to: "regA", y: 290, label: "Reserve seat -> A acks locally in 20 ms (seats=1)" },
        { from: "reader", to: "regB", y: 332, label: "B still shows 2 (last seat can be sold twice)", reply: true }
      ],
      "Under CP, both regions cannot sell the last seat. Under AP, both sides stay available but risk conflicting sales."
    );
  }

  function pacelcSequence() {
    return seqDiagram(
      "seq-pacelc-else",
      "UML Sequence",
      "PACELC 'Else' on a healthy link: wait for consistency (100 ms) vs answer locally (20 ms)",
      "UML sequence diagram showing PACELC latency versus consistency trade-off on a healthy link",
      416,
      [
        { y: 78, h: 146, tabW: 320, label: "HEALTHY LINK · EC (Wait for B)" },
        { y: 236, h: 132, tabW: 310, label: "HEALTHY LINK · EL (Local ack)" }
      ],
      [
        { from: "buyer", to: "regA", y: 124, label: "Reserve seat (20 ms local)" },
        { from: "regA", to: "regB", y: 152, label: "Sync replicate (80 ms RTT) -> B sets 1" },
        { from: "regA", to: "buyer", y: 184, label: "Ack in 100 ms (B shows 1 after ack)", reply: true },
        { from: "buyer", to: "regA", y: 286, label: "Reserve seat -> Ack locally in 20 ms" },
        { from: "regA", to: "regB", y: 316, label: "Async update arrives in 40 ms (half RTT)", reply: true },
        { from: "reader", to: "regB", y: 348, label: "Read 10 ms after ack -> B still shows 2 (stale)" }
      ],
      "The extra 80 ms on a healthy link is PACELC (Else: Latency vs Consistency), not CAP."
    );
  }

  const COLUMNS = [
    { id: "clients", label: "Clients", nodeWidth: 210 },
    { id: "regA", label: "Region A", nodeWidth: 210 },
    { id: "link", label: "Inter-Region Link", nodeWidth: 210 },
    { id: "regB", label: "Region B", nodeWidth: 210 }
  ];

  function readSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const split = Boolean(form?.elements.namedItem("split")?.checked);
    const roundTrip = Math.max(0, Number(form?.elements.namedItem("roundTrip")?.valueAsNumber) || 0);
    return { split, roundTrip };
  }

  function computeView(s, policy) {
    const out = globalThis.partitionOutcomes
      ? globalThis.partitionOutcomes(s.split, s.roundTrip)
      : { coordinatedMs: s.split ? null : 20 + s.roundTrip, localMs: 20, localReply: s.split || s.roundTrip > 20 ? "2 available seats" : "1 available seat" };
    if (policy === "cp") {
      return {
        ackText: s.split ? "No ack (refused)" : out.coordinatedMs + " ms (20+" + s.roundTrip + " RTT)",
        seatsA: s.split ? "Refused: 2 seats" : "1 seat (coordinated)",
        seatsB: s.split ? "Refused (unverified)" : "1 seat (synced)",
        blocked: s.split
      };
    }
    const stale = out.localReply.startsWith("2");
    return {
      ackText: out.localMs + " ms (local ack)",
      seatsA: "1 seat (local write)",
      seatsB: stale ? (s.split ? "2 seats (conflict!)" : "2 seats (stale)") : "1 seat (propagated)",
      blocked: false
    };
  }

  function buildGraph(s, policy) {
    const v = computeView(s, policy);
    const nodes = [
      { id: "buyer", column: "clients", kind: "client", label: "Buyer A", detail: v.ackText },
      { id: "reader", column: "clients", kind: "client", label: "Reader B", detail: "Reads @ +10 ms" },
      { id: "regA", column: "regA", kind: "api", label: "Replica A", detail: v.seatsA },
      { id: "link", column: "link", kind: "dns", label: s.split ? "Link SPLIT" : "Link Healthy", detail: s.split ? "Messages dropped" : s.roundTrip + " ms RTT", down: s.split },
      { id: "regB", column: "regB", kind: "db", label: "Replica B", detail: v.seatsB }
    ];
    const edges = [
      { id: "b-a", from: "buyer", to: "regA" },
      { id: "a-l", from: "regA", to: "link", dashed: s.split },
      { id: "l-b", from: "link", to: "regB", dashed: s.split },
      { id: "r-b", from: "reader", to: "regB", kind: "bypass" }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function mountCapSim(host, root, state) {
    let sim;
    const initial = buildGraph(readSettings(root), state.policy);

    function route() {
      const s = readSettings(root);
      if (state.policy === "cp") {
        if (s.split) {
          return [
            { path: ["b-a", "a-l"], note: "NO ACK", drop: true },
            { path: ["r-b"], note: "REFUSED", drop: true, delay: 200 }
          ];
        }
        return [
          { path: ["b-a", "a-l", "l-b"], note: (20 + s.roundTrip) + "ms" },
          { path: ["r-b"], note: "1 seat", delay: 260 }
        ];
      }
      // AP / local mode
      const out = globalThis.partitionOutcomes ? globalThis.partitionOutcomes(s.split, s.roundTrip) : { localReply: "2 available seats" };
      const stale = out.localReply.startsWith("2");
      return [
        { path: ["b-a"], note: "20ms" },
        { path: ["a-l"], note: s.split ? "SPLIT" : "ASYNC", drop: s.split, delay: 140 },
        { path: ["r-b"], note: stale ? "2 STALE" : "1 seat", drop: s.split, delay: 260 }
      ];
    }

    sim = globalThis.FlowSim.mount(host, {
      ...initial,
      route,
      label: "Two-region seat reservation simulation for CAP and PACELC",
      sentLabel: "Reservations stepped",
      dropLabel: "Refused / split",
      toggleHint: false,
      legendHint: "Toggle CP vs AP and break the inter-region link to compare consistency, latency and availability."
    });

    function redraw() {
      const graph = buildGraph(readSettings(root), state.policy);
      sim.update(graph);
      const cur = new Set(sim.down());
      graph.nodes.forEach(n => { if (Boolean(n.down) !== cur.has(n.id)) sim.toggle(n.id); });
    }
    sim.cap = { redraw };
    return sim;
  }

  function controlsMarkup() {
    return '<div class="placement-options" role="group" aria-label="Consistency policy and link state">' +
      '<div class="placement-modes" role="group" aria-label="Policy">' +
        '<button type="button" class="button" data-cap-policy="cp" aria-pressed="true">CP / Wait (coordinated)</button>' +
        '<button type="button" class="button" data-cap-policy="ap" aria-pressed="false">AP / Local (fast local ack)</button>' +
      "</div>" +
      '<button type="button" class="button" data-cap-split aria-pressed="false">Break link (partition)</button>' +
    "</div>";
  }

  function connect(root, row) {
    if (row !== 8 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", deploymentDiagram() + capSequence() + pacelcSequence());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-cap-sim]")) return;

    const state = { policy: "cp" };
    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.capSim = "";
    holder.innerHTML = '<h3>Watch both regions reserve seats across a healthy or split link</h3>' +
      '<p class="meta">Both replicas start with 2 seats. Switch between CP/Wait and AP/Local, or break the link to compare with the lab chart below.</p>' +
      controlsMarkup() +
      '<div data-cap-host></div>';
    output.before(holder);

    const sim = mountCapSim(holder.querySelector("[data-cap-host]"), root, state);
    const policyBtns = holder.querySelectorAll("[data-cap-policy]");
    const splitBtn = holder.querySelector("[data-cap-split]");

    function sync() {
      const s = readSettings(root);
      policyBtns.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.capPolicy === state.policy)));
      splitBtn.setAttribute("aria-pressed", String(s.split));
      splitBtn.textContent = s.split ? "Restore healthy link" : "Break link (partition)";
      sim.cap.redraw();
    }

    policyBtns.forEach(btn => btn.addEventListener("click", () => {
      state.policy = btn.dataset.capPolicy;
      sync();
    }));

    splitBtn.addEventListener("click", () => {
      const chk = form.elements.namedItem("split");
      chk.checked = !chk.checked;
      form.dispatchEvent(new Event("input", { bubbles: true }));
    });

    form.addEventListener("input", sync);
    // Reset lab (form.reset) fires no input event; also return the policy toggle to CP / Wait.
    function restoreDefaults() {
      if (resetLabForm) {
        form.reset();
        form.dispatchEvent(new Event("input", { bubbles: true }));
      }
      state.policy = "cp";
      sync();
    }
    // FlowSim Reset only rewinds the animation, so also put the lab inputs back to their defaults.
    let resetLabForm = false;
    function afterResetClick(event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest("[data-lesson-lab-reset], [data-fs-reset]")) return;
      resetLabForm = Boolean(target.closest("[data-fs-reset]"));
      // Reset lab also rewinds the playback so the request counter goes back to 0.
      if (!resetLabForm) sim?.reset();
      restoreDefaults();
      queueMicrotask(restoreDefaults);
      requestAnimationFrame(() => {
        restoreDefaults();
        resetLabForm = false;
      });
    }
    section.addEventListener("click", afterResetClick);
    sync();
  }

  globalThis.CapPacelcSim = { connect };
})();

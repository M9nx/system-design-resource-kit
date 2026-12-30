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
        { from: "reader", to: "regB", y: 332, label: "Read seats -> B still shows 2 (both sides can sell last seat)", reply: true }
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

  function connect(root, row) {
    if (row !== 8 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", deploymentDiagram() + capSequence() + pacelcSequence());
    }
  }

  globalThis.CapPacelcSim = { connect };
})();

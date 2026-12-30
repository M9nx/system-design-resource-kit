/* Skill 9: UML sequence diagram, 3-column visibility table and FlowSim for strong, eventual and causal consistency. */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  const LANES = [
    { id: "writer", label: "Writer", kind: "client", x: 92 },
    { id: "replier", label: "Replier", kind: "client", x: 256 },
    { id: "leader", label: "Leader", kind: "api", x: 454 },
    { id: "follower", label: "Follower", kind: "health", x: 662 },
    { id: "reader", label: "Reader", kind: "inventory", x: 866 }
  ];

  function laneX(id) {
    return LANES.find(l => l.id === id).x;
  }

  function seqDefs(prefix) {
    return '<defs>' +
      '<marker id="' + prefix + '-solid" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker>' +
      '<marker id="' + prefix + '-open" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9" class="sd-arrow-open"/></marker>' +
    "</defs>";
  }

  function sequenceDiagram() {
    const prefix = "cm9-seq";
    const height = 468;
    const heads = LANES.map(l => {
      const w = 128;
      const x = l.x - w / 2;
      return '<g>' +
        '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="22" width="' + w + '" height="40" rx="4"/>' +
        '<rect class="sd-head is-' + l.kind + '" x="' + x + '" y="18" width="' + w + '" height="40" rx="4"/>' +
        '<text class="sd-head-label" x="' + l.x + '" y="44" text-anchor="middle">' + esc(l.label) + "</text>" +
        '<line class="sd-life" x1="' + l.x + '" y1="58" x2="' + l.x + '" y2="' + (height - 46) + '"/>' +
      "</g>";
    }).join("");

    const msgs = [
      { from: "writer", to: "leader", y: 102, label: "0 ms: Original post committed" },
      { from: "replier", to: "leader", y: 148, label: "50 ms: Reply committed (depends on post)" },
      { from: "leader", to: "follower", y: 194, label: "100 ms: Reply arrives first (out of order)" },
      { from: "reader", to: "follower", y: 244, label: "120 ms: Read -> Eventual: Reply | Causal: holds Reply (neither)" },
      { from: "reader", to: "leader", y: 288, label: "120 ms: Read leader (Strong) -> Post + Reply", reply: true },
      { from: "leader", to: "follower", y: 336, label: "180 ms: Original post arrives -> Causal releases both" },
      { from: "reader", to: "follower", y: 386, label: "200 ms: Read -> All three models show Post + Reply", reply: true }
    ];

    const msgHtml = msgs.map(m => {
      const x1 = laneX(m.from);
      const x2 = laneX(m.to);
      const mid = (x1 + x2) / 2;
      const marker = m.reply ? prefix + "-open" : prefix + "-solid";
      const cls = "sd-msg" + (m.reply ? " is-reply" : "");
      return '<g>' +
        '<line class="' + cls + '" x1="' + x1 + '" y1="' + m.y + '" x2="' + x2 + '" y2="' + m.y + '" marker-end="url(#' + marker + ')"/>' +
        '<text class="sd-msg-label" x="' + mid + '" y="' + (m.y - 8) + '" text-anchor="middle">' + esc(m.label) + "</text>" +
      "</g>";
    }).join("");

    const svg = '<svg class="sd-svg" viewBox="0 0 960 ' + height + '" role="img" aria-label="UML sequence diagram showing post at 0 ms, reply at 50 ms, out-of-order follower arrival at 100 ms and 180 ms, and reads at 120 ms and 200 ms">' +
      seqDefs(prefix) +
      '<rect class="sd-bg" x="0" y="0" width="960" height="' + height + '"/>' +
      heads + msgHtml +
      '<text class="sd-note" x="24" y="' + (height - 16) + '">Strong here means linearizability (not serializability). A causal replica must hold the reply until its dependency arrives — never show it first and fix it later.</text>' +
      "</svg>";
    return '<figure class="sd-figure" data-skill-diagram="seq-consistency-order"><figcaption class="sd-caption"><span class="sd-kind">UML Sequence</span> Out-of-order replication: Post (0 ms), Reply (50 ms), Read (120 ms vs 200 ms)</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function comparisonTable() {
    const rows = [
      ["Read at 120 ms", "Original post + Reply", "Reply only (out of order)", "Neither (holds Reply until Post arrives)"],
      ["Read at 200 ms", "Original post + Reply", "Original post + Reply", "Original post + Reply"],
      ["Key boundary", "Linearizable (real-time order; not serializability)", "No fixed 'N seconds' guarantee", "Orders causally related writes; concurrent writes may differ"]
    ];
    return '<figure class="lb-types" data-skill-diagram="consistency-columns">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> What each read path shows at 120 ms and 200 ms</figcaption>' +
      '<div class="sd-scroll"><table><thead><tr><th scope="col">Moment / Rule</th><th scope="col">Strong (Leader)</th><th scope="col">Eventual (Follower)</th><th scope="col">Causal (Follower)</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td>" + esc(r[3]) + "</td></tr>").join("") +
      "</tbody></table></div></figure>";
  }

  function connect(root, row) {
    if (row !== 9 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", sequenceDiagram() + comparisonTable());
    }
  }

  globalThis.ConsistencyModelsSim = { connect };
})();

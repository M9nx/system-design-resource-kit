/* Skill 25: C4 Deployment (before and after Server A fails) and two-lane UML sequence (sticky vs shared store). */
(() => {
  const esc = v => String(v).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function arrowDefs(prefix) {
    return '<defs><marker id="' + prefix + '-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
  }

  function c4Box(x, y, w, h, kind, title, sub, lines) {
    return '<g>' +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<text class="c4-name" x="' + (x + 10) + '" y="' + (y + 22) + '">' + esc(title) + "</text>" +
      '<text class="c4-type" x="' + (x + 10) + '" y="' + (y + 38) + '">' + esc(sub) + "</text>" +
      lines.map((line, i) => '<text class="c4-desc" x="' + (x + 10) + '" y="' + (y + 56 + i * 15) + '">' + esc(line) + "</text>").join("") +
    "</g>";
  }

  function c4DeploymentDiagram() {
    const p = "st25-dep";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 390" role="img" aria-label="C4 Deployment diagram showing before and after Server A fails across Browser, Load Balancer, App A, App B, and Shared Session Store">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="390"/>',

      // Left panel: Before A fails
      '<rect class="c4-deploy" x="14" y="18" width="456" height="354" rx="8"/>',
      '<text class="c4-deploy-title" x="28" y="42">Before Server A fails</text>',
      '<text class="c4-type" x="28" y="58">[Browser -> LB -> App A]</text>',
      c4Box(28, 76, 134, 86, "client", "Browser", "[Client]", ["Holds cookie", "Cart C7"]),
      c4Box(190, 76, 132, 86, "balancer", "LB", "[Infra Node]", ["Routes to A", "ALB default: off"]),
      c4Box(28, 198, 184, 78, "api", "App A", "[Node: Healthy]", ["Sticky: C7 in RAM", "Shared: writes C7"]),
      c4Box(242, 198, 210, 78, "inventory", "App B", "[Node: Healthy]", ["Idle for this user", "Can read shared C7"]),
      c4Box(98, 296, 286, 62, "dns", "Shared Session Store", "[Redis / Memcached]", ["Shared mode stores C7 (5 ms read)"]),
      '<path class="c4-arrow" d="M 162 118 L 186 118" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 224 162 L 154 194" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow is-dashed" d="M 150 276 L 194 294" marker-end="url(#' + p + '-arr)"/>',

      // Right panel: After A fails
      '<rect class="c4-deploy" x="490" y="18" width="456" height="354" rx="8"/>',
      '<text class="c4-deploy-title" x="504" y="42">After Server A fails</text>',
      '<text class="c4-type" x="504" y="58">[LB routes next request to App B]</text>',
      c4Box(504, 76, 134, 86, "client", "Browser", "[Client]", ["Sends cookie", "Needs C7"]),
      c4Box(666, 76, 132, 86, "balancer", "LB", "[Infra Node]", ["A unhealthy", "Picks App B"]),
      c4Box(504, 198, 184, 78, "dns", "App A (FAILED)", "[Node: Down]", ["Local RAM gone", "Sticky C7 lost!"]),
      c4Box(718, 198, 210, 78, "inventory", "App B", "[Node: Healthy]", ["Sticky: no cart", "Shared: reads C7"]),
      c4Box(574, 296, 286, 62, "api", "Shared Session Store", "[Redis / Memcached]", ["Cart C7 intact -> App B loads it"]),
      '<path class="c4-arrow" d="M 638 118 L 662 118" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 756 162 L 800 194" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 800 276 L 760 294" marker-end="url(#' + p + '-arr)"/>',
      "</svg>"
    ].join("");

    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "c4-sticky-deployment";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">C4 Deployment</span><span>Before and after Server A fails: local RAM vs shared session store</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function umlSequenceDiagram() {
    const p = "st25-seq";
    const cols = [
      { x: 96, label: "Browser", kind: "client" },
      { x: 288, label: "Load Balancer", kind: "balancer" },
      { x: 480, label: "App A", kind: "api" },
      { x: 672, label: "App B", kind: "inventory" },
      { x: 864, label: "Shared Store", kind: "health" }
    ];
    const heads = cols.map(c =>
      '<rect class="sd-head-shadow" x="' + (c.x - 66) + '" y="22" width="136" height="40" rx="4"/>' +
      '<rect class="sd-head is-' + c.kind + '" x="' + (c.x - 70) + '" y="18" width="136" height="40" rx="4"/>' +
      '<text class="sd-head-label" x="' + (c.x - 2) + '" y="44" text-anchor="middle">' + esc(c.label) + '</text>' +
      '<line class="sd-life" x1="' + c.x + '" y1="58" x2="' + c.x + '" y2="412"/>'
    ).join("");

    const msg = (x1, x2, y, text, reply = false) =>
      '<line class="sd-msg' + (reply ? ' is-reply' : '') + '" x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" marker-end="url(#' + p + '-arr)"/>' +
      '<text class="sd-msg-label" x="' + ((x1 + x2) / 2) + '" y="' + (y - 7) + '" text-anchor="middle">' + esc(text) + '</text>';

    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 430" role="img" aria-label="UML sequence diagram comparing sticky sessions in App A memory against a shared session store when App A fails">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="430"/>',
      heads,

      // Lane 1: Sticky
      '<rect class="sd-frame" x="18" y="76" width="924" height="156" rx="4"/>',
      '<rect class="sd-frame-tab" x="18" y="76" width="210" height="24" rx="2"/>',
      '<text class="sd-frame-label" x="28" y="93">alt  Sticky (A memory)</text>',
      msg(96, 288, 122, "1. Add item -> LB"),
      msg(288, 480, 144, "2. Route to A; Set-Cookie; save C7 in A RAM"),
      '<text class="sd-note" x="480" y="168" text-anchor="middle">[App A fails -> RAM lost]</text>',
      msg(96, 288, 194, "3. Next request (with cookie)"),
      msg(288, 672, 216, "4. A down -> route to B (B has no cart C7)"),

      // Lane 2: Shared store
      '<rect class="sd-frame" x="18" y="248" width="924" height="162" rx="4"/>',
      '<rect class="sd-frame-tab" x="18" y="248" width="224" height="24" rx="2"/>',
      '<text class="sd-frame-label" x="28" y="265">alt  Shared session store</text>',
      msg(96, 480, 294, "1. Add item -> A"),
      msg(480, 864, 316, "2. SET cart:C7 (external store)"),
      '<text class="sd-note" x="480" y="340" text-anchor="middle">[App A fails]</text>',
      msg(96, 672, 366, "3. Next request -> LB picks B"),
      msg(672, 864, 388, "4. GET cart:C7 (5 ms) -> cart intact", true),
      "</svg>"
    ].join("");

    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "uml-sticky-sequence";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">UML Sequence</span><span>Sticky session failover vs shared session store for cart C7</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function connect(root, row) {
    if (row !== 25 || !root) return;
    const walk = root.querySelector("#walkthrough");
    if (walk && !walk.querySelector('[data-skill-diagram="c4-sticky-deployment"]')) {
      walk.append(c4DeploymentDiagram(), umlSequenceDiagram());
    }
  }

  globalThis.StickySessionsDiagram = { connect };
})();

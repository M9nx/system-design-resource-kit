/* Skill 5: C4 Deployment snapshots, numbers table and stateless session overlay for scalability. */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function arrowDefs(prefix) {
    return '<defs><marker id="' + prefix + '-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
  }

  function c4Box(x, y, w, h, kind, title, sub, lines) {
    return '<g>' +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<text class="c4-name" x="' + (x + 10) + '" y="' + (y + 24) + '">' + esc(title) + "</text>" +
      '<text class="c4-type" x="' + (x + 10) + '" y="' + (y + 41) + '">' + esc(sub) + "</text>" +
      lines.map((line, i) => '<text class="c4-desc" x="' + (x + 10) + '" y="' + (y + 60 + i * 16) + '">' + esc(line) + "</text>").join("") +
    "</g>";
  }

  function arrow(x1, y1, x2, y2, prefix, label, lx, ly) {
    const line = '<path class="c4-arrow" d="M ' + x1 + " " + y1 + " L " + x2 + " " + y2 + '" marker-end="url(#' + prefix + '-arr)"/>';
    if (!label) return line;
    return line + '<text class="c4-arrow-label" x="' + (lx ?? (x1 + x2) / 2) + '" y="' + (ly ?? (y1 + y2) / 2 - 8) + '" text-anchor="middle">' + esc(label) + "</text>";
  }

  function deploymentSnapshotsDiagram() {
    const p = "sc5-deploy";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 510" role="img" aria-label="C4 Deployment diagram showing three scaling snapshots: one small API, one larger vertical API, and three horizontal API copies behind a load balancer, all sharing one database">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="510"/>',

      // Snapshot 1: Single small API
      '<rect class="c4-deploy" x="18" y="18" width="290" height="444" rx="6"/>',
      '<text class="c4-deploy-title" x="32" y="44">1. Baseline: One small API</text>',
      '<text class="c4-type" x="32" y="63">[200 RPS demand · fits 250 RPS]</text>',
      c4Box(46, 84, 234, 72, "client", "Clients", "[200 -> 600 RPS]", ["Bookstore traffic"]),
      arrow(163, 156, 163, 198, p, "HTTP", 190, 181),
      c4Box(46, 200, 234, 86, "api", "API A (small)", "[1 instance · 250 RPS]", ["Overloaded at 600 RPS", "Single node failure stops API"]),
      arrow(163, 286, 163, 336, p, "1 query/req", 206, 314),
      c4Box(46, 338, 234, 82, "inventory", "Shared Database", "[1 primary · 650 RPS]", ["Same single DB node", "across all three snapshots"]),

      // Snapshot 2: Scale up (vertical)
      '<rect class="c4-deploy" x="328" y="18" width="290" height="444" rx="6"/>',
      '<text class="c4-deploy-title" x="342" y="44">2. Scale up (vertical)</text>',
      '<text class="c4-type" x="342" y="63">[1 larger box · 500 RPS cap]</text>',
      c4Box(356, 84, 234, 72, "client", "Clients", "[600 RPS launch]", ["100 RPS above API cap"]),
      arrow(473, 156, 473, 198, p, "HTTP", 500, 181),
      c4Box(356, 200, 234, 102, "api", "Larger API", "[1 bigger box · 500 RPS]", ["Usually needs a stop to resize", "Not a live resize; still 1 box", "Hardware ceiling"]),
      arrow(473, 302, 473, 336, p, "up to 500/s", 518, 322),
      c4Box(356, 338, 234, 82, "inventory", "Shared Database", "[1 primary · 650 RPS]", ["Database unchanged", "API sets the limit (500 RPS)"]),

      // Snapshot 3: Scale out (horizontal)
      '<rect class="c4-deploy" x="638" y="18" width="304" height="444" rx="6"/>',
      '<text class="c4-deploy-title" x="652" y="44">3. Scale out (horizontal)</text>',
      '<text class="c4-type" x="652" y="63">[LB + 3 copies = 750 RPS API]</text>',
      c4Box(660, 76, 260, 58, "client", "Clients", "[600 RPS launch]", []),
      arrow(790, 134, 790, 156, p, "", 0, 0),
      c4Box(660, 158, 260, 62, "balancer", "Load Balancer", "[Deployment node]", ["Routes to healthy API copies"]),
      arrow(710, 220, 695, 246, p, "", 0, 0),
      arrow(790, 220, 790, 246, p, "", 0, 0),
      arrow(870, 220, 885, 246, p, "", 0, 0),
      c4Box(650, 248, 86, 74, "api", "API A", "[250/s]", ["Copy 1"]),
      c4Box(746, 248, 88, 74, "api", "API B", "[250/s]", ["Copy 2"]),
      c4Box(844, 248, 86, 74, "api", "API C", "[250/s]", ["Copy 3"]),
      arrow(693, 322, 740, 344, p, "", 0, 0),
      arrow(790, 322, 790, 344, p, "", 0, 0),
      arrow(887, 322, 840, 344, p, "", 0, 0),
      c4Box(660, 346, 260, 92, "inventory", "Shared Database", "[1 primary · 650 RPS cap]", ["More API copies do NOT scale DB", "4 copies = 1000 API, still 650 DB"]),

      '<text class="sd-note" x="20" y="490">C4 Deployment places the load balancer and instance copies on deployment nodes. Scale up usually requires a stop; scale out still shares one 650 RPS database.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-scaling-deployment"><figcaption class="sd-caption"><span class="sd-kind">C4 Deployment</span> Three scaling snapshots: one small API, scale up, and scale out behind a load balancer</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }


  function numbersTable() {
    const rows = [
      ["Traffic demand", "200 RPS -> 600 RPS", "Store baseline grows to 600 RPS at launch"],
      ["One small API", "250 RPS", "Fits 200 RPS baseline; drops 350 RPS at 600 RPS launch"],
      ["Larger API (scale up)", "500 RPS", "Bigger box; changing instance type usually needs a stop"],
      ["3 small APIs + LB (scale out)", "750 RPS API (650 RPS path)", "Survives one API failure (500 RPS left), bounded by DB"],
      ["Shared database", "650 RPS", "Stays one node across all three snapshots; extra APIs cannot raise it"]
    ];
    return '<figure class="lb-types" data-skill-diagram="scaling-numbers-table">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> Lesson capacity numbers: demand, API tier and shared database</figcaption>' +
      '<div class="sd-scroll"><table><thead><tr><th scope="col">Component / Stage</th><th scope="col">Lesson figure</th><th scope="col">Operational note</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td></tr>").join("") +
      "</tbody></table></div></figure>";
  }


  function statelessOverlayMarkup() {
    return '<div class="placement-sim" data-stateless-overlay>' +
      '<h3>Stateless API check: where do user sessions live?</h3>' +
      '<p class="meta">Switch between API-local memory and a shared session store while changing API count or toggling a server failure above.</p>' +
      '<div class="placement-modes" role="group" aria-label="Session storage mode">' +
        '<button type="button" class="button" data-session-mode="memory" aria-pressed="true">Session in API memory</button>' +
        '<button type="button" class="button" data-session-mode="shared" aria-pressed="false">Shared session store</button>' +
      "</div>" +
      '<dl class="fs-counters" style="margin-top:.6rem" data-session-summary>' +
        '<div><dt>Tier state</dt><dd data-session-tier>Stateful (sticky)</dd></div>' +
        '<div><dt>Cross-copy routing</dt><dd data-session-route>Loses session or needs sticky LB</dd></div>' +
        '<div><dt>On API A failure</dt><dd data-session-fail>Pinned sessions lost</dd></div>' +
      "</dl>" +
      '<p class="meta" role="status" data-session-note></p>' +
    "</div>";
  }

  function connectStatelessOverlay(root) {
    const simSection = root.querySelector("#simulator");
    const form = root.querySelector("#scaling-inputs");
    const results = root.querySelector("#scaling-results");
    if (!simSection || !form || !results || simSection.querySelector("[data-stateless-overlay]")) return;
    results.insertAdjacentHTML("afterend", statelessOverlayMarkup());
    const panel = simSection.querySelector("[data-stateless-overlay]");
    const buttons = panel.querySelectorAll("[data-session-mode]");
    const tierEl = panel.querySelector("[data-session-tier]");
    const routeEl = panel.querySelector("[data-session-route]");
    const failEl = panel.querySelector("[data-session-fail]");
    const noteEl = panel.querySelector("[data-session-note]");
    let mode = "memory";

    function sync() {
      const copies = Math.max(1, Number(form.elements.namedItem("servers")?.valueAsNumber) || 1);
      const down = Boolean(form.elements.namedItem("failure")?.checked);
      const healthy = Math.max(0, copies - (down ? 1 : 0));
      buttons.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.sessionMode === mode)));
      if (mode === "memory") {
        tierEl.textContent = "Stateful (in-memory)";
        routeEl.textContent = copies > 1 ? "Needs sticky LB or loses session" : "Single box only";
        failEl.textContent = down ? "API A sessions dropped" : "At risk if API A stops";
        noteEl.textContent = down
          ? "API A is down: users whose sessions lived in API A's memory are signed out even though " + healthy + " other API cop" + (healthy === 1 ? "y is" : "ies are") + " running."
          : copies > 1
            ? "With sessions inside each API copy's memory, a request routed to another copy loses the session unless the load balancer sticks the user to one box."
            : "With one API copy, in-memory sessions stay on that box, but losing it drops every active session.";
      } else {
        tierEl.textContent = "Stateless API tier";
        routeEl.textContent = healthy > 0 ? "Any of " + healthy + " healthy cop" + (healthy === 1 ? "y" : "ies") : "No healthy API";
        failEl.textContent = down ? (healthy > 0 ? "Surviving copies continue" : "No API online") : "Safe failover";
        noteEl.textContent = down
          ? (healthy > 0
            ? "API A is down, but sessions live in the shared store so the remaining " + healthy + " API cop" + (healthy === 1 ? "y continues" : "ies continue") + " serving signed-in users."
            : "Sessions survive in the shared store, though 0 API servers are currently online to answer requests.")
          : "With a shared session store, any healthy API copy can handle any request without sticky load balancing.";
      }
    }

    buttons.forEach(btn => btn.addEventListener("click", () => {
      mode = btn.dataset.sessionMode;
      sync();
    }));
    form.addEventListener("input", sync);
    simSection.querySelectorAll("[data-scaling-preset]").forEach(btn => btn.addEventListener("click", () => queueMicrotask(sync)));
    sync();
  }

  function connect(root, row) {
    if (row !== 5 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", deploymentSnapshotsDiagram() + numbersTable());
    }
    connectStatelessOverlay(root);
  }

  globalThis.ScalabilitySim = { connect };
})();

/* Skill 12: C4 Deployment, C4 Dynamic checkout failure path and FlowSim for single points of failure. */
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

  function deploymentDiagram() {
    const p = "sp12-dep";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 490" role="img" aria-label="C4 Deployment diagram comparing shared single-zone entry and database against an independent Multi-AZ design with ALB across both zones and a standby database in Zone B">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="490"/>',

      // Left half: Shared design (SPOFs)
      '<text class="c4-deploy-title" x="20" y="30">Shared design (entry &amp; DB are SPOFs)</text>',
      '<rect class="c4-deploy" x="20" y="42" width="430" height="178" rx="6"/>',
      '<text class="c4-type" x="32" y="62">[Zone A — single entry + primary DB]</text>',
      c4Box(32, 74, 122, 126, "balancer", "Entry A", "[SPOF]", ["Only entry", "in Zone A"]),
      c4Box(172, 74, 122, 126, "api", "API A", "[250 req/s]", ["Zone A"]),
      c4Box(312, 74, 126, 126, "inventory", "DB Primary", "[SPOF]", ["Single DB", "no standby"]),
      '<path class="c4-arrow" d="M 154 136 L 170 136" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 294 136 L 310 136" marker-end="url(#' + p + '-arr)"/>',

      '<rect class="c4-deploy" x="20" y="236" width="430" height="176" rx="6"/>',
      '<text class="c4-type" x="32" y="256">[Zone B — API B only; depends on Zone A]</text>',
      c4Box(172, 274, 140, 118, "api", "API B", "[250 req/s]", ["Sits idle if", "Entry A or DB fails"]),
      '<path class="c4-arrow is-dashed" d="M 94 200 L 170 330" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow is-dashed" d="M 312 330 L 372 202" marker-end="url(#' + p + '-arr)"/>',

      // Right half: Independent Multi-AZ design
      '<text class="c4-deploy-title" x="492" y="30">Independent Multi-AZ design</text>',
      // Multi-AZ ALB spans both zones!
      c4Box(492, 42, 448, 62, "balancer", "Multi-AZ Load Balancer (spans Zone A & Zone B)", "[ALB requires >= 2 AZs · never drawn inside one zone]", []),

      '<rect class="c4-deploy" x="492" y="122" width="448" height="136" rx="6"/>',
      '<text class="c4-type" x="504" y="142">[Zone A]</text>',
      c4Box(504, 152, 116, 92, "balancer", "Entry A", "[AZ node]", ["Zone A"]),
      c4Box(636, 152, 130, 92, "api", "API A", "[250 req/s]", ["Stateless"]),
      c4Box(782, 152, 146, 92, "inventory", "DB Primary", "[Active]", ["Replicates -> B"]),
      '<path class="c4-arrow" d="M 620 198 L 634 198" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 766 198 L 780 198" marker-end="url(#' + p + '-arr)"/>',

      '<rect class="c4-deploy" x="492" y="274" width="448" height="138" rx="6"/>',
      '<text class="c4-type" x="504" y="294">[Zone B — survives Zone A loss at 250/s]</text>',
      c4Box(504, 304, 116, 94, "balancer", "Entry B", "[AZ node]", ["Zone B"]),
      c4Box(636, 304, 130, 94, "api", "API B", "[250 req/s]", ["Below 400 peak"]),
      c4Box(782, 304, 146, 94, "dns", "DB Standby", "[RDS Multi-AZ]", ["DB instance standby", "Not a read replica", "Promotes on fail"]),
      '<path class="c4-arrow" d="M 620 350 L 634 350" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow is-dashed" d="M 766 350 L 780 350" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow is-dashed" d="M 855 244 L 855 302" marker-end="url(#' + p + '-arr)"/>',

      '<text class="sd-note" x="20" y="444">RDS Multi-AZ DB instance: the standby serves no reads. Promotion takes time and must prevent two primaries;</text>',
      '<text class="sd-note" x="20" y="466">Zone B alone serves 250/s (&lt; 400/s peak).</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-spof-deployment"><figcaption class="sd-caption"><span class="sd-kind">C4 Deployment</span> Shared SPOF topology vs Independent Multi-AZ deployment</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function dynamicCheckoutDiagram() {
    const p = "sp12-dyn";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 350" role="img" aria-label="C4 Dynamic diagram comparing a healthy checkout path with a failed database path where both API servers sit idle">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="350"/>',

      // Row 1: Healthy checkout
      '<text class="c4-deploy-title" x="24" y="34">Healthy checkout path (4 steps)</text>',
      c4Box(24, 48, 166, 92, "client", "Client", "[Checkout]", ["1. POST /order"]),
      '<path class="c4-arrow" d="M 190 94 L 254 94" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="222" y="84" text-anchor="middle">1</text>',
      c4Box(258, 48, 166, 92, "balancer", "Traffic Entry", "[LB]", ["2. Route to API"]),
      '<path class="c4-arrow" d="M 424 94 L 488 94" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="456" y="84" text-anchor="middle">2</text>',
      c4Box(492, 48, 186, 92, "api", "API A / API B", "[500 req/s]", ["3. Write order"]),
      '<path class="c4-arrow" d="M 678 94 L 742 94" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="710" y="84" text-anchor="middle">3</text>',
      c4Box(746, 48, 190, 92, "inventory", "DB Primary", "[Commits]", ["4. Ack -> Client"]),

      // Row 2: DB primary failed
      '<text class="c4-deploy-title" x="24" y="186">When DB Primary fails (shared design)</text>',
      c4Box(24, 200, 166, 96, "client", "Client", "[Checkout]", ["503 Unavailable", "0 req/s served"]),
      '<path class="c4-arrow" d="M 190 248 L 254 248" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="222" y="238" text-anchor="middle">1</text>',
      c4Box(258, 200, 166, 96, "balancer", "Traffic Entry", "[Healthy]", ["Forwards to API"]),
      '<path class="c4-arrow" d="M 424 248 L 488 248" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="456" y="238" text-anchor="middle">2</text>',
      c4Box(492, 200, 186, 96, "api", "API A & API B", "[Both running]", ["Both sit idle:", "cannot commit"]),
      '<path class="c4-arrow is-dashed" d="M 678 248 L 742 248" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="710" y="238" text-anchor="middle">X</text>',
      c4Box(746, 200, 190, 96, "dns", "DB Primary FAILED", "[SPOF]", ["No standby to", "promote"]),

      '<text class="sd-note" x="24" y="330">Two API servers are not enough if one database primary or one traffic entry sits on every checkout path.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-spof-dynamic"><figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span> Numbered checkout path: healthy vs single database failure</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  const COLUMNS = [
    { id: "client", label: "Clients", nodeX: 10, nodeWidth: 216 },
    { id: "entry", label: "Traffic Entry", nodeX: 252, nodeWidth: 216 },
    { id: "api", label: "API Tier", nodeX: 494, nodeWidth: 216 },
    { id: "db", label: "Database", nodeX: 734, nodeWidth: 216 }
  ];

  function readFailure(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    return String(form?.elements.namedItem("failure")?.value || "zone");
  }

  function computeState(failure, state) {
    const base = globalThis.failoverCapacity
      ? globalThis.failoverCapacity(failure)
      : { sharedPath: ["zone", "database", "balancer"].includes(failure) ? 0 : (failure === "api" ? 250 : 500), independentPath: ["zone", "api"].includes(failure) ? 250 : 500 };
    const apiADown = failure === "api" || failure === "zone";
    const apiBDown = state.apiBDown;
    const entryADown = failure === "balancer" || failure === "zone";
    const dbPrimaryDown = failure === "database" || failure === "zone";
    const independent = state.design === "independent";

    const healthyApis = (apiADown ? 0 : 1) + (apiBDown ? 0 : 1);
    let capacity = 0;
    if (independent) {
      capacity = healthyApis * 250;
    } else {
      capacity = (entryADown || dbPrimaryDown) ? 0 : healthyApis * 250;
    }
    const promoted = independent && dbPrimaryDown;
    return { base, apiADown, apiBDown, entryADown, dbPrimaryDown, independent, healthyApis, capacity, promoted };
  }

  function buildGraph(failure, state) {
    const st = computeState(failure, state);
    const nodes = [
      { id: "client", column: "client", kind: "client", label: "Checkout (400/s)", detail: st.capacity === 0 ? "0/s (Unavailable)" : st.capacity + "/s (" + (st.capacity < 400 ? "below 400 peak" : "meets 400 peak") + ")" },
      { id: "entryA", column: "entry", kind: "balancer", label: "Entry A (Zone A)", detail: st.entryADown ? "Offline" : "Routing", down: st.entryADown },
      { id: "entryB", column: "entry", kind: "balancer", label: "Entry B (Zone B)", detail: st.independent ? "Active AZ node" : "Not deployed (shared)", down: !st.independent, quiet: !st.independent },
      { id: "apiA", column: "api", kind: "api", label: "API A (Zone A)", detail: st.apiADown ? "Offline" : (st.capacity === 0 ? "Idle (blocked)" : "250 req/s"), down: st.apiADown },
      { id: "apiB", column: "api", kind: "api", label: "API B (Zone B)", detail: st.apiBDown ? "Offline" : (st.capacity === 0 ? "Idle (blocked)" : "250 req/s"), down: st.apiBDown },
      { id: "dbPrimary", column: "db", kind: "db", label: "DB Primary (Zone A)", detail: st.dbPrimaryDown ? "Failed" : "Accepting writes", down: st.dbPrimaryDown },
      { id: "dbStandby", column: "db", kind: "dns", label: "DB Standby (Zone B)", detail: !st.independent ? "None (shared design)" : (st.promoted ? "Promoted (after delay)" : "Standby (no reads)"), down: !st.independent, pinned: st.promoted }
    ];
    const edges = [
      { id: "c-eA", from: "client", to: "entryA", dashed: st.entryADown },
      { id: "c-eB", from: "client", to: "entryB", dashed: !st.independent, quiet: !st.independent },
      { id: "eA-aA", from: "entryA", to: "apiA", dashed: st.entryADown || st.apiADown },
      { id: "eA-aB", from: "entryA", to: "apiB", dashed: st.entryADown || st.apiBDown },
      { id: "eB-aA", from: "entryB", to: "apiA", dashed: !st.independent || st.apiADown, quiet: !st.independent },
      { id: "eB-aB", from: "entryB", to: "apiB", dashed: !st.independent || st.apiBDown, quiet: !st.independent },
      { id: "aA-dP", from: "apiA", to: "dbPrimary", dashed: st.apiADown || st.dbPrimaryDown },
      { id: "aB-dP", from: "apiB", to: "dbPrimary", dashed: st.apiBDown || st.dbPrimaryDown },
      { id: "aA-dS", from: "apiA", to: "dbStandby", dashed: !st.promoted || st.apiADown, quiet: !st.promoted },
      { id: "aB-dS", from: "apiB", to: "dbStandby", dashed: !st.promoted || st.apiBDown, quiet: !st.promoted }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function mountSpofSim(host, root, state) {
    let sim;
    const initial = buildGraph(readFailure(root), state);

    function route(tick) {
      const failure = readFailure(root);
      const st = computeState(failure, state);
      if (st.capacity === 0) {
        if (st.entryADown && !st.independent) {
          return [{ path: ["c-eA"], note: "503", drop: true }];
        }
        const apiEdge = !st.apiADown ? "eA-aA" : "eA-aB";
        const dbEdge = !st.apiADown ? "aA-dP" : "aB-dP";
        return [{ path: ["c-eA", apiEdge, dbEdge], note: "DB ERR", drop: true }];
      }
      const useEntryB = st.independent && (st.entryADown || tick % 2 === 0);
      const entry = useEntryB ? "eB" : "eA";
      const useApiB = st.apiADown || (!st.apiBDown && tick % 2 === 0);
      const api = useApiB ? "aB" : "aA";
      const db = st.promoted ? "dS" : "dP";
      const note = st.promoted ? "FAILOVER" : (st.capacity < 400 ? "250/s" : "OK");
      return [{ path: ["c-" + entry, entry + "-" + api, api + "-" + db], note }];
    }

    sim = globalThis.FlowSim.mount(host, {
      ...initial,
      route,
      label: "Single point of failure simulation across Zone A and Zone B",
      sentLabel: "Checkouts stepped",
      dropLabel: "Failed checkouts",
      toggleHint: false,
      legendHint: "Compare shared vs independent Multi-AZ designs as you fail API A, API B, entry, DB, or all of Zone A."
    });

    function redraw() {
      const graph = buildGraph(readFailure(root), state);
      sim.update(graph);
      const cur = new Set(sim.down());
      graph.nodes.forEach(n => { if (Boolean(n.down) !== cur.has(n.id)) sim.toggle(n.id); });
    }
    sim.spof = { redraw };
    return sim;
  }

  function controlsMarkup() {
    return '<div class="placement-options" role="group" aria-label="Architecture and fault toggles">' +
      '<div class="placement-modes" role="group" aria-label="Design">' +
        '<button type="button" class="button" data-spof-design="shared" aria-pressed="false">Shared design (SPOFs)</button>' +
        '<button type="button" class="button" data-spof-design="independent" aria-pressed="true">Independent Multi-AZ</button>' +
      "</div>" +
      '<button type="button" class="button" data-spof-apib aria-pressed="false">Fail API B (Zone B)</button>' +
    "</div>";
  }

  function connect(root, row) {
    if (row !== 12 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", deploymentDiagram() + dynamicCheckoutDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-spof-sim]")) return;

    const state = { design: "independent", apiBDown: false };
    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.spofSim = "";
    holder.innerHTML = '<h3>Watch checkout traffic react to a failed component or zone</h3>' +
      '<p class="meta">Switch between the shared and independent Multi-AZ designs while picking any failure in the dropdown above (or failing API B).</p>' +
      controlsMarkup() +
      '<div data-spof-host></div>';
    output.before(holder);

    const sim = mountSpofSim(holder.querySelector("[data-spof-host]"), root, state);
    const designBtns = holder.querySelectorAll("[data-spof-design]");
    const apiBBtn = holder.querySelector("[data-spof-apib]");

    function sync() {
      const failure = readFailure(root);
      designBtns.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.spofDesign === state.design)));
      apiBBtn.setAttribute("aria-pressed", String(state.apiBDown));
      apiBBtn.textContent = state.apiBDown ? "Restore API B" : "Fail API B (Zone B)";
      sim.spof.redraw();

      // Keep lab chart/stats synced when API B is toggled down
      const st = computeState(failure, state);
      const bars = output.querySelectorAll(".lesson-bars li");
      const stats = output.querySelectorAll(".lesson-stats dd");
      const statusEl = section.querySelector("[data-lesson-lab-status]");
      if (state.apiBDown && bars.length >= 2 && stats.length >= 2) {
        const sharedCap = (st.entryADown || st.dbPrimaryDown) ? 0 : st.healthyApis * 250;
        const indepCap = st.healthyApis * 250;
        bars[0].querySelector("b").textContent = sharedCap + " requests/s";
        bars[0].querySelector(".bar-fill")?.style.setProperty("--bar-size", (sharedCap / 500 * 100) + "%");
        bars[1].querySelector("b").textContent = indepCap + " requests/s";
        bars[1].querySelector(".bar-fill")?.style.setProperty("--bar-size", (indepCap / 500 * 100) + "%");
        stats[0].textContent = sharedCap === 0 ? "Checkout unavailable" : "Checkout can run";
        stats[1].textContent = indepCap === 0 ? "Checkout unavailable" : (indepCap < 400 ? "Below 400 requests/s peak" : "Can meet 400 requests/s peak");
        if (statusEl) statusEl.textContent = indepCap === 0
          ? "Both API servers are offline: checkout cannot run in either design."
          : "API B is offline: surviving capacity drops to " + indepCap + " requests/s.";
      }
    }

    designBtns.forEach(btn => btn.addEventListener("click", () => {
      state.design = btn.dataset.spofDesign;
      sync();
    }));

    apiBBtn.addEventListener("click", () => {
      state.apiBDown = !state.apiBDown;
      if (!state.apiBDown) {
        // Re-trigger lab form input to restore baseline lab chart/stats/status cleanly
        form.dispatchEvent(new Event("input", { bubbles: true }));
      } else {
        sync();
      }
    });

    form.addEventListener("input", sync);
    form.addEventListener("change", sync);
    // Reset lab (form.reset) fires no input event; restore design and API B toggles and redraw.
    function restoreDefaults() {
      if (resetLabForm) {
        form.reset();
        form.dispatchEvent(new Event("input", { bubbles: true }));
      }
      state.design = "independent";
      state.apiBDown = false;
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

  globalThis.SpofSim = { connect };
})();

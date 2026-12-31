/* Skill 7: C4 Deployment, table of nines, checkout state machine and FlowSim for availability, reliability and durability. */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function arrowDefs(prefix) {
    return '<defs><marker id="' + prefix + '-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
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
    const p = "av7-deploy";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 412" role="img" aria-label="C4 Deployment diagram separating API instances for availability, checkout worker with in-flight state for reliability, and replicated durable store in separate locations">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="412"/>',

      // Client
      c4Box(20, 128, 150, 96, "client", "Clients", "[100 req sample]", ["Availability:", "98/100 answered"]),
      '<path class="c4-arrow" d="M 170 176 L 214 176" marker-end="url(#' + p + '-arr)"/>',

      // API Tier
      '<rect class="c4-deploy" x="216" y="42" width="194" height="278" rx="6"/>',
      '<text class="c4-deploy-title" x="228" y="68">API Tier</text>',
      '<text class="c4-type" x="228" y="86">[Availability]</text>',
      c4Box(232, 102, 162, 84, "api", "API Primary", "[Accepts reqs]", ["Restart drops", "brief window"]),
      c4Box(232, 204, 162, 84, "api", "API Standby", "[Failover copy]", ["Keeps new reqs", "answering"]),

      '<path class="c4-arrow" d="M 410 176 L 452 176" marker-end="url(#' + p + '-arr)"/>',

      // Checkout worker
      '<rect class="c4-deploy" x="454" y="42" width="206" height="278" rx="6"/>',
      '<text class="c4-deploy-title" x="466" y="68">Checkout Worker</text>',
      '<text class="c4-type" x="466" y="86">[Reliability]</text>',
      c4Box(470, 118, 174, 134, "dns", "Worker process", "[In-flight state]", ["20 checkout trials", "17 completed (85%)", "Kill mid-run =>", "interrupted run"]),

      '<path class="c4-arrow" d="M 660 176 L 700 176" marker-end="url(#' + p + '-arr)"/>',

      // Durable store
      '<rect class="c4-deploy" x="702" y="24" width="238" height="314" rx="6"/>',
      '<text class="c4-deploy-title" x="714" y="48">Durable Store</text>',
      '<text class="c4-type" x="714" y="66">[Durability · 3 locations]</text>',
      c4Box(718, 78, 206, 68, "inventory", "Copy A (Zone 1)", "[Live replica]", ["99/100 recovered"]),
      c4Box(718, 156, 206, 68, "inventory", "Copy B (Zone 2)", "[Live replica]", ["Survives 1 loss"]),
      c4Box(718, 234, 206, 86, "inventory", "Copy C + Backups", "[Zone 3 · Versioned]", ["Live replication copies", "deletes; versions protect"]),

      '<text class="sd-note" x="20" y="366">Never combine all three into one green/red light: an API restart, a killed checkout worker,</text>',
      '<text class="sd-note" x="20" y="388">and a lost object affect separate guarantees.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-ard-deployment"><figcaption class="sd-caption"><span class="sd-kind">C4 Deployment</span> Separate failure domains: API availability, worker reliability and multi-location durability</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function ninesTable() {
    const rows = [
      ["99% (two nines)", "Time-based uptime", "3.65 days / year", "7.2 hours / 30 days"],
      ["99.9% (three nines)", "Time-based uptime", "8.76 hours / year", "43.2 minutes / 30 days"],
      ["99.95%", "Time-based uptime", "4.38 hours / year", "21.6 minutes / 30 days"],
      ["99.99% (four nines)", "Time-based (e.g. S3 designed availability)", "52.6 minutes / year", "4.32 minutes / 30 days"],
      ["99.999% (five nines)", "Time-based uptime", "5.26 minutes / year", "25.9 seconds / 30 days"],
      ["98% (lesson sample)", "Request-based (98 / 100 eligible reqs)", "Counted by eligible requests", "Define window and eligibility first"],
      ["99.999999999% (11 nines)", "Object durability (e.g. AWS S3)", "Durability, NOT availability", "Scoped to objects over a year"]
    ];
    return '<figure class="lb-types" data-skill-diagram="nines-table">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> Availability nines (time-based vs request-based) and durability contrast</figcaption>' +
      '<div class="sd-scroll"><table><thead><tr><th scope="col">Target</th><th scope="col">Basis</th><th scope="col">Allowed downtime / scope</th><th scope="col">30-day budget / note</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td>" + esc(r[3]) + "</td></tr>").join("") +
      "</tbody></table></div></figure>";
  }

  function stateMachineDiagram() {
    const p = "av7-sm";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 250" role="img" aria-label="UML state machine for one checkout run transitioning from running to either completed or interrupted">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="250"/>',
      // Start dot
      '<circle cx="48" cy="118" r="11" fill="#18181b"/>',
      '<path class="c4-arrow" d="M 59 118 L 136 118" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="98" y="106" text-anchor="middle">Start</text>',

      // Running state
      c4Box(140, 68, 220, 100, "api", "Running", "[In-flight checkout]", ["Holding order & payment", "progress in worker"]),

      // Completed branch (top right)
      '<path class="c4-arrow" d="M 360 96 L 548 56" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="454" y="60" text-anchor="middle">All steps finish</text>',
      c4Box(552, 22, 372, 74, "inventory", "Completed (17 / 20)", "[Uninterrupted run]", ["Counts toward reliability without recovery"]),

      // Interrupted branch (bottom right)
      '<path class="c4-arrow is-dashed" d="M 360 140 L 548 166" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="454" y="172" text-anchor="middle">Worker killed mid-run</text>',
      c4Box(552, 126, 372, 86, "dns", "Interrupted (3 / 20)", "[Failed run]", ["A later successful retry starts a NEW run;", "it does not erase this interruption"]),

      '<text class="sd-note" x="20" y="236">Reliability counts runs completed without interruption (17 of 20 = 85%). A retry helps the user, not the interrupted run record.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="uml-checkout-state"><figcaption class="sd-caption"><span class="sd-kind">UML State Machine</span> One checkout run: running, completed, or interrupted</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  const COLUMNS = [
    { id: "client", label: "Client", nodeX: 16, nodeWidth: 200 },
    { id: "api", label: "API Server", nodeX: 256, nodeWidth: 200 },
    { id: "worker", label: "Checkout Worker", nodeX: 506, nodeWidth: 200 },
    { id: "store", label: "Durable Store", nodeX: 744, nodeWidth: 200 }
  ];

  function readSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const failed = Math.min(100, Math.max(0, Number(form?.elements.namedItem("failed")?.valueAsNumber) || 0));
    const interrupted = Math.min(20, Math.max(0, Number(form?.elements.namedItem("interrupted")?.valueAsNumber) || 0));
    const lost = Math.min(100, Math.max(0, Number(form?.elements.namedItem("lost")?.valueAsNumber) || 0));
    return { failed, interrupted, lost };
  }

  function buildGraph(s, view) {
    const [avail, rel, dur] = globalThis.serviceOutcomes
      ? globalThis.serviceOutcomes(s.failed, s.interrupted, s.lost)
      : [100 - s.failed, 5 * (20 - s.interrupted), 100 - s.lost];
    const nodes = [
      { id: "client", column: "client", kind: "client", label: "Clients", detail: (100 - s.failed) + "/100 reqs ok" },
      { id: "api", column: "api", kind: "api", label: "API Server", detail: view.lastAction === "restart" ? "Restarted (" + avail + "% avail)" : "Accepting (" + avail + "% avail)" },
      { id: "worker", column: "worker", kind: "dns", label: "Checkout worker", detail: (20 - s.interrupted) + "/20 runs (" + rel + "% rel)", pinned: view.lastAction === "kill" },
      { id: "copyA", column: "store", kind: "db", label: "Store Copy A", detail: (100 - s.lost) + "/100 objects (" + dur + "%)" },
      { id: "copyB", column: "store", kind: "db", label: "Store Copy B", detail: "Independent location" },
      { id: "copyC", column: "store", kind: "db", label: "Store Copy C", detail: view.copyCDown ? "Location lost (A+B ok)" : "Independent location", down: view.copyCDown }
    ];
    const edges = [
      { id: "c-a", from: "client", to: "api" },
      { id: "a-w", from: "api", to: "worker" },
      { id: "w-sA", from: "worker", to: "copyA" },
      { id: "w-sB", from: "worker", to: "copyB" },
      { id: "w-sC", from: "worker", to: "copyC", dashed: view.copyCDown }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function mountIncidentSim(host, root, view) {
    let sim;
    const initial = buildGraph(readSettings(root), view);

    function route() {
      if (view.lastAction === "restart") {
        return [
          { path: ["c-a"], note: "503", drop: true },
          { path: ["c-a", "a-w", "w-sA"], note: "OK", delay: 240 }
        ];
      }
      if (view.lastAction === "kill") {
        return [
          { path: ["c-a", "a-w"], note: "KILL", drop: true },
          { path: ["c-a", "a-w", "w-sA"], note: "RETRY", delay: 280 }
        ];
      }
      if (view.lastAction === "delete") {
        return [
          { path: ["c-a", "a-w", "w-sA"], note: "DEL", drop: true },
          { path: ["w-sB"], note: "DEL", drop: true, delay: 140 }
        ];
      }
      const pkts = [
        { path: ["c-a", "a-w", "w-sA"], note: "SAVE" },
        { path: ["c-a", "a-w", "w-sB"], note: "REPL", delay: 160 }
      ];
      if (!view.copyCDown) pkts.push({ path: ["c-a", "a-w", "w-sC"], note: "REPL", delay: 280 });
      return pkts;
    }

    sim = globalThis.FlowSim.mount(host, {
      ...initial,
      route,
      label: "Incident simulation separating availability, reliability and durability",
      sentLabel: "Events stepped",
      dropLabel: "Interrupted / failed",
      toggleHint: false,
      legendHint: "Each fault button changes only the guarantee it affects."
    });

    function redraw() {
      const graph = buildGraph(readSettings(root), view);
      sim.update(graph);
      const cur = new Set(sim.down());
      graph.nodes.forEach(n => { if (Boolean(n.down) !== cur.has(n.id)) sim.toggle(n.id); });
    }
    sim.incident = { redraw };
    return sim;
  }

  function controlsMarkup() {
    return '<div class="placement-options" role="group" aria-label="Inject targeted incidents">' +
      '<button type="button" class="button" data-ard-action="restart">Restart API (+2 failed reqs)</button>' +
      '<button type="button" class="button" data-ard-action="kill">Kill worker mid-checkout (+1 interrupted)</button>' +
      '<button type="button" class="button" data-ard-action="copy">Lose Copy C (redundant)</button>' +
      '<button type="button" class="button" data-ard-action="delete">Unbacked delete (+1 lost object)</button>' +
      '<button type="button" class="button" data-ard-action="reset">Reset sample (98/100, 17/20, 99/100)</button>' +
    "</div>" +
    '<dl class="fs-counters" style="margin-bottom:.6rem" data-ard-trio>' +
      '<div><dt>Availability (request-based)</dt><dd data-ard-avail>98% (98/100)</dd></div>' +
      '<div><dt>Reliability (uninterrupted)</dt><dd data-ard-rel>85% (17/20)</dd></div>' +
      '<div><dt>Durability (objects recovered)</dt><dd data-ard-dur>99% (99/100)</dd></div>' +
    "</dl>";
  }

  function connect(root, row) {
    if (row !== 7 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", deploymentDiagram() + ninesTable() + stateMachineDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-ard-sim]")) return;

    const view = { copyCDown: false, lastAction: "normal" };
    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.ardSim = "";
    holder.innerHTML = '<h3>Trigger one failure at a time and watch the three counters disagree</h3>' +
      '<p class="meta">Restarting the API drops request availability; killing a worker interrupts a checkout (a retry later does not undo it); losing one redundant copy keeps objects intact while an unbacked delete reduces durability.</p>' +
      controlsMarkup() +
      '<div data-ard-host></div>';
    output.before(holder);

    const sim = mountIncidentSim(holder.querySelector("[data-ard-host]"), root, view);
    const availEl = holder.querySelector("[data-ard-avail]");
    const relEl = holder.querySelector("[data-ard-rel]");
    const durEl = holder.querySelector("[data-ard-dur]");
    const copyBtn = holder.querySelector('[data-ard-action="copy"]');

    function sync() {
      const s = readSettings(root);
      const [avail, rel, dur] = globalThis.serviceOutcomes
        ? globalThis.serviceOutcomes(s.failed, s.interrupted, s.lost)
        : [100 - s.failed, 5 * (20 - s.interrupted), 100 - s.lost];
      availEl.textContent = avail + "% (" + (100 - s.failed) + "/100)";
      relEl.textContent = rel + "% (" + (20 - s.interrupted) + "/20)";
      durEl.textContent = dur + "% (" + (100 - s.lost) + "/100)";
      copyBtn.setAttribute("aria-pressed", String(view.copyCDown));
      copyBtn.textContent = view.copyCDown ? "Restore Copy C" : "Lose Copy C (redundant)";
      sim.incident.redraw();
    }

    holder.querySelectorAll("[data-ard-action]").forEach(btn => btn.addEventListener("click", () => {
      const act = btn.dataset.ardAction;
      const s = readSettings(root);
      if (act === "restart") {
        view.lastAction = "restart";
        form.elements.namedItem("failed").value = String(Math.min(100, s.failed + 2));
      } else if (act === "kill") {
        view.lastAction = "kill";
        form.elements.namedItem("interrupted").value = String(Math.min(20, s.interrupted + 1));
      } else if (act === "copy") {
        view.copyCDown = !view.copyCDown;
        view.lastAction = "normal";
        sync();
        return;
      } else if (act === "delete") {
        view.lastAction = "delete";
        form.elements.namedItem("lost").value = String(Math.min(100, s.lost + 1));
      } else if (act === "reset") {
        view.copyCDown = false;
        view.lastAction = "normal";
        form.elements.namedItem("failed").value = "2";
        form.elements.namedItem("interrupted").value = "3";
        form.elements.namedItem("lost").value = "1";
      }
      form.dispatchEvent(new Event("input", { bubbles: true }));
    }));

    form.addEventListener("input", sync);
    // Reset lab (form.reset) fires no input event; restore the incident view toggles and counters too.
    function restoreDefaults() {
      if (resetLabForm) {
        form.reset();
        form.dispatchEvent(new Event("input", { bubbles: true }));
      }
      view.copyCDown = false;
      view.lastAction = "normal";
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

  globalThis.AvailabilityDurabilitySim = { connect };
})();

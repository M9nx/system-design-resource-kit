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
      '<svg class="sd-svg" viewBox="0 0 960 392" role="img" aria-label="C4 Deployment diagram separating API instances for availability, checkout worker with in-flight state for reliability, and replicated durable store in separate locations">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="392"/>',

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

      '<text class="sd-note" x="20" y="368">Never combine all three into one green/red light: an API restart, a killed checkout worker, and a lost object affect separate guarantees.</text>',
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

  function connect(root, row) {
    if (row !== 7 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", deploymentDiagram() + ninesTable() + stateMachineDiagram());
    }
  }

  globalThis.AvailabilityDurabilitySim = { connect };
})();

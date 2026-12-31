/* Skill 6: Request latency flow chart, throughput/latency curves and FlowSim worker burst simulation. */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function arrowDefs(prefix) {
    return '<defs><marker id="' + prefix + '-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
  }

  function c4Box(x, y, w, h, kind, title, sub, lines) {
    return '<g>' +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<text class="c4-name" x="' + (x + 12) + '" y="' + (y + 26) + '">' + esc(title) + "</text>" +
      '<text class="c4-type" x="' + (x + 12) + '" y="' + (y + 44) + '">' + esc(sub) + "</text>" +
      lines.map((line, i) => '<text class="c4-desc" x="' + (x + 12) + '" y="' + (y + 64 + i * 17) + '">' + esc(line) + "</text>").join("") +
    "</g>";
  }

  function requestFlowDiagram() {
    const p = "lt6-flow";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 286" role="img" aria-label="Flow chart of one request moving through client, queue with waiting time, worker with service time, and database">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="286"/>',
      c4Box(24, 48, 174, 108, "client", "Client", "[12-req burst]", ["Sends request", "Starts stopwatch"]),
      '<path class="c4-arrow" d="M 198 102 L 254 102" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="226" y="90" text-anchor="middle">Arrive</text>',
      c4Box(258, 48, 194, 108, "dns", "Queue", "[Waiting time]", ["0 ms for wave 1", "Up to 300 ms wait", "(3 workers, 12 reqs)"]),
      '<path class="c4-arrow" d="M 452 102 L 508 102" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="480" y="90" text-anchor="middle">Dequeue</text>',
      c4Box(512, 48, 194, 108, "api", "Worker", "[Service time]", ["100 ms per request", "One job at a time"]),
      '<path class="c4-arrow" d="M 706 102 L 760 102" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="733" y="90" text-anchor="middle">Query</text>',
      c4Box(764, 48, 172, 108, "inventory", "Database", "[Shared store]", ["Part of service", "Can saturate too"]),
      // Latency bracket underneath
      '<path class="c4-arrow is-dashed" d="M 258 188 L 706 188"/>',
      '<line class="c4-arrow" x1="258" y1="180" x2="258" y2="196"/>',
      '<line class="c4-arrow" x1="452" y1="180" x2="452" y2="196"/>',
      '<line class="c4-arrow" x1="706" y1="180" x2="706" y2="196"/>',
      '<text class="c4-desc" x="355" y="212" text-anchor="middle">Waiting time (0 - 300 ms)</text>',
      '<text class="c4-desc" x="579" y="212" text-anchor="middle">Service time (100 ms)</text>',
      '<text class="sd-note" x="24" y="256">End-to-end latency = waiting time + service time (+ network). Latency and throughput are separate SLIs, not simple inverses.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="flow-request-latency"><figcaption class="sd-caption"><span class="sd-kind">Flow Chart</span> One request path: queue waiting time vs worker service time</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function curvesDiagram() {
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 376" role="img" aria-label="Two charts comparing throughput versus offered load and p50/p95 latency versus offered load">',
      '<rect class="sd-bg" x="0" y="0" width="960" height="376"/>',

      // Left chart: Throughput vs offered load
      '<rect class="c4-deploy" x="20" y="18" width="448" height="286" rx="6"/>',
      '<text class="c4-deploy-title" x="38" y="44">Throughput vs offered load</text>',
      '<text class="c4-type" x="38" y="62">[Rises with load, then flattens at worker ceiling]</text>',
      // Axes
      '<line class="c4-arrow" x1="76" y1="252" x2="438" y2="252"/>',
      '<line class="c4-arrow" x1="76" y1="252" x2="76" y2="86"/>',
      '<text class="c4-desc" x="256" y="286" text-anchor="middle">Offered load (req/s)</text>',
      '<text class="c4-type" x="30" y="102">60/s</text>',
      '<text class="c4-type" x="30" y="176">30/s</text>',
      '<text class="c4-type" x="48" y="256">0</text>',
      // 6 workers line (60/s cap)
      '<path d="M 76 252 L 308 100 L 430 100" fill="none" stroke="#16775a" stroke-width="3.2"/>',
      '<text class="c4-desc" x="328" y="92">6 workers (60/s cap)</text>',
      // 3 workers line (30/s cap)
      '<path d="M 76 252 L 194 174 L 430 174" fill="none" stroke="#2457c5" stroke-width="3.2"/>',
      '<text class="c4-desc" x="284" y="166">3 workers (30/s cap)</text>',
      // Saturation marker
      '<line x1="194" y1="174" x2="194" y2="252" stroke="#8d2527" stroke-width="1.6" stroke-dasharray="5 5"/>',
      '<text class="c4-type" x="194" y="268" text-anchor="middle">30/s</text>',
      '<line x1="308" y1="100" x2="308" y2="252" stroke="#16775a" stroke-width="1.6" stroke-dasharray="5 5"/>',
      '<text class="c4-type" x="308" y="268" text-anchor="middle">60/s</text>',

      // Right chart: Latency vs offered load (p50 & p95)
      '<rect class="c4-deploy" x="492" y="18" width="448" height="286" rx="6"/>',
      '<text class="c4-deploy-title" x="510" y="44">Latency vs offered load (p50 &amp; p95)</text>',
      '<text class="c4-type" x="510" y="62">[Queueing builds steeply near saturation; watch tail]</text>',
      // Axes
      '<line class="c4-arrow" x1="548" y1="252" x2="910" y2="252"/>',
      '<line class="c4-arrow" x1="548" y1="252" x2="548" y2="86"/>',
      '<text class="c4-desc" x="728" y="286" text-anchor="middle">Offered load (3-worker pool)</text>',
      '<text class="c4-type" x="502" y="102">400ms</text>',
      '<text class="c4-type" x="502" y="218">100ms</text>',
      '<text class="c4-type" x="524" y="256">0</text>',
      // p50 curve
      '<path d="M 548 214 L 680 212 C 740 210, 790 198, 898 156" fill="none" stroke="#2457c5" stroke-width="3"/>',
      '<text class="c4-desc" x="850" y="180">p50 (median)</text>',
      // p95 curve
      '<path d="M 548 210 L 664 206 C 728 198, 770 156, 822 96 L 898 92" fill="none" stroke="#c2452d" stroke-width="3.2"/>',
      '<text class="c4-desc" x="748" y="108">p95 tail (400 ms in burst)</text>',
      '<text class="c4-type" x="748" y="125">[Queue grows: timeouts]</text>',

      '<text class="sd-note" x="20" y="332">Averages hide tail latency. The lesson p95 over 12 requests (12th completion = 400 ms)</text>',
      '<text class="sd-note" x="20" y="354">is a teaching sample, not a production percentile.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="charts-latency-throughput"><figcaption class="sd-caption"><span class="sd-kind">Charts</span> Throughput ceiling and p50 / p95 latency under increasing load</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function dynamicDiagram() {
    const id = "lt6-dynamic";
    const W = 960, H = 470;
    const lanes = [
      ["Client", "[Person]", 112, "is-client"],
      ["Queue", "[Waiting time]", 356, "is-balancer"],
      ["Worker", "[1 of 3 workers]", 600, "is-api"],
      ["Database", "[Shared store]", 844, "is-inventory"]
    ];
    const p = ['<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"/>'];
    lanes.forEach(([label, type, cx, kind]) => {
      p.push('<line class="sd-life" x1="' + cx + '" y1="80" x2="' + cx + '" y2="374"/>');
      p.push('<g data-diagram-box><rect class="sd-head-shadow" x="' + (Number(cx) - 84) + '" y="22" width="176" height="62" rx="4"/>' +
        '<rect class="sd-head ' + kind + '" x="' + (Number(cx) - 88) + '" y="18" width="176" height="62" rx="4"/>' +
        '<text class="sd-head-label" x="' + cx + '" y="44" text-anchor="middle">' + esc(label) + '</text>' +
        '<text class="c4-type" x="' + cx + '" y="66" text-anchor="middle">' + esc(type) + '</text></g>');
    });
    const messages = [
      [130, 0, 1, "1. Send request", false],
      [184, 1, 2, "2. wait 0–300 ms", false],
      [238, 2, 3, "3. service 100 ms", false],
      [292, 3, 2, "4. Database result", true],
      [346, 2, 0, "5. Reply", true]
    ];
    messages.forEach(([y, from, to, label, reply]) => {
      const x1 = Number(lanes[Number(from)][2]);
      const x2 = Number(lanes[Number(to)][2]);
      const dir = x2 > x1 ? 1 : -1;
      p.push('<line class="sd-msg' + (reply ? " is-reply" : "") + '" x1="' + x1 + '" y1="' + y + '" x2="' + (x2 - dir * 3) + '" y2="' + y + '" marker-end="url(#' + id + '-arr)"/>');
      p.push('<text class="sd-msg-label" x="' + ((x1 + x2) / 2) + '" y="' + (Number(y) - 10) + '" text-anchor="middle">' + esc(label) + '</text>');
    });
    p.push('<text class="sd-note" x="480" y="406" text-anchor="middle">Latency = wait + service: 0 + 100 = 100 ms for the first 3 requests; 300 + 100 = 400 ms for the last 3.</text>');
    p.push('<text class="sd-note" x="480" y="430" text-anchor="middle">12 requests arrive together for 3 workers. Database work is part of the 100 ms service time.</text>');
    p.push('<text class="sd-note" x="480" y="454" text-anchor="middle">End-to-end latency may also include the network.</text>');
    return '<figure class="sd-figure" data-skill-diagram="' + id + '">' +
      '<figcaption class="sd-caption"><span class="sd-kind">C4 dynamic</span> One request through the queue, a worker and the database</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="' + id + '-title ' + id + '-desc">' +
      '<title id="' + id + '-title">C4 dynamic view of one request from the client to the queue, a worker and the database</title>' +
      '<desc id="' + id + '-desc">1. The client sends a request to the queue. 2. The request waits 0 to 300 ms for one of 3 workers. 3. The worker queries the database as part of 100 ms service. 4. The database returns the result to the worker. 5. The worker replies to the client.</desc>' +
      arrowDefs(id) + p.join("") + '</svg></div></figure>';
  }

  const COLUMNS = [
    { id: "clients", label: "Clients", nodeX: 16, nodeWidth: 190 },
    { id: "queue", label: "Queue", nodeX: 256, nodeWidth: 190 },
    { id: "workers", label: "Workers", nodeX: 506, nodeWidth: 190 },
    { id: "done", label: "Completed", nodeX: 754, nodeWidth: 190 }
  ];

  function readSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const jobs = Math.max(1, Number(form?.elements.namedItem("jobs")?.valueAsNumber) || 12);
    const workers = Math.max(1, Number(form?.elements.namedItem("workers")?.valueAsNumber) || 3);
    const duration = Math.max(1, Number(form?.elements.namedItem("duration")?.valueAsNumber) || 100);
    return { jobs, workers, duration };
  }

  function computeBurst(s) {
    const b = globalThis.workerBurst
      ? globalThis.workerBurst(s.jobs, s.workers, s.duration)
      : {
          waves: Math.ceil(s.jobs / s.workers),
          duration: Math.ceil(s.jobs / s.workers) * s.duration,
          p95: Math.ceil(Math.ceil(0.95 * s.jobs) / s.workers) * s.duration,
          completionsPerSecond: s.jobs * 1000 / (Math.ceil(s.jobs / s.workers) * s.duration)
        };
    const queuedAfterWave1 = Math.max(0, s.jobs - s.workers);
    return { ...b, queuedAfterWave1 };
  }

  function buildGraph(s, waveIndex) {
    const b = computeBurst(s);
    const visibleWorkers = Math.min(s.workers, 6);
    const activeWave = waveIndex > 0 ? ((waveIndex - 1) % b.waves) + 1 : 0;
    const remaining = activeWave > 0 ? Math.max(0, s.jobs - activeWave * s.workers) : b.queuedAfterWave1;
    const nodes = [
      { id: "burst", column: "clients", kind: "client", label: "Burst (" + s.jobs + " reqs)", detail: "All arrive at t = 0 ms" },
      { id: "queue", column: "queue", kind: "dns", label: "Waiting queue", detail: remaining + " waiting · " + b.waves + " wave" + (b.waves === 1 ? "" : "s") }
    ];
    const edges = [{ id: "c-q", from: "burst", to: "queue" }];
    for (let i = 0; i < visibleWorkers; i += 1) {
      const id = "w" + (i + 1);
      const extra = i === visibleWorkers - 1 && s.workers > visibleWorkers ? " (+" + (s.workers - visibleWorkers) + ")" : "";
      nodes.push({ id, column: "workers", kind: "api", label: "Worker " + (i + 1) + extra, detail: s.duration + " ms / req" });
      edges.push({ id: "q-" + id, from: "queue", to: id });
      edges.push({ id: id + "-d", from: id, to: "done" });
    }
    const rps = Math.round(b.completionsPerSecond * 10) / 10;
    nodes.push({
      id: "done",
      column: "done",
      kind: "db",
      label: "Completed",
      detail: rps + "/s · p95 " + b.p95 + " ms"
    });
    return { columns: COLUMNS, nodes, edges };
  }

  function mountBurstSim(host, root) {
    let waveStep = 0;
    let sim;
    const initial = buildGraph(readSettings(root), waveStep);

    function route(tick) {
      const s = readSettings(root);
      const b = computeBurst(s);
      waveStep = tick;
      const waveNum = ((tick - 1) % b.waves) + 1;
      const elapsed = waveNum * s.duration;
      const visibleWorkers = Math.min(s.workers, 6);
      const jobsInWave = Math.min(s.workers, Math.max(1, s.jobs - (waveNum - 1) * s.workers));
      const count = Math.min(visibleWorkers, jobsInWave);
      const packets = [];
      for (let i = 0; i < count; i += 1) {
        const wId = "w" + (i + 1);
        packets.push({
          path: ["c-q", "q-" + wId, wId + "-d"],
          note: i === 0 ? elapsed + "ms" : "W" + waveNum,
          delay: i * 55
        });
      }
      queueMicrotask(() => redraw());
      return packets;
    }

    sim = globalThis.FlowSim.mount(host, {
      ...initial,
      route,
      label: "Animated worker burst simulation showing queue wait and completion latency",
      sentLabel: "Waves stepped",
      dropLabel: "Dropped",
      toggleHint: false,
      legendHint: "Each wave runs up to the worker count in parallel; packet clock shows cumulative latency."
    });

    function redraw() {
      sim.update(buildGraph(readSettings(root), waveStep));
    }
    sim.burst = { redraw, resetWave: () => { waveStep = 0; redraw(); } };
    return sim;
  }

  function controlsMarkup() {
    return '<div class="placement-options" role="group" aria-label="Worker pool presets">' +
      '<div class="placement-modes" role="group" aria-label="Worker count">' +
        '<button type="button" class="button" data-lt-workers="3" aria-pressed="true">3 workers · burst 12 (30/s, 400 ms)</button>' +
        '<button type="button" class="button" data-lt-workers="6" aria-pressed="false">6 workers · burst 12 (60/s, 200 ms)</button>' +
      "</div>" +
    "</div>";
  }

  function connect(root, row) {
    if (row !== 6 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", dynamicDiagram() + requestFlowDiagram() + curvesDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-latency-throughput-sim]")) return;

    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.latencyThroughputSim = "";
    holder.innerHTML = '<h3>Watch the burst drain through the queue</h3>' +
      '<p class="meta">Each step runs one wave of workers. Dots wait in the queue until a worker is free; the clock on the lead packet shows its end-to-end latency.</p>' +
      controlsMarkup() +
      '<div data-lt-host></div>';
    output.before(holder);

    const sim = mountBurstSim(holder.querySelector("[data-lt-host]"), root);
    const buttons = holder.querySelectorAll("[data-lt-workers]");

    function syncPresets() {
      const s = readSettings(root);
      buttons.forEach(btn => {
        const w = Number(btn.dataset.ltWorkers);
        btn.setAttribute("aria-pressed", String(s.workers === w && s.jobs === 12 && s.duration === 100));
      });
      sim.burst.redraw();
    }

    buttons.forEach(btn => btn.addEventListener("click", () => {
      const w = Number(btn.dataset.ltWorkers);
      form.elements.namedItem("jobs").value = "12";
      form.elements.namedItem("workers").value = String(w);
      form.elements.namedItem("duration").value = "100";
      form.dispatchEvent(new Event("input", { bubbles: true }));
      sim.burst.resetWave();
    }));

    form.addEventListener("input", () => syncPresets());
    // form.reset() fires no input event, so redraw from the restored defaults after Reset lab.
    // The FlowSim Reset button clears its own counters; also return the wave view to the start.
    function restoreDefaults() {
      if (resetLabForm) {
        form.reset();
        form.dispatchEvent(new Event("input", { bubbles: true }));
      }
      sim.reset();
      sim.burst.resetWave();
      syncPresets();
    }
    // FlowSim Reset only rewinds the animation, so also put the lab inputs back to their defaults.
    let resetLabForm = false;
    function afterResetClick(event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest("[data-lesson-lab-reset], [data-fs-reset]")) return;
      resetLabForm = Boolean(target.closest("[data-fs-reset]"));
      restoreDefaults();
      queueMicrotask(restoreDefaults);
      requestAnimationFrame(() => {
        restoreDefaults();
        resetLabForm = false;
      });
    }
    section.addEventListener("click", afterResetClick);
    syncPresets();
  }

  globalThis.LatencyThroughputSim = { connect };
})();

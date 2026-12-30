/**
 * Skill 24 (Health checks and failover): UML state machine, C4 dynamic view and a FlowSim lab.
 * The lab removes B after 2 consecutive failed probes and returns it after 2 consecutive successes.
 * The Application Load Balancer HealthyThresholdCount default is 5, not 2.
 */
(() => {
  const FAIL_LIMIT = 2;
  const OK_LIMIT = 2;
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const format = value => (globalThis.number?.format ?? String)(value);

  // ---------- model ----------

  function freshTarget() {
    return { in: true, fails: 0, oks: 0, everOut: false };
  }

  // A flip of the result resets the other counter.
  function applyProbe(target, ok) {
    if (ok) {
      target.fails = 0;
      if (!target.in) {
        target.oks += 1;
        if (target.oks >= OK_LIMIT) {
          target.in = true;
          target.oks = 0;
        }
      }
    } else {
      target.oks = 0;
      if (target.in) {
        target.fails += 1;
        if (target.fails >= FAIL_LIMIT) {
          target.in = false;
          target.everOut = true;
          target.fails = 0;
        }
      }
    }
  }

  // B fails its first "failures" probes, then passes every later probe.
  function bPasses(round, settings) {
    return round > settings.failures;
  }

  function simulate(settings, view, rounds) {
    const a = freshTarget();
    const b = freshTarget();
    for (let round = 1; round <= rounds; round += 1) {
      applyProbe(a, !view.aUnhealthy);
      applyProbe(b, bPasses(round, settings));
    }
    return { a, b };
  }

  // Same split as rotationShare in load-balancing-models.js: odd leftover goes to A.
  function computeLab(settings, view, rounds) {
    const { a, b } = simulate(settings, view, rounds);
    const requests = settings.requests;
    let toA = 0;
    let toB = 0;
    let mode;
    if (view.noTargets) {
      mode = "none";
    } else if (!a.in && !b.in) {
      mode = "failopen";
      toA = Math.ceil(requests / 2);
      toB = requests - toA;
    } else if (a.in && b.in) {
      mode = "both";
      toA = Math.ceil(requests / 2);
      toB = requests - toA;
    } else if (a.in) {
      mode = "a";
      toA = requests;
    } else {
      mode = "b";
      toB = requests;
    }
    return { a, b, toA, toB, mode, requests };
  }

  function bPhrase(settings, r, rounds) {
    if (r.b.in) {
      if (!r.b.everOut) return "B stays in rotation";
      return "B rejoins rotation";
    }
    const failed = Math.min(rounds, settings.failures);
    const passed = Math.max(0, rounds - settings.failures);
    return "B is out after " + failed + " " + (failed === 1 ? "failure" : "failures") + " and " + passed + " " + (passed === 1 ? "success" : "successes");
  }

  function statusText(settings, r, rounds) {
    const n = r.requests;
    const reqs = n + " new " + (n === 1 ? "request" : "requests");
    if (r.mode === "none") return "No targets are registered. The load balancer returns HTTP 503 and sends no requests to A or B.";
    if (r.mode === "failopen") return "A and B are both unhealthy. The load balancer fails open and still routes to them: the " + reqs + " split " + r.toA + " to A and " + r.toB + " to B.";
    if (r.mode === "b") return "A is out of rotation. All " + reqs + " go to B.";
    if (r.mode === "a") return bPhrase(settings, r, rounds) + ". All " + reqs + " go to A.";
    return bPhrase(settings, r, rounds) + ". The " + reqs + " " + (n === 1 ? "splits " : "split ") + r.toA + " to A and " + r.toB + " to B.";
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const read = (key, fallback) => {
      const value = form?.elements.namedItem(key)?.valueAsNumber;
      return Number.isFinite(value) ? Math.max(0, value) : fallback;
    };
    return { failures: read("failures", 3), successes: read("successes", 1), requests: read("requests", 12) };
  }

  function renderLab(root, settings, view, rounds) {
    const output = root.querySelector("#simulator [data-lesson-lab-output]");
    const status = root.querySelector("[data-lesson-lab-status]");
    if (!output || !status || output.querySelector(".lesson-chart") === null) return;
    const r = computeLab(settings, view, rounds);
    const scale = Math.max(r.requests, 1);
    const bars = [["Server A", r.toA], ["Server B", r.toB]];
    output.querySelectorAll(".lesson-bars li").forEach((li, i) => {
      if (!bars[i]) return;
      li.querySelector(".bar-label b").textContent = format(bars[i][1]) + " requests";
      li.querySelector(".bar-fill").style.setProperty("--bar-size", (bars[i][1] * 100 / scale) + "%");
    });
    const axis = output.querySelectorAll(".lesson-axis span");
    if (axis[1]) axis[1].textContent = format(scale) + " requests";
    const stats = [r.mode === "none" ? "No" : (r.b.in || r.mode === "failopen" ? "Yes" : "No"), FAIL_LIMIT, OK_LIMIT];
    output.querySelectorAll(".lesson-stats dd").forEach((dd, i) => {
      if (stats[i] !== undefined) dd.textContent = typeof stats[i] === "number" ? format(stats[i]) : stats[i];
    });
    status.textContent = statusText(settings, r, rounds);
  }

  // ---------- simulation ----------

  const COLUMNS = [
    { id: "client", label: "Clients" },
    { id: "lb", label: "Load balancer" },
    { id: "servers", label: "Servers" }
  ];

  function targetDetail(name, target, view) {
    if (view.noTargets) return "Not registered";
    if (target.in) return target.fails ? "In rotation · " + target.fails + " failed" : "In rotation";
    return target.oks ? "Out · " + target.oks + " success" : "Out of rotation";
  }

  function buildGraph(settings, view, rounds) {
    const r = computeLab(settings, view, rounds);
    const nodes = [
      { id: "client", column: "client", kind: "client", label: "Clients", detail: r.requests + " new requests" },
      { id: "lb", column: "lb", kind: "balancer", label: "Load balancer", detail: "Own probe clock", width: 170 },
      { id: "a", column: "servers", kind: "api", label: "Server A", showCount: true, width: 190, detail: r.mode === "failopen" ? "Unhealthy, fail-open" : targetDetail("A", r.a, view), downDetail: view.noTargets ? "Not registered" : "Out of rotation" },
      { id: "b", column: "servers", kind: "api", label: "Server B", showCount: true, width: 190, detail: r.mode === "failopen" ? "Unhealthy, fail-open" : targetDetail("B", r.b, view), downDetail: view.noTargets ? "Not registered" : "Out of rotation" }
    ];
    const edges = [
      { id: "c-lb", from: "client", to: "lb" },
      { id: "lb-a", from: "lb", to: "a" },
      { id: "lb-b", from: "lb", to: "b" }
    ];
    return { columns: COLUMNS, nodes, edges, result: r };
  }

  function mountHealth(host, readSettings, view, memory, onProbe) {
    function syncDown(sim, graph) {
      const r = graph.result;
      // Fail-open: both servers are unhealthy, but the load balancer still sends them traffic.
      const failOpen = r.mode === "failopen";
      [["a", !r.a.in || view.noTargets], ["b", !r.b.in || view.noTargets]].forEach(([id, want]) => {
        if (failOpen) want = false;
        if (sim.down().includes(id) !== want) sim.toggle(id);
      });
      ["a", "b"].forEach(id => {
        const group = host.querySelector('[data-fs-node="' + id + '"]');
        if (group) group.classList.toggle("is-failopen", failOpen);
      });
    }

    function route(tick) {
      const settings = readSettings();
      const r = computeLab(settings, view, memory.rounds);
      if (r.mode === "none") return [{ path: ["c-lb"], drop: true, tag: "503" }];
      const order = [];
      if (r.mode === "failopen" || r.mode === "both") {
        for (let i = 0; i < r.requests; i += 1) order.push(i % 2 === 0 ? "a" : "b");
      } else if (r.mode === "a") {
        for (let i = 0; i < r.requests; i += 1) order.push("a");
      } else {
        for (let i = 0; i < r.requests; i += 1) order.push("b");
      }
      if (!order.length) return [];
      const target = order[(tick - 1) % order.length];
      return [{ path: ["c-lb", "lb-" + target] }];
    }

    function probe(round) {
      const settings = readSettings();
      if (view.noTargets) return [];
      const aOk = !view.aUnhealthy;
      const bOk = bPasses(round, settings);
      memory.pending = round;
      return [
        { path: ["lb-a"], kind: "probe", drop: !aOk },
        { path: ["lb-b"], kind: "probe", drop: !bOk }
      ];
    }

    const graph = buildGraph(readSettings(), view, memory.rounds);
    const sim = globalThis.FlowSim.mount(host, {
      label: "Requests go from clients through a load balancer to servers A and B, while the load balancer sends its own health probes.",
      columns: graph.columns,
      nodes: graph.nodes,
      edges: graph.edges,
      route,
      probe: {
        interval: 1700,
        label: "Probe",
        route: probe,
        onDone: round => {
          memory.rounds = Math.max(memory.rounds, round);
          onProbe();
        }
      },
      legend: [{ key: "request", label: "Request" }, { key: "probe", label: "Health probe" }, { key: "failopen", label: "Unhealthy, fail-open" }],
      toggleHint: false,
      counters: [
        { id: "a", label: "Requests to A", nodes: ["a"] },
        { id: "b", label: "Requests to B", nodes: ["b"] }
      ],
      interval: 1000
    });
    syncDown(sim, graph);
    sim.health = {
      redraw() {
        const next = buildGraph(readSettings(), view, memory.rounds);
        sim.update(next);
        syncDown(sim, next);
      }
    };
    return sim;
  }

  // ---------- diagrams ----------

  function stateMachine() {
    const p = [];
    const W = 960;
    const H = 470;
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.push('<circle class="sm-start" cx="70" cy="190" r="12"></circle>');
    p.push('<line class="sd-msg" x1="84" y1="190" x2="176" y2="190" marker-end="url(#sm-head)"></line>');

    const box = (x, label, sub) => {
      p.push('<rect class="sd-head-shadow" x="' + (x + 5) + '" y="145" width="250" height="90" rx="18"></rect>');
      p.push('<rect class="sm-state" x="' + x + '" y="140" width="250" height="90" rx="18"></rect>');
      p.push('<text class="sd-head-label" x="' + (x + 125) + '" y="180" text-anchor="middle">' + label + '</text>');
      p.push('<text class="c4-type" x="' + (x + 125) + '" y="204" text-anchor="middle">' + sub + '</text>');
    };
    box(180, "In rotation", "B receives new requests");
    box(560, "Out of rotation", "B receives no new requests");

    // In -> out
    p.push('<path class="sd-msg" d="M430 165 C470 120, 520 120, 556 165" marker-end="url(#sm-head)"></path>');
    p.push('<text class="sd-msg-label sm-label" x="493" y="104" text-anchor="middle">2 consecutive</text>');
    p.push('<text class="sd-msg-label sm-label" x="493" y="124" text-anchor="middle">failed probes</text>');

    // Out -> in
    p.push('<path class="sd-msg" d="M560 210 C520 258, 470 258, 434 212" marker-end="url(#sm-head)"></path>');
    p.push('<text class="sd-msg-label sm-label" x="493" y="284" text-anchor="middle">2 consecutive</text>');
    p.push('<text class="sd-msg-label sm-label" x="493" y="304" text-anchor="middle">successful probes</text>');

    // Self loops
    p.push('<path class="sd-msg" d="M250 140 C230 70, 380 70, 360 138" marker-end="url(#sm-head)"></path>');
    p.push('<text class="sd-msg-label sm-label" x="305" y="62" text-anchor="middle">success: reset failures</text>');
    p.push('<path class="sd-msg" d="M630 140 C610 70, 760 70, 740 138" marker-end="url(#sm-head)"></path>');
    p.push('<text class="sd-msg-label sm-label" x="685" y="62" text-anchor="middle">failure: reset successes</text>');

    p.push('<text class="sd-note" x="480" y="370" text-anchor="middle">Lab thresholds: out after 2 consecutive failed probes, back after 2 consecutive successes.</text>');
    p.push('<text class="sd-note" x="480" y="394" text-anchor="middle">An Application Load Balancer defaults to 2 failures, but its HealthyThresholdCount default is 5, not 2.</text>');
    p.push('<text class="sd-note" x="480" y="418" text-anchor="middle">All registered targets unhealthy: the load balancer fails open and routes to them anyway.</text>');
    p.push('<text class="sd-note" x="480" y="442" text-anchor="middle">No registered targets: it returns HTTP 503.</text>');

    return '<figure class="sd-figure" data-skill-diagram="health-state">' +
      '<figcaption class="sd-caption"><span class="sd-kind">UML state machine</span> When target B leaves and rejoins rotation</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="sm-title sm-desc">' +
      '<title id="sm-title">UML state machine for the health of target B</title>' +
      '<desc id="sm-desc">B starts in rotation. Two consecutive failed probes move it out of rotation. Two consecutive successful probes move it back in. A success while in rotation resets the failure count, and a failure while out of rotation resets the success count. The lab uses 2 and 2; the Application Load Balancer HealthyThresholdCount default is 5. If all registered targets are unhealthy the load balancer fails open. If no targets are registered it returns HTTP 503.</desc>' +
      '<defs><marker id="sm-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  function dynamicDiagram() {
    const lanes = [
      ["Client", "[Person]", 120, "is-client"],
      ["Load balancer", "[Load balancer]", 360, "is-balancer"],
      ["Server A", "[Target]", 620, "is-api"],
      ["Server B", "[Target]", 850, "is-api"]
    ];
    const x = i => lanes[i][2];
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="960" height="560"></rect>');
    lanes.forEach(([label, type, cx, kind]) => {
      p.push('<line class="sd-life" x1="' + cx + '" y1="84" x2="' + cx + '" y2="500"></line>');
      p.push('<rect class="sd-head-shadow" x="' + (cx - 78) + '" y="22" width="164" height="62" rx="4"></rect>');
      p.push('<rect class="sd-head ' + kind + '" x="' + (cx - 82) + '" y="18" width="164" height="62" rx="4"></rect>');
      p.push('<text class="sd-head-label" x="' + cx + '" y="44" text-anchor="middle">' + label + '</text>');
      p.push('<text class="c4-type" x="' + cx + '" y="66" text-anchor="middle">' + type + '</text>');
    });

    const msg = (y, from, to, text, dashed, dx = 0) => {
      const dir = to > from ? 1 : -1;
      p.push('<line class="sd-msg' + (dashed ? " is-reply" : "") + (dashed ? " hc-probe" : "") + '" x1="' + (x(from) + dir * 7) + '" y1="' + y + '" x2="' + (x(to) - dir * 9) + '" y2="' + y + '" marker-end="url(#hc-head)"></line>');
      p.push('<text class="sd-msg-label" x="' + ((x(from) + x(to)) / 2 + dx) + '" y="' + (y - 10) + '" text-anchor="middle">' + esc(text) + '</text>');
    };

    p.push('<rect class="sd-frame" x="384" y="104" width="556" height="176" rx="3"></rect>');
    p.push('<path class="sd-frame-tab" d="M384 104 h170 v26 h-158 l-12 -12 z"></path>');
    p.push('<text class="sd-frame-label" x="394" y="122">loop [probe interval]</text>');
    msg(176, 1, 2, "1. Probe GET /", true);
    msg(246, 1, 3, "2. Probe GET /", true, 120);

    msg(320, 0, 1, "3. New request");
    msg(372, 1, 2, "4. Forward to a target in rotation");

    p.push('<text class="sd-note" x="480" y="530" text-anchor="middle">Dashed probe GETs run on the load balancer\'s own interval. They are not part of the user request.</text>');

    return '<figure class="sd-figure" data-skill-diagram="health-dynamic">' +
      '<figcaption class="sd-caption"><span class="sd-kind">C4 dynamic</span> Probes run apart from user requests</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 960 560" role="img" aria-labelledby="hc-title hc-desc">' +
      '<title id="hc-title">C4 dynamic view of health probes from the load balancer to servers A and B, separate from a user request</title>' +
      '<desc id="hc-desc">1 and 2. On its probe interval, the load balancer sends a probe GET to server A and a probe GET to server B. 3. A client sends a new request to the load balancer. 4. The load balancer forwards it to a target in rotation.</desc>' +
      '<defs><marker id="hc-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- wiring ----------

  function controlsMarkup() {
    return '<div class="placement-options health-options" role="group" aria-label="Health check options">' +
      '<label class="placement-internal"><input type="checkbox" data-health-a> A also unhealthy</label>' +
      '<label class="placement-internal"><input type="checkbox" data-health-none> No registered targets</label>' +
      '<span class="health-round" data-health-round>Probe round 0</span>' +
      '</div>' +
      '<ol class="health-log" data-health-log aria-label="Probe results for B"></ol>';
  }

  function renderLog(holder, settings, rounds) {
    const log = holder.querySelector("[data-health-log]");
    const items = [];
    for (let round = 1; round <= rounds; round += 1) {
      const ok = bPasses(round, settings);
      items.push('<li class="' + (ok ? "is-ok" : "is-fail") + '">Probe ' + round + ': ' + (ok ? "success" : "failure") + '</li>');
    }
    log.innerHTML = items.join("");
    log.hidden = rounds === 0;
    holder.querySelector("[data-health-round]").textContent = "Probe round " + rounds;
  }

  function connect(root, row) {
    if (row !== 24 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", stateMachine() + dynamicDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-health-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim health-sim";
    holder.dataset.healthSim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Watch probes move B out of rotation and back";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controlsMarkup());
    const mount = document.createElement("div");
    holder.append(mount);
    output.before(holder);

    const view = { aUnhealthy: false, noTargets: false };
    const memory = { rounds: 0 };
    const read = () => readLabSettings(root);
    const sim = mountHealth(mount, read, view, memory, () => sync());

    function sync() {
      sim.health.redraw();
      renderLab(root, read(), view, memory.rounds);
      renderLog(holder, read(), memory.rounds);
    }
    function restart() {
      memory.rounds = 0;
      sim.reset();
      sync();
    }

    holder.querySelector("[data-health-a]").addEventListener("change", event => {
      view.aUnhealthy = event.target.checked;
      restart();
    });
    holder.querySelector("[data-health-none]").addEventListener("change", event => {
      view.noTargets = event.target.checked;
      restart();
    });
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => {
      memory.rounds = 0;
      queueMicrotask(sync);
    });
    const form = section.querySelector("[data-lesson-lab-form]");
    const afterLab = () => queueMicrotask(restart);
    form.addEventListener("input", afterLab);
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      view.aUnhealthy = false;
      view.noTargets = false;
      holder.querySelector("[data-health-a]").checked = false;
      holder.querySelector("[data-health-none]").checked = false;
      afterLab();
    });
    sync();
  }

  globalThis.HealthSim = { connect };
})();

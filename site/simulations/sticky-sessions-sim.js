/* Skill 25: Animated FlowSim for sticky sessions vs shared session store during Server A failover. */
(() => {
  const COLUMNS = [
    { id: "clients", label: "Browser", nodeWidth: 186 },
    { id: "edge", label: "Load Balancer", nodeWidth: 186 },
    { id: "apps", label: "App Servers", nodeWidth: 204 },
    { id: "store", label: "Session Store", nodeWidth: 204 }
  ];

  function readSettings(form) {
    const mode = form?.elements.namedItem("mode")?.value || "sticky";
    const failA = Boolean(form?.elements.namedItem("failA")?.checked);
    return { mode, failA };
  }

  function buildGraph(s, res) {
    const shared = s.mode === "shared";
    const nodes = [
      {
        id: "browser",
        column: "clients",
        kind: "client",
        label: "Browser",
        detail: shared ? "Stateless req" : "Cookie -> A"
      },
      {
        id: "lb",
        column: "edge",
        kind: "balancer",
        label: "Load Balancer",
        detail: s.failA ? "Failover -> B" : "Route -> A"
      },
      {
        id: "appA",
        column: "apps",
        kind: "api",
        label: "App A",
        detail: s.failA ? "Server down" : (shared ? "Writes C7" : "Holds C7 RAM"),
        down: s.failA
      },
      {
        id: "appB",
        column: "apps",
        kind: "inventory",
        label: "App B",
        detail: s.failA ? (shared ? "Reads C7 (5ms)" : "Cart C7 lost!") : "Standby host"
      },
      {
        id: "store",
        column: "store",
        kind: "cache",
        label: "Session Store",
        detail: shared ? "Cart C7 saved" : "Not used",
        down: !shared
      }
    ];
    const edges = [
      { id: "b-lb", from: "browser", to: "lb" },
      { id: "lb-a", from: "lb", to: "appA", dashed: s.failA },
      { id: "lb-b", from: "lb", to: "appB", dashed: !s.failA },
      { id: "a-s", from: "appA", to: "store", dashed: !shared || s.failA },
      { id: "b-s", from: "appB", to: "store", dashed: !shared || !s.failA }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function connect(root, row) {
    if (row !== 25 || !root) return;
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-sticky-sim]")) return;

    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.stickySim = "";
    holder.innerHTML =
      '<h3>Watch cart C7 when Server A fails</h3>' +
      '<p class="meta">Toggle between sticky local memory and a shared session store, then fail Server A to see whether cart C7 survives.</p>' +
      '<div data-sticky-host></div>' +
      '<dl class="fs-counters" data-sticky-counters>' +
        '<div><dt>Serving host</dt><dd data-sticky-host-name></dd></div>' +
        '<div><dt>Cart C7</dt><dd data-sticky-cart></dd></div>' +
        '<div><dt>State location</dt><dd data-sticky-loc></dd></div>' +
        '<div><dt>Store read</dt><dd data-sticky-ms></dd></div>' +
      '</dl>' +
      '<p class="meta" data-sticky-status></p>';

    output.before(holder);

    const hostEl = holder.querySelector("[data-sticky-host-name]");
    const cartEl = holder.querySelector("[data-sticky-cart]");
    const locEl = holder.querySelector("[data-sticky-loc]");
    const msEl = holder.querySelector("[data-sticky-ms]");
    const statusEl = holder.querySelector("[data-sticky-status]");

    function route() {
      const s = readSettings(form);
      if (s.mode === "sticky") {
        if (!s.failA) return [{ path: ["b-lb", "lb-a"], note: "C7" }];
        return [{ path: ["b-lb", "lb-b"], note: "NO C7", drop: true }];
      }
      if (!s.failA) return [{ path: ["b-lb", "lb-a", "a-s"], note: "SET C7" }];
      return [{ path: ["b-lb", "lb-b", "b-s"], note: "GET C7" }];
    }

    const initS = readSettings(form);
    const initRes = globalThis.stickySessionOutcome(initS.mode, initS.failA);
    const sim = globalThis.FlowSim.mount(holder.querySelector("[data-sticky-host]"), {
      ...buildGraph(initS, initRes),
      route,
      label: "Animated sticky sessions vs shared session store simulation",
      sentLabel: "Requests sent",
      dropLabel: "Cart lost",
      toggleHint: false,
      legendHint: "Step or Play to send a checkout request before or after Server A fails."
    });

    function sync() {
      const s = readSettings(form);
      const res = globalThis.stickySessionOutcome(s.mode, s.failA);
      const graph = buildGraph(s, res);
      sim.update(graph);
      const cur = new Set(sim.down());
      graph.nodes.forEach(n => {
        if (Boolean(n.down) !== cur.has(n.id)) sim.toggle(n.id);
      });

      hostEl.textContent = "Server " + res.target;
      cartEl.textContent = res.cartAvailable ? "Preserved" : "Lost";
      locEl.textContent = res.cartLocation;
      msEl.textContent = res.storeReadMs + " ms";
      statusEl.textContent = s.mode === "sticky"
        ? (s.failA
          ? "Server A is down; the LB picks Server B and cart C7 from A's local memory is lost."
          : "Sticky cookie sends the request to Server A, where cart C7 lives in local RAM.")
        : (s.failA
          ? "Server A is down; Server B handles the request and loads cart C7 from the shared store (5 ms)."
          : "Server A writes cart C7 to the shared store (5 ms); requests are not tied to A.");
    }

    form.addEventListener("input", sync);
    form.addEventListener("change", sync);

    let resetFromFs = false;
    function restoreDefaults(resetPlayback) {
      if (resetFromFs) {
        form.reset();
        form.dispatchEvent(new Event("input", { bubbles: true }));
      }
      if (resetPlayback) sim.reset();
      sync();
    }

    function afterResetClick(event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest("[data-lesson-lab-reset], [data-fs-reset]")) return;
      const isLabReset = Boolean(target.closest("[data-lesson-lab-reset]"));
      resetFromFs = Boolean(target.closest("[data-fs-reset]"));
      restoreDefaults(isLabReset);
      queueMicrotask(() => restoreDefaults(isLabReset));
      requestAnimationFrame(() => {
        restoreDefaults(isLabReset);
        resetFromFs = false;
      });
    }
    section.addEventListener("click", afterResetClick);
    sync();
  }

  globalThis.StickySessionsSim = { connect };
})();

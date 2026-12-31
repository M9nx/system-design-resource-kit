/* Skill 30: Animated FlowSim for multi-level caching (browser, CDN edge, origin API, app cache, DB). */
(() => {
  const COLUMNS = [
    { id: "browser", label: "Browser", nodeWidth: 186 },
    { id: "edge", label: "CDN Edge", nodeWidth: 196 },
    { id: "origin", label: "Origin & App Cache", nodeWidth: 196 },
    { id: "db", label: "Database", nodeWidth: 186 }
  ];

  function readSettings(form) {
    const browserFresh = Boolean(form?.elements.namedItem("browserFresh")?.checked);
    const edgeFresh = Boolean(form?.elements.namedItem("edgeFresh")?.checked);
    const appFresh = Boolean(form?.elements.namedItem("appFresh")?.checked);
    const isPrivate = Boolean(form?.elements.namedItem("isPrivate")?.checked);
    return { browserFresh, edgeFresh, appFresh, isPrivate };
  }

  function buildGraph(s, res) {
    const edgeActive = !s.browserFresh;
    const edgeHit = res.answeringLayer === "CDN edge";
    const appHit = res.answeringLayer === "App cache";
    const dbHit = res.answeringLayer === "Database";

    const nodes = [
      {
        id: "browser",
        column: "browser",
        kind: "client",
        label: "Browser",
        detail: s.browserFresh ? "Fresh (0 ms)" : "Stale (miss)"
      },
      {
        id: "edge",
        column: "edge",
        kind: "balancer",
        label: "CDN Edge",
        detail: !edgeActive
          ? "Idle (local hit)"
          : (s.isPrivate ? "BYPASS (private)" : (edgeHit ? "HIT (20 ms)" : "MISS (empty)")),
        down: s.isPrivate
      },
      {
        id: "api",
        column: "origin",
        kind: "api",
        label: "Origin API",
        detail: res.originHit ? "Handles miss" : "Idle"
      },
      {
        id: "appCache",
        column: "origin",
        kind: "cache",
        label: "App Cache",
        detail: !res.originHit ? (s.appFresh ? "Fresh (idle)" : "Empty (idle)") : (appHit ? "HIT (80 ms)" : "MISS (fills)"),
        down: !s.appFresh && !dbHit
      },
      {
        id: "db",
        column: "db",
        kind: "inventory",
        label: "Database",
        detail: dbHit ? "Read (180 ms)" : "Idle"
      }
    ];
    const edges = [
      { id: "b-e", from: "browser", to: "edge", dashed: s.browserFresh },
      { id: "e-api", from: "edge", to: "api", dashed: !res.originHit },
      { id: "api-ac", from: "api", to: "appCache", dashed: !res.originHit },
      { id: "api-db", from: "api", to: "db", dashed: !dbHit }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function connect(root, row) {
    if (row !== 30 || !root) return;
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-ml-sim]")) return;

    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.mlSim = "";
    holder.innerHTML =
      '<h3>Watch cover:7 stop at the first fresh allowed layer</h3>' +
      '<p class="meta">Toggle browser, CDN edge, and app cache freshness or enable Cache-Control: private to see which layer answers. Cloudflare returns BYPASS for Cache-Control: private when the request was otherwise cache-eligible; a non-eligible request shows DYNAMIC.</p>' +
      '<div data-ml-host></div>' +
      '<dl class="fs-counters" data-ml-counters>' +
        '<div><dt>Answering layer</dt><dd data-ml-layer></dd></div>' +
        '<div><dt>Latency</dt><dd data-ml-ms></dd></div>' +
        '<div><dt>CF-Cache-Status</dt><dd data-ml-cf></dd></div>' +
        '<div><dt>Edge stores</dt><dd data-ml-store></dd></div>' +
      '</dl>' +
      '<p class="meta" data-ml-status></p>';

    output.before(holder);

    const layerEl = holder.querySelector("[data-ml-layer]");
    const msEl = holder.querySelector("[data-ml-ms]");
    const cfEl = holder.querySelector("[data-ml-cf]");
    const storeEl = holder.querySelector("[data-ml-store]");
    const statusEl = holder.querySelector("[data-ml-status]");

    function route() {
      const s = readSettings(form);
      const res = globalThis.multiLevelOutcome(s.browserFresh, s.edgeFresh, s.appFresh, s.isPrivate);
      if (res.answeringLayer === "Browser cache") {
        return [{ path: ["b-e"], note: "0ms LOCAL", drop: true }];
      }
      if (res.answeringLayer === "CDN edge") {
        return [{ path: ["b-e"], note: "EDGE HIT" }];
      }
      if (res.answeringLayer === "App cache") {
        return [{ path: ["b-e", "e-api", "api-ac"], note: "APP HIT" }];
      }
      return [
        { path: ["b-e", "e-api", "api-db"], note: "DB 180ms" },
        { path: ["api-ac"], note: "FILL", delay: 240 }
      ];
    }

    const initS = readSettings(form);
    const initRes = globalThis.multiLevelOutcome(initS.browserFresh, initS.edgeFresh, initS.appFresh, initS.isPrivate);
    const sim = globalThis.FlowSim.mount(holder.querySelector("[data-ml-host]"), {
      ...buildGraph(initS, initRes),
      route,
      label: "Animated multi-level caching simulation across browser, CDN edge, origin API, app cache, and DB",
      sentLabel: "Requests traced",
      dropLabel: "Stopped locally",
      toggleHint: false,
      legendHint: "Step or Play to trace cover:7 through each cache layer."
    });

    function sync() {
      const s = readSettings(form);
      const res = globalThis.multiLevelOutcome(s.browserFresh, s.edgeFresh, s.appFresh, s.isPrivate);
      const graph = buildGraph(s, res);
      sim.update(graph);
      const cur = new Set(sim.down());
      graph.nodes.forEach(n => {
        if (Boolean(n.down) !== cur.has(n.id)) sim.toggle(n.id);
      });

      layerEl.textContent = res.answeringLayer;
      msEl.textContent = res.latencyMs + " ms";
      cfEl.textContent = res.cfStatus;
      storeEl.textContent = res.edgeStores ? "Yes" : "No (private)";
      statusEl.textContent = res.answeringLayer === "Browser cache"
        ? "cover:7 hits in the browser (0 ms); nothing leaves the device."
        : res.answeringLayer === "CDN edge"
          ? "CDN edge answers cover:7 in 20 ms (CF-Cache-Status: HIT); origin API and DB stay idle."
          : res.answeringLayer === "App cache"
            ? "Origin app cache answers cover:7 in 80 ms (CF-Cache-Status: " + res.cfStatus + "); DB stays idle."
            : "All caches miss; DB answers in 180 ms and fills app cache" + (s.isPrivate ? " only (edge cannot store private)." : " and CDN edge on return.");
      if (res.cfStatus === "BYPASS") statusEl.textContent += " BYPASS applies because this lab request is otherwise cache-eligible; a non-eligible request shows DYNAMIC.";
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

  globalThis.MultiLevelCacheSim = { connect };
})();

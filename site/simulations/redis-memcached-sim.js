/* Skill 29: Animated FlowSim comparing Redis and Memcached for cached pages, top-10 rankings, and restarts. */
(() => {
  const COLUMNS = [
    { id: "client", label: "Client", nodeWidth: 180 },
    { id: "app", label: "App API", nodeWidth: 196 },
    { id: "cache", label: "Cache Engines", nodeWidth: 214 },
    { id: "db", label: "Database", nodeWidth: 190 }
  ];

  function readSettings(form) {
    const feature = form?.elements.namedItem("feature")?.value || "page";
    const store = form?.elements.namedItem("store")?.value || "redis";
    const restarted = Boolean(form?.elements.namedItem("restarted")?.checked);
    const persistence = form?.elements.namedItem("persistence")?.value || "rdb";
    return { feature, store, restarted, persistence };
  }

  function buildGraph(s, res) {
    const useRedis = s.store === "redis";
    const redisDown = !useRedis || (s.restarted && s.persistence === "off");
    const memDown = useRedis || s.restarted;
    const nodes = [
      {
        id: "client",
        column: "client",
        kind: "client",
        label: "Client",
        detail: s.feature === "page" ? "GET book:7" : "Top-10 scores"
      },
      {
        id: "app",
        column: "app",
        kind: "api",
        label: "App API",
        detail: s.feature === "ranking" && !useRedis ? "App re-sorts" : "Cache-aside"
      },
      {
        id: "redis",
        column: "cache",
        kind: "balancer",
        label: "Redis",
        detail: !useRedis
          ? "Not selected"
          : (s.restarted && s.persistence === "off"
            ? "Empty (no disk)"
            : (s.feature === "ranking" ? "ZADD / ZRANGE" : "book:7 (" + s.persistence.toUpperCase() + ")")),
        down: redisDown
      },
      {
        id: "memcached",
        column: "cache",
        kind: "cache",
        label: "Memcached",
        detail: useRedis
          ? "Not selected"
          : (s.restarted
            ? "Empty (restart)"
            : (s.feature === "ranking" ? "No sorted set" : "book:7 (<1 ms)")),
        down: memDown
      },
      {
        id: "db",
        column: "db",
        kind: "inventory",
        label: "Database",
        detail: res.dbHit ? "Fallback read" : "Idle (cache hit)"
      }
    ];
    const edges = [
      { id: "c-app", from: "client", to: "app" },
      { id: "app-r", from: "app", to: "redis", dashed: !useRedis },
      { id: "app-m", from: "app", to: "memcached", dashed: useRedis },
      { id: "app-db", from: "app", to: "db", dashed: !res.dbHit }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function connect(root, row) {
    if (row !== 29 || !root) return;
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-rm-sim]")) return;

    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.rmSim = "";
    holder.innerHTML =
      '<h3>Watch page hits, ZADD/ZRANGE rankings, and store restarts</h3>' +
      '<p class="meta">Switch between book:7 HTML caching and top-10 rankings, toggle a restart, and test Redis RDB/AOF persistence.</p>' +
      '<div data-rm-host></div>' +
      '<dl class="fs-counters" data-rm-counters>' +
        '<div><dt>Active engine</dt><dd data-rm-engine></dd></div>' +
        '<div><dt>Operation</dt><dd data-rm-op></dd></div>' +
        '<div><dt>After restart</dt><dd data-rm-restart></dd></div>' +
        '<div><dt>DB read needed</dt><dd data-rm-db></dd></div>' +
      '</dl>' +
      '<p class="meta" data-rm-status></p>';

    output.before(holder);

    const engineEl = holder.querySelector("[data-rm-engine]");
    const opEl = holder.querySelector("[data-rm-op]");
    const restartEl = holder.querySelector("[data-rm-restart]");
    const dbEl = holder.querySelector("[data-rm-db]");
    const statusEl = holder.querySelector("[data-rm-status]");

    function route() {
      const s = readSettings(form);
      const res = globalThis.redisMemcachedOutcome(s.feature, s.store, s.restarted, s.persistence);
      const cacheEdge = s.store === "redis" ? "app-r" : "app-m";
      if (!res.dbHit) {
        return [{ path: ["c-app", cacheEdge], note: s.feature === "ranking" ? "ZRANGE" : "HIT" }];
      }
      return [
        { path: ["c-app", cacheEdge], note: res.reloaded ? "NO ZSET" : "MISS", drop: true },
        { path: ["c-app", "app-db"], note: "DB", delay: 200 }
      ];
    }

    const initS = readSettings(form);
    const initRes = globalThis.redisMemcachedOutcome(initS.feature, initS.store, initS.restarted, initS.persistence);
    const sim = globalThis.FlowSim.mount(holder.querySelector("[data-rm-host]"), {
      ...buildGraph(initS, initRes),
      route,
      label: "Animated Redis vs Memcached simulation for cached pages, rankings, and restarts",
      sentLabel: "Requests sent",
      dropLabel: "Cache miss / no sorted set",
      toggleHint: false,
      legendHint: "Step or Play to trace cache hits, sorted-set reads, or cold-restart DB fallbacks."
    });

    function sync() {
      const s = readSettings(form);
      const res = globalThis.redisMemcachedOutcome(s.feature, s.store, s.restarted, s.persistence);
      const graph = buildGraph(s, res);
      sim.update(graph);
      const cur = new Set(sim.down());
      graph.nodes.forEach(n => {
        if (Boolean(n.down) !== cur.has(n.id)) sim.toggle(n.id);
      });

      engineEl.textContent = s.store === "redis" ? "Redis" : "Memcached";
      opEl.textContent = res.operation;
      restartEl.textContent = res.reloaded ? "Reloaded" : "Empty";
      dbEl.textContent = res.dbHit ? "Yes" : "No (idle)";
      statusEl.textContent = res.dbHit
        ? (s.feature === "ranking" && s.store === "memcached"
          ? "Memcached has no sorted set: the app must fetch scores and sort them or rewrite a pre-sorted blob."
          : "Store restarted empty (" + (s.store === "redis" ? "persistence off" : "Memcached has no persistence") + "), so requests fall back to the DB.")
        : (s.feature === "ranking"
          ? "Redis updates player:9 with ZADD (O(log N)) and returns the top 10 via ZRANGE game:scores 0 9 REV."
          : "Cache serves book:7 HTML bytes directly; the database stays idle.");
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

  globalThis.RedisMemcachedSim = { connect };
})();

/* Skill 10: Animated capacity-estimation FlowSim driven by the launch-estimate lab inputs. */
(() => {
  const fmt = (n, d = 2) => new Intl.NumberFormat("en", { maximumFractionDigits: d }).format(n);

  function fmtCompact(n) {
    if (n === 0) return "0";
    if (n >= 1e9) return fmt(n / 1e9, 1) + "B";
    if (n >= 1e6) return fmt(n / 1e6, 1) + "M";
    if (n >= 1e3) return fmt(n / 1e3, 1) + "k";
    return fmt(n, n < 10 ? 2 : 1);
  }

  function fmtBw(mb) {
    if (mb === 0) return "0 MB/s";
    if (mb < 0.01) return fmt(mb * 1000, 1) + " KB/s";
    if (mb < 1000) return fmt(mb, 2) + " MB/s";
    if (mb < 1e6) return fmt(mb / 1000, 2) + " GB/s";
    if (mb < 1e9) return fmt(mb / 1e6, 2) + " TB/s";
    return fmt(mb / 1e9, 2) + " PB/s";
  }

  function fmtStorage(gb) {
    if (gb === 0) return "0 GB";
    if (gb < 1) return fmt(gb * 1000, 1) + " MB";
    if (gb < 1000) return fmt(gb, 2) + " GB";
    return fmt(gb / 1000, 2) + " TB";
  }

  function fmtPayload(kb) {
    if (kb >= 1000) return fmt(kb / 1000, 1) + "MB";
    return fmt(kb, 0) + "KB";
  }

  const COLUMNS = [
    { id: "clients", label: "Clients", nodeWidth: 204 },
    { id: "edge", label: "Load Balancer", nodeWidth: 204 },
    { id: "api", label: "Catalog API", nodeWidth: 204 },
    { id: "storage", label: "Storage & DB", nodeWidth: 204 }
  ];

  function readSettings(form) {
    const users = Math.max(0, Number(form?.elements.namedItem("users")?.valueAsNumber) || 0);
    const reads = Math.max(0, Number(form?.elements.namedItem("reads")?.valueAsNumber) || 0);
    const peak = Math.max(1, Number(form?.elements.namedItem("peak")?.valueAsNumber) || 1);
    const size = Math.max(0, Number(form?.elements.namedItem("size")?.valueAsNumber) || 0);
    return { users, reads, peak, size };
  }

  function compute(s) {
    const est = globalThis.capacityEstimate
      ? globalThis.capacityEstimate(s.users, s.reads, s.peak, s.size)
      : {
          reads: s.users * s.reads,
          average: s.users * s.reads / 86400,
          peak: s.users * s.reads / 86400 * s.peak,
          outboundMB: s.users * s.reads / 86400 * s.peak * s.size / 1000,
          storageGB: s.users / 100 * 200 * 30 / 1e6
        };
    const avgMB = est.average * s.size / 1000;
    const dailyGB = s.users / 100 * 200 / 1e6;
    const yearlyGB = dailyGB * 365;
    return {
      ...est,
      avgMB,
      peakMbps: est.outboundMB * 8,
      avgMbps: avgMB * 8,
      dailyGB,
      yearlyGB
    };
  }

  function buildGraph(s, c, mode) {
    const activeRps = mode === "peak" ? c.peak : c.average;
    const activeMB = mode === "peak" ? c.outboundMB : c.avgMB;
    const idleReads = s.users === 0 || s.reads === 0;
    const nodes = [
      {
        id: "readers",
        column: "clients",
        kind: "client",
        label: "Readers",
        detail: fmtCompact(s.users) + " DAU · " + fmt(s.reads, 0) + "/d",
        down: s.users === 0
      },
      {
        id: "lb",
        column: "edge",
        kind: "balancer",
        label: "Load Balancer",
        detail: (mode === "peak" ? "Peak " : "Avg ") + fmtCompact(activeRps) + "/s",
        down: idleReads && s.users === 0
      },
      {
        id: "api",
        column: "api",
        kind: "api",
        label: "Catalog API",
        detail: fmtBw(activeMB) + " (" + fmtPayload(s.size) + ")",
        down: idleReads && s.users === 0
      },
      {
        id: "db",
        column: "storage",
        kind: "db",
        label: "Storage & DB",
        detail: fmtStorage(c.storageGB) + " / 30d",
        down: s.users === 0
      }
    ];
    const edges = [
      { id: "r-lb", from: "readers", to: "lb", dashed: s.users === 0 },
      { id: "lb-api", from: "lb", to: "api", dashed: s.users === 0 },
      { id: "api-db", from: "api", to: "db", dashed: s.users === 0 }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function connect(root, row) {
    if (row !== 10 || !root) return;
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-est-sim]")) return;

    const state = { mode: "peak" };
    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.estSim = "";
    holder.innerHTML =
      '<h3>Watch request rate, bandwidth, and storage scale through the path</h3>' +
      '<p class="meta">Each packet traces the same C4 path: Readers → Load Balancer → Catalog API → Storage &amp; DB. Switch between Peak burst and Average load, or change the inputs above.</p>' +
      '<div class="placement-options" role="group" aria-label="Traffic load view">' +
        '<div class="placement-modes" role="group" aria-label="Load multiplier">' +
          '<button type="button" class="button" data-est-mode="peak" aria-pressed="true">Peak burst</button>' +
          '<button type="button" class="button" data-est-mode="average" aria-pressed="false">Average load (1x)</button>' +
        '</div>' +
      '</div>' +
      '<div data-est-host></div>' +
      '<dl class="fs-counters" data-est-counters>' +
        '<div><dt>Average QPS</dt><dd data-est-avg-qps></dd></div>' +
        '<div><dt>Peak QPS</dt><dd data-est-peak-qps></dd></div>' +
        '<div><dt>Peak bandwidth</dt><dd data-est-bw></dd></div>' +
        '<div><dt>Storage (day / 30d / 1yr)</dt><dd data-est-storage></dd></div>' +
      '</dl>' +
      '<p class="meta" data-est-storage-note>Storage scales with users only (lesson assumption: 1% of DAU upload one 200 KB object per day). Reads, peak and response size do not affect it.</p>' +
      '<p class="meta" data-est-status></p>';

    const liveTable = section.querySelector("[data-estimation-live]");
    (liveTable || output).before(holder);

    const modeBtns = holder.querySelectorAll("[data-est-mode]");
    const avgEl = holder.querySelector("[data-est-avg-qps]");
    const peakEl = holder.querySelector("[data-est-peak-qps]");
    const bwEl = holder.querySelector("[data-est-bw]");
    const storageEl = holder.querySelector("[data-est-storage]");
    const statusEl = holder.querySelector("[data-est-status]");

    function route() {
      const s = readSettings(form);
      if (s.users === 0) {
        return [{ path: ["r-lb"], note: "0 DAU", drop: true }];
      }
      if (s.reads === 0) {
        return [
          { path: ["r-lb"], note: "0 READS", drop: true },
          { path: ["r-lb", "lb-api", "api-db"], note: "200KB", delay: 180 }
        ];
      }
      const packets = [];
      const burst = state.mode === "peak" ? (s.peak >= 6 ? 3 : s.peak >= 2 ? 2 : 1) : 1;
      const readNote = state.mode === "peak" ? fmtPayload(s.size) : "AVG";
      for (let i = 0; i < burst; i += 1) {
        packets.push({ path: ["r-lb", "lb-api", "api-db"], note: readNote, delay: i * 150 });
      }
      packets.push({ path: ["r-lb", "lb-api", "api-db"], note: "UPLOAD", delay: burst * 150 + 80 });
      return packets;
    }

    const initS = readSettings(form);
    const initC = compute(initS);
    const sim = globalThis.FlowSim.mount(holder.querySelector("[data-est-host]"), {
      ...buildGraph(initS, initC, state.mode),
      route,
      label: "Animated request, bandwidth, and storage scaling simulation for back-of-the-envelope estimation",
      sentLabel: "Traffic waves stepped",
      dropLabel: "Idle / zero-traffic",
      toggleHint: false,
      legendHint: "Step or Play to send read bursts and uploads through the C4 container path."
    });

    function sync() {
      const s = readSettings(form);
      const c = compute(s);
      modeBtns.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.estMode === state.mode)));
      const peakBtn = holder.querySelector('[data-est-mode="peak"]');
      if (peakBtn) peakBtn.textContent = "Peak burst (" + fmt(s.peak, 0) + "x)";

      const graph = buildGraph(s, c, state.mode);
      sim.update(graph);
      const cur = new Set(sim.down());
      graph.nodes.forEach(n => {
        if (Boolean(n.down) !== cur.has(n.id)) sim.toggle(n.id);
      });

      avgEl.textContent = fmt(c.average, 2) + " req/s";
      peakEl.textContent = fmt(c.peak, 2) + " req/s";
      bwEl.textContent = fmt(c.outboundMB, 2) + " MB/s (" + fmt(c.peakMbps, 2) + " Mbps)";
      storageEl.textContent = fmtStorage(c.dailyGB) + " / " + fmtStorage(c.storageGB) + " / " + fmtStorage(c.yearlyGB);

      if (s.users === 0) {
        statusEl.textContent = "0 active users per day produces 0 req/s, 0 MB/s outbound, and 0 GB of raw storage.";
      } else if (state.mode === "average") {
        statusEl.textContent =
          fmt(s.users, 0) + " DAU x " + fmt(s.reads, 0) + " reads/day / 86,400 s = " + fmt(c.average, 2) +
          " avg req/s (" + fmt(c.avgMB, 2) + " MB/s, " + fmt(c.avgMbps, 2) + " Mbps). Peak at " +
          fmt(s.peak, 0) + "x reaches " + fmt(c.peak, 2) + " req/s and " + fmt(c.outboundMB, 2) +
          " MB/s; raw storage adds " + fmtStorage(c.dailyGB) + "/day (" + fmtStorage(c.storageGB) +
          " / 30d, " + fmtStorage(c.yearlyGB) + " / yr).";
      } else {
        statusEl.textContent =
          fmt(s.users, 0) + " DAU x " + fmt(s.reads, 0) + " reads/day / 86,400 s = " + fmt(c.average, 2) +
          " avg req/s; at " + fmt(s.peak, 0) + "x peak that is " + fmt(c.peak, 2) + " req/s and " +
          fmt(c.outboundMB, 2) + " MB/s (" + fmt(c.peakMbps, 2) + " Mbps). Raw storage adds " +
          fmtStorage(c.dailyGB) + "/day (" + fmtStorage(c.storageGB) + " / 30d, " + fmtStorage(c.yearlyGB) + " / yr).";
      }
    }

    modeBtns.forEach(btn => btn.addEventListener("click", () => {
      state.mode = btn.dataset.estMode;
      sync();
    }));

    form.addEventListener("input", sync);

    let resetFromFs = false;
    function restoreDefaults(resetPlayback) {
      if (resetFromFs) {
        form.reset();
        form.dispatchEvent(new Event("input", { bubbles: true }));
      }
      state.mode = "peak";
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

  globalThis.EstimationSim = { connect };
})();

/* Skill 27: Animated FlowSim for cache eviction policies (LRU, LFU, TTL) on a 2-slot cache. */
(() => {
  const COLUMNS = [
    { id: "access", label: "Access", nodeWidth: 186 },
    { id: "policy", label: "Policy", nodeWidth: 204 },
    { id: "slots", label: "Cache Slots", nodeWidth: 196 },
    { id: "victim", label: "Evict / Expire", nodeWidth: 196 }
  ];

  function readSettings(form) {
    const policy = form?.elements.namedItem("policy")?.value || "lru";
    const sequence = form?.elements.namedItem("sequence")?.value || "aaabc";
    const step = Math.max(1, Math.min(5, Number(form?.elements.namedItem("step")?.valueAsNumber) || 5));
    const clock = Math.max(0, Math.min(15, Number(form?.elements.namedItem("clock")?.valueAsNumber) || 0));
    return { policy, sequence, step, clock };
  }

  function buildGraph(s, tr) {
    const activeRow = tr.rows[tr.rows.length - 1];
    const policyLabel = s.policy === "lru" ? "LRU" : s.policy === "lfu" ? "LFU" : "TTL 10s";
    const hasVictim = tr.evicted !== "None";
    const nodes = [
      {
        id: "req",
        column: "access",
        kind: "client",
        label: "Access",
        detail: s.policy === "ttl" ? ("Read A @ " + s.clock + "s") : ("Step " + tr.step + ": " + activeRow.access)
      },
      {
        id: "engine",
        column: "policy",
        kind: "balancer",
        label: policyLabel,
        detail: tr.orderText
      },
      {
        id: "slot1",
        column: "slots",
        kind: "api",
        label: "Slot 1",
        detail: tr.slots[0] ? ("Key " + tr.slots[0]) : "Empty",
        down: !tr.slots[0]
      },
      {
        id: "slot2",
        column: "slots",
        kind: "inventory",
        label: "Slot 2",
        detail: tr.slots[1] ? ("Key " + tr.slots[1]) : "Empty",
        down: !tr.slots[1]
      },
      {
        id: "evict",
        column: "victim",
        kind: "cache",
        label: s.policy === "ttl" ? "Clock Expiry" : "Eviction",
        detail: hasVictim ? ("Out: " + tr.evicted) : "None evicted",
        down: !hasVictim
      }
    ];
    const edges = [
      { id: "r-e", from: "req", to: "engine" },
      { id: "e-s1", from: "engine", to: "slot1", dashed: !tr.slots[0] },
      { id: "e-s2", from: "engine", to: "slot2", dashed: !tr.slots[1] },
      { id: "s1-v", from: "slot1", to: "evict", dashed: !hasVictim },
      { id: "s2-v", from: "slot2", to: "evict", dashed: !hasVictim }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function connect(root, row) {
    if (row !== 27 || !root) return;
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-evict-sim]")) return;

    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.evictSim = "";
    holder.innerHTML =
      '<h3>Watch cache slots, recency/counts, and eviction</h3>' +
      '<p class="meta">Step through the access sequence under LRU or LFU, or advance the TTL clock past 10 s to see time-based expiry with a free slot.</p>' +
      '<div data-evict-host></div>' +
      '<dl class="fs-counters" data-evict-counters>' +
        '<div><dt>Policy</dt><dd data-evict-policy></dd></div>' +
        '<div><dt>Slots</dt><dd data-evict-slots></dd></div>' +
        '<div><dt>Order / counts</dt><dd data-evict-meta></dd></div>' +
        '<div><dt>Evicted / expired</dt><dd data-evict-victim></dd></div>' +
      '</dl>' +
      '<figure class="sd-figure" data-evict-table style="margin-top:.85rem">' +
        '<figcaption class="sd-caption"><span class="sd-kind">Live Table</span><span>Active policy trace</span></figcaption>' +
        '<div class="sd-scroll" data-evict-table-body></div>' +
      '</figure>' +
      '<p class="meta" data-evict-status></p>';

    output.before(holder);

    const policyEl = holder.querySelector("[data-evict-policy]");
    const slotsEl = holder.querySelector("[data-evict-slots]");
    const metaEl = holder.querySelector("[data-evict-meta]");
    const victimEl = holder.querySelector("[data-evict-victim]");
    const tableBody = holder.querySelector("[data-evict-table-body]");
    const statusEl = holder.querySelector("[data-evict-status]");

    function getTrace(s) {
      return globalThis.evictionTrace(s.policy, s.sequence, s.step, s.clock);
    }

    function route() {
      const s = readSettings(form);
      const tr = getTrace(s);
      if (s.policy === "ttl") {
        if (!tr.hit) return [{ path: ["r-e", "e-s1", "s1-v"], note: "EXPIRED", drop: true }];
        return [{ path: ["r-e", "e-s1"], note: "HIT A" }];
      }
      const activeRow = tr.rows[tr.rows.length - 1];
      const packets = [{ path: ["r-e", tr.slots[1] === activeRow.access ? "e-s2" : "e-s1"], note: activeRow.access }];
      if (tr.evicted !== "None") {
        packets.push({ path: ["e-s1", "s1-v"], note: "EVICT " + tr.evicted, drop: true, delay: 180 });
      }
      return packets;
    }

    const initS = readSettings(form);
    const initTr = getTrace(initS);
    const sim = globalThis.FlowSim.mount(holder.querySelector("[data-evict-host]"), {
      ...buildGraph(initS, initTr),
      route,
      label: "Animated cache eviction simulation for LRU, LFU, and TTL policies",
      sentLabel: "Accesses stepped",
      dropLabel: "Evicted / expired",
      toggleHint: false,
      legendHint: "Step or Play to trace the active key access and eviction decision."
    });

    function sync() {
      const s = readSettings(form);
      const tr = getTrace(s);
      const graph = buildGraph(s, tr);
      sim.update(graph);
      const cur = new Set(sim.down());
      graph.nodes.forEach(n => {
        if (Boolean(n.down) !== cur.has(n.id)) sim.toggle(n.id);
      });

      policyEl.textContent = s.policy.toUpperCase();
      slotsEl.textContent = tr.slots.map(k => k || "empty").join(", ");
      metaEl.textContent = tr.orderText;
      victimEl.textContent = tr.evicted;
      if (globalThis.CacheEvictionDiagram?.renderTraceTableHtml) {
        tableBody.innerHTML = globalThis.CacheEvictionDiagram.renderTraceTableHtml(tr);
      }
      statusEl.textContent = s.policy === "ttl"
        ? (tr.hit ? "Key A is fresh at t=" + s.clock + " s (<= 10 s TTL)." : "Key A expired at t=" + s.clock + " s (> 10 s TTL) despite Slot 2 being free.")
        : (s.policy.toUpperCase() + " on " + tr.sequenceLabel + " (step " + tr.step + "): slots [" + tr.slots.map(k => k || "empty").join(", ") + "], evicted " + tr.evicted + ".");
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

  globalThis.CacheEvictionSim = { connect };
})();

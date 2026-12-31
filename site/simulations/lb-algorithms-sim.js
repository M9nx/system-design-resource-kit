/* Skill 22: Animated FlowSim for load-balancing algorithms (RR, least connections, hash, consistent hash, WRR). */
(() => {
  const COLUMNS = [
    { id: "clients", label: "Client", nodeWidth: 204 },
    { id: "edge", label: "Load Balancer", nodeWidth: 214 },
    { id: "servers", label: "Backend Servers", nodeWidth: 224 }
  ];

  const ALGO_SHORT = {
    rr: "Round robin",
    lc: "Least conn",
    hash: "Modulo hash",
    chash: "Consistent hash",
    wrr: "Weighted 3:1:1"
  };

  function readSettings(form) {
    const algorithm = form?.elements.namedItem("algorithm")?.value || "rr";
    const activeA = Math.max(0, Math.min(20, Number(form?.elements.namedItem("activeA")?.valueAsNumber) || 0));
    const activeB = Math.max(0, Math.min(20, Number(form?.elements.namedItem("activeB")?.valueAsNumber) || 0));
    const hashKey = form?.elements.namedItem("hashKey")?.value || "user=7";
    const addC = Boolean(form?.elements.namedItem("addC")?.checked);
    return { algorithm, activeA, activeB, hashKey, addC };
  }

  function buildGraph(s, plan) {
    const nodes = [
      {
        id: "client",
        column: "clients",
        kind: "client",
        label: "Client",
        detail: s.hashKey + " · " + plan.totalRequests + " reqs"
      },
      {
        id: "lb",
        column: "edge",
        kind: "balancer",
        label: "Load Balancer",
        detail: ALGO_SHORT[s.algorithm] || "Round robin"
      },
      {
        id: "srvA",
        column: "servers",
        kind: "api",
        label: "Server A",
        detail: s.activeA + " -> " + plan.active.A + " active"
      },
      {
        id: "srvB",
        column: "servers",
        kind: "inventory",
        label: "Server B",
        detail: s.activeB + " -> " + plan.active.B + " active"
      },
      {
        id: "srvC",
        column: "servers",
        kind: "cache",
        label: "Server C",
        detail: s.addC ? "0 -> " + plan.active.C + " active" : "Not added",
        down: !s.addC
      }
    ];
    const edges = [
      { id: "c-lb", from: "client", to: "lb" },
      { id: "lb-a", from: "lb", to: "srvA" },
      { id: "lb-b", from: "lb", to: "srvB" },
      { id: "lb-c", from: "lb", to: "srvC", dashed: !s.addC }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function connect(root, row) {
    if (row !== 22 || !root) return;
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-lb-alg-sim]")) return;

    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.lbAlgSim = "";
    holder.innerHTML =
      '<h3>Watch each request choose a server</h3>' +
      '<p class="meta">Step or Play to send the batch of HTTP requests through the load balancer. Server badges show starting and ending active connections.</p>' +
      '<div data-lb-alg-host></div>' +
      '<dl class="fs-counters" data-lb-alg-counters>' +
        '<div><dt>Algorithm</dt><dd data-lb-alg-name></dd></div>' +
        '<div><dt>Route sequence</dt><dd data-lb-alg-seq></dd></div>' +
        '<div><dt>A / B active end</dt><dd data-lb-alg-active></dd></div>' +
        '<div><dt>Keys moved (+C)</dt><dd data-lb-alg-moved></dd></div>' +
      '</dl>' +
      '<figure class="sd-figure" data-lb-alg-table style="margin-top:.85rem">' +
        '<figcaption class="sd-caption"><span class="sd-kind">Table</span><span>Request-by-request active connections</span></figcaption>' +
        '<div class="sd-scroll" data-lb-alg-table-body></div>' +
      '</figure>' +
      '<p class="meta" data-lb-alg-status></p>';

    output.before(holder);

    const nameEl = holder.querySelector("[data-lb-alg-name]");
    const seqEl = holder.querySelector("[data-lb-alg-seq]");
    const activeEl = holder.querySelector("[data-lb-alg-active]");
    const movedEl = holder.querySelector("[data-lb-alg-moved]");
    const tableBody = holder.querySelector("[data-lb-alg-table-body]");
    const statusEl = holder.querySelector("[data-lb-alg-status]");

    function getPlan(s) {
      return globalThis.lbAlgorithmPlan(s.algorithm, s.activeA, s.activeB, s.hashKey, s.addC);
    }

    function route() {
      const s = readSettings(form);
      const plan = getPlan(s);
      const edgeFor = { A: "lb-a", B: "lb-b", C: "lb-c" };
      return plan.rows.map((r, i) => ({
        path: ["c-lb", edgeFor[r.chosen]],
        note: (s.algorithm === "hash" || s.algorithm === "chash") ? s.hashKey : "#" + r.request,
        delay: i * 160
      }));
    }

    const initS = readSettings(form);
    const initPlan = getPlan(initS);
    const sim = globalThis.FlowSim.mount(holder.querySelector("[data-lb-alg-host]"), {
      ...buildGraph(initS, initPlan),
      route,
      label: "Animated load-balancing algorithm simulation showing client, load balancer, and servers A, B, and optional C",
      sentLabel: "Batches routed",
      dropLabel: "Dropped",
      toggleHint: false,
      legendHint: "Step or Play to send requests under the selected routing rule."
    });

    function sync() {
      const s = readSettings(form);
      const plan = getPlan(s);
      const graph = buildGraph(s, plan);
      sim.update(graph);
      const cur = new Set(sim.down());
      graph.nodes.forEach(n => {
        if (Boolean(n.down) !== cur.has(n.id)) sim.toggle(n.id);
      });

      const algoLabel = ALGO_SHORT[s.algorithm] || "Round robin";
      const seq = plan.rows.map(r => r.chosen).join(", ");
      nameEl.textContent = algoLabel;
      seqEl.textContent = seq;
      activeEl.textContent = plan.active.A + " / " + plan.active.B + (s.addC ? " (C: " + plan.active.C + ")" : "");
      movedEl.textContent = (s.algorithm === "hash" || s.algorithm === "chash")
        ? plan.movedKeys + " / 6 keys"
        : "N/A";

      if (globalThis.LbAlgorithmsDiagram?.renderTableHtml) {
        tableBody.innerHTML = globalThis.LbAlgorithmsDiagram.renderTableHtml(plan, algoLabel, s.addC);
      }

      if (s.algorithm === "hash") {
        statusEl.textContent = "Plain modulo hash routes " + s.hashKey + " to Server " + plan.rows[0].chosen + ". Adding Server C remaps " + plan.movedKeys + " of 6 sample keys.";
      } else if (s.algorithm === "chash") {
        statusEl.textContent = "Consistent hash routes " + s.hashKey + " to Server " + plan.rows[0].chosen + ". Adding Server C remaps " + plan.movedKeys + " of 6 sample keys (near 1/3). Ring positions: A=10, B=50" + (s.addC ? ", C=80" : "") + " (teaching values).";
      } else {
        statusEl.textContent = algoLabel + " routes " + plan.totalRequests + " requests as " + seq + ". " + (s.algorithm === "lc" ? "Requests arrive together, before any finishes. " : "") + "Active connections finish at A=" + plan.active.A + ", B=" + plan.active.B + (s.addC ? ", C=" + plan.active.C : "") + ".";
      }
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

  globalThis.LbAlgorithmsSim = { connect };
})();

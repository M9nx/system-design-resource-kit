/* Skill 11: Animated FlowSim showing how functional and non-functional requirements shape wishlist architecture. */
(() => {
  const fmt = (n, d = 2) => new Intl.NumberFormat("en", { maximumFractionDigits: d }).format(n);

  const COLUMNS = [
    { id: "clients", label: "Reader", nodeWidth: 204 },
    { id: "api", label: "Wishlist API", nodeWidth: 204 },
    { id: "controls", label: "Quality Controls", nodeWidth: 204 },
    { id: "storage", label: "Wishlist DB", nodeWidth: 204 }
  ];

  function readSettings(form, dupeChk) {
    const total = Math.max(1, Number(form?.elements.namedItem("total")?.valueAsNumber) || 500);
    const succeeded = Math.max(0, Number(form?.elements.namedItem("succeeded")?.valueAsNumber) || 0);
    const fast = Math.max(0, Number(form?.elements.namedItem("fast")?.valueAsNumber) || 0);
    const successTarget = Number(form?.elements.namedItem("successTarget")?.valueAsNumber) || 0;
    const fastTarget = Number(form?.elements.namedItem("fastTarget")?.valueAsNumber) || 0;
    const dupe = Boolean(dupeChk?.checked);
    const res = globalThis.requirementsOutcome
      ? globalThis.requirementsOutcome(total, succeeded, fast, successTarget, fastTarget)
      : (fast > succeeded || succeeded > total ? null : {
          successfulPercent: succeeded * 100 / total,
          fastPercent: fast * 100 / total,
          successPass: succeeded * 100 / total >= successTarget,
          fastPass: fast * 100 / total >= fastTarget
        });
    const needReplica = successTarget >= 99;
    const needCache = fastTarget >= 95;
    return { total, succeeded, fast, successTarget, fastTarget, dupe, res, needReplica, needCache };
  }

  function buildGraph(s) {
    const readerDetail = !s.res
      ? "Invalid counts"
      : fmt(s.res.successfulPercent, 1) + "% ok, " + fmt(s.res.fastPercent, 1) + "% fast";
    const nodes = [
      {
        id: "reader",
        column: "clients",
        kind: "client",
        label: "Reader",
        detail: readerDetail
      },
      {
        id: "api",
        column: "api",
        kind: "api",
        label: "Wishlist API",
        detail: s.dupe ? "No dedupe (bug!)" : "Idempotent key"
      },
      {
        id: "idemp",
        column: "controls",
        kind: "dns",
        label: "Idempotency Store",
        detail: s.dupe ? "Bypassed (2 rows)" : "Active (1 row)",
        down: s.dupe
      },
      {
        id: "cache",
        column: "controls",
        kind: "cache",
        label: "Read Cache",
        detail: s.needCache ? "Active (<=300ms)" : "Skipped (relaxed)",
        down: !s.needCache
      },
      {
        id: "primary",
        column: "storage",
        kind: "db",
        label: "Primary DB",
        detail: !s.res ? "Fix counts" : s.res.successPass ? "Meets avail SLO" : "Below avail SLO"
      },
      {
        id: "replica",
        column: "storage",
        kind: "db",
        label: "Standby Replica",
        detail: s.needReplica ? "Failover (>=99%)" : "Off (single DB)",
        down: !s.needReplica
      }
    ];
    const edges = [
      { id: "r-api", from: "reader", to: "api" },
      { id: "api-idemp", from: "api", to: "idemp", dashed: s.dupe },
      { id: "idemp-db", from: "idemp", to: "primary", dashed: s.dupe },
      { id: "api-cache", from: "api", to: "cache", dashed: !s.needCache },
      { id: "cache-db", from: "cache", to: "primary", dashed: !s.needCache },
      { id: "idemp-rep", from: "idemp", to: "replica", dashed: !s.needReplica || s.dupe },
      { id: "api-db-dupe", from: "api", to: "primary", kind: "bypass", dashed: !s.dupe }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function connect(root, row) {
    if (row !== 11 || !root) return;
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-req-sim]")) return;

    const grader = section.querySelector("[data-req-grader]");
    const dupeChk = section.querySelector("[data-req-dupe]");

    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.reqSim = "";
    holder.innerHTML =
      '<h3>Watch requirements add or remove architecture components</h3>' +
      '<p class="meta">Toggle functional idempotency and non-functional SLO targets to see which candidate component each requirement drives. A requirement sets a target; the component is one way to meet it.</p>' +
      '<div class="placement-options" role="group" aria-label="Requirement toggles">' +
        '<button type="button" class="button" data-req-toggle-func aria-pressed="true">Functional: Idempotent (1 row)</button>' +
        '<button type="button" class="button" data-req-toggle-avail aria-pressed="true">Availability &gt;= 99% (candidate: replica)</button>' +
        '<button type="button" class="button" data-req-toggle-lat aria-pressed="true">Latency &gt;= 95% (candidate: cache)</button>' +
      '</div>' +
      '<div data-req-host></div>' +
      '<p class="meta" data-req-sim-status></p>';

    (grader || output).before(holder);

    const funcBtn = holder.querySelector("[data-req-toggle-func]");
    const availBtn = holder.querySelector("[data-req-toggle-avail]");
    const latBtn = holder.querySelector("[data-req-toggle-lat]");
    const statusEl = holder.querySelector("[data-req-sim-status]");

    function route() {
      const s = readSettings(form, dupeChk);
      if (!s.res) {
        return [{ path: ["r-api"], note: "INVALID", drop: true }];
      }
      const packets = [];
      if (s.dupe) {
        packets.push({ path: ["r-api", "api-db-dupe"], note: "DUPE ROW", drop: true });
      } else {
        packets.push({
          path: ["r-api", "api-idemp", "idemp-db"],
          note: s.res.successPass ? "1 ROW OK" : "MISS SLO",
          drop: !s.res.successPass
        });
      }
      if (s.needCache) {
        packets.push({
          path: ["r-api", "api-cache", "cache-db"],
          note: s.res.fastPass ? "<=300ms" : "SLOW",
          drop: !s.res.fastPass,
          delay: 160
        });
      }
      if (s.needReplica && !s.dupe) {
        packets.push({
          path: ["r-api", "api-idemp", "idemp-rep"],
          note: "REPLICA",
          drop: !s.res.successPass,
          delay: 280
        });
      }
      return packets;
    }

    const sim = globalThis.FlowSim.mount(holder.querySelector("[data-req-host]"), {
      ...buildGraph(readSettings(form, dupeChk)),
      route,
      label: "Wishlist requirements simulation showing how functional and non-functional targets drive architecture components",
      sentLabel: "Save attempts stepped",
      dropLabel: "Failed / duplicate checks",
      toggleHint: false,
      legendHint: "Step or Play to trace wishlist saves through the active functional and SLO components."
    });

    function sync() {
      const s = readSettings(form, dupeChk);
      funcBtn.setAttribute("aria-pressed", String(!s.dupe));
      funcBtn.textContent = s.dupe ? "Functional: Duplicate bug (2 rows)" : "Functional: Idempotent (1 row)";
      availBtn.setAttribute("aria-pressed", String(s.needReplica));
      availBtn.textContent = s.needReplica ? "Availability >= 99% (candidate: replica)" : "Availability < 99% (single DB)";
      latBtn.setAttribute("aria-pressed", String(s.needCache));
      latBtn.textContent = s.needCache ? "Latency >= 95% (candidate: cache)" : "Latency < 95% (no cache)";

      const graph = buildGraph(s);
      sim.update(graph);
      const cur = new Set(sim.down());
      graph.nodes.forEach(n => {
        if (Boolean(n.down) !== cur.has(n.id)) sim.toggle(n.id);
      });

      if (!s.res) {
        statusEl.textContent = "Invalid counts: fast successes cannot exceed successes, and successes cannot exceed eligible attempts. Verdict: Fix inputs.";
        return;
      }

      const funcPart = s.dupe
        ? "Functional bug: Idempotency Store is bypassed, so repeat saves create 2 entries."
        : "Functional requirement (saving the same book twice keeps 1 entry) is met here with an idempotency key store; a unique (user_id, book_id) constraint is the simpler option when a natural key exists.";
      const availPart = (s.needReplica
        ? "Availability target (>= " + fmt(s.successTarget) + "%) drives a candidate: a standby replica removes the DB as a single point of failure"
        : "Relaxed availability target (>= " + fmt(s.successTarget) + "%) can run on a single Primary DB") +
        " (measured " + fmt(s.res.successfulPercent) + "%: " + (s.res.successPass ? "Passed" : "Missed") + ").";
      const latPart = (s.needCache
        ? "Latency target (>= " + fmt(s.fastTarget) + "% <= 300ms) drives a candidate: a read cache (an index or a lighter query may also work, and a cache can serve stale reads)"
        : "Relaxed latency target (>= " + fmt(s.fastTarget) + "% <= 300ms) skips Read Cache") +
        " (measured " + fmt(s.res.fastPercent) + "%: " + (s.res.fastPass ? "Passed" : "Missed") + ").";
      const allPass = !s.dupe && s.res.successPass && s.res.fastPass;
      const verdict = allPass
        ? "Passed all checks"
        : s.dupe && s.res.successPass && s.res.fastPass
          ? "Failed (functional bug)"
          : "Failed";
      statusEl.textContent = funcPart + " " + availPart + " " + latPart + " Verdict: " + verdict + ".";
    }

    funcBtn.addEventListener("click", () => {
      if (!dupeChk) return;
      dupeChk.checked = !dupeChk.checked;
      dupeChk.dispatchEvent(new Event("change", { bubbles: true }));
    });

    availBtn.addEventListener("click", () => {
      const input = form.elements.namedItem("successTarget");
      if (!input) return;
      const cur = Number(input.valueAsNumber) || 0;
      input.value = cur >= 99 ? "95" : "99";
      form.dispatchEvent(new Event("input", { bubbles: true }));
    });

    latBtn.addEventListener("click", () => {
      const input = form.elements.namedItem("fastTarget");
      if (!input) return;
      const cur = Number(input.valueAsNumber) || 0;
      input.value = cur >= 95 ? "80" : "95";
      form.dispatchEvent(new Event("input", { bubbles: true }));
    });

    form.addEventListener("input", sync);
    if (dupeChk) dupeChk.addEventListener("change", sync);

    let resetFromFs = false;
    function restoreDefaults(resetPlayback) {
      if (resetFromFs) {
        form.reset();
        if (dupeChk) {
          dupeChk.checked = false;
          dupeChk.dispatchEvent(new Event("change", { bubbles: true }));
        }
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

  globalThis.RequirementsSim = { connect };
})();

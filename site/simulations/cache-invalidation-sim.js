/* Skill 28: UML sequence diagrams and animated simulation for cache invalidation. */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  const LANES = [
    { id: "writer", label: "Writer", kind: "client", x: 95 },
    { id: "reader", label: "Reader", kind: "client", x: 265 },
    { id: "app", label: "App", kind: "api", x: 455 },
    { id: "cache", label: "Cache", kind: "health", x: 655 },
    { id: "db", label: "Database", kind: "inventory", x: 855 }
  ];

  function seqDefs(prefix) {
    return '<defs>' +
      '<marker id="' + prefix + '-solid" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker>' +
      '<marker id="' + prefix + '-open" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9" class="sd-arrow-open"/></marker>' +
    "</defs>";
  }

  function laneX(id) {
    return LANES.find(l => l.id === id).x;
  }

  function seqShell(prefix, height, aria, messages, footer) {
    const heads = LANES.map(l => {
      const w = 132;
      const x = l.x - w / 2;
      return '<g>' +
        '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="22" width="' + w + '" height="42" rx="4"/>' +
        '<rect class="sd-head is-' + l.kind + '" x="' + x + '" y="18" width="' + w + '" height="42" rx="4"/>' +
        '<text class="sd-head-label" x="' + l.x + '" y="45" text-anchor="middle">' + esc(l.label) + "</text>" +
        '<line class="sd-life" x1="' + l.x + '" y1="60" x2="' + l.x + '" y2="' + (height - 44) + '"/>' +
      "</g>";
    }).join("");

    const msgs = messages.map(m => {
      const x1 = laneX(m.from);
      const x2 = laneX(m.to);
      const mid = (x1 + x2) / 2;
      const marker = m.reply ? prefix + "-open" : prefix + "-solid";
      const cls = "sd-msg" + (m.reply ? " is-reply" : "");
      return '<g>' +
        '<line class="' + cls + '" x1="' + x1 + '" y1="' + m.y + '" x2="' + x2 + '" y2="' + m.y + '" marker-end="url(#' + marker + ')"/>' +
        '<text class="sd-msg-label" x="' + mid + '" y="' + (m.y - 8) + '" text-anchor="middle">' + esc(m.label) + "</text>" +
      "</g>";
    }).join("");

    return '<svg class="sd-svg" viewBox="0 0 960 ' + height + '" role="img" aria-label="' + esc(aria) + '">' +
      seqDefs(prefix) +
      '<rect class="sd-bg" x="0" y="0" width="960" height="' + height + '"/>' +
      heads +
      msgs +
      '<text class="sd-note" x="28" y="' + (height - 16) + '">' + esc(footer) + "</text>" +
    "</svg>";
  }

  function raceDiagram() {
    const svg = seqShell("inv28-race", 408, "UML sequence diagram showing a stale cache refill race without a version guard", [
      { from: "writer", to: "cache", y: 102, label: "1. DEL key (before DB update)" },
      { from: "reader", to: "cache", y: 146, label: "2. GET key (miss)" },
      { from: "app", to: "db", y: 190, label: "3. SELECT price -> 100 (v1)" },
      { from: "db", to: "reader", y: 230, label: "4. returns old 100 (v1)", reply: true },
      { from: "writer", to: "db", y: 274, label: "5. UPDATE price = 80 (gen 2)" },
      { from: "reader", to: "cache", y: 318, label: "6. Late SET key = 100 (STALE!)" }
    ], "Without a guard, deleting first lets a concurrent reader load 100 and write it back after the store already has 80.");
    return '<figure class="sd-figure" data-skill-diagram="seq-invalidation-race"><figcaption class="sd-caption"><span class="sd-kind">UML Sequence</span> Race without guard: late reader refills stale 100</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function guardDiagram() {
    const svg = seqShell("inv28-guard", 452, "UML sequence diagram showing a version guard rejecting a stale cache refill", [
      { from: "reader", to: "cache", y: 102, label: "1. GET key (miss)" },
      { from: "reader", to: "db", y: 146, label: "2. SELECT -> 100 (v1)" },
      { from: "writer", to: "db", y: 190, label: "3. UPDATE price = 80 (gen 2)" },
      { from: "writer", to: "cache", y: 234, label: "4. DEL key (generation = 2)" },
      { from: "reader", to: "cache", y: 278, label: "5. CAS SET 100 if v1 == gen 2 (app/Lua)" },
      { from: "cache", to: "reader", y: 318, label: "6. CAS REJECTED (v1 != gen 2)", reply: true },
      { from: "app", to: "db", y: 362, label: "7. Next reader misses -> loads 80 (v2) -> SET 80" }
    ], "A delete cannot remove a refill that has not happened yet. The app (or a Lua compare-and-set, or a lease token) checks version == generation and rejects the stale SET.");
    return '<figure class="sd-figure" data-skill-diagram="seq-invalidation-guard"><figcaption class="sd-caption"><span class="sd-kind">UML Sequence</span> With version guard: UPDATE then DEL, and reject stale v1 refill</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }


  function scoreboardTable() {
    const rows = [
      ["t1: Initial", "100", "100", "1"],
      ["t2: Reader misses and loads v1", "100", "Empty (DEL)", "1"],
      ["t3: Writer updates store & DELs key", "80", "Empty (DEL)", "2"],
      ["t4: Late refill (guard OFF)", "80", "100 (stale!)", "2"],
      ["t4: Late refill (guard ON)", "80", "Empty (v1 rejected)", "2"],
      ["t5: After TTL expires", "80", "Empty -> next GET loads 80", "2"]
    ];
    return '<figure class="lb-types" data-skill-diagram="invalidation-scoreboard">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> Timeline scoreboard: store, cache and generation</figcaption>' +
      '<div class="sd-scroll"><table><thead><tr><th scope="col">Time</th><th scope="col">Store</th><th scope="col">Cache</th><th scope="col">Generation</th></tr></thead><tbody>' +
      rows.map(row => '<tr><th scope="row">' + esc(row[0]) + "</th><td>" + esc(row[1]) + "</td><td>" + esc(row[2]) + "</td><td>" + esc(row[3]) + "</td></tr>").join("") +
      "</tbody></table></div></figure>";
  }


  const COLUMNS = [
    { id: "clients", label: "Clients" },
    { id: "app", label: "App" },
    { id: "cache", label: "Cache" },
    { id: "db", label: "Database" }
  ];

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const guard = Boolean(form?.elements.namedItem("guard")?.checked);
    const rv = Number(form?.elements.namedItem("readVersion")?.valueAsNumber);
    const cg = Number(form?.elements.namedItem("currentGeneration")?.valueAsNumber);
    return {
      guard,
      readVersion: Number.isFinite(rv) ? rv : 1,
      currentGeneration: Number.isFinite(cg) ? cg : 2
    };
  }

  function computeState(settings, view) {
    const outcome = globalThis.refillOutcome
      ? globalThis.refillOutcome(settings.guard, settings.readVersion, settings.currentGeneration)
      : {
          loaded: settings.readVersion >= settings.currentGeneration ? 80 : 100,
          stored: (!settings.guard || settings.readVersion === settings.currentGeneration)
            ? (settings.readVersion >= settings.currentGeneration ? 80 : 100)
            : null
        };
    const rejected = outcome.stored === null;
    const stale = outcome.stored === 100;
    const cacheText = view.ttlExpired
      ? "Expired (TTL) — next GET misses"
      : view.reloaded
        ? "80 (fresh)"
        : rejected
        ? "Empty (v" + settings.readVersion + " rejected)"
        : stale
          ? "100 (STALE refill)"
          : "80 (fresh)";
    return { ...outcome, rejected, stale: stale && !view.ttlExpired && !view.reloaded, cacheText };
  }

  function buildGraph(settings, view) {
    const s = computeState(settings, view);
    const orderText = view.order === "before" ? "DEL before UPDATE" : "UPDATE then DEL";
    const nodes = [
      { id: "writer", column: "clients", kind: "client", label: "Writer", detail: "Save 80 (gen " + settings.currentGeneration + ")" },
      { id: "reader", column: "clients", kind: "client", label: "Reader", detail: "Loaded " + s.loaded + " (v" + settings.readVersion + ")" },
      { id: "app", column: "app", kind: "api", label: "App server", detail: orderText + (settings.guard ? " + guard" : "") },
      { id: "cache", column: "cache", kind: "cache", label: "Cache", detail: s.cacheText, pinned: s.stale },
      { id: "db", column: "db", kind: "db", label: "Database", detail: "Store: 80 (gen " + settings.currentGeneration + ")" }
    ];
    const edges = [
      { id: "w-a", from: "writer", to: "app" },
      { id: "r-a", from: "reader", to: "app" },
      { id: "a-cache", from: "app", to: "cache", dashed: view.ttlExpired || s.rejected },
      { id: "a-db", from: "app", to: "db", kind: "bypass" }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function mountInvalidationSim(host, readSettings, view, onStep) {
    const initial = buildGraph(readSettings(), view);
    let sim;
    function route(tick) {
      const settings = readSettings();
      const s = computeState(settings, view);
      if (view.reloaded) {
        return [{ path: ["r-a", "a-cache"], note: "HIT 80" }];
      }
      if (view.ttlExpired) {
        view.ttlExpired = false;
        view.reloaded = true;
        queueMicrotask(() => {
          redraw();
          onStep?.();
        });
        return [
          { path: ["r-a", "a-cache"], note: "MISS" },
          { path: ["a-db"], note: "80", after: { index: 0, node: "app" } },
          { path: ["a-cache"], note: "SET", delay: 360 }
        ];
      }
      if (view.order === "before") {
        return [
          { path: ["w-a", "a-cache"], note: "DEL" },
          { path: ["r-a", "a-db"], note: "v" + settings.readVersion, delay: 140 },
          { path: ["w-a", "a-db"], note: "80", delay: 260 },
          { path: ["r-a", "a-cache"], note: s.rejected ? "REJ" : String(s.loaded), drop: s.rejected, delay: 420 }
        ];
      }
      return [
        { path: ["w-a", "a-db"], note: "80" },
        { path: ["a-cache"], note: "DEL", after: { index: 0, node: "app" } },
        { path: ["r-a", "a-db"], note: "v" + settings.readVersion, delay: 220 },
        { path: ["r-a", "a-cache"], note: s.rejected ? "REJ" : String(s.loaded), drop: s.rejected, delay: 400 }
      ];
    }

    sim = globalThis.FlowSim.mount(host, {
      ...initial,
      route,
      label: "Cache invalidation writer and reader race simulation",
      sentLabel: "Race cycles",
      dropLabel: "Rejected refills",
      legendHint: "Red packets mark a late refill rejected by the version guard."
    });

    function redraw() {
      sim.update(buildGraph(readSettings(), view));
    }
    sim.invalidation = { redraw };
    return sim;
  }


  function controlsMarkup() {
    return '<div class="placement-options" role="group" aria-label="Invalidation order and TTL">' +
      '<div class="placement-modes" role="group" aria-label="Delete timing">' +
        '<button type="button" class="button" data-inv-order="before" aria-pressed="true">Delete before store update</button>' +
        '<button type="button" class="button" data-inv-order="after" aria-pressed="false">Delete after store update</button>' +
      "</div>" +
      '<button type="button" class="button" data-inv-ttl>Expire TTL now</button>' +
    "</div>";
  }

  function connect(root, row) {
    if (row !== 28 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", raceDiagram() + guardDiagram() + scoreboardTable());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-cache-invalidation-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.cacheInvalidationSim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Watch the writer and reader race on the cache";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controlsMarkup());
    const mount = document.createElement("div");
    holder.append(mount);
    output.before(holder);

    const scoreboard = document.createElement("ul");
    scoreboard.className = "placement-cache";
    scoreboard.setAttribute("aria-label", "Live store, cache and generation scoreboard");
    scoreboard.dataset.invScoreboard = "";

    const view = { order: "before", ttlExpired: false, reloaded: false };
    const sim = mountInvalidationSim(mount, () => readLabSettings(root), view, () => syncScoreboard());
    sim.root.querySelector(".fs-stage").after(scoreboard);

    const form = section.querySelector("[data-lesson-lab-form]");
    const status = section.querySelector("[data-lesson-lab-status]");

    // While the TTL is expired, the lab chart and stats must describe the same
    // empty cache as the drawing; the lab's own values come back afterwards.
    let savedLab = null;
    function labParts() {
      const output = section.querySelector("[data-lesson-lab-output]");
      const bar = output?.querySelectorAll(".lesson-bars li")[1];
      return {
        label: bar?.querySelector(".bar-label b"),
        fill: bar?.querySelector(".bar-fill"),
        dd: output?.querySelectorAll(".lesson-stats dd")[0]
      };
    }
    function overrideLab(label, size, dd, statusText) {
      const p = labParts();
      if (!savedLab) {
        savedLab = {
          label: p.label?.textContent,
          size: p.fill?.style.getPropertyValue("--bar-size"),
          dd: p.dd?.textContent,
          status: status?.textContent
        };
      }
      if (p.label) p.label.textContent = label;
      if (p.fill) p.fill.style.setProperty("--bar-size", size);
      if (p.dd) p.dd.textContent = dd;
      if (status) status.textContent = statusText;
    }
    function restoreLab() {
      if (!savedLab) return;
      const p = labParts();
      if (p.label) p.label.textContent = savedLab.label;
      if (p.fill) p.fill.style.setProperty("--bar-size", savedLab.size);
      if (p.dd) p.dd.textContent = savedLab.dd;
      if (status) status.textContent = savedLab.status;
      savedLab = null;
    }

    function syncScoreboard() {
      const settings = readLabSettings(root);
      const s = computeState(settings, view);
      scoreboard.innerHTML = [
        ["Store", "80"],
        ["Cache", s.cacheText],
        ["Generation", "gen " + settings.currentGeneration + " (reader v" + settings.readVersion + ")"]
      ].map(([k, v]) => "<li><b>" + esc(k) + "</b><span>" + esc(v) + "</span></li>").join("");
      if (view.ttlExpired) {
        overrideLab("Expired (TTL)", "0%", "No (expired by TTL)",
          "TTL expired: the cached key is gone. The next GET misses and reloads 80 from the store.");
      } else if (view.reloaded) {
        overrideLab("80", "80%", "Yes (reloaded 80 after TTL)",
          "After the TTL expired, the next GET missed and reloaded 80 from the store. The cache is fresh until the next write race.");
      } else {
        restoreLab();
      }
    }

    holder.querySelectorAll("[data-inv-order]").forEach(btn => {
      btn.addEventListener("click", () => {
        view.order = btn.dataset.invOrder;
        view.ttlExpired = false;
        view.reloaded = false;
        holder.querySelectorAll("[data-inv-order]").forEach(other => other.setAttribute("aria-pressed", other === btn ? "true" : "false"));
        const rv = form.elements.namedItem("readVersion");
        const cg = form.elements.namedItem("currentGeneration");
        if (rv && cg) {
          cg.value = "2";
          rv.value = view.order === "before" ? "1" : "2";
          form.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
    });

    holder.querySelector("[data-inv-ttl]").addEventListener("click", () => {
      view.ttlExpired = true;
      view.reloaded = false;
      sim.invalidation.redraw();
      syncScoreboard();
    });

    const afterLab = () => queueMicrotask(() => {
      view.ttlExpired = false;
      view.reloaded = false;
      const settings = readLabSettings(root);
      view.order = settings.readVersion < settings.currentGeneration ? "before" : "after";
      holder.querySelectorAll("[data-inv-order]").forEach(btn => btn.setAttribute("aria-pressed", btn.dataset.invOrder === view.order ? "true" : "false"));
      sim.invalidation.redraw();
      syncScoreboard();
    });
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", afterLab);
    form.addEventListener("input", () => {
      savedLab = null;
      afterLab();
    });
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      view.order = "before";
      view.ttlExpired = false;
      view.reloaded = false;
      savedLab = null;
      sim.reset();
      afterLab();
    });
    syncScoreboard();
  }

  globalThis.CacheInvalidationSim = { connect };
})();

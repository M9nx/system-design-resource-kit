/* Skill 31: C4 Dynamic diagram, 3-client sequence + DB bar, and animated simulation for cache stampede. */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function c4Box(x, y, w, h, kind, name, type, lines) {
    const body = lines.map((line, i) => '<text class="c4-desc" x="' + (x + 12) + '" y="' + (y + 52 + i * 16) + '">' + esc(line) + "</text>").join("");
    return "<g>" +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="4"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"/>' +
      '<text class="c4-name" x="' + (x + 12) + '" y="' + (y + 22) + '">' + esc(name) + "</text>" +
      '<text class="c4-type" x="' + (x + 12) + '" y="' + (y + 37) + '">' + esc("[" + type + "]") + "</text>" +
      body +
    "</g>";
  }

  function c4Arrow(points, prefix, dashed = false) {
    const d = points.map((p, i) => (i ? "L" : "M") + " " + p[0] + " " + p[1]).join(" ");
    return '<path class="c4-arrow' + (dashed ? " is-dashed" : "") + '" d="' + d + '" marker-end="url(#' + prefix + '-arrow)"/>';
  }

  function c4Label(x, y, text, anchor = "middle") {
    return '<text class="c4-arrow-label" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(text) + "</text>";
  }

  function defs(prefix) {
    return '<defs><marker id="' + prefix + '-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
  }

  function c4StampedeDiagram() {
    const p = "cs31-c4";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 374" role="img" aria-label="C4 Dynamic diagram of a cache stampede mitigated by a single-flight lock">',
      defs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="374"/>',
      c4Box(22, 114, 166, 96, "client", "100 Clients", "Concurrent burst", ["Same hot key", "expired or cold"]),
      c4Box(256, 114, 168, 96, "api", "App tier", "Container", ["1 caller wins lock", "99 wait & retry"]),
      c4Box(506, 30, 186, 96, "dns", "Cache + lock", "In-memory", ["SET NX PX token", "holds 1 loader"]),
      c4Box(506, 206, 186, 96, "inventory", "Database", "Durable store", ["1 SELECT read", "instead of 100"]),
      c4Arrow([[188, 150], [256, 150]], p),
      c4Label(222, 138, "1. 100 GETs"),
      c4Arrow([[424, 136], [506, 84]], p),
      c4Label(456, 92, "2. 1 lock (SET NX)"),
      c4Arrow([[424, 184], [506, 240]], p),
      c4Label(460, 236, "3. 1 SELECT"),
      c4Arrow([[424, 162], [506, 110]], p, true),
      c4Label(472, 158, "4. 99 wait / retry"),
      c4Arrow([[599, 206], [599, 126]], p, true),
      c4Label(599, 172, "5. SET key + unlock"),
      '<rect class="c4-deploy" x="716" y="26" width="222" height="284" rx="6"/>',
      '<text class="c4-deploy-title" x="730" y="52">Models &amp; guards</text>',
      '<text class="c4-desc" x="730" y="80">This lab: single-flight lock</text>',
      '<text class="c4-desc" x="730" y="98">(100 misses -> 1 DB read).</text>',
      '<text class="c4-desc" x="730" y="124">Facebook leases: 1 token /</text>',
      '<text class="c4-desc" x="730" y="142">10 s per key (peak DB fell</text>',
      '<text class="c4-desc" x="730" y="160">17,000/s -> 1,300/s).</text>',
      '<text class="c4-desc" x="730" y="186">XFetch: early probabilistic</text>',
      '<text class="c4-desc" x="730" y="204">refresh (not a lock).</text>',
      '<text class="c4-type" x="730" y="236">[Lock safety]</text>',
      '<text class="c4-desc" x="730" y="256">Lock TTL must outlast worst</text>',
      '<text class="c4-desc" x="730" y="274">DB read. A cold cache misses</text>',
      '<text class="c4-desc" x="730" y="292">many keys; lock = 1 read/key.</text>',
      '<text class="sd-note" x="22" y="352">Single-flight lock: one miss takes the lock and reads the DB while the remaining 99 wait and read the refilled key.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-stampede-singleflight"><figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span> Single-flight lock: 1 winner reads the DB while 99 wait</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }


  function sequenceAndBarDiagram() {
    const p = "cs31-seq";
    const lanes = [
      { id: "c1", label: "Client 1", kind: "client", x: 74 },
      { id: "c2", label: "Client 2", kind: "client", x: 196 },
      { id: "c3", label: "Client 3", kind: "client", x: 318 },
      { id: "cache", label: "Cache", kind: "health", x: 454 },
      { id: "db", label: "Database", kind: "inventory", x: 590 }
    ];
    const lx = id => lanes.find(l => l.id === id).x;
    const heads = lanes.map(l => {
      const w = 104;
      const x = l.x - w / 2;
      return "<g>" +
        '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="22" width="' + w + '" height="38" rx="4"/>' +
        '<rect class="sd-head is-' + l.kind + '" x="' + x + '" y="18" width="' + w + '" height="38" rx="4"/>' +
        '<text class="sd-head-label" style="font-size:15px" x="' + l.x + '" y="42" text-anchor="middle">' + esc(l.label) + "</text>" +
        '<line class="sd-life" x1="' + l.x + '" y1="56" x2="' + l.x + '" y2="328"/>' +
      "</g>";
    }).join("");
    const msgs = [
      { from: "c1", to: "cache", y: 94, label: "1. GET (miss) -> wins lock" },
      { from: "c2", to: "cache", y: 132, label: "2. GET (locked) -> wait" },
      { from: "c3", to: "cache", y: 168, label: "3. GET (locked) -> wait" },
      { from: "c1", to: "db", y: 206, label: "4. 1 SELECT (only winner)" },
      { from: "c1", to: "cache", y: 246, label: "5. SET key + release lock" },
      { from: "cache", to: "c2", y: 286, label: "6. retry hit (C2 & C3)", reply: true }
    ].map(m => {
      const x1 = lx(m.from);
      const x2 = lx(m.to);
      const mid = (x1 + x2) / 2;
      return "<g>" +
        '<line class="sd-msg' + (m.reply ? " is-reply" : "") + '" x1="' + x1 + '" y1="' + m.y + '" x2="' + x2 + '" y2="' + m.y + '" marker-end="url(#' + p + '-arrow)"/>' +
        '<text class="sd-msg-label" style="font-size:13.5px" x="' + mid + '" y="' + (m.y - 7) + '" text-anchor="middle">' + esc(m.label) + "</text>" +
      "</g>";
    }).join("");

    // Right panel: DB reads bar for 100-request burst
    const barPanel = [
      '<rect class="c4-deploy" x="668" y="18" width="270" height="310" rx="6"/>',
      '<text class="c4-deploy-title" x="684" y="46">DB reads (100-req burst)</text>',
      '<text class="c4-desc" x="684" y="80">No lock (stampede)</text>',
      '<rect x="684" y="90" width="228" height="28" fill="#c2452d" stroke="#161514" stroke-width="2" rx="3"/>',
      '<text class="c4-name" style="font-size:14px;fill:#fff" x="694" y="109">100 DB reads</text>',
      '<text class="c4-desc" x="684" y="152">Single-flight lock (lab model)</text>',
      '<rect x="684" y="162" width="12" height="28" fill="#16775a" stroke="#161514" stroke-width="2" rx="3"/>',
      '<text class="c4-name" style="font-size:14px" x="704" y="181">1 DB read (99 wait)</text>',
      '<text class="c4-type" x="684" y="226">[Facebook paper (leases)]</text>',
      '<text class="c4-desc" x="684" y="246">17,000/s -> 1,300/s peak DB</text>',
      '<text class="c4-desc" x="684" y="264">(rate-limited: 1 token / 10 s,</text>',
      '<text class="c4-desc" x="684" y="282">not a 100 -> 1 blocking lock).</text>'
    ].join("");

    const svg = '<svg class="sd-svg" viewBox="0 0 960 364" role="img" aria-label="3-client UML sequence diagram next to a bar chart of database reads">' +
      defs(p) +
      '<rect class="sd-bg" x="0" y="0" width="960" height="364"/>' +
      heads + msgs + barPanel +
      '<text class="sd-note" x="22" y="348">3 representative clients keep the sequence readable; the bar on the right shows the 100-request burst impact.</text>' +
    "</svg>";
    return '<figure class="sd-figure" data-skill-diagram="seq-stampede-bar"><figcaption class="sd-caption"><span class="sd-kind">UML Sequence + Bar</span> 3-client lock handoff and DB reads comparison</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }


  const COLUMNS = [
    { id: "burst", label: "Burst" },
    { id: "app", label: "App" },
    { id: "cache", label: "Cache" },
    { id: "db", label: "Database" }
  ];

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const req = Number(form?.elements.namedItem("requests")?.valueAsNumber);
    const singleFlight = Boolean(form?.elements.namedItem("singleFlight")?.checked);
    const refreshSucceeds = Boolean(form?.elements.namedItem("refreshSucceeds")?.checked);
    return {
      requests: Number.isFinite(req) ? Math.max(0, req) : 100,
      singleFlight,
      refreshSucceeds
    };
  }

  function computeState(settings) {
    const load = globalThis.stampedeLoad
      ? globalThis.stampedeLoad(settings.requests, settings.singleFlight, settings.refreshSucceeds)
      : {
          reads: settings.requests <= 0 ? 0 : (settings.singleFlight && settings.refreshSucceeds ? 1 : settings.requests),
          waiting: settings.requests <= 0 ? 0 : (settings.singleFlight && settings.refreshSucceeds ? Math.max(0, settings.requests - 1) : 0)
        };
    const coalesced = settings.requests > 0 && settings.singleFlight && settings.refreshSucceeds;
    const failed = settings.requests > 0 && settings.singleFlight && !settings.refreshSucceeds;
    return { ...load, coalesced, failed };
  }

  function buildGraph(settings, view) {
    const s = computeState(settings);
    const triggerDetail = view.trigger === "cold" ? "Cold cache (restart)" : "Hot key TTL expired";
    const others = Math.max(0, settings.requests - 1);
    const nodes = [
      { id: "c1", column: "burst", kind: "client", label: "Caller 1", detail: settings.requests === 0 ? "0 requests" : s.coalesced ? "Wins lock (1)" : s.failed ? "Refresh fails" : "Miss -> DB" },
      { id: "c2", column: "burst", kind: "client", label: "Other callers", detail: s.coalesced ? s.waiting + " wait at cache" : others + " also hit DB" },
      { id: "c3", column: "burst", kind: "client", label: "Trigger", detail: triggerDetail },
      { id: "app", column: "app", kind: "api", label: "App tier", detail: s.coalesced ? "Single-flight ON" : s.failed ? "Lock failed -> herd" : "No lock (herd)" },
      { id: "cache", column: "cache", kind: "cache", label: "Cache", detail: s.coalesced ? "Lock token: 1 loader" : view.trigger === "cold" ? "Empty (cold start)" : "Expired (miss)", pinned: s.coalesced },
      { id: "db", column: "db", kind: "db", label: "Database", detail: "DB reads: " + s.reads }
    ];
    const edges = [
      { id: "c1-a", from: "c1", to: "app" },
      { id: "c2-a", from: "c2", to: "app" },
      { id: "c3-a", from: "c3", to: "app", quiet: settings.requests === 0 },
      { id: "a-cache", from: "app", to: "cache" },
      { id: "a-db", from: "app", to: "db", kind: "bypass", quiet: settings.requests === 0 },
      { id: "cache-db", from: "cache", to: "db", dashed: true, quiet: s.coalesced || settings.requests === 0 }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function mountStampedeSim(host, readSettings, view) {
    const initial = buildGraph(readSettings(), view);
    let sim;
    function route() {
      const settings = readSettings();
      const s = computeState(settings);
      if (settings.requests <= 0) return [];
      if (s.coalesced) {
        return [
          { path: ["c1-a", "a-cache"], note: "LOCK" },
          { path: ["a-db"], note: "1", after: { index: 0, node: "app" } },
          { path: ["c2-a", "a-cache"], note: "WAIT", delay: 140 },
          { path: ["c3-a", "a-cache"], note: "WAIT", delay: 260 }
        ];
      }
      if (s.failed) {
        return [
          { path: ["c1-a", "a-db"], note: "FAIL", drop: true },
          { path: ["c2-a", "a-cache", "cache-db"], note: "DB", delay: 180 },
          { path: ["c3-a", "a-cache", "cache-db"], note: "DB", delay: 300 }
        ];
      }
      return [
        { path: ["c1-a", "a-cache", "cache-db"], note: "DB" },
        { path: ["c2-a", "a-cache", "cache-db"], note: "DB", delay: 120 },
        { path: ["c3-a", "a-cache", "cache-db"], note: "DB", delay: 240 }
      ];
    }

    sim = globalThis.FlowSim.mount(host, {
      ...initial,
      route,
      label: "Cache stampede and single-flight lock simulation",
      sentLabel: "Bursts",
      dropLabel: "Failed refreshes",
      legendHint: "Toggle One refresh in flight to compare a herd against a single-flight lock."
    });

    function redraw() {
      sim.update(buildGraph(readSettings(), view));
    }
    sim.stampede = { redraw };
    return sim;
  }


  function controlsMarkup() {
    return '<div class="placement-options" role="group" aria-label="Stampede trigger">' +
      '<div class="placement-modes" role="group" aria-label="Why the cache is empty">' +
        '<button type="button" class="button" data-stampede-trigger="ttl" aria-pressed="true">TTL expired</button>' +
        '<button type="button" class="button" data-stampede-trigger="cold" aria-pressed="false">Cold cache (restart)</button>' +
      "</div>" +
    "</div>";
  }

  function connect(root, row) {
    if (row !== 31 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", c4StampedeDiagram() + sequenceAndBarDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-cache-stampede-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.cacheStampedeSim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Watch a burst hit the cache and database";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controlsMarkup());
    const mount = document.createElement("div");
    holder.append(mount);
    output.before(holder);

    const readout = document.createElement("ul");
    readout.className = "placement-cache";
    readout.setAttribute("aria-label", "Live burst database reads and waiters");
    readout.dataset.stampedeReadout = "";

    const view = { trigger: "ttl" };
    const sim = mountStampedeSim(mount, () => readLabSettings(root), view);
    sim.root.querySelector(".fs-stage").after(readout);

    const form = section.querySelector("[data-lesson-lab-form]");

    function syncReadout() {
      const settings = readLabSettings(root);
      const s = computeState(settings);
      readout.innerHTML = [
        ["Trigger", view.trigger === "cold" ? "Cold empty cache (restart)" : "Hot key TTL expired"],
        ["Database reads", s.reads + " of " + settings.requests + " requests"],
        ["Waiting at cache", s.waiting + (s.waiting === 1 ? " caller" : " callers")]
      ].map(([k, v]) => "<li><b>" + esc(k) + "</b><span>" + esc(v) + "</span></li>").join("");
    }

    holder.querySelectorAll("[data-stampede-trigger]").forEach(btn => {
      btn.addEventListener("click", () => {
        view.trigger = btn.dataset.stampedeTrigger;
        holder.querySelectorAll("[data-stampede-trigger]").forEach(other => other.setAttribute("aria-pressed", other === btn ? "true" : "false"));
        sim.stampede.redraw();
        syncReadout();
      });
    });

    const afterLab = () => queueMicrotask(() => {
      sim.stampede.redraw();
      syncReadout();
    });
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", afterLab);
    form.addEventListener("input", afterLab);
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      view.trigger = "ttl";
      holder.querySelectorAll("[data-stampede-trigger]").forEach(btn => btn.setAttribute("aria-pressed", btn.dataset.stampedeTrigger === "ttl" ? "true" : "false"));
      sim.reset();
      afterLab();
    });
    syncReadout();
  }

  globalThis.CacheStampedeSim = { connect };
})();

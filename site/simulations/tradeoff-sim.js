/**
 * Skill 13 (Trade-off thinking): UML sequence of the no-cache and cache-aside choices,
 * a decision table, and a FlowSim lab for database reads and price freshness.
 * Uses the skill 13 lab model: one title, reads per minute for two minutes, cache starts empty,
 * a miss fills the cache at once. Defaults: 120 reads per minute, 15 s TTL, 20 s target.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const format = value => (globalThis.number?.format ?? String)(value);
  const OLD_PRICE = 100;
  const NEW_PRICE = 80;

  // ---------- model ----------

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const read = (key, fallback, min, max) => {
      const control = form?.elements.namedItem(key);
      const value = control?.valueAsNumber;
      if (!Number.isFinite(value) || (control && !control.validity.valid)) return fallback;
      return Math.min(max, Math.max(min, value));
    };
    return { rate: read("rate", 120, 1, 300), ttl: read("ttl", 15, 0, 120), target: read("target", 20, 0, 120) };
  }

  const priceAt = (t, view) => view.change && t >= view.changeAt ? NEW_PRICE : OLD_PRICE;

  // Walks every read of the two minutes. Same miss rule as countCacheMisses in models.js:
  // a read at or after the expiry is a miss and fills the cache for the TTL.
  function simulate(settings, view) {
    const { rate, ttl } = settings;
    const reads = rate * 2;
    const gap = 60 / rate;
    const events = [];
    let expiresAt = 0;
    let stored = null;
    let filledAt = null;
    let cleared = false;
    for (let i = 0; i < reads; i += 1) {
      const t = i * gap;
      if (view.change && view.invalidate && !cleared && t >= view.changeAt) {
        stored = null;
        expiresAt = 0;
        cleared = true;
      }
      const hit = ttl > 0 && stored !== null && t < expiresAt;
      if (!hit) {
        stored = priceAt(t, view);
        filledAt = t;
        expiresAt = t + ttl;
      }
      const db = priceAt(t, view);
      events.push({ t, hit, served: stored, db, filledAt, stale: stored !== db });
    }
    const originReads = events.filter(e => !e.hit).length;
    return { reads, gap, events, originReads, hits: reads - originReads };
  }

  // Longest time a read was served the old price after the change.
  function worstStale(run, view) {
    if (!view.change) return null;
    const stale = run.events.filter(e => e.stale);
    if (!stale.length) return 0;
    return stale[stale.length - 1].t - view.changeAt;
  }

  // What the cache holds at time t, after the reads up to t.
  function cacheAt(run, settings, view, t) {
    let last = null;
    for (const e of run.events) {
      if (e.t <= t + 1e-9) last = e; else break;
    }
    if (!last || settings.ttl <= 0) return { state: "empty" };
    if (view.change && view.invalidate && view.changeAt <= t && last.filledAt < view.changeAt) return { state: "empty", cleared: true };
    if (t >= last.filledAt + settings.ttl) return { state: "expired", price: last.served };
    return { state: "filled", price: last.served, filledAt: last.filledAt, expiresAt: last.filledAt + settings.ttl };
  }

  const secs = v => format(Math.round(v * 100) / 100);

  function labStatus(settings, view, run) {
    if (!view.change) return "A change just after the cache fills can leave the old value visible for almost its full remaining lifetime.";
    const worst = worstStale(run, view);
    const change = "The price changes from " + OLD_PRICE + " to " + NEW_PRICE + " at " + secs(view.changeAt) + " s. ";
    if (settings.ttl <= 0) return change + "With no cached reuse, every read goes to the database and gets the saved price.";
    if (view.invalidate) return change + "The cache is cleared on the update, so the next read loads " + NEW_PRICE + " from the database.";
    if (worst === 0) return change + "No read in these two minutes was served the old price.";
    return change + "A read was served the old price up to " + secs(worst) + " s after the change. " +
      (worst > settings.target ? "That is over the " + secs(settings.target) + " s target." : "That is within the " + secs(settings.target) + " s target.");
  }

  function renderLab(root, settings, view, run) {
    const output = root.querySelector("#simulator [data-lesson-lab-output]");
    const status = root.querySelector("[data-lesson-lab-status]");
    if (!output || !status || output.querySelector(".lesson-chart") === null) return;
    const bars = [run.reads, run.originReads];
    output.querySelectorAll(".lesson-bars li").forEach((li, i) => {
      if (bars[i] === undefined) return;
      li.querySelector(".bar-label b").textContent = format(bars[i]) + " reads";
      li.querySelector(".bar-fill").style.setProperty("--bar-size", (bars[i] * 100 / Math.max(run.reads, 1)) + "%");
    });
    const stats = [format(run.hits), format(settings.ttl) + " s", settings.ttl <= settings.target ? "Fits the target" : "Exceeds the target"];
    output.querySelectorAll(".lesson-stats dd").forEach((dd, i) => {
      if (stats[i] !== undefined) dd.textContent = stats[i];
    });
    status.textContent = labStatus(settings, view, run);
  }

  // ---------- UML sequence: two alternatives ----------

  function head(x, y, w, label, type, kind) {
    return '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<rect class="sd-head ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<text class="sd-head-label l13-head" x="' + (x + w / 2) + '" y="' + (y + 25) + '" text-anchor="middle">' + esc(label) + '</text>' +
      '<text class="c4-type" x="' + (x + w / 2) + '" y="' + (y + 45) + '" text-anchor="middle">' + esc(type) + '</text>';
  }

  function message(x1, x2, y, label, dashed, marker) {
    const dir = x2 > x1 ? 1 : -1;
    return '<line class="sd-msg' + (dashed ? " is-reply" : "") + '" x1="' + (x1 + dir * 7) + '" y1="' + y + '" x2="' + (x2 - dir * 9) + '" y2="' + y + '" marker-end="url(#' + marker + ')"></line>' +
      '<text class="sd-msg-label l13-msg" x="' + ((x1 + x2) / 2) + '" y="' + (y - 9) + '" text-anchor="middle">' + esc(label) + '</text>';
  }

  function frame(x, y, w, h, tab, note) {
    const tw = tab.length * 9 + 16;
    return '<rect class="sd-frame" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3"></rect>' +
      '<path class="sd-frame-tab" d="M' + x + ' ' + y + ' h' + tw + ' v18 l-10 10 h-' + (tw - 10) + ' z"></path>' +
      '<text class="sd-frame-label" x="' + (x + 8) + '" y="' + (y + 19) + '">' + esc(tab) + '</text>' +
      (note ? '<text class="sd-frame-note" x="' + (x + tw + 10) + '" y="' + (y + 19) + '">' + esc(note) + '</text>' : "");
  }

  function sequenceDiagram() {
    const W = 960, H = 700, m = "l13-arrow";
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.push('<line class="l13-split" x1="440" y1="16" x2="440" y2="640"></line>');
    p.push('<text class="l13-panel" x="220" y="36" text-anchor="middle">No cache: every read goes to the database</text>');
    p.push('<text class="l13-panel" x="700" y="36" text-anchor="middle">Cache-aside: check the cache first</text>');

    const L = { client: 70, api: 220, db: 370 };
    const R = { client: 490, api: 620, cache: 750, db: 890 };
    [[L.client, "Client", "[Person]", "is-client", 90], [L.api, "API", "[Service]", "is-api", 90], [L.db, "Database", "[Store]", "is-inventory", 110],
     [R.client, "Client", "[Person]", "is-client", 84], [R.api, "API", "[Service]", "is-api", 84], [R.cache, "Cache", "[Copy]", "is-health", 84], [R.db, "Database", "[Store]", "is-inventory", 100]
    ].forEach(([cx, label, type, kind, w]) => p.push(head(cx - w / 2, 52, w, label, type, kind)));
    Object.values(L).concat(Object.values(R)).forEach(cx => p.push('<line class="sd-life" x1="' + cx + '" y1="108" x2="' + cx + '" y2="620"></line>'));

    p.push(message(L.client, L.api, 160, "1. Read price", false, m));
    p.push(message(L.api, L.db, 220, "2. Read price", false, m));
    p.push(message(L.db, L.api, 280, "3. Price", true, m));
    p.push(message(L.api, L.client, 340, "4. Price", true, m));
    p.push('<text class="sd-note l13-note" x="220" y="660" text-anchor="middle">240 reads in two minutes: 240 database reads.</text>');

    p.push(message(R.client, R.api, 150, "1. Read price", false, m));
    p.push(message(R.api, R.cache, 196, "2. Look up price", false, m));
    p.push(frame(462, 222, 486, 110, "alt", "[cache hit]"));
    p.push(message(R.cache, R.api, 290, "3. Cached price", true, m));
    p.push('<line class="sd-frame l13-divider" x1="462" y1="332" x2="948" y2="332" stroke-dasharray="8 6"></line>');
    p.push('<text class="sd-frame-note" x="474" y="352">[cache miss]</text>');
    p.push(message(R.cache, R.api, 386, "3. Miss", true, m));
    p.push(message(R.api, R.db, 432, "4. Read price", false, m));
    p.push(message(R.db, R.api, 478, "5. Price", true, m));
    p.push(message(R.api, R.cache, 524, "6. Fill cache", false, m));
    p.push(frame(462, 222, 486, 330, "alt", ""));
    p.push(message(R.api, R.client, 590, "7. Price", true, m));
    p.push('<text class="sd-note l13-note" x="700" y="660" text-anchor="middle">15 s TTL: 8 database reads. 60 s TTL: 2 database reads.</text>');
    p.push('<text class="sd-note l13-note" x="700" y="682" text-anchor="middle">A hit can return a price saved before the latest change.</text>');

    return '<figure class="sd-figure" data-skill-diagram="l13-sequence">' +
      '<figcaption class="sd-caption"><span class="sd-kind">UML sequence</span> No cache beside cache-aside</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l13-title l13-desc">' +
      '<title id="l13-title">UML sequence diagrams for reading a price without a cache and with cache-aside</title>' +
      '<desc id="l13-desc">Without a cache, the client asks the API, the API reads the price from the database, and the price returns to the client, so 240 reads make 240 database reads. With cache-aside, the API looks up the price in the cache. On a hit the cached price returns. On a miss the API reads the database, fills the cache, and returns the price. A 15 s TTL gives 8 database reads and a 60 s TTL gives 2.</desc>' +
      '<defs><marker id="' + m + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  function decisionTable() {
    const rows = [
      ["No cache", "All 240 reads go to the database.", "Newest value available in the database.", "Leaves more work for the database."],
      ["15 s TTL", "8 database reads.", "Modeled stale-time bound 15 s, within the 20 s target.", "Uses cache memory and needs a freshness policy."],
      ["60 s TTL", "2 database reads.", "Can be nearly 60 s old after a change, over the 20 s target.", "Uses cache memory and needs a freshness policy."],
      ["Invalidate on a successful update", "The next read after an update loads the new price.", "Can show the new price sooner when writes are rare.", "Needs tests for races and for recovery when invalidation fails."]
    ];
    return '<figure class="sd-figure lb-types" data-skill-diagram="l13-decision">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Decision table</span> Goal: fewer database reads, with displayed prices at most 20 s behind a saved change</figcaption><div class="lb-types-scroll" tabindex="0"><table>' +
      '<thead><tr><th scope="col">Option</th><th scope="col">Database reads</th><th scope="col">Freshness</th><th scope="col">Cost</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>').join("") +
      '</tbody></table></div><p class="l13-trigger"><b>Trigger to revisit:</b> if origin read traffic grows or old price complaints rise, measure and revisit the TTL, the invalidation strategy, or which fields you cache. Recheck the actual price when charging money.</p></figure>';
  }

  // ---------- simulation ----------

  const COLUMNS = [
    { id: "client", label: "Client" },
    { id: "api", label: "API" },
    { id: "cache", label: "Cache" },
    { id: "db", label: "Database" }
  ];

  function buildGraph(settings, view, run, index) {
    const e = index >= 0 ? run.events[index] : null;
    const c = cacheAt(run, settings, view, view.observe);
    let cacheDetail2;
    if (settings.ttl <= 0) cacheDetail2 = "No cached reuse";
    else if (c.state === "filled") cacheDetail2 = "Holds " + c.price + (c.price !== priceAt(view.observe, view) ? " (old price)" : "");
    else if (c.state === "expired") cacheDetail2 = "Copy expired";
    else cacheDetail2 = c.cleared ? "Cleared on update" : "Empty";
    if (e && settings.ttl <= 0) cacheDetail2 = "Not reused";
    return {
      columns: COLUMNS,
      nodes: [
        { id: "client", column: "client", kind: "client", label: "Client", detail: format(settings.rate) + " reads/min" },
        { id: "api", column: "api", kind: "api", label: "API", detail: "Reads the price" },
        { id: "cache", column: "cache", kind: "cache", label: "Cache", detail: cacheDetail2 },
        { id: "db", column: "db", kind: "db", label: "Database", detail: format(run.originReads) + " reads in 2 min" }
      ],
      edges: [
        { id: "c-api", from: "client", to: "api" },
        { id: "api-cache", from: "api", to: "cache" },
        { id: "cache-db", from: "cache", to: "db" }
      ]
    };
  }

  function controlsMarkup() {
    return '<div class="placement-options l13-options" role="group" aria-label="Price change options">' +
      '<label><input type="checkbox" data-l13-change> Price changes from 100 to 80</label>' +
      '<label class="l13-field">Change at (seconds) <input type="number" data-l13-change-at value="20" min="0" max="120" step="1"></label>' +
      '<label><input type="checkbox" data-l13-invalidate> Invalidate on the update</label>' +
      '<label class="l13-field">Observe at (seconds) <input type="range" data-l13-observe min="0" max="120" step="0.5" value="0"> <output data-l13-observe-out>0 s</output></label>' +
      '</div>';
  }

  function timelineMarkup(settings, view, run) {
    const W = 960, H = 150, x0 = 70, x1 = 930;
    const X = t => x0 + (x1 - x0) * Math.min(Math.max(t, 0), 120) / 120;
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    const lanes = [["Reads served the old price", 44], ["Cache fills (database reads)", 84]];
    lanes.forEach(([label, y]) => {
      p.push('<line class="l13-axis" x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '"></line>');
    });
    p.push('<text class="l13-lane" x="' + x0 + '" y="24">Top row: reads served the old price. Bottom row: cache fills (database reads).</text>');
    run.events.forEach(e => {
      if (e.stale) p.push('<line class="l13-stale" x1="' + X(e.t).toFixed(1) + '" y1="34" x2="' + X(e.t).toFixed(1) + '" y2="54"></line>');
      if (!e.hit) p.push('<line class="l13-fill" x1="' + X(e.t).toFixed(1) + '" y1="74" x2="' + X(e.t).toFixed(1) + '" y2="94"></line>');
    });
    if (view.change) {
      p.push('<line class="l13-change" x1="' + X(view.changeAt).toFixed(1) + '" y1="28" x2="' + X(view.changeAt).toFixed(1) + '" y2="100"></line>');
      const anchor = view.changeAt > 100 ? "end" : "start";
      p.push('<text class="l13-change-label" x="' + (X(view.changeAt) + (anchor === "end" ? -6 : 6)).toFixed(1) + '" y="118" text-anchor="' + anchor + '">Price 100 to 80 at ' + secs(view.changeAt) + ' s</text>');
    }
    p.push('<line class="l13-observe" x1="' + X(view.observe).toFixed(1) + '" y1="28" x2="' + X(view.observe).toFixed(1) + '" y2="100"></line>');
    [0, 30, 60, 90, 120].forEach(t => p.push('<text class="l13-tick" x="' + X(t).toFixed(1) + '" y="140" text-anchor="middle">' + t + ' s</text>'));
    return '<div class="sd-scroll"><svg class="sd-svg l13-timeline" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Timeline of reads served the old price and cache fills over two minutes">' + p.join("") + '</svg></div>';
  }

  function panelMarkup(settings, view, run) {
    const c = cacheAt(run, settings, view, view.observe);
    const db = priceAt(view.observe, view);
    let cacheText;
    if (c.state === "filled") cacheText = "Holds " + c.price + ", filled at " + secs(c.filledAt) + " s, expires at " + secs(c.expiresAt) + " s";
    else if (c.state === "expired") cacheText = "Expired copy of " + c.price + ". The next read refills it.";
    else if (c.cleared) cacheText = "Empty: cleared on the update";
    else cacheText = settings.ttl <= 0 ? "No cached reuse" : "Empty";
    const stale = c.state === "filled" && c.price !== db;
    const badge = stale ? '<span class="l13-badge" data-l13-badge>Stale for ' + secs(view.observe - view.changeAt) + ' s</span>' : "";
    const worst = worstStale(run, view);
    return '<div class="l13-panel-box" data-l13-panel>' +
      '<p><b>At ' + secs(view.observe) + ' s:</b> database price ' + db + '. Cache: ' + esc(cacheText) + '. ' + badge + '</p>' +
      '<p>Database reads in two minutes: <b data-l13-dbreads>' + format(run.originReads) + '</b> of ' + format(run.reads) + ' reads. Cache hits: <b>' + format(run.hits) + '</b>.' +
      (worst === null ? "" : " Longest time a read was served the old price: <b>" + secs(worst) + " s</b>.") + '</p>' +
      timelineMarkup(settings, view, run) + '</div>';
  }

  function connect(root, row) {
    if (row !== 13 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", sequenceDiagram() + decisionTable());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-l13-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim l13-sim";
    holder.dataset.l13Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Send price reads through the cache and watch database reads and staleness";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controlsMarkup());
    const mount = document.createElement("div");
    holder.append(mount);
    const panel = document.createElement("div");
    holder.append(panel);
    output.before(holder);

    const view = { change: false, changeAt: 20, invalidate: false, observe: 0, index: -1 };
    let settings = readLabSettings(root);
    let run = simulate(settings, view);

    const sim = globalThis.FlowSim.mount(mount, {
      label: "Price reads go from the client to the API, then to the cache, and on a miss to the database.",
      ...buildGraph(settings, view, run, -1),
      route: () => {
        settings = readLabSettings(root);
        run = simulate(settings, view);
        view.index = (view.index + 1) % run.reads;
        const e = run.events[view.index];
        view.observe = e.t;
        observe.value = String(e.t);
        queueMicrotask(() => refresh(true, true));
        if (e.hit) return [{ path: ["c-api", "api-cache"], tag: "hit" }];
        return [{ path: ["c-api", "api-cache"] }, { path: ["cache-db"], tag: "miss", delay: 500 }];
      },
      legend: [{ key: "request", label: "Price read" }],
      toggleHint: false,
      downLegend: false,
      counters: [
        { id: "cache", label: "Reached cache", nodes: ["cache"] },
        { id: "db", label: "Stepped reads that missed", nodes: ["db"] }
      ],
      sentLabel: "Reads sent",
      droppedLabel: "Unserved",
      tickLabel: "Read",
      interval: 1000
    });

    const change = holder.querySelector("[data-l13-change]");
    const changeAt = holder.querySelector("[data-l13-change-at]");
    const invalidate = holder.querySelector("[data-l13-invalidate]");
    const observe = holder.querySelector("[data-l13-observe]");
    const observeOut = holder.querySelector("[data-l13-observe-out]");

    function refresh(redrawGraph, keepIndex) {
      settings = readLabSettings(root);
      if (!keepIndex) view.index = -1;
      run = simulate(settings, view);
      changeAt.disabled = !view.change;
      invalidate.disabled = !view.change;
      observeOut.textContent = secs(view.observe) + " s";
      if (redrawGraph) sim.update(buildGraph(settings, view, run, view.index));
      panel.innerHTML = panelMarkup(settings, view, run);
      renderLab(root, settings, view, run);
    }

    change.addEventListener("change", () => { view.change = change.checked; refresh(true); });
    changeAt.addEventListener("input", () => {
      const v = changeAt.valueAsNumber;
      if (Number.isFinite(v)) view.changeAt = Math.min(120, Math.max(0, v));
      refresh(true);
    });
    invalidate.addEventListener("change", () => { view.invalidate = invalidate.checked; refresh(true); });
    observe.addEventListener("input", () => { view.observe = Number(observe.value); refresh(true); });

    const form = section.querySelector("[data-lesson-lab-form]");
    const afterLab = () => queueMicrotask(() => refresh(true));
    form?.addEventListener("input", afterLab);
    form?.addEventListener("change", afterLab);
    form?.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      view.change = false;
      view.changeAt = 20;
      view.invalidate = false;
      view.observe = 0;
      change.checked = false;
      changeAt.value = "20";
      invalidate.checked = false;
      observe.value = "0";
      sim.reset();
      afterLab();
    });
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => { view.index = -1; view.observe = 0; observe.value = "0"; queueMicrotask(() => refresh(true)); });
    refresh(true);
  }

  globalThis.TradeoffSim = { connect };
})();

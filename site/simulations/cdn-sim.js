/**
 * Skill 19 (Content Delivery Networks): C4 deployment view of client, DNS, edge cache and origin,
 * a C4 dynamic view of a hit and a miss, and a FlowSim lab that warms one edge cache.
 * Uses the skill 19 lab model edgeDelivery. Defaults: 8 requests, 5 s apart, 30 s TTL, origin adds 80 ms.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const format = value => (globalThis.number?.format ?? String)(value);
  const plural = (n, one, many) => format(n) + " " + (n === 1 ? one : many);

  // Same rules as edgeDelivery in networking-models.js, plus each request's result.
  function edgeDelivery(requests, gap, ttl, originExtraMs) {
    let expiresAt = 0;
    let misses = 0;
    const log = [];
    for (let index = 0; index < requests; index += 1) {
      const time = index * gap;
      const miss = time >= expiresAt;
      if (miss) { misses += 1; expiresAt = time + ttl; }
      log.push({ index: index + 1, time, miss, expiresAt });
    }
    return { misses, hits: requests - misses, averageMs: 20 + misses * originExtraMs / requests, log };
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const read = (key, fallback, min, max) => {
      const control = form?.elements.namedItem(key);
      const value = control?.valueAsNumber;
      if (!Number.isFinite(value) || (control && !control.validity.valid)) return fallback;
      return Math.min(max, Math.max(min, value));
    };
    return { requests: read("requests", 8, 1, 200), gap: read("gap", 5, 1, 3600), ttl: read("ttl", 30, 0, 86400), origin: read("origin", 80, 0, 5000) };
  }

  // ---------- C4 diagrams ----------

  function box(x, y, w, h, title, type, desc, kind) {
    const cx = x + w / 2;
    return '<rect class="c4-shadow" x="' + (x + 5) + '" y="' + (y + 5) + '" width="' + w + '" height="' + h + '" rx="6"></rect>' +
      '<rect class="c4-box ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"></rect>' +
      '<text class="c4-name" x="' + cx + '" y="' + (y + 30) + '" text-anchor="middle">' + esc(title) + '</text>' +
      '<text class="c4-type" x="' + cx + '" y="' + (y + 50) + '" text-anchor="middle">' + esc(type) + '</text>' +
      (desc ? '<text class="c4-desc" x="' + cx + '" y="' + (y + 74) + '" text-anchor="middle">' + esc(desc) + '</text>' : "");
  }

  function arrow(d, m, dashed) {
    return '<path class="c4-arrow' + (dashed ? " is-dashed" : "") + '" d="' + d + '" marker-end="url(#' + m + ')"></path>';
  }

  function label(x, y, text, cls) {
    return '<text class="c4-arrow-label' + (cls ? " " + cls : "") + '" x="' + x + '" y="' + y + '" text-anchor="middle">' + esc(text) + '</text>';
  }

  function deploymentDiagram() {
    const W = 960, H = 470, m = "l19-arrow";
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.push(box(40, 170, 180, 96, "Reader", "[Browser]", "Asks for the cover image", "is-client"));
    p.push('<rect class="c4-deploy" x="280" y="40" width="400" height="250" rx="8"></rect>');
    p.push('<text class="c4-deploy-title" x="296" y="66">CDN edge location (POP)</text>');
    p.push(box(370, 90, 220, 90, "DNS", "[DNS service]", "Picks a nearby edge", "is-dns"));
    p.push(box(370, 190, 220, 86, "Edge cache", "[Cache]", "Stores public responses", "is-inventory"));
    p.push('<rect class="c4-deploy" x="730" y="150" width="200" height="140" rx="8"></rect>');
    p.push('<text class="c4-deploy-title" x="744" y="176">Origin</text>');
    p.push(box(745, 190, 170, 86, "Origin server", "[Web server]", "Holds the source copy", "is-api"));

    p.push(arrow("M220 190 L370 128", m));
    p.push(label(290, 138, "1. Look up name"));
    p.push(arrow("M220 230 L370 232", m));
    p.push(label(296, 256, "2. Request image"));
    p.push(arrow("M590 232 L745 232", m));
    p.push(label(668, 222, "On a miss"));

    p.push('<text class="sd-note l19-note" x="480" y="340" text-anchor="middle">Each POP has its own cache, so one edge’s hit rate does not describe every reader.</text>');
    p.push('<text class="sd-note l19-note" x="480" y="366" text-anchor="middle">A shared edge should not store responses marked private.</text>');
    p.push('<text class="sd-note l19-note" x="480" y="392" text-anchor="middle">An expired object can be revalidated with 304 instead of fetched in full. no-cache means revalidate, and no-store means do not store.</text>');
    p.push('<text class="sd-note l19-note" x="480" y="430" text-anchor="middle">The lab uses one public asset, one edge and a fixed TTL.</text>');

    return '<figure class="sd-figure" data-skill-diagram="l19-deployment">' +
      '<figcaption class="sd-caption"><span class="sd-kind">C4 deployment</span> Reader, DNS, edge cache and origin</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l19d-title l19d-desc">' +
      '<title id="l19d-title">C4 deployment view of a reader, DNS, a CDN edge cache and the origin server</title>' +
      '<desc id="l19d-desc">The reader first asks DNS, which picks a nearby edge in a CDN edge location. The reader then requests the image from the edge cache. On a miss the edge cache fetches from the origin server. Each POP has its own cache. A shared edge should not store private responses. An expired object can be revalidated with 304. no-cache means revalidate and no-store means do not store.</desc>' +
      '<defs><marker id="' + m + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  function dynamicDiagram() {
    const W = 960, H = 600, m = "l19-dyn-arrow";
    const X = { reader: 120, dns: 360, edge: 600, origin: 850 };
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    const heads = [["reader", "Reader", "[Browser]", "is-client", 140], ["dns", "DNS", "[DNS service]", "is-balancer", 140], ["edge", "Edge cache", "[Cache]", "is-health", 150], ["origin", "Origin server", "[Web server]", "is-api", 160]];
    heads.forEach(([id, t, type, kind, w]) => {
      const x = X[id] - w / 2;
      p.push('<rect class="sd-head-shadow" x="' + (x + 4) + '" y="24" width="' + w + '" height="56" rx="4"></rect>');
      p.push('<rect class="sd-head ' + kind + '" x="' + x + '" y="20" width="' + w + '" height="56" rx="4"></rect>');
      p.push('<text class="sd-head-label" x="' + X[id] + '" y="45" text-anchor="middle">' + t + '</text>');
      p.push('<text class="c4-type" x="' + X[id] + '" y="65" text-anchor="middle">' + type + '</text>');
      p.push('<line class="sd-life" x1="' + X[id] + '" y1="76" x2="' + X[id] + '" y2="550"></line>');
    });
    const msg = (a, b, y, text, dashed) => {
      const dir = X[b] > X[a] ? 1 : -1;
      return '<line class="sd-msg' + (dashed ? " is-reply" : "") + '" x1="' + (X[a] + dir * 7) + '" y1="' + y + '" x2="' + (X[b] - dir * 9) + '" y2="' + y + '" marker-end="url(#' + m + ')"></line>' +
        '<text class="sd-msg-label l19-msg" x="' + ((X[a] + X[b]) / 2) + '" y="' + (y - 9) + '" text-anchor="middle">' + esc(text) + '</text>';
    };
    p.push(msg("reader", "dns", 120, "1. Look up the image host"));
    p.push(msg("dns", "reader", 160, "2. Address of a nearby edge", true));

    const frame = (y, h, tag, w) => {
      p.push('<rect class="sd-frame" x="440" y="' + y + '" width="500" height="' + h + '" rx="3"></rect>');
      p.push('<path class="sd-frame-tab" d="M440 ' + y + ' h' + w + ' v18 l-10 10 h-' + (w - 10) + ' z"></path>');
      p.push('<text class="sd-frame-label" x="448" y="' + (y + 19) + '">' + tag + '</text>');
    };
    frame(190, 120, "Hit", 44);
    p.push(msg("reader", "edge", 240, "3. GET cover image"));
    p.push(msg("edge", "reader", 290, "4. Cached copy, 20 ms", true));

    frame(330, 210, "Miss", 56);
    p.push(msg("reader", "edge", 380, "3. GET cover image"));
    p.push(msg("edge", "origin", 425, "4. Fetch from origin"));
    p.push(msg("origin", "edge", 470, "5. Image", true));
    p.push(msg("edge", "reader", 520, "6. Store until TTL ends, then return, 100 ms", true));

    return '<figure class="sd-figure" data-skill-diagram="l19-dynamic">' +
      '<figcaption class="sd-caption"><span class="sd-kind">C4 dynamic</span> Edge hit and edge miss</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l19y-title l19y-desc">' +
      '<title id="l19y-title">C4 dynamic view of a reader, DNS, the edge cache and the origin for a hit and a miss</title>' +
      '<desc id="l19y-desc">The reader asks DNS to look up the image host, and DNS returns the address of a nearby edge. On a hit, the reader sends GET cover image and the edge returns its cached copy in 20 ms. On a miss, the reader sends GET cover image, the edge fetches from the origin, the origin returns the image, and the edge stores it until the TTL ends and returns it in 100 ms.</desc>' +
      '<defs><marker id="' + m + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- simulation ----------

  const COLUMNS = [{ id: "reader", label: "Reader" }, { id: "edge", label: "Edge" }, { id: "origin", label: "Origin" }];

  function entryText(s, entry) {
    if (!entry) return "Empty";
    if (s.ttl === 0) return "No reuse, TTL 0 s";
    return "Stored, expires at " + format(entry.expiresAt) + " s";
  }

  function buildGraph(s, entry) {
    return {
      columns: COLUMNS,
      nodes: [
        { id: "reader", column: "reader", kind: "client", label: "Reader", detail: plural(s.requests, "request", "requests") + ", " + format(s.gap) + " s apart", width: 200 },
        { id: "edge", column: "edge", kind: "health", label: "Edge cache", detail: entryText(s, entry), width: 210 },
        { id: "origin", column: "origin", kind: "api", label: "Origin server", detail: "Adds " + format(s.origin) + " ms on a miss", width: 200 }
      ],
      edges: [
        { id: "r-e", from: "reader", to: "edge" },
        { id: "e-o", from: "edge", to: "origin" }
      ]
    };
  }

  function logMarkup(s, r, shown) {
    const rows = r.log.slice(0, 40).map((e, i) => {
      const pending = i >= shown;
      const cls = pending ? "is-pending" : e.miss ? "is-miss" : "is-hit";
      const result = pending ? "Not sent yet" : e.miss ? "Miss, origin fetch" : "Hit";
      const ms = pending ? "" : format(e.miss ? 20 + s.origin : 20) + " ms";
      const stored = pending ? "" : s.ttl === 0 ? "No reuse" : "Expires at " + format(e.expiresAt) + " s";
      return '<li class="' + cls + '"><b>#' + e.index + ' at ' + format(e.time) + ' s</b><span>' + esc(result) + '</span><span>' + esc(ms) + '</span><span>' + esc(stored) + '</span></li>';
    }).join("");
    const more = r.log.length > 40 ? '<p class="l19-more">Showing the first 40 of ' + format(r.log.length) + ' requests.</p>' : "";
    return '<ol class="l19-log" data-l19-log>' + rows + '</ol>' + more;
  }

  function summaryMarkup(s, r, shown, entry) {
    const done = r.log.slice(0, shown);
    const misses = done.filter(e => e.miss).length;
    const hits = done.length - misses;
    return '<div class="l19-summary" data-l19-summary>' +
      '<p>Edge entry: <b data-l19-entry>' + esc(entryText(s, entry)) + '</b></p>' +
      '<p>Requests shown: <b>' + format(done.length) + '</b> of ' + format(s.requests) + '. Hits: <b data-l19-hits>' + format(hits) + '</b>. Origin fetches: <b data-l19-misses>' + format(misses) + '</b>.</p>' +
      '<p>Whole run: <b>' + plural(r.hits, "hit", "hits") + '</b>, <b>' + plural(r.misses, "origin fetch", "origin fetches") + '</b>, average <b>' + format(Math.round(r.averageMs * 100) / 100) + ' ms</b>.</p>' +
      '</div>';
  }

  function connect(root, row) {
    if (row !== 19 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", deploymentDiagram() + dynamicDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-l19-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim l19-sim";
    holder.dataset.l19Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Send the requests one at a time and watch the edge entry expire";
    holder.append(heading);
    const mount = document.createElement("div");
    holder.append(mount);
    const panel = document.createElement("div");
    holder.append(panel);
    output.before(holder);

    let settings = readLabSettings(root);
    let shown = 0;
    const model = s => edgeDelivery(s.requests, s.gap, s.ttl, s.origin);
    const entryAfter = (r, n) => n > 0 ? r.log[Math.min(n, r.log.length) - 1] : null;

    const sim = globalThis.FlowSim.mount(mount, {
      label: "A reader requests one cover image from an edge cache, which fetches from the origin on a miss.",
      ...buildGraph(settings, null),
      route: () => {
        settings = readLabSettings(root);
        const r = model(settings);
        if (shown >= r.log.length) shown = 0;
        const e = r.log[shown];
        shown += 1;
        queueMicrotask(refresh);
        const tag = "#" + e.index + (e.miss ? " miss" : " hit");
        if (e.miss) return [{ path: ["r-e"], tag }, { path: ["e-o"], tag: "Origin fetch", kind: "image", delay: 400 }];
        return [{ path: ["r-e"], tag }];
      },
      legend: [{ key: "request", label: "Reader request" }, { key: "image", label: "Origin fetch" }],
      toggleHint: false,
      downLegend: false,
      counters: [
        { id: "edge", label: "Requests at edge", nodes: ["edge"] },
        { id: "origin", label: "Origin fetches", nodes: ["origin"] }
      ],
      sentLabel: "Requests sent",
      droppedLabel: "Unserved",
      tickLabel: "Request",
      interval: 1500
    });

    function refresh() {
      settings = readLabSettings(root);
      const r = model(settings);
      if (shown > r.log.length) shown = r.log.length;
      sim.update(buildGraph(settings, entryAfter(r, shown)));
      panel.innerHTML = summaryMarkup(settings, r, shown, entryAfter(r, shown)) + logMarkup(settings, r, shown);
    }

    const resetRun = () => { shown = 0; sim.reset(); queueMicrotask(refresh); };
    const form = section.querySelector("[data-lesson-lab-form]");
    form?.addEventListener("input", resetRun);
    form?.addEventListener("change", resetRun);
    form?.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", resetRun);
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => { shown = 0; queueMicrotask(refresh); });
    refresh();
  }

  globalThis.CdnSim = { connect };
})();

/* Skill 30: C4 Dynamic hop diagram, C4 Container diagram, and freshness table for multi-level caching. */
(() => {
  const esc = v => String(v).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function arrowDefs(prefix) {
    return '<defs><marker id="' + prefix + '-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
  }

  function c4Box(x, y, w, h, kind, title, sub, lines) {
    return '<g>' +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<text class="c4-name" x="' + (x + 10) + '" y="' + (y + 24) + '">' + esc(title) + "</text>" +
      '<text class="c4-type" x="' + (x + 10) + '" y="' + (y + 41) + '">' + esc(sub) + "</text>" +
      lines.map((line, i) => '<text class="c4-desc" x="' + (x + 10) + '" y="' + (y + 60 + i * 16) + '">' + esc(line) + "</text>").join("") +
    "</g>";
  }

  function c4DynamicHopsDiagram() {
    const p = "ml30-dyn";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 320" role="img" aria-label="C4 Dynamic diagram showing numbered hops of a cover:7 request through Browser Cache, CDN Edge, Origin API, App Cache, and Database">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="320"/>',
      c4Box(16, 44, 170, 108, "client", "Browser", "[Private Cache]", [
        "1. Check local",
        "max-age=7200",
        "Hit = 0 ms"
      ]),
      c4Box(234, 44, 186, 108, "balancer", "CDN Edge", "[Shared Cache]", [
        "2. Check edge",
        "s-maxage=3600",
        "HIT = 20 ms"
      ]),
      c4Box(474, 44, 198, 108, "api", "Origin API", "[App Server]", [
        "3. On edge MISS",
        "or private BYPASS",
        "Checks app cache"
      ]),
      c4Box(474, 188, 198, 104, "dns", "App Cache", "[Origin Cache]", [
        "4. GET cover:7",
        "5 min expiry",
        "HIT = 80 ms"
      ]),
      c4Box(738, 44, 204, 108, "inventory", "Database", "[Source of Truth]", [
        "5. All miss only",
        "Read = 180 ms",
        "Not HTTP cache"
      ]),
      '<path class="c4-arrow" d="M 186 98 L 230 98" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="208" y="84" text-anchor="middle">1</text>',
      '<path class="c4-arrow" d="M 420 98 L 470 98" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="445" y="84" text-anchor="middle">2. MISS</text>',
      '<path class="c4-arrow" d="M 572 152 L 572 184" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="626" y="173" text-anchor="middle">3. GET cover:7</text>',
      '<path class="c4-arrow is-dashed" d="M 672 98 L 734 98" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="703" y="84" text-anchor="middle">4. Miss</text>',
      "</svg>"
    ].join("");

    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "c4-multilevel-dynamic";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span><span>Numbered hops of one cover:7 request and where each layer can answer. Cloudflare returns BYPASS for Cache-Control: private when the request was otherwise cache-eligible; a non-eligible request shows DYNAMIC.</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function c4ContainerDiagram() {
    const p = "ml30-c4";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 320" role="img" aria-label="C4 Container diagram showing Browser private cache, CDN shared edge cache, Origin API with App Cache, and Database">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="320"/>',
      c4Box(18, 96, 178, 120, "client", "Browser Cache", "[Private · Device]", [
        "1 user only",
        "Uses max-age",
        "May store private"
      ]),
      c4Box(234, 96, 198, 120, "balancer", "CDN Edge", "[Shared · PoP]", [
        "Shared across users",
        "s-maxage > max-age",
        "Never stores private"
      ]),
      '<rect class="c4-deploy" x="464" y="24" width="478" height="272" rx="8"/>',
      '<text class="c4-deploy-title" x="480" y="48">Origin System</text>',
      '<text class="c4-type" x="480" y="66">[API + origin application cache + primary database]</text>',
      c4Box(480, 96, 186, 110, "api", "Origin API", "[Container: App]", [
        "Sets Cache-Control",
        "Reads app cache first"
      ]),
      c4Box(480, 218, 186, 66, "dns", "App Cache", "[Container: Cache]", [
        "cover:7 · 5 min TTL"
      ]),
      c4Box(714, 96, 212, 110, "inventory", "Database", "[Container: Primary DB]", [
        "Authoritative store",
        "Buffer pool != HTTP cache"
      ]),
      '<path class="c4-arrow" d="M 196 156 L 230 156" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 432 156 L 476 156" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 572 206 L 572 216" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow is-dashed" d="M 666 156 L 710 156" marker-end="url(#' + p + '-arr)"/>',
      "</svg>"
    ].join("");

    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "c4-multilevel-containers";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">C4 Container</span><span>Browser (private), CDN edge (shared), origin API with app cache, and DB</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function freshnessTable() {
    const rows = [
      ["Browser cache", "Request URL (/covers/7)", "max-age=7200 (2 h); static public, max-age=86400", "Private (one user; may store private)"],
      ["CDN edge", "URL + Vary headers", "s-maxage=3600 (1 h) before max-age; Age in seconds", "Shared (must not store private)"],
      ["Origin app cache", "Domain key (cover:7)", "Cache-aside expiry (e.g. 5 minutes)", "Origin API service"],
      ["Database", "Primary key / row", "Authoritative (buffer pool is not an HTTP Cache-Control layer)", "Origin DB only"]
    ];
    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "multilevel-freshness-table";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span><span>Layer, key, freshness rule, and storage scope</span></figcaption>' +
      '<div class="sd-scroll">' +
        '<table class="lesson-table" style="width:100%;border-collapse:collapse;font-size:.92rem">' +
          '<thead><tr>' +
            '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Layer</th>' +
            '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Key</th>' +
            '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Freshness rule</th>' +
            '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Who may store it</th>' +
          '</tr></thead><tbody>' +
          rows.map(([l, k, f, w]) =>
            '<tr>' +
              '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)"><strong>' + esc(l) + '</strong></td>' +
              '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + esc(k) + '</td>' +
              '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + esc(f) + '</td>' +
              '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + esc(w) + '</td>' +
            '</tr>'
          ).join("") +
        '</tbody></table>' +
      '</div>';
    return fig;
  }

  function connect(root, row) {
    if (row !== 30 || !root) return;
    const walk = root.querySelector("#walkthrough");
    if (walk && !walk.querySelector('[data-skill-diagram="c4-multilevel-dynamic"]')) {
      walk.append(c4DynamicHopsDiagram(), c4ContainerDiagram(), freshnessTable());
    }
  }

  globalThis.MultiLevelCacheDiagram = { connect };
})();

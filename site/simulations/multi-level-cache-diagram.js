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
      '<figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span><span>Numbered hops of one cover:7 request and where each layer can answer</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function connect(root, row) {
    if (row !== 30 || !root) return;
    const walk = root.querySelector("#walkthrough");
    if (walk && !walk.querySelector('[data-skill-diagram="c4-multilevel-dynamic"]')) {
      walk.append(c4DynamicHopsDiagram());
    }
  }

  globalThis.MultiLevelCacheDiagram = { connect };
})();

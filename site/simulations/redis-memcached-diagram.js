/* Skill 29: C4 Container diagram, features comparison table, and C4 Dynamic leaderboard diagram. */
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

  function c4ContainerDiagram() {
    const p = "rm29-c4";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 360" role="img" aria-label="C4 Container diagram showing Application, Memcached for key-value bytes, Redis for cache-aside and sorted sets, and Database">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="360"/>',
      '<rect class="c4-deploy" x="18" y="20" width="924" height="320" rx="8"/>',
      '<text class="c4-deploy-title" x="34" y="46">Bookstore &amp; Leaderboard System</text>',
      '<text class="c4-type" x="34" y="64">[C4 Container — cache-aside GET/SET of book:7 vs Redis-only ZADD / ZRANGE ... REV]</text>',

      c4Box(38, 126, 212, 128, "api", "App Service", "[Container: Web API]", [
        "Cache-aside GET/SET",
        "book:7 (5 min expiry)",
        "Client picks Memcached",
        "node directly"
      ]),

      c4Box(386, 82, 246, 108, "dns", "Memcached", "[Container: KV Bytes]", [
        "Plain serialized bytes (<1 ms)",
        "No sorted sets · No replication",
        "Restarts empty"
      ]),

      c4Box(386, 214, 246, 110, "balancer", "Redis", "[Container: Data Structures]", [
        "KV bytes + Sorted Sets",
        "ZADD / ZRANGE ... REV",
        "Optional RDB / AOF + replication"
      ]),

      c4Box(708, 134, 214, 112, "inventory", "Database", "[Container: Primary DB]", [
        "Source of truth",
        "Loaded on cold miss",
        "or Memcached sort fallback"
      ]),

      '<path class="c4-arrow" d="M 250 166 L 382 136" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="316" y="138" text-anchor="middle">GET/SET book:7</text>',

      '<path class="c4-arrow" d="M 250 208 L 382 264" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="316" y="256" text-anchor="middle">ZADD / ZRANGE REV</text>',

      '<path class="c4-arrow is-dashed" d="M 250 190 L 704 190" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="668" y="176" text-anchor="middle">Miss</text>',
      "</svg>"
    ].join("");

    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "c4-redis-memcached-containers";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">C4 Container</span><span>App, Memcached (KV bytes), Redis (KV + sorted sets), and Database</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function connect(root, row) {
    if (row !== 29 || !root) return;
    const walk = root.querySelector("#walkthrough");
    if (walk && !walk.querySelector('[data-skill-diagram="c4-redis-memcached-containers"]')) {
      walk.append(c4ContainerDiagram());
    }
  }

  globalThis.RedisMemcachedDiagram = { connect };
})();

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
        "Empty unless warm restart"
      ]),

      c4Box(386, 214, 246, 110, "balancer", "Redis", "[Container: Data Structures]", [
        "KV bytes + Sorted Sets",
        "ZADD / ZRANGE ... REV",
        "Default RDB on · AOF off"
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
      '<figcaption class="sd-caption"><span class="sd-kind">C4 Container</span><span>App, Memcached (KV bytes), Redis (KV + sorted sets), and Database. Memcached warm restart (1.5.18+, -e with SIGUSR1) keeps data only across a graceful restart.</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function featuresTable() {
    const rows = [
      ["Plain key-value bytes", "Yes (serialized bytes, <1 ms)", "Yes (strings/bytes)"],
      ["Sorted sets (top-10)", "No (app must sort or rewrite blob)", "Yes (ZADD O(log N), ZRANGE ... REV)"],
      ["Persistence", "Restarts empty after a crash or normal restart. Since 1.5.18, warm restart (-e with SIGUSR1) keeps data across a graceful restart only", "RDB on by default in Redis 7 and 8 (save 3600 1 300 100 60 10000); AOF off by default (appendonly no). Can enable both, or turn off with save \"\" and AOF off"],
      ["Crash", "Empty", "RDB alone: restores the last snapshot; later writes are lost. AOF (appendfsync everysec): can lose about 1 second of writes. Persistence off: empty"],
      ["Graceful restart", "Empty after a normal restart; keeps data with warm restart (-e with SIGUSR1, 1.5.18+)", "RDB: runs SAVE before shutting down and restores all writes. AOF: restores all writes. Persistence off: empty"],
      ["Replication", "No (servers do not talk to each other)", "Yes (primary-replica replication)"],
      ["Who picks the server", "Client hashes key to choose node", "Client or cluster routing"]
    ];
    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "redis-memcached-features";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span><span>Memcached vs Redis feature comparison</span></figcaption>' +
      '<div class="sd-scroll">' +
        '<table class="lesson-table" style="width:100%;border-collapse:collapse;font-size:.92rem">' +
          '<thead><tr>' +
            '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Feature</th>' +
            '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Memcached</th>' +
            '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Redis</th>' +
          '</tr></thead><tbody>' +
          rows.map(([f, m, r]) =>
            '<tr>' +
              '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)"><strong>' + esc(f) + '</strong></td>' +
              '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + esc(m) + '</td>' +
              '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + esc(r) + '</td>' +
            '</tr>'
          ).join("") +
        '</tbody></table>' +
      '</div>';
    return fig;
  }

  function c4DynamicRankingDiagram() {
    const p = "rm29-dyn";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 290" role="img" aria-label="C4 Dynamic diagram showing ZADD score update and ZRANGE REV top-10 read on Redis">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="290"/>',
      c4Box(22, 86, 190, 114, "client", "Player Client", "[Person]", [
        "Finishes match",
        "Score: 1840",
        "Opens leaderboard"
      ]),
      c4Box(332, 86, 224, 114, "api", "Game API", "[Container: App]", [
        "Sends single ZADD",
        "Reads ordered top 10",
        "No full-blob rewrite"
      ]),
      c4Box(692, 86, 246, 114, "balancer", "Redis", "[Sorted Set: game:scores]", [
        "Ordered by score",
        "O(log N) update",
        "Returns top 10 DESC"
      ]),
      '<path class="c4-arrow" d="M 212 120 L 328 120" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="270" y="108" text-anchor="middle">1. Submit 1840</text>',
      '<path class="c4-arrow" d="M 556 116 L 688 116" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="622" y="102" text-anchor="middle">2. ZADD 1840 player:9</text>',
      '<path class="c4-arrow" d="M 556 154 L 688 154" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="622" y="142" text-anchor="middle">3. ZRANGE 0 9 REV</text>',
      '<path class="c4-arrow is-dashed" d="M 688 184 L 556 184" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="622" y="204" text-anchor="middle">4. Ordered top 10</text>',
      "</svg>"
    ].join("");

    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "c4-redis-ranking-dynamic";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span><span>Ranking update (ZADD) and ordered top-10 read (ZRANGE ... REV) on Redis</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function connect(root, row) {
    if (row !== 29 || !root) return;
    const walk = root.querySelector("#walkthrough");
    if (walk && !walk.querySelector('[data-skill-diagram="c4-redis-memcached-containers"]')) {
      walk.append(c4ContainerDiagram(), featuresTable(), c4DynamicRankingDiagram());
    }
  }

  globalThis.RedisMemcachedDiagram = { connect };
})();

/* Skill 27: UML state machine for one cache key and per-policy step table (no C4; internal cache policy). */
(() => {
  const esc = v => String(v).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function arrowDefs(prefix) {
    return '<defs><marker id="' + prefix + '-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
  }

  function stateBox(x, y, w, h, kind, title, lines) {
    return '<g>' +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="14"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="14"/>' +
      '<text class="c4-name" x="' + (x + w / 2) + '" y="' + (y + 24) + '" text-anchor="middle">' + esc(title) + '</text>' +
      '<line x1="' + (x + 8) + '" y1="' + (y + 33) + '" x2="' + (x + w - 8) + '" y2="' + (y + 33) + '" stroke="var(--ink)" stroke-width="1.5"/>' +
      lines.map((l, i) => '<text class="c4-desc" x="' + (x + w / 2) + '" y="' + (y + 52 + i * 16) + '" text-anchor="middle">' + esc(l) + '</text>').join("") +
    '</g>';
  }

  function umlStateMachineDiagram() {
    const p = "ev27-sm";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 320" role="img" aria-label="UML state machine diagram for one cache key transitioning from Cached to Accessed, then Evicted under memory pressure or Expired by TTL">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="320"/>',

      // Initial pseudo-state
      '<circle cx="44" cy="146" r="11" fill="var(--ink)"/>',
      '<path class="c4-arrow" d="M 55 146 L 116 146" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="85" y="134" text-anchor="middle">SET</text>',

      // Cached
      stateBox(120, 96, 184, 100, "api", "Cached", [
        "Stored in slot",
        "Optional TTL set",
        "(e.g. 10 s)"
      ]),

      // Self-loop / Accessed
      stateBox(372, 96, 212, 100, "client", "Accessed (Hit)", [
        "LRU: move to newest",
        "LFU: counter +1",
        "(Redis LFU decays)"
      ]),

      '<path class="c4-arrow" d="M 304 128 L 368 128" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="336" y="116" text-anchor="middle">GET</text>',
      '<path class="c4-arrow is-dashed" d="M 368 164 L 304 164" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="336" y="184" text-anchor="middle">stays</text>',

      // Evicted (capacity pressure)
      stateBox(672, 26, 264, 104, "dns", "Evicted", [
        "Triggered by maxmemory",
        "LRU: sampled (5 keys)",
        "LFU: lowest counter"
      ]),

      // Expired (TTL)
      stateBox(672, 186, 264, 104, "balancer", "Expired (TTL)", [
        "Triggered by clock > TTL",
        "Runs even with free slots",
        "(Memcached 0 = no expiry)"
      ]),

      '<path class="c4-arrow" d="M 584 122 L 668 82" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="626" y="84" text-anchor="middle">full</text>',
      '<path class="c4-arrow" d="M 584 172 L 668 228" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="626" y="216" text-anchor="middle">t &gt; TTL</text>',
      "</svg>"
    ].join("");

    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "uml-eviction-state-machine";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">UML State Machine</span><span>Lifecycle of one cache key: cached, accessed, evicted under pressure, or expired by TTL</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function renderTraceTableHtml(trace) {
    const metaHeader = trace.policy === "lru" ? "Recency (newest > oldest)" : trace.policy === "lfu" ? "Access counts" : "Clock / TTL";
    return '<table class="lesson-table" style="width:100%;border-collapse:collapse;font-size:.92rem">' +
      '<thead><tr>' +
        '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Step</th>' +
        '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Access</th>' +
        '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Slot 1</th>' +
        '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Slot 2</th>' +
        '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">' + esc(metaHeader) + '</th>' +
        '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Evicted / expired</th>' +
      '</tr></thead><tbody>' +
      trace.rows.map(r =>
        '<tr>' +
          '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + r.step + '</td>' +
          '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)"><strong>' + esc(r.access) + '</strong></td>' +
          '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + esc(r.slot1) + '</td>' +
          '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + esc(r.slot2) + '</td>' +
          '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + esc(r.meta) + '</td>' +
          '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + esc(r.evicted) + '</td>' +
        '</tr>'
      ).join("") +
      '</tbody></table>';
  }

  function walkthroughTables() {
    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "eviction-policy-table";
    const lruTrace = globalThis.evictionTrace("lru", "aaabc", 5, 11);
    const lfuTrace = globalThis.evictionTrace("lfu", "aaabc", 5, 11);
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span><span>LRU vs LFU on sequence A, A, A, B, C (capacity 2)</span></figcaption>' +
      '<div class="sd-scroll" style="padding:.6rem">' +
        '<p class="meta" style="margin:0 0 .4rem"><strong>LRU</strong> — evicts A when C arrives:</p>' +
        renderTraceTableHtml(lruTrace) +
        '<p class="meta" style="margin:.8rem 0 .4rem"><strong>LFU</strong> — evicts B when C arrives:</p>' +
        renderTraceTableHtml(lfuTrace) +
      '</div>';
    return fig;
  }

  function connect(root, row) {
    if (row !== 27 || !root) return;
    const walk = root.querySelector("#walkthrough");
    if (walk && !walk.querySelector('[data-skill-diagram="uml-eviction-state-machine"]')) {
      walk.append(umlStateMachineDiagram(), walkthroughTables());
    }
  }

  globalThis.CacheEvictionDiagram = { connect, renderTraceTableHtml };
})();

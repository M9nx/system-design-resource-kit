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
      '<text class="c4-desc" x="730" y="274">DB read; cold cache restarts</text>',
      '<text class="c4-desc" x="730" y="292">trigger the exact same herd.</text>',
      '<text class="sd-note" x="22" y="352">Single-flight lock: one miss takes the lock and reads the DB while the remaining 99 wait and read the refilled key.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-stampede-singleflight"><figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span> Single-flight lock: 1 winner reads the DB while 99 wait</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function connect(root, row) {
    if (row !== 31 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", c4StampedeDiagram());
    }
  }

  globalThis.CacheStampedeSim = { connect };
})();

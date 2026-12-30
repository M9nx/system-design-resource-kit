/* Skill 10: Quantity flow chart and live unit-labelled estimation table (diagram/table only, no animation). */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const fmt = (n, d = 2) => new Intl.NumberFormat("en", { maximumFractionDigits: d }).format(n);

  function arrowDefs(prefix) {
    return '<defs><marker id="' + prefix + '-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
  }

  function qtyBox(x, y, w, h, kind, title, sub, val) {
    return '<g>' +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<text class="c4-name" x="' + (x + 10) + '" y="' + (y + 24) + '">' + esc(title) + "</text>" +
      '<text class="c4-type" x="' + (x + 10) + '" y="' + (y + 42) + '">' + esc(sub) + "</text>" +
      '<text class="c4-desc" x="' + (x + 10) + '" y="' + (y + 64) + '">' + esc(val) + "</text>" +
    "</g>";
  }

  function quantityFlowDiagram() {
    const p = "est10-flow";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 330" role="img" aria-label="Flow chart of back-of-the-envelope arithmetic chain from daily active users to peak requests per second, bandwidth in MB/s and Mbps, and 30-day raw storage">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="330"/>',

      // Top chain: Traffic & Bandwidth
      qtyBox(16, 30, 152, 82, "client", "120,000 DAU", "[Users / day]", "Not concurrent"),
      '<path class="c4-arrow" d="M 168 71 L 204 71" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="186" y="61" text-anchor="middle">x12</text>',

      qtyBox(208, 30, 156, 82, "api", "1,440,000", "[Reads / day]", "Daily volume"),
      '<path class="c4-arrow" d="M 364 71 L 404 71" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="384" y="61" text-anchor="middle">/86.4k</text>',

      qtyBox(408, 30, 148, 82, "api", "~16.7 /s", "[Average RPS]", "86,400 s / day"),
      '<path class="c4-arrow" d="M 556 71 L 592 71" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="574" y="61" text-anchor="middle">x4</text>',

      qtyBox(596, 30, 144, 82, "dns", "~66.7 /s", "[Peak RPS]", "Size for peak"),
      '<path class="c4-arrow" d="M 740 71 L 776 71" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="758" y="61" text-anchor="middle">x40KB</text>',

      qtyBox(780, 22, 164, 98, "inventory", "2.67 MB/s", "[21.33 Mbps]", "MB/s x 8 = Mbps"),

      // Bottom chain: 30-day storage
      '<path class="c4-arrow is-dashed" d="M 92 112 L 92 198 L 204 198" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="148" y="188" text-anchor="middle">1 / 100 users</text>',
      qtyBox(208, 158, 186, 82, "api", "1,200 / day", "[Uploads / day]", "200 KB each"),
      '<path class="c4-arrow" d="M 394 199 L 444 199" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="419" y="189" text-anchor="middle">x200KB</text>',
      qtyBox(448, 158, 174, 82, "api", "240 MB / day", "[Raw daily]", "Decimal units"),
      '<path class="c4-arrow" d="M 622 199 L 672 199" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="647" y="189" text-anchor="middle">x30 d</text>',
      qtyBox(676, 158, 268, 82, "inventory", "7.2 GB (30 days)", "[Raw storage · decimal]", "Add replicas, indexes & headroom"),

      '<text class="sd-note" x="16" y="298">Keep units explicit at every step: 86,400 s/day, decimal KB/MB/GB (not KiB/MiB), and 1 byte = 8 bits (2.67 MB/s = 21.33 Mbps).</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="flow-estimation-chain"><figcaption class="sd-caption"><span class="sd-kind">Flow Chart</span> Arithmetic chain with explicit units: traffic, bandwidth (MB/s &amp; Mbps) and storage</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function baselineTable() {
    const rows = [
      ["Daily reads", "120,000 DAU, 12 reads/user", "120,000 x 12", "reads / day", "1,440,000"],
      ["Average read rate", "86,400 seconds per day", "1,440,000 / 86,400", "reads / s", "16.67"],
      ["Peak read rate", "4x peak multiplier", "16.67 x 4", "reads / s", "66.67"],
      ["Peak outbound (bytes)", "40 KB mean response (decimal)", "66.67 x 40 KB / 1,000", "MB / s", "2.67 MB/s"],
      ["Peak outbound (bits)", "1 byte = 8 bits (MB/s != Mbps)", "2.67 MB/s x 8", "Mbps", "21.33 Mbps"],
      ["30-day raw storage", "1,200 uploads/day x 200 KB x 30 d", "1,200 x 200 KB x 30 / 1e6", "GB (decimal)", "7.2 GB"]
    ];
    return '<figure class="lb-types" data-skill-diagram="estimation-table">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> Worked estimation breakdown: assumption, formula, unit and result</figcaption>' +
      '<div class="sd-scroll"><table><thead><tr><th scope="col">Quantity</th><th scope="col">Assumption</th><th scope="col">Formula</th><th scope="col">Unit</th><th scope="col">Result</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td>" + esc(r[3]) + "</td><td><strong>" + esc(r[4]) + "</strong></td></tr>").join("") +
      "</tbody></table></div></figure>";
  }

  function connectLiveTable(root) {
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || section.querySelector("[data-estimation-live]")) return;

    const wrap = document.createElement("figure");
    wrap.className = "lb-types";
    wrap.dataset.estimationLive = "";
    wrap.innerHTML = '<figcaption class="sd-caption"><span class="sd-kind">Live Table</span> Recalculated units (including MB/s and Mbps side by side)</figcaption>' +
      '<div class="sd-scroll"><table><thead><tr><th scope="col">Quantity</th><th scope="col">Formula</th><th scope="col">Unit</th><th scope="col">Result</th></tr></thead><tbody data-est-rows></tbody></table></div>';
    output.before(wrap);
    const tbody = wrap.querySelector("[data-est-rows]");

    function sync() {
      const users = Math.max(0, Number(form.elements.namedItem("users")?.valueAsNumber) || 0);
      const reads = Math.max(0, Number(form.elements.namedItem("reads")?.valueAsNumber) || 0);
      const peak = Math.max(1, Number(form.elements.namedItem("peak")?.valueAsNumber) || 1);
      const size = Math.max(0, Number(form.elements.namedItem("size")?.valueAsNumber) || 0);
      const est = globalThis.capacityEstimate
        ? globalThis.capacityEstimate(users, reads, peak, size)
        : { reads: users * reads, average: users * reads / 86400, peak: users * reads / 86400 * peak, outboundMB: users * reads / 86400 * peak * size / 1000, storageGB: users / 100 * 200 * 30 / 1e6 };
      const mbps = est.outboundMB * 8;
      const rows = [
        ["Daily reads", fmt(users, 0) + " x " + fmt(reads, 0), "reads/day", fmt(est.reads, 0)],
        ["Average rate", fmt(est.reads, 0) + " / 86,400", "reads/s", fmt(est.average, 2)],
        ["Peak rate", fmt(est.average, 2) + " x " + fmt(peak, 0), "reads/s", fmt(est.peak, 2)],
        ["Outbound bandwidth (bytes)", fmt(est.peak, 2) + " x " + fmt(size, 0) + " KB", "MB/s (decimal)", fmt(est.outboundMB, 2) + " MB/s"],
        ["Outbound bandwidth (bits)", fmt(est.outboundMB, 2) + " MB/s x 8", "Mbps", fmt(mbps, 2) + " Mbps"],
        ["30-day raw storage", fmt(users / 100, 1) + " uploads/d x 200 KB x 30", "GB (decimal)", fmt(est.storageGB, 2) + " GB"]
      ];
      tbody.innerHTML = rows.map(r => '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td><strong>" + esc(r[3]) + "</strong></td></tr>").join("");
    }

    form.addEventListener("input", sync);
    // Reset lab (form.reset) fires no input event; recalculate the live unit table from the defaults.
    function restoreDefaults() {
      sync();
    }
    function afterResetClick(event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest("[data-lesson-lab-reset]")) return;
      restoreDefaults();
      queueMicrotask(restoreDefaults);
      requestAnimationFrame(restoreDefaults);
    }
    section.addEventListener("click", afterResetClick);
    sync();
  }

  function connect(root, row) {
    if (row !== 10 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", baselineTable() + quantityFlowDiagram());
    }
    connectLiveTable(root);
  }

  globalThis.EstimationDiagram = { connect };
})();

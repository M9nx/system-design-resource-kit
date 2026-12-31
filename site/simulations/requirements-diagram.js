/* Skill 11: Requirements table, UML activity grading diagram and static grader check (no moving-dot simulation). */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const fmt = n => new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(n);

  function arrowDefs(prefix) {
    return '<defs><marker id="' + prefix + '-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
  }

  function actBox(x, y, w, h, kind, title, sub, line) {
    return '<g>' +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="12"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12"/>' +
      '<text class="c4-name" x="' + (x + 12) + '" y="' + (y + 25) + '">' + esc(title) + "</text>" +
      '<text class="c4-type" x="' + (x + 12) + '" y="' + (y + 43) + '">' + esc(sub) + "</text>" +
      '<text class="c4-desc" x="' + (x + 12) + '" y="' + (y + 64) + '">' + esc(line) + "</text>" +
    "</g>";
  }

  function requirementsTable() {
    const rows = [
      ["Functional", "Signed-in reader saves a book", "Save returns success & book appears in wishlist", "Pass / Fail", "Per eligible save"],
      ["Functional", "Idempotent repeat save", "Saving the same book twice keeps one entry", "1 entry only", "Per repeat save"],
      ["Non-functional (SLO)", "Save availability", "Successful eligible saves / all eligible saves", ">= 99%", "Rolling 30 days"],
      ["Non-functional (SLO)", "Save latency (tail)", "Successful saves <= 300 ms / all eligible saves", ">= 95%", "Rolling 30 days (not mean only)"],
      ["Constraint / Distinction", "Budget, region, or mandated tech", "Explicit limit; 'Use PostgreSQL' is a design choice unless required", "Boundary", "SLA adds consequences to an SLO"]
    ];
    return '<figure class="lb-types" data-skill-diagram="requirements-table">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> Wishlist requirements: behaviour, testable check, target and window</figcaption>' +
      '<div class="sd-scroll"><table><thead><tr><th scope="col">Category</th><th scope="col">Behaviour / Quality</th><th scope="col">Testable check</th><th scope="col">Target</th><th scope="col">Window / Scope</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td><strong>" + esc(r[3]) + "</strong></td><td>" + esc(r[4]) + "</td></tr>").join("") +
      "</tbody></table></div></figure>";
  }

  function activityDiagram() {
    const p = "req11-act";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 322" role="img" aria-label="UML activity diagram showing the grading steps: define eligible attempts, run functional checks, sample attempts, compute SLIs, and grade against SLOs">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="322"/>',

      '<circle cx="30" cy="112" r="10" fill="#18181b"/>',
      '<path class="c4-arrow" d="M 40 112 L 66 112" marker-end="url(#' + p + '-arr)"/>',

      actBox(70, 64, 184, 96, "client", "1. Define Scope", "[Eligible attempts]", "Exclude invalid auth"),
      '<path class="c4-arrow" d="M 254 112 L 284 112" marker-end="url(#' + p + '-arr)"/>',

      actBox(288, 64, 194, 96, "api", "2. Functional Check", "[Save & no-dupe]", "Repeat save => 1 row"),
      '<path class="c4-arrow" d="M 482 112 L 512 112" marker-end="url(#' + p + '-arr)"/>',

      actBox(516, 64, 186, 96, "dns", "3. Sample Window", "[500 attempts / 30d]", "490 ok, 480 <= 300ms"),
      '<path class="c4-arrow" d="M 702 112 L 732 112" marker-end="url(#' + p + '-arr)"/>',

      actBox(736, 64, 206, 96, "inventory", "4. Grade SLIs/SLOs", "[98% < 99% FAIL]", "96% >= 95% PASS"),

      '<text class="sd-note" x="20" y="216">&quot;Feel fast&quot; is a vague quality wish, not a functional requirement.</text>',
      '<text class="sd-note" x="20" y="238">An SLO always names eligible requests, a window, and an aggregation.</text>',
      '<text class="sd-note" x="20" y="270">A passing latency SLI (96% >= 95%) still fails release readiness if availability (98% < 99%)</text>',
      '<text class="sd-note" x="20" y="292">or a functional check (no duplicates) fails.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="uml-requirements-activity"><figcaption class="sd-caption"><span class="sd-kind">UML Activity</span> Grading workflow: define eligible attempts, verify behaviour, sample and grade</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function connectGrader(root) {
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || section.querySelector("[data-req-grader]")) return;

    const wrap = document.createElement("div");
    wrap.className = "placement-sim";
    wrap.dataset.reqGrader = "";
    wrap.innerHTML = '<div class="placement-options" role="group" aria-label="Functional duplicate check">' +
        '<label class="placement-internal"><input type="checkbox" data-req-dupe> Inject duplicate save (functional bug: saving twice creates 2 entries)</label>' +
      "</div>" +
      '<dl class="fs-counters" data-req-summary>' +
        '<div><dt>Functional check</dt><dd data-req-func>Passed (1 entry)</dd></div>' +
        '<div><dt>Availability SLO</dt><dd data-req-avail>98% (Missed)</dd></div>' +
        '<div><dt>Latency SLO (<= 300ms)</dt><dd data-req-lat>96% (Passed)</dd></div>' +
        '<div><dt>Overall release verdict</dt><dd data-req-verdict>Failed</dd></div>' +
      "</dl>";
    output.before(wrap);

    const dupeChk = wrap.querySelector("[data-req-dupe]");
    const funcEl = wrap.querySelector("[data-req-func]");
    const availEl = wrap.querySelector("[data-req-avail]");
    const latEl = wrap.querySelector("[data-req-lat]");
    const verdictEl = wrap.querySelector("[data-req-verdict]");

    function sync() {
      const total = Math.max(1, Number(form.elements.namedItem("total")?.valueAsNumber) || 500);
      const succeeded = Math.max(0, Number(form.elements.namedItem("succeeded")?.valueAsNumber) || 0);
      const fast = Math.max(0, Number(form.elements.namedItem("fast")?.valueAsNumber) || 0);
      const successTargetRaw = Number(form.elements.namedItem("successTarget")?.valueAsNumber);
      const successTarget = Number.isFinite(successTargetRaw) ? successTargetRaw : 99;
      const fastTargetRaw = Number(form.elements.namedItem("fastTarget")?.valueAsNumber);
      const fastTarget = Number.isFinite(fastTargetRaw) ? fastTargetRaw : 95;
      const res = globalThis.requirementsOutcome
        ? globalThis.requirementsOutcome(total, succeeded, fast, successTarget, fastTarget)
        : (fast > succeeded || succeeded > total ? null : {
            successfulPercent: succeeded * 100 / total,
            fastPercent: fast * 100 / total,
            successPass: succeeded * 100 / total >= successTarget,
            fastPass: fast * 100 / total >= fastTarget
          });
      const dupe = Boolean(dupeChk.checked);
      funcEl.textContent = dupe ? "Failed (duplicate entry)" : "Passed (1 entry)";
      if (!res) {
        availEl.textContent = "Invalid counts";
        latEl.textContent = "Invalid counts";
        verdictEl.textContent = "Fix inputs";
        return;
      }
      availEl.textContent = fmt(res.successfulPercent) + "% (" + (res.successPass ? "Passed" : "Missed") + ")";
      latEl.textContent = fmt(res.fastPercent) + "% (" + (res.fastPass ? "Passed" : "Missed") + ")";
      const allPass = !dupe && res.successPass && res.fastPass;
      verdictEl.textContent = allPass
        ? "Passed all checks"
        : dupe && res.successPass && res.fastPass
          ? "Failed (functional bug)"
          : "Failed";
    }

    dupeChk.addEventListener("change", sync);
    form.addEventListener("input", sync);
    // Reset lab restores the form but not the extra duplicate-save checkbox; clear it and regrade.
    function restoreDefaults() {
      dupeChk.checked = false;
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
    if (row !== 11 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", requirementsTable() + activityDiagram());
    }
    connectGrader(root);
  }

  globalThis.RequirementsDiagram = { connect };
})();

/* Skill 25: C4 Deployment (before and after Server A fails) and two-lane UML sequence (sticky vs shared store). */
(() => {
  const esc = v => String(v).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function arrowDefs(prefix) {
    return '<defs><marker id="' + prefix + '-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
  }

  function c4Box(x, y, w, h, kind, title, sub, lines) {
    return '<g>' +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5"/>' +
      '<text class="c4-name" x="' + (x + 10) + '" y="' + (y + 22) + '">' + esc(title) + "</text>" +
      '<text class="c4-type" x="' + (x + 10) + '" y="' + (y + 38) + '">' + esc(sub) + "</text>" +
      lines.map((line, i) => '<text class="c4-desc" x="' + (x + 10) + '" y="' + (y + 56 + i * 15) + '">' + esc(line) + "</text>").join("") +
    "</g>";
  }

  function c4DeploymentDiagram() {
    const p = "st25-dep";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 390" role="img" aria-label="C4 Deployment diagram showing before and after Server A fails across Browser, Load Balancer, App A, App B, and Shared Session Store">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="390"/>',

      // Left panel: Before A fails
      '<rect class="c4-deploy" x="14" y="18" width="456" height="354" rx="8"/>',
      '<text class="c4-deploy-title" x="28" y="42">Before Server A fails</text>',
      '<text class="c4-type" x="28" y="58">[Browser -> LB -> App A]</text>',
      c4Box(28, 76, 134, 86, "client", "Browser", "[Client]", ["Holds cookie", "Cart C7"]),
      c4Box(190, 76, 132, 86, "balancer", "LB", "[Infra Node]", ["Routes to A", "ALB default: off"]),
      c4Box(28, 198, 184, 78, "api", "App A", "[Node: Healthy]", ["Sticky: C7 in RAM", "Shared: writes C7"]),
      c4Box(242, 198, 210, 78, "inventory", "App B", "[Node: Healthy]", ["Idle for this user", "Can read shared C7"]),
      c4Box(98, 296, 286, 62, "dns", "Shared Session Store", "[Redis / Memcached]", ["Shared mode stores C7 (5 ms read)"]),
      '<path class="c4-arrow" d="M 162 118 L 186 118" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 224 162 L 154 194" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow is-dashed" d="M 150 276 L 194 294" marker-end="url(#' + p + '-arr)"/>',

      // Right panel: After A fails
      '<rect class="c4-deploy" x="490" y="18" width="456" height="354" rx="8"/>',
      '<text class="c4-deploy-title" x="504" y="42">After Server A fails</text>',
      '<text class="c4-type" x="504" y="58">[LB routes next request to App B]</text>',
      c4Box(504, 76, 134, 86, "client", "Browser", "[Client]", ["Sends cookie", "Needs C7"]),
      c4Box(666, 76, 132, 86, "balancer", "LB", "[Infra Node]", ["A unhealthy", "Picks App B"]),
      c4Box(504, 198, 184, 78, "dns", "App A (FAILED)", "[Node: Down]", ["Local RAM gone", "Sticky C7 lost!"]),
      c4Box(718, 198, 210, 78, "inventory", "App B", "[Node: Healthy]", ["Sticky: no cart", "Shared: reads C7"]),
      c4Box(574, 296, 286, 62, "api", "Shared Session Store", "[Redis / Memcached]", ["Cart C7 intact -> App B loads it"]),
      '<path class="c4-arrow" d="M 638 118 L 662 118" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 756 162 L 800 194" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 800 276 L 760 294" marker-end="url(#' + p + '-arr)"/>',
      "</svg>"
    ].join("");

    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "c4-sticky-deployment";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">C4 Deployment</span><span>Before and after Server A fails: local RAM vs shared session store</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function connect(root, row) {
    if (row !== 25 || !root) return;
    const walk = root.querySelector("#walkthrough");
    if (walk && !walk.querySelector('[data-skill-diagram="c4-sticky-deployment"]')) {
      walk.append(c4DeploymentDiagram());
    }
  }

  globalThis.StickySessionsDiagram = { connect };
})();

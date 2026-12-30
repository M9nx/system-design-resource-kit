/* Skill 12: C4 Deployment, C4 Dynamic checkout failure path and FlowSim for single points of failure. */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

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

  function deploymentDiagram() {
    const p = "sp12-dep";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 470" role="img" aria-label="C4 Deployment diagram comparing shared single-zone entry and database against an independent Multi-AZ design with ALB across both zones and a standby database in Zone B">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="470"/>',

      // Left half: Shared design (SPOFs)
      '<text class="c4-deploy-title" x="20" y="30">Shared design (entry &amp; DB are SPOFs)</text>',
      '<rect class="c4-deploy" x="20" y="42" width="430" height="178" rx="6"/>',
      '<text class="c4-type" x="32" y="62">[Zone A — single entry + primary DB]</text>',
      c4Box(32, 74, 122, 126, "balancer", "Entry A", "[SPOF]", ["Only entry", "in Zone A"]),
      c4Box(172, 74, 122, 126, "api", "API A", "[250 req/s]", ["Zone A"]),
      c4Box(312, 74, 126, 126, "inventory", "DB Primary", "[SPOF]", ["Single DB", "no standby"]),
      '<path class="c4-arrow" d="M 154 136 L 170 136" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 294 136 L 310 136" marker-end="url(#' + p + '-arr)"/>',

      '<rect class="c4-deploy" x="20" y="236" width="430" height="176" rx="6"/>',
      '<text class="c4-type" x="32" y="256">[Zone B — API B only; depends on Zone A]</text>',
      c4Box(172, 274, 140, 118, "api", "API B", "[250 req/s]", ["Sits idle if", "Entry A or DB fails"]),
      '<path class="c4-arrow is-dashed" d="M 94 200 L 170 330" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow is-dashed" d="M 312 330 L 372 202" marker-end="url(#' + p + '-arr)"/>',

      // Right half: Independent Multi-AZ design
      '<text class="c4-deploy-title" x="492" y="30">Independent Multi-AZ design</text>',
      // Multi-AZ ALB spans both zones!
      c4Box(492, 42, 448, 62, "balancer", "Multi-AZ Load Balancer (spans Zone A & Zone B)", "[ALB requires >= 2 AZs · never drawn inside one zone]", []),

      '<rect class="c4-deploy" x="492" y="122" width="448" height="136" rx="6"/>',
      '<text class="c4-type" x="504" y="142">[Zone A]</text>',
      c4Box(504, 152, 116, 92, "balancer", "Entry A", "[AZ node]", ["Zone A"]),
      c4Box(636, 152, 130, 92, "api", "API A", "[250 req/s]", ["Stateless"]),
      c4Box(782, 152, 146, 92, "inventory", "DB Primary", "[Active]", ["Replicates -> B"]),
      '<path class="c4-arrow" d="M 620 198 L 634 198" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow" d="M 766 198 L 780 198" marker-end="url(#' + p + '-arr)"/>',

      '<rect class="c4-deploy" x="492" y="274" width="448" height="138" rx="6"/>',
      '<text class="c4-type" x="504" y="294">[Zone B — survives Zone A loss at 250/s]</text>',
      c4Box(504, 304, 116, 94, "balancer", "Entry B", "[AZ node]", ["Zone B"]),
      c4Box(636, 304, 130, 94, "api", "API B", "[250 req/s]", ["Below 400 peak"]),
      c4Box(782, 304, 146, 94, "dns", "DB Standby", "[Multi-AZ]", ["Not a read replica", "Promotes on fail"]),
      '<path class="c4-arrow" d="M 620 350 L 634 350" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow is-dashed" d="M 766 350 L 780 350" marker-end="url(#' + p + '-arr)"/>',
      '<path class="c4-arrow is-dashed" d="M 855 244 L 855 302" marker-end="url(#' + p + '-arr)"/>',

      '<text class="sd-note" x="20" y="446">RDS Multi-AZ standby cannot serve reads. Failover takes time, promotion must prevent two primaries, and Zone B alone serves 250/s (&lt; 400/s peak).</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-spof-deployment"><figcaption class="sd-caption"><span class="sd-kind">C4 Deployment</span> Shared SPOF topology vs Independent Multi-AZ deployment</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function dynamicCheckoutDiagram() {
    const p = "sp12-dyn";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 350" role="img" aria-label="C4 Dynamic diagram comparing a healthy checkout path with a failed database path where both API servers sit idle">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="350"/>',

      // Row 1: Healthy checkout
      '<text class="c4-deploy-title" x="24" y="34">Healthy checkout path (4 steps)</text>',
      c4Box(24, 48, 166, 92, "client", "Client", "[Checkout]", ["1. POST /order"]),
      '<path class="c4-arrow" d="M 190 94 L 254 94" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="222" y="84" text-anchor="middle">1</text>',
      c4Box(258, 48, 166, 92, "balancer", "Traffic Entry", "[LB]", ["2. Route to API"]),
      '<path class="c4-arrow" d="M 424 94 L 488 94" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="456" y="84" text-anchor="middle">2</text>',
      c4Box(492, 48, 186, 92, "api", "API A / API B", "[500 req/s]", ["3. Write order"]),
      '<path class="c4-arrow" d="M 678 94 L 742 94" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="710" y="84" text-anchor="middle">3</text>',
      c4Box(746, 48, 190, 92, "inventory", "DB Primary", "[Commits]", ["4. Ack -> Client"]),

      // Row 2: DB primary failed
      '<text class="c4-deploy-title" x="24" y="186">When DB Primary fails (shared design)</text>',
      c4Box(24, 200, 166, 96, "client", "Client", "[Checkout]", ["503 Unavailable", "0 req/s served"]),
      '<path class="c4-arrow" d="M 190 248 L 254 248" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="222" y="238" text-anchor="middle">1</text>',
      c4Box(258, 200, 166, 96, "balancer", "Traffic Entry", "[Healthy]", ["Forwards to API"]),
      '<path class="c4-arrow" d="M 424 248 L 488 248" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="456" y="238" text-anchor="middle">2</text>',
      c4Box(492, 200, 186, 96, "api", "API A & API B", "[Both running]", ["Both sit idle:", "cannot commit"]),
      '<path class="c4-arrow is-dashed" d="M 678 248 L 742 248" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="710" y="238" text-anchor="middle">X</text>',
      c4Box(746, 200, 190, 96, "dns", "DB Primary FAILED", "[SPOF]", ["No standby to", "promote"]),

      '<text class="sd-note" x="24" y="330">Two API servers are not enough if one database primary or one traffic entry sits on every checkout path.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-spof-dynamic"><figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span> Numbered checkout path: healthy vs single database failure</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function connect(root, row) {
    if (row !== 12 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", deploymentDiagram() + dynamicCheckoutDiagram());
    }
  }

  globalThis.SpofSim = { connect };
})();

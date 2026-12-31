/* Skill 22: C4 Deployment diagram, C4 Dynamic 4-request diagram, and live active-connections table. */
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

  function c4DeploymentDiagram() {
    const p = "lb22-dep";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 350" role="img" aria-label="C4 Deployment diagram showing Client, Load Balancer infrastructure node, and backend Servers A and B">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="350"/>',
      c4Box(18, 112, 184, 116, "client", "Client", "[Device / Browser]", [
        "Sends 4 short HTTP",
        "requests (20 ms each)",
        "Key: user=7 or user=8"
      ]),
      '<rect class="c4-deploy" x="236" y="24" width="706" height="296" rx="8"/>',
      '<text class="c4-deploy-title" x="252" y="50">Deployment Environment: Backend Cluster</text>',
      '<text class="c4-type" x="252" y="68">[Infrastructure nodes — C4 Deployment level includes load balancers]</text>',
      c4Box(256, 112, 232, 126, "balancer", "Load Balancer", "[Infrastructure Node]", [
        "NGINX / Envoy / HAProxy",
        "Per-request HTTP routing",
        "RR, least_conn, hash, WRR"
      ]),
      c4Box(568, 86, 352, 98, "api", "Server A", "[Deployment Node: App Host]", [
        "Starts with 2 long connections (5 s)",
        "Weighted example: weight=3"
      ]),
      c4Box(568, 202, 352, 98, "inventory", "Server B", "[Deployment Node: App Host]", [
        "Starts with 0 active connections",
        "Weighted example: weight=1 (C: 1)"
      ]),
      '<path class="c4-arrow" d="M 202 170 L 252 170" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="227" y="158" text-anchor="middle">HTTP</text>',
      '<path class="c4-arrow" d="M 488 156 L 564 134" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="526" y="132" text-anchor="middle">Route</text>',
      '<path class="c4-arrow" d="M 488 184 L 564 248" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="526" y="232" text-anchor="middle">Route</text>',
      "</svg>"
    ].join("");

    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "c4-lb-algorithms-deployment";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">C4 Deployment</span><span>Client, load balancer infrastructure node, and servers A and B</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function c4DynamicDiagram() {
    const p = "lb22-dyn";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 320" role="img" aria-label="C4 Dynamic diagram showing 4 numbered HTTP requests routed A, B, A, B under round robin">',
      arrowDefs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="320"/>',
      c4Box(24, 96, 224, 124, "balancer", "Load Balancer", "[Round robin · default]", [
        "Rotates per HTTP request",
        "Ignores A's 2 long",
        "5 s connections"
      ]),
      c4Box(656, 34, 280, 110, "api", "Server A", "[Starts: 2 active]", [
        "Receives #1 and #3",
        "Reaches 4 active connections"
      ]),
      c4Box(656, 176, 280, 110, "inventory", "Server B", "[Starts: 0 active]", [
        "Receives #2 and #4",
        "Reaches 2 active connections"
      ]),
      '<path class="c4-arrow" d="M 248 122 L 652 70" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="450" y="84" text-anchor="middle">1. Request #1 -> A (A=3, B=0)</text>',
      '<path class="c4-arrow" d="M 248 148 L 652 108" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="450" y="138" text-anchor="middle">3. Request #3 -> A (A=4, B=1)</text>',
      '<path class="c4-arrow" d="M 248 172 L 652 212" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="450" y="186" text-anchor="middle">2. Request #2 -> B (A=3, B=1)</text>',
      '<path class="c4-arrow" d="M 248 198 L 652 250" marker-end="url(#' + p + '-arr)"/>',
      '<text class="c4-arrow-label" x="450" y="244" text-anchor="middle">4. Request #4 -> B (A=4, B=2)</text>',
      "</svg>"
    ].join("");

    const fig = document.createElement("figure");
    fig.className = "sd-figure";
    fig.dataset.skillDiagram = "c4-lb-algorithms-dynamic";
    fig.innerHTML =
      '<figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span><span>4 numbered requests from the load balancer to servers A and B (round robin)</span></figcaption>' +
      '<div class="sd-scroll">' + svg + "</div>";
    return fig;
  }

  function renderTableHtml(plan, algoLabel, addC) {
    return '<table class="lesson-table" style="width:100%;border-collapse:collapse;font-size:.92rem">' +
      '<thead><tr>' +
        '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Request</th>' +
        '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Algorithm</th>' +
        '<th style="text-align:left;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">Chosen server</th>' +
        '<th style="text-align:right;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">A active</th>' +
        '<th style="text-align:right;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">B active</th>' +
        (addC ? '<th style="text-align:right;padding:.45rem .6rem;border-bottom:2px solid var(--ink)">C active</th>' : "") +
      '</tr></thead><tbody>' +
      plan.rows.map(r =>
        '<tr>' +
          '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">#' + r.request + '</td>' +
          '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + esc(algoLabel) + '</td>' +
          '<td style="padding:.4rem .6rem;border-bottom:1px solid var(--ink)"><strong>Server ' + esc(r.chosen) + '</strong></td>' +
          '<td style="text-align:right;padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + r.activeA + '</td>' +
          '<td style="text-align:right;padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + r.activeB + '</td>' +
          (addC ? '<td style="text-align:right;padding:.4rem .6rem;border-bottom:1px solid var(--ink)">' + r.activeC + '</td>' : "") +
        '</tr>'
      ).join("") +
      '</tbody></table>';
  }

  function connect(root, row) {
    if (row !== 22 || !root) return;
    const walk = root.querySelector("#walkthrough");
    if (walk && !walk.querySelector('[data-skill-diagram="c4-lb-algorithms-deployment"]')) {
      walk.append(c4DeploymentDiagram(), c4DynamicDiagram());
    }
  }

  globalThis.LbAlgorithmsDiagram = { connect, renderTableHtml };
})();

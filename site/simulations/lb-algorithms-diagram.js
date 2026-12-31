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

  function connect(root, row) {
    if (row !== 22 || !root) return;
    const walk = root.querySelector("#walkthrough");
    if (walk && !walk.querySelector('[data-skill-diagram="c4-lb-algorithms-deployment"]')) {
      walk.append(c4DeploymentDiagram());
    }
  }

  globalThis.LbAlgorithmsDiagram = { connect };
})();

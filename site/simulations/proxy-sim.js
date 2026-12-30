/**
 * Skill 20 (Proxies: forward, reverse and API gateway): C4 deployment views of the three
 * intermediary roles, a dynamic view of allowed and rejected requests, and a FlowSim lab that
 * routes one request through the chosen intermediary.
 * Uses the skill 20 lab model proxyRoute. Defaults: API gateway, /books/7, policy permits, 80 ms upstream.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const format = value => (globalThis.number?.format ?? String)(value);

  // Same rules as proxyRoute in networking-models.js.
  function proxyRoute(role, path, allowed, originMs) {
    const intermediaryMs = role === "gateway" ? 5 : 2;
    const rejected = role !== "reverse" && !allowed;
    const status = rejected ? (role === "gateway" ? 401 : 403) : 200;
    const destination = role === "forward" ? "Docs server" : path === "covers" ? "Image service" : "Catalog service";
    const upstreamMs = rejected ? null : originMs;
    return { status, destination, intermediaryMs, upstreamMs, totalMs: 10 + intermediaryMs + (upstreamMs ?? 0), rejected };
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const roleRaw = form?.elements.namedItem("role")?.value;
    const role = roleRaw === "forward" || roleRaw === "reverse" ? roleRaw : "gateway";
    const path = form?.elements.namedItem("path")?.value === "covers" ? "covers" : "books";
    const allowedControl = form?.elements.namedItem("allowed");
    const allowed = allowedControl ? !!allowedControl.checked : true;
    const control = form?.elements.namedItem("upstream");
    const value = control?.valueAsNumber;
    const upstream = !Number.isFinite(value) || (control && !control.validity.valid) ? 80 : Math.min(5000, Math.max(1, value));
    return { role, path, allowed, upstream };
  }

  const ROLE = { forward: "Forward proxy", reverse: "Reverse proxy", gateway: "API gateway" };

  // ---------- C4 diagrams ----------

  function box(x, y, w, h, title, type, desc, kind) {
    const cx = x + w / 2;
    return '<rect class="c4-shadow" x="' + (x + 5) + '" y="' + (y + 5) + '" width="' + w + '" height="' + h + '" rx="6"></rect>' +
      '<rect class="c4-box ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"></rect>' +
      '<text class="c4-name" x="' + cx + '" y="' + (y + (desc ? 30 : 36)) + '" text-anchor="middle">' + esc(title) + '</text>' +
      '<text class="c4-type" x="' + cx + '" y="' + (y + (desc ? 50 : 56)) + '" text-anchor="middle">' + esc(type) + '</text>' +
      (desc ? '<text class="c4-desc" x="' + cx + '" y="' + (y + 72) + '" text-anchor="middle">' + esc(desc) + '</text>' : "");
  }

  function arrow(d, m, dashed) {
    return '<path class="c4-arrow' + (dashed ? " is-dashed" : "") + '" d="' + d + '" marker-end="url(#' + m + ')"></path>';
  }

  function label(x, y, text) {
    return '<text class="c4-arrow-label" x="' + x + '" y="' + y + '" text-anchor="middle">' + esc(text) + '</text>';
  }

  function deploymentDiagram() {
    const W = 960, H = 760, m = "l20-arrow";
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    const row = (top, title) => {
      p.push('<rect class="c4-deploy" x="24" y="' + top + '" width="912" height="226" rx="8"></rect>');
      p.push('<text class="c4-deploy-title" x="40" y="' + (top + 26) + '">' + esc(title) + '</text>');
    };

    row(16, "Forward proxy: acts for clients going out");
    p.push('<rect class="l20-inner" x="44" y="56" width="560" height="170" rx="6"></rect>');
    p.push('<text class="l20-inner-label" x="58" y="78">Office network</text>');
    p.push(box(64, 100, 170, 86, "Clients", "[Browsers]", "On the office network", "is-client"));
    p.push(box(390, 100, 190, 86, "Forward proxy", "[Proxy]", "Applies outbound policy", "is-balancer"));
    p.push(box(720, 100, 190, 86, "Docs server", "[Outside site]", "Fixed destination", "is-api"));
    p.push(arrow("M234 143 L390 143", m));
    p.push(label(312, 133, "Outbound request"));
    p.push(arrow("M580 143 L720 143", m));
    p.push(label(650, 133, "If allowed"));

    row(262, "Reverse proxy: acts for services receiving traffic");
    p.push(box(64, 336, 170, 86, "Clients", "[Browsers]", "Use one public entry", "is-client"));
    p.push(box(390, 336, 190, 86, "Reverse proxy", "[Entry]", "Routes by path", "is-balancer"));
    p.push('<rect class="l20-inner" x="690" y="300" width="226" height="176" rx="6"></rect>');
    p.push('<text class="l20-inner-label" x="704" y="320">Bookstore services</text>');
    p.push(box(710, 328, 186, 64, "Catalog service", "[Service]", "", "is-api"));
    p.push(box(710, 404, 186, 64, "Image service", "[Service]", "", "is-inventory"));
    p.push(arrow("M234 379 L390 379", m));
    p.push(label(312, 369, "Request"));
    p.push(arrow("M580 366 L710 360", m));
    p.push(label(646, 346, "/books"));
    p.push(arrow("M580 392 L710 436", m));
    p.push(label(640, 432, "/covers"));

    row(508, "API gateway: a reverse-facing entry with shared policy");
    p.push(box(64, 582, 170, 86, "API clients", "[Apps]", "Call the bookstore API", "is-client"));
    p.push(box(390, 582, 190, 86, "API gateway", "[Entry]", "Checks credentials", "is-balancer"));
    p.push('<rect class="l20-inner" x="690" y="546" width="226" height="176" rx="6"></rect>');
    p.push('<text class="l20-inner-label" x="704" y="566">Bookstore services</text>');
    p.push(box(710, 574, 186, 64, "Catalog service", "[Service]", "", "is-api"));
    p.push(box(710, 650, 186, 64, "Image service", "[Service]", "", "is-inventory"));
    p.push(arrow("M234 625 L390 625", m));
    p.push(label(312, 615, "Request"));
    p.push(arrow("M580 612 L710 606", m));
    p.push(label(646, 592, "/books"));
    p.push(arrow("M580 638 L710 682", m));
    p.push(label(640, 678, "/covers"));

    return '<figure class="sd-figure" data-skill-diagram="l20-deployment">' +
      '<figcaption class="sd-caption"><span class="sd-kind">C4 deployment</span> Forward proxy, reverse proxy and API gateway</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l20d-title l20d-desc">' +
      '<title id="l20d-title">C4 deployment views of a forward proxy, a reverse proxy and an API gateway</title>' +
      '<desc id="l20d-desc">Forward proxy: clients on the office network send an outbound request to the forward proxy, which applies outbound policy and, if allowed, sends it to the docs server. Reverse proxy: clients use one public entry, and the reverse proxy routes by path, /books to the catalog service and /covers to the image service. API gateway: API clients call the gateway, which checks credentials and routes /books to the catalog service and /covers to the image service.</desc>' +
      '<defs><marker id="' + m + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  function dynamicDiagram() {
    const W = 960, H = 560, m = "l20-dyn-arrow";
    const X = { client: 150, proxy: 480, service: 810 };
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    [["client", "Client", "[Browser]", "is-client", 140], ["proxy", "Intermediary", "[Proxy or gateway]", "is-balancer", 190], ["service", "Destination", "[Service]", "is-api", 150]].forEach(([id, t, type, kind, w]) => {
      const x = X[id] - w / 2;
      p.push('<rect class="sd-head-shadow" x="' + (x + 4) + '" y="24" width="' + w + '" height="56" rx="4"></rect>');
      p.push('<rect class="sd-head ' + kind + '" x="' + x + '" y="20" width="' + w + '" height="56" rx="4"></rect>');
      p.push('<text class="sd-head-label" x="' + X[id] + '" y="45" text-anchor="middle">' + t + '</text>');
      p.push('<text class="c4-type" x="' + X[id] + '" y="65" text-anchor="middle">' + type + '</text>');
      p.push('<line class="sd-life" x1="' + X[id] + '" y1="76" x2="' + X[id] + '" y2="510"></line>');
    });
    const msg = (a, b, y, text, dashed, cls) => {
      const dir = X[b] > X[a] ? 1 : -1;
      return '<line class="sd-msg' + (dashed ? " is-reply" : "") + (cls ? " " + cls : "") + '" x1="' + (X[a] + dir * 7) + '" y1="' + y + '" x2="' + (X[b] - dir * 9) + '" y2="' + y + '" marker-end="url(#' + m + ')"></line>' +
        '<text class="sd-msg-label l20-msg" x="' + ((X[a] + X[b]) / 2) + '" y="' + (y - 9) + '" text-anchor="middle">' + esc(text) + '</text>';
    };
    const frame = (y, h, tag, w) => {
      p.push('<rect class="sd-frame" x="40" y="' + y + '" width="880" height="' + h + '" rx="3"></rect>');
      p.push('<path class="sd-frame-tab" d="M40 ' + y + ' h' + w + ' v18 l-10 10 h-' + (w - 10) + ' z"></path>');
      p.push('<text class="sd-frame-label" x="48" y="' + (y + 19) + '">' + tag + '</text>');
    };
    frame(100, 190, "Allowed", 80);
    p.push(msg("client", "proxy", 150, "1. Request"));
    p.push('<rect class="sd-activation" x="' + (X.proxy - 5) + '" y="150" width="10" height="110"></rect>');
    p.push(msg("proxy", "service", 195, "2. Forward to the destination"));
    p.push(msg("service", "proxy", 235, "3. 200 response", true));
    p.push(msg("proxy", "client", 275, "4. 200 response", true));

    frame(310, 190, "Rejected", 90);
    p.push(msg("client", "proxy", 360, "1. Request"));
    p.push('<rect class="sd-activation" x="' + (X.proxy - 5) + '" y="360" width="10" height="100"></rect>');
    p.push('<path class="l20-cross" d="M' + (X.proxy + 30) + ' 392 l16 16 M' + (X.proxy + 46) + ' 392 l-16 16"></path>');
    p.push('<text class="l20-stop" x="' + (X.proxy + 56) + '" y="406">Stopped at the intermediary</text>');
    p.push(msg("proxy", "client", 460, "2. 403 from the forward proxy, or 401 from the gateway", true, "l20-reject"));

    p.push('<text class="sd-note l20-note" x="480" y="536" text-anchor="middle">A rejected request gets its answer from the intermediary, and nothing is sent upstream.</text>');

    return '<figure class="sd-figure" data-skill-diagram="l20-dynamic">' +
      '<figcaption class="sd-caption"><span class="sd-kind">UML sequence</span> Allowed and rejected requests</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l20y-title l20y-desc">' +
      '<title id="l20y-title">Sequence of an allowed request and a rejected request through an intermediary</title>' +
      '<desc id="l20y-desc">Allowed: the client sends a request to the intermediary, the intermediary forwards it to the destination, the destination returns 200, and the intermediary returns 200 to the client. Rejected: the client sends a request, the intermediary stops it, and returns 403 from the forward proxy or 401 from the gateway. Nothing is sent upstream.</desc>' +
      '<defs><marker id="' + m + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- simulation ----------

  function buildGraph(s, r) {
    const forward = s.role === "forward";
    const nodes = [
      { id: "client", column: "client", kind: "client", label: forward ? "Office client" : "Client", detail: forward ? "Opens the docs site" : "Asks for /" + s.path + "/7", width: 180 },
      { id: "proxy", column: "proxy", kind: "balancer", label: ROLE[s.role], width: 190,
        detail: r.rejected ? "Rejected with " + r.status : s.role === "gateway" ? "Credentials accepted" : s.role === "forward" ? "Outbound policy allows" : "Routes by path" }
    ];
    const edges = [{ id: "c-p", from: "client", to: "proxy" }];
    if (forward) {
      nodes.push({ id: "docs", column: "dest", kind: "api", label: "Docs server", detail: r.rejected ? "Not reached" : "Gets the request", width: 180, quiet: r.rejected });
      edges.push({ id: "p-docs", from: "proxy", to: "docs" });
    } else {
      const catalog = r.destination === "Catalog service";
      nodes.push({ id: "catalog", column: "dest", kind: "api", label: "Catalog service", detail: "/books", width: 180, quiet: r.rejected || !catalog });
      nodes.push({ id: "images", column: "dest", kind: "inventory", label: "Image service", detail: "/covers", width: 180, quiet: r.rejected || catalog });
      edges.push({ id: "p-catalog", from: "proxy", to: "catalog" });
      edges.push({ id: "p-images", from: "proxy", to: "images" });
    }
    return {
      columns: [{ id: "client", label: "Client" }, { id: "proxy", label: "Intermediary" }, { id: "dest", label: forward ? "Outside site" : "Services" }],
      nodes, edges
    };
  }

  function resultMarkup(s, r, ran) {
    const pathText = s.role === "forward" ? "the documentation site" : "/" + s.path + "/7";
    let text;
    if (!ran) text = "Press Step to send the request through the " + ROLE[s.role] + ".";
    else if (r.rejected && s.role === "gateway") text = "The API gateway checked the credentials, found them missing or invalid, and returned 401. No upstream call was made.";
    else if (r.rejected) text = "The forward proxy's outbound policy denied the request and returned 403. The docs server was not reached.";
    else text = "The " + ROLE[s.role] + " forwarded the request for " + pathText + " to the " + r.destination.toLowerCase() + ", which returned 200.";
    const policy = s.role === "reverse" ? "The policy switch does not change the reverse proxy in this lab." : "";
    return '<div class="l20-result" data-l20-result>' +
      '<p role="status">' + esc(text) + (policy ? " " + esc(policy) : "") + '</p>' +
      '<dl class="l20-facts">' +
      '<div><dt>Intermediary</dt><dd>' + esc(ROLE[s.role]) + '</dd></div>' +
      '<div><dt>Upstream destination</dt><dd>' + esc(r.upstreamMs === null ? "No upstream call" : r.destination) + '</dd></div>' +
      '<div><dt>HTTP result</dt><dd>' + r.status + '</dd></div>' +
      '<div><dt>Total modeled time</dt><dd>' + format(r.totalMs) + ' ms</dd></div>' +
      '</dl></div>';
  }

  function connect(root, row) {
    if (row !== 20 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", deploymentDiagram() + dynamicDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-l20-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim l20-sim";
    holder.dataset.l20Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Send one request through the chosen intermediary";
    holder.append(heading);
    const mount = document.createElement("div");
    holder.append(mount);
    const panel = document.createElement("div");
    holder.append(panel);
    output.before(holder);

    let settings = readLabSettings(root);
    let ran = false;

    const sim = globalThis.FlowSim.mount(mount, {
      label: "A client sends one request through an intermediary to a destination.",
      ...buildGraph(settings, proxyRoute(settings.role, settings.path, settings.allowed, settings.upstream)),
      route: () => {
        settings = readLabSettings(root);
        const r = proxyRoute(settings.role, settings.path, settings.allowed, settings.upstream);
        ran = true;
        queueMicrotask(refresh);
        const tag = settings.role === "forward" ? "Docs request" : "/" + settings.path + "/7";
        if (r.rejected) return [{ path: ["c-p"], tag, drop: true }];
        const next = settings.role === "forward" ? "p-docs" : r.destination === "Catalog service" ? "p-catalog" : "p-images";
        return [{ path: ["c-p", next], tag }];
      },
      legend: [{ key: "request", label: "Request" }],
      toggleHint: false,
      downLegend: false,
      counters: [
        { id: "proxy", label: "Reached intermediary", nodes: ["proxy"] },
        { id: "dest", label: "Reached destination", nodes: ["docs", "catalog", "images"] }
      ],
      sentLabel: "Requests sent",
      droppedLabel: "Unserved",
      tickLabel: "Request",
      interval: 1600
    });

    function refresh() {
      settings = readLabSettings(root);
      const r = proxyRoute(settings.role, settings.path, settings.allowed, settings.upstream);
      sim.update(buildGraph(settings, r));
      panel.innerHTML = resultMarkup(settings, r, ran);
    }

    const resetRun = () => { ran = false; sim.reset(); queueMicrotask(refresh); };
    const form = section.querySelector("[data-lesson-lab-form]");
    form?.addEventListener("input", resetRun);
    form?.addEventListener("change", resetRun);
    form?.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", resetRun);
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => { ran = false; queueMicrotask(refresh); });
    refresh();
  }

  globalThis.ProxySim = { connect };
})();

/**
 * Skill 21 (Load balancer types and placement): visual lab simulation, C4 Deployment view,
 * C4 Dynamic view and the load balancer types table.
 * Uses the same placementLoad model and rates as the numeric lab:
 * 120 requests/s per API copy, 2 inventory calls per served API request, 200 calls/s per inventory copy.
 * The DNS cache length (4 requests) is a teaching value for this simulation only.
 */
(() => {
  const API_CAP = 120;
  const CALLS_EACH = 2;
  const INVENTORY_CAP = 200;
  const DNS_TTL = 4;
  const names = index => String.fromCharCode(65 + index);
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

  const COLUMNS = [
    { id: "clients", label: "Clients" },
    { id: "public", label: "Public entry" },
    { id: "api", label: "API tier" },
    { id: "internal", label: "Internal entry" },
    { id: "inventory", label: "Inventory tier" }
  ];

  function buildGraph(settings, view) {
    const dns = view.mode === "dns";
    const nodes = [
      { id: "clients", column: "clients", kind: "client", label: "Clients", detail: settings.apiRequests + " requests/s" },
      {
        id: "dns", column: "public", kind: "dns", label: "DNS", quiet: !dns,
        detail: dns ? (view.pinned === null ? "No answer yet" : "API " + names(view.pinned) + " · TTL " + view.ttl) : "Unused"
      },
      { id: "public-lb", column: "public", kind: "balancer", label: "Public LB", detail: dns ? "Bypassed" : "Spreads API calls", quiet: dns }
    ];
    for (let i = 0; i < settings.apiCopies; i += 1) {
      nodes.push({
        id: "api-" + i, column: "api", kind: "api", label: "API " + names(i), toggle: true, showCount: true,
        detail: API_CAP + "/s cap", pinned: dns && view.pinned === i
      });
    }
    nodes.push({
      id: "internal-lb", column: "internal", kind: "balancer", label: "Internal LB",
      detail: view.internalLb ? "Spreads inventory" : "Off: one address", quiet: !view.internalLb
    });
    for (let j = 0; j < settings.inventoryCopies; j += 1) {
      nodes.push({ id: "inv-" + j, column: "inventory", kind: "inventory", label: "Inventory " + names(j), toggle: true, showCount: true, detail: INVENTORY_CAP + "/s cap" });
    }

    const edges = dns ? [
      { id: "c-dns", from: "clients", to: "dns", dashed: true, offset: -12 },
      { id: "dns-c", from: "dns", to: "clients", dashed: true, offset: 12 }
    ] : [
      { id: "c-lb", from: "clients", to: "public-lb" }
    ];
    for (let i = 0; i < settings.apiCopies; i += 1) {
      if (dns) edges.push({ id: "c-api-" + i, from: "clients", to: "api-" + i, kind: "bypass", exit: "bottom" });
      else edges.push({ id: "lb-api-" + i, from: "public-lb", to: "api-" + i });
      if (view.internalLb) {
        edges.push({ id: "api-int-" + i, from: "api-" + i, to: "internal-lb" });
      } else {
        edges.push({ id: "api-inv0-" + i, from: "api-" + i, to: "inv-0", kind: "bypass" });
      }
    }
    if (view.internalLb) {
      for (let j = 0; j < settings.inventoryCopies; j += 1) {
        edges.push({ id: "int-inv-" + j, from: "internal-lb", to: "inv-" + j });
      }
    }
    return { columns: COLUMNS, nodes, edges };
  }

  function upList(prefix, count, down) {
    const list = [];
    for (let i = 0; i < count; i += 1) if (!down.has(prefix + i)) list.push(i);
    return list;
  }

  // Same model as placementLoad, with copies that are out of rotation removed,
  // DNS pinning every request to one API address, and no internal LB sending
  // every inventory call to one inventory address.
  function computeLab(settings, view, down) {
    const dns = view.mode === "dns";
    const apiUp = upList("api-", settings.apiCopies, down);
    const invUp = upList("inv-", settings.inventoryCopies, down);
    let apiCapacity;
    if (dns) apiCapacity = view.pinned !== null && !down.has("api-" + view.pinned) ? API_CAP : 0;
    else apiCapacity = apiUp.length * API_CAP;
    const apiServed = Math.min(settings.apiRequests, apiCapacity);
    const inventoryDemand = apiServed * CALLS_EACH;
    let inventoryCapacity;
    if (view.internalLb) inventoryCapacity = invUp.length * INVENTORY_CAP;
    else inventoryCapacity = down.has("inv-0") ? 0 : INVENTORY_CAP;
    const inventoryServed = Math.min(inventoryDemand, inventoryCapacity);
    return {
      apiUp: apiUp.length,
      invUp: invUp.length,
      apiCapacity,
      apiServed,
      inventoryDemand,
      inventoryCapacity,
      inventoryServed,
      inventoryUnserved: inventoryDemand - inventoryServed
    };
  }

  function statusText(settings, view, down, r) {
    const dns = view.mode === "dns";
    const apiCopiesOut = settings.apiCopies - r.apiUp;
    const invCopiesOut = settings.inventoryCopies - r.invUp;
    const untouched = !dns && view.internalLb && down.size === 0;
    if (untouched) {
      if (r.apiServed < settings.apiRequests) {
        return "The public group serves " + r.apiServed + " of " + settings.apiRequests + " API requests/s. Inventory then sees " + r.inventoryDemand + " calls/s and leaves " + r.inventoryUnserved + " unserved.";
      }
      if (r.inventoryUnserved > 0) {
        return "The public group serves all " + settings.apiRequests + " API requests/s. " + settings.inventoryCopies + " inventory " + (settings.inventoryCopies === 1 ? "copy finishes " : "copies finish ") + r.inventoryServed + " of " + r.inventoryDemand + " calls/s, so " + r.inventoryUnserved + " calls/s are unserved.";
      }
      return "The public group serves all " + settings.apiRequests + " API requests/s. " + settings.inventoryCopies + " inventory " + (settings.inventoryCopies === 1 ? "copy finishes" : "copies finish") + " all " + r.inventoryDemand + " calls/s.";
    }
    const parts = [];
    if (dns) {
      parts.push(view.pinned === null
        ? "DNS routing: the client has no answer yet."
        : "DNS routing sends every request to API " + names(view.pinned) + " until the cached answer expires" + (down.has("api-" + view.pinned) ? ", and API " + names(view.pinned) + " is out of rotation" : "") + ".");
    } else if (apiCopiesOut) {
      parts.push(apiCopiesOut + " API " + (apiCopiesOut === 1 ? "copy is" : "copies are") + " out of rotation, so " + r.apiUp + " of " + settings.apiCopies + " API copies take traffic.");
    }
    parts.push(r.apiServed < settings.apiRequests
      ? "The API tier serves " + r.apiServed + " of " + settings.apiRequests + " API requests/s, so " + (settings.apiRequests - r.apiServed) + " requests/s are unserved."
      : "The API tier serves all " + settings.apiRequests + " API requests/s.");
    const invWhere = view.internalLb
      ? (invCopiesOut ? r.invUp + " of " + settings.inventoryCopies + " inventory copies in rotation" : settings.inventoryCopies + " inventory " + (settings.inventoryCopies === 1 ? "copy" : "copies"))
      : "only Inventory A (internal LB off)";
    parts.push("Inventory sees " + r.inventoryDemand + " calls/s; " + invWhere + " " + ((!view.internalLb || (r.invUp === 1 && !invCopiesOut && settings.inventoryCopies === 1)) ? "finishes " : "finish ") + r.inventoryServed + " of them" + (r.inventoryUnserved ? ", so " + r.inventoryUnserved + " calls/s are unserved." : "."));
    return parts.join(" ");
  }

  function rejectByShare(index, served, total, serveFirst = false) {
    if (served >= total) return false;
    if (served <= 0) return true;
    // DNS mode serves its first resolved request, keeping the same overall share.
    if (serveFirst) return Math.ceil(index * served / total) === Math.ceil((index - 1) * served / total);
    return Math.floor(index * served / total) === Math.floor((index - 1) * served / total);
  }

  function mountPlacement(host, readSettings, view, onChange) {
    const memory = { apiCursor: 0, invCursor: 0, dnsCursor: 0, lookupCursor: 0, servedCursor: 0 };
    let settings = readSettings();
    let down = new Set();

    function refreshDnsDetail() {
      const detail = host.querySelector('[data-fs-node="dns"] [data-fs-detail]');
      if (!detail || view.mode !== "dns") return;
      detail.textContent = view.pinned === null ? "No answer yet" : "API " + names(view.pinned) + " · TTL " + view.ttl;
    }

    function route(tick, state) {
      settings = readSettings();
      down = state.down;
      const dns = view.mode === "dns";
      const routes = [];
      if (dns && view.ttl <= 0 && view.pinned !== null) {
        view.pinned = null;
        view.lookupShown = false;
      }
      if (dns && !view.lookupShown && (view.pinned === null || view.ttl === DNS_TTL)) {
        view.lookupShown = true;
        routes.push({ path: ["c-dns"], kind: "dns" });
        routes.push({ path: ["dns-c"], kind: "dns" });
      }
      if (dns && view.pinned === null) {
        const apiUp = upList("api-", settings.apiCopies, down);
        view.pinned = apiUp.length ? apiUp[memory.dnsCursor++ % apiUp.length] : null;
        view.ttl = DNS_TTL;
        view.lookupShown = false;
        queueMicrotask(() => onChange());
      }
      const r = computeLab(settings, view, down);
      if (dns) view.ttl -= 1;

      const entry = api => dns ? ["c-api-" + api] : ["c-lb", "lb-api-" + api];
      let api = null;
      if (dns) {
        if (view.pinned === null || down.has("api-" + view.pinned) || (settings.apiRequests > 0 && rejectByShare(tick, r.apiServed, settings.apiRequests, true))) {
          routes.push({ path: view.pinned === null ? ["c-dns"] : ["c-api-" + view.pinned], drop: true, delay: 140 });
          refreshDnsDetail();
          return routes;
        }
        api = view.pinned;
      } else {
        const apiUp = upList("api-", settings.apiCopies, down);
        if (!apiUp.length || (settings.apiRequests > 0 && rejectByShare(tick, r.apiServed, settings.apiRequests))) {
          routes.push({ path: ["c-lb"], drop: true });
          return routes;
        }
        api = apiUp[memory.apiCursor % apiUp.length];
        memory.apiCursor += 1;
      }
      const base = entry(api);
      let firstCall = 0;
      const invUp = upList("inv-", settings.inventoryCopies, down);
      for (let call = 0; call < CALLS_EACH; call += 1) {
        memory.lookupCursor += 1;
        let path;
        let targetDown = false;
        if (view.internalLb) {
          if (!invUp.length) {
            path = call === 0 ? base.concat(["api-int-" + api]) : ["api-int-" + api];
            targetDown = true;
          } else {
            const inv = invUp[memory.invCursor % invUp.length];
            memory.invCursor += 1;
            path = call === 0 ? base.concat(["api-int-" + api, "int-inv-" + inv]) : ["api-int-" + api, "int-inv-" + inv];
          }
        } else {
          path = call === 0 ? base.concat(["api-inv0-" + api]) : ["api-inv0-" + api];
          targetDown = down.has("inv-0");
        }
        const over = r.inventoryDemand > 0 && rejectByShare(memory.lookupCursor, r.inventoryServed, r.inventoryDemand);
        const packet = { path, drop: targetDown || over };
        if (call === 0) {
          firstCall = routes.length;
          if (dns) packet.delay = 140;
        } else {
          packet.after = { index: firstCall, node: "api-" + api };
        }
        routes.push(packet);
      }
      refreshDnsDetail();
      return routes;
    }

    const graph = buildGraph(settings, view);
    const sim = globalThis.FlowSim.mount(host, {
      label: "Clients reach the API tier through DNS routing or the public load balancer. Each served API request makes two inventory calls, spread by an internal load balancer when it is on.",
      columns: graph.columns,
      nodes: graph.nodes,
      edges: graph.edges,
      route,
      counters: [
        { id: "api", label: "Routed to API copies", nodes: Array.from({ length: 8 }, (_, i) => "api-" + i) },
        { id: "inv", label: "Routed to inventory", nodes: Array.from({ length: 8 }, (_, i) => "inv-" + i) }
      ],
      sentLabel: "API requests sent",
      droppedLabel: "Dropped packets",
      interval: 1000,
      onToggle: () => {
        down = new Set(sim.down());
        onChange();
      }
    });
    sim.placement = {
      view,
      settings: () => readSettings(),
      down: () => new Set(sim.down()),
      result: () => computeLab(readSettings(), view, new Set(sim.down())),
      resetDns: () => { memory.dnsCursor = 1; },
      redraw: () => {
        const graph = buildGraph(readSettings(), view);
        sim.update(graph);
      }
    };
    return sim;
  }

  // ---------- diagrams ----------

  function dynamicDiagram() {
    const lanes = [
      ["Client", "[Person]", 96, "is-client"],
      ["Public LB", "[Load balancer]", 288, "is-balancer"],
      ["API copy", "[Container]", 480, "is-api"],
      ["Internal LB", "[Load balancer]", 672, "is-balancer"],
      ["Inventory copy", "[Container]", 864, "is-inventory"]
    ];
    const messages = [
      [136, 0, 1, ["1. API request"]],
      [210, 1, 2, ["2. Forward to", "one API copy"]],
      [304, 2, 3, ["3. Inventory call", "(1 of 2)"]],
      [374, 3, 4, ["4. Forward to an", "inventory copy"]],
      [434, 2, 3, ["5. Inventory call", "(2 of 2)"]],
      [506, 3, 4, ["6. Forward to an", "inventory copy"]]
    ];
    const x = i => lanes[i][2];
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="960" height="610"></rect>');

    p.push('<rect class="sd-frame" x="314" y="234" width="630" height="294" rx="3"></rect>');
    p.push('<path class="sd-frame-tab" d="M314 234 h146 v26 h-134 l-12 -12 z"></path>');

    lanes.forEach(([label, type, cx, kind]) => {
      p.push('<line class="sd-life" x1="' + cx + '" y1="84" x2="' + cx + '" y2="542"></line>');
      p.push('<rect class="sd-head-shadow" x="' + (cx - 78) + '" y="22" width="164" height="62" rx="4"></rect>');
      p.push('<rect class="sd-head ' + kind + '" x="' + (cx - 82) + '" y="18" width="164" height="62" rx="4"></rect>');
      p.push('<text class="sd-head-label" x="' + cx + '" y="44" text-anchor="middle">' + label + '</text>');
      p.push('<text class="c4-type" x="' + cx + '" y="66" text-anchor="middle">' + type + '</text>');
    });
    const starts = [118, 136, 210, 304, 374];
    starts.forEach((start, i) => {
      p.push('<rect class="sd-activation ' + lanes[i][3] + '" x="' + (x(i) - 7) + '" y="' + start + '" width="14" height="' + (520 - start) + '"></rect>');
    });
    messages.forEach(([y, from, to, lines]) => {
      p.push('<line class="sd-msg" x1="' + (x(from) + 7) + '" y1="' + y + '" x2="' + (x(to) - 10) + '" y2="' + y + '" marker-end="url(#c4dyn-head)"></line>');
      lines.forEach((line, i) => {
        const ly = y - 11 - (lines.length - 1 - i) * 19;
        p.push('<text class="sd-msg-label" x="' + ((x(from) + x(to)) / 2) + '" y="' + ly + '" text-anchor="middle">' + esc(line) + '</text>');
      });
    });
    p.push('<text class="sd-frame-label" x="324" y="252">loop [2 calls]</text>');
    p.push('<text class="sd-note" x="480" y="570" text-anchor="middle">300 API requests/s reach the API tier. Each served request makes 2 inventory calls, so inventory sees 600 calls/s.</text>');
    p.push('<text class="sd-note" x="480" y="594" text-anchor="middle">The public LB spreads only the API requests. Inventory needs its own spreading.</text>');
    return '<figure class="sd-figure" data-skill-diagram="c4-dynamic">' +
      '<figcaption class="sd-caption"><span class="sd-kind">C4 dynamic</span> One API request and its two inventory calls</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 960 610" role="img" aria-labelledby="c4dyn-title c4dyn-desc">' +
      '<title id="c4dyn-title">C4 dynamic view: a client request goes through the public load balancer to one API copy, which makes two inventory calls through the internal load balancer</title>' +
      '<desc id="c4dyn-desc">1. The client sends an API request to the public load balancer. 2. The public load balancer forwards it to one API copy. 3 and 4. The API copy makes its first inventory call through the internal load balancer. 5 and 6. It makes its second inventory call the same way. 300 API requests per second become 600 inventory calls per second.</desc>' +
      '<defs><marker id="c4dyn-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const read = (key, fallback) => {
      const control = form?.elements.namedItem(key);
      const value = control ? control.valueAsNumber : fallback;
      return Number.isFinite(value) ? value : fallback;
    };
    return {
      apiRequests: read("apiRequests", 300),
      apiCopies: Math.max(1, read("apiCopies", 3)),
      inventoryCopies: Math.max(1, read("inventoryCopies", 1))
    };
  }

  function formatNumber(value) {
    return (globalThis.number?.format ?? String)(value);
  }

  function renderLab(root, settings, view, down) {
    const output = root.querySelector("#simulator [data-lesson-lab-output]");
    const status = root.querySelector("[data-lesson-lab-status]");
    if (!output || !status || output.querySelector(".lesson-chart") === null) return;
    const r = computeLab(settings, view, down);
    const scale = Math.max(settings.apiRequests, r.inventoryDemand, 1);
    const bars = [
      ["API requests served", r.apiServed],
      ["Inventory calls served", r.inventoryServed],
      ["Inventory calls unserved", r.inventoryUnserved]
    ];
    output.querySelectorAll(".lesson-bars li").forEach((li, i) => {
      if (!bars[i]) return;
      li.querySelector(".bar-label b").textContent = formatNumber(bars[i][1]) + " requests/s";
      li.querySelector(".bar-fill").style.setProperty("--bar-size", (bars[i][1] * 100 / scale) + "%");
    });
    const axis = output.querySelectorAll(".lesson-axis span");
    if (axis[1]) axis[1].textContent = formatNumber(scale) + " requests/s";
    const stats = [r.apiCapacity, r.inventoryDemand, r.inventoryCapacity];
    const units = ["requests/s", "calls/s", "calls/s"];
    output.querySelectorAll(".lesson-stats dd").forEach((dd, i) => {
      if (stats[i] !== undefined) dd.textContent = formatNumber(stats[i]) + " " + units[i];
    });
    status.textContent = statusText(settings, view, down, r);
    output.dataset.placementApiCapacity = String(r.apiCapacity);
  }

  function controlsMarkup() {
    return '<div class="placement-options" role="group" aria-label="Placement options">' +
      '<div class="placement-modes" role="group" aria-label="Public entry">' +
        '<button type="button" class="button" data-placement-mode="http" aria-pressed="true">HTTP load balancer</button>' +
        '<button type="button" class="button" data-placement-mode="dns" aria-pressed="false">DNS routing</button>' +
      '</div>' +
      '<label class="placement-internal"><input type="checkbox" data-placement-internal checked> Internal LB in front of inventory</label>' +
    '</div>';
  }

  function connect(root, row) {
    if (row !== 21 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", dynamicDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-placement-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.placementSim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Watch where each request goes";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controlsMarkup());
    const mount = document.createElement("div");
    holder.append(mount);
    output.before(holder);

    const view = { mode: "http", internalLb: true, pinned: null, ttl: 0 };
    const sim = mountPlacement(mount, () => readLabSettings(root), view, () => syncLab());
    const form = section.querySelector("[data-lesson-lab-form]");

    function syncLab() {
      renderLab(root, readLabSettings(root), view, new Set(sim.down()));
    }
    function syncGraph() {
      sim.placement.redraw();
      syncLab();
    }

    holder.querySelectorAll("[data-placement-mode]").forEach(button => {
      button.addEventListener("click", () => {
        view.mode = button.dataset.placementMode;
        view.pinned = null;
        view.ttl = 0;
        view.lookupShown = false;
        if (view.mode === "dns") {
          const up = upList("api-", readLabSettings(root).apiCopies, new Set(sim.down()));
          view.pinned = up.length ? up[0] : null;
          sim.placement.resetDns();
          view.ttl = DNS_TTL;
        }
        holder.querySelectorAll("[data-placement-mode]").forEach(other => other.setAttribute("aria-pressed", other === button ? "true" : "false"));
        sim.reset();
        syncGraph();
        if (!globalThis.FlowSim.reducedMotion()) sim.play();
      });
    });
    holder.querySelector("[data-placement-internal]").addEventListener("change", event => {
      view.internalLb = event.target.checked;
      syncGraph();
    });

    const afterLab = () => queueMicrotask(() => {
      sim.placement.redraw();
      syncLab();
    });
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => queueMicrotask(() => {
      if (view.mode === "dns") {
        const up = upList("api-", readLabSettings(root).apiCopies, new Set(sim.down()));
        view.pinned = up.length ? up[0] : null;
        view.ttl = DNS_TTL;
        view.lookupShown = false;
        sim.placement.resetDns();
        sim.placement.redraw();
      }
      syncLab();
    }));
    form.addEventListener("input", afterLab);
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      view.mode = "http";
      view.internalLb = true;
      view.pinned = null;
      view.ttl = 0;
      holder.querySelectorAll("[data-placement-mode]").forEach(other => other.setAttribute("aria-pressed", other.dataset.placementMode === "http" ? "true" : "false"));
      holder.querySelector("[data-placement-internal]").checked = true;
      sim.reset();
      afterLab();
    });
  }

  globalThis.PlacementSim = { connect };
})();

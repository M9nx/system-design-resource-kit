/**
 * Skill 21 (Load balancer types and placement): visual lab simulation, C4 Deployment view,
 * C4 Dynamic view and the load balancer types table.
 * Uses the same placementLoad model and rates as the numeric lab:
 * 120 requests/s per API copy, 2 inventory calls per served API request, 200 calls/s per inventory copy.
 * The DNS cache length (3 requests per resolver group) is a teaching value for this simulation only.
 */
(() => {
  const API_CAP = 120;
  const CALLS_EACH = 2;
  const INVENTORY_CAP = 200;
  const DNS_TTL = 3;
  const RESOLVERS = 3;
  const num = value => Math.round(value * 100) / 100;

  const DNS_COLUMNS = [
    { id: "clients", label: "Resolver groups", nodeX: 27, nodeWidth: 170 },
    { id: "public", label: "Public entry", nodeX: 234 },
    { id: "api", label: "API tier", nodeX: 421 },
    { id: "internal", label: "Internal entry", nodeX: 608 },
    { id: "inventory", label: "Inventory tier", nodeX: 795 }
  ];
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
    const groups = dns ? (view.resolvers || []) : [];
    const nodes = [
      ...(dns ? groups.map((group, g) => ({
        id: "resolver-" + g, column: "clients", kind: "client", label: "Resolver group " + (g + 1),
        detail: resolverDetail(settings, group)
      })) : [{ id: "clients", column: "clients", kind: "client", label: "Clients", detail: settings.apiRequests + " requests/s" }]),
      {
        id: "dns", column: "public", kind: "dns", label: "DNS", quiet: !dns,
        detail: dns ? "Per resolver" : "Unused"
      },
      { id: "public-lb", column: "public", kind: "balancer", label: "Public LB", detail: dns ? "Bypassed" : "Spreads API calls", quiet: dns }
    ];
    for (let i = 0; i < settings.apiCopies; i += 1) {
      nodes.push({
        id: "api-" + i, column: "api", kind: "api", label: "API " + names(i), toggle: true, showCount: true,
        detail: API_CAP + "/s cap", pinned: dns && groups.some(group => group.api === i)
      });
    }
    nodes.push({
      id: "internal-lb", column: "internal", kind: "balancer", label: "Internal LB",
      detail: view.internalLb ? "Spreads inventory" : "Off: one address", quiet: !view.internalLb
    });
    for (let j = 0; j < settings.inventoryCopies; j += 1) {
      nodes.push({ id: "inv-" + j, column: "inventory", kind: "inventory", label: "Inventory " + names(j), toggle: true, showCount: true, detail: INVENTORY_CAP + "/s cap" });
    }

    const edges = [];
    if (dns) {
      groups.forEach((group, g) => {
        const hidden = g !== (view.lookupGroup || 0);
        edges.push({ id: "resolver-dns-" + g, from: "resolver-" + g, to: "dns", dashed: true, offset: -12, hidden });
        edges.push({ id: "dns-resolver-" + g, from: "dns", to: "resolver-" + g, dashed: true, offset: 12, hidden });
        if (group.api !== null) {
          edges.push({ id: "resolver-api-" + g, from: "resolver-" + g, to: "api-" + group.api, kind: "bypass", exit: "left" });
        }
      });
    } else {
      edges.push({ id: "c-lb", from: "clients", to: "public-lb" });
    }
    for (let i = 0; i < settings.apiCopies; i += 1) {
      if (!dns) edges.push({ id: "lb-api-" + i, from: "public-lb", to: "api-" + i });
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
    return { columns: dns ? DNS_COLUMNS : COLUMNS, nodes, edges };
  }

  function upList(prefix, count, down) {
    const list = [];
    for (let i = 0; i < count; i += 1) if (!down.has(prefix + i)) list.push(i);
    return list;
  }

  function initialResolvers(settings, down) {
    const up = upList("api-", settings.apiCopies, down);
    return Array.from({ length: RESOLVERS }, (_, g) => ({
      api: up.length ? up[g % up.length] : null,
      remaining: DNS_TTL,
      lookupShown: false,
      sent: 0
    }));
  }

  // On expiry, choose the healthy copy with the fewest other resolver groups.
  // Keep the previous answer when it is still healthy and ties for best.
  function resolveDns(g, settings, view, down) {
    const up = upList("api-", settings.apiCopies, down);
    if (!up.length) return null;
    const groups = view.resolvers;
    const count = api => groups.filter((group, j) => j !== g && group.api === api).length;
    let best = up[0];
    up.forEach(api => { if (count(api) < count(best)) best = api; });
    const previous = groups[g].api;
    if (up.includes(previous) && count(previous) === count(best)) return previous;
    return best;
  }

  function resolverDetail(settings, group) {
    const rate = num(settings.apiRequests / RESOLVERS);
    return group.api === null ? "No healthy API" : rate + "/s · API " + names(group.api);
  }

  function dnsLoad(settings, view, api) {
    return (view.resolvers || []).filter(group => group.api === api).length * (settings.apiRequests / RESOLVERS);
  }

  // Same model as placementLoad, with copies that are out of rotation removed.
  // Each DNS resolver group sends its share to its own cached address.
  // With no internal LB, every inventory call goes to one inventory address.
  function computeLab(settings, view, down) {
    const dns = view.mode === "dns";
    const apiUp = upList("api-", settings.apiCopies, down);
    const invUp = upList("inv-", settings.inventoryCopies, down);
    let apiCapacity;
    let apiServed;
    if (dns) {
      apiCapacity = 0;
      apiServed = 0;
      apiUp.forEach(i => {
        if ((view.resolvers || []).some(group => group.api === i)) {
          apiCapacity += API_CAP;
          apiServed += Math.min(dnsLoad(settings, view, i), API_CAP);
        }
      });
      apiServed = num(apiServed);
    } else {
      apiCapacity = apiUp.length * API_CAP;
      apiServed = Math.min(settings.apiRequests, apiCapacity);
    }
    const inventoryDemand = num(apiServed * CALLS_EACH);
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
      inventoryUnserved: num(inventoryDemand - inventoryServed)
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
      const groups = view.resolvers || [];
      const mapping = groups.map((group, g) => "group " + (g + 1) + " → " + (group.api === null ? "no healthy API" : "API " + names(group.api))).join(", ");
      parts.push("DNS spreads requests per resolver, not per request: round-robin or weighted DNS can cache a different API copy for each resolver group (" + mapping + ").");
      const stale = groups.map((group, g) => ({ group, g })).filter(({ group }) => group.api !== null && down.has("api-" + group.api));
      stale.forEach(({ group, g }) => {
        parts.push("API " + names(group.api) + " is out of rotation; resolver group " + (g + 1) + " keeps sending it unserved requests until its cache expires, then re-resolves to a healthy copy.");
      });
      if (!stale.length) {
        parts.push("If a cached API copy goes out of rotation, its resolver group keeps using it until the cache expires, then re-resolves to a healthy copy.");
      }
    } else if (apiCopiesOut) {
      parts.push(apiCopiesOut + " API " + (apiCopiesOut === 1 ? "copy is" : "copies are") + " out of rotation, so " + r.apiUp + " of " + settings.apiCopies + " API copies take traffic.");
    }
    parts.push(r.apiServed < settings.apiRequests
      ? "The API tier serves " + r.apiServed + " of " + settings.apiRequests + " API requests/s, so " + num(settings.apiRequests - r.apiServed) + " requests/s are unserved."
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
    const memory = { apiCursor: 0, invCursor: 0, lookupCursor: 0, servedCursor: 0, dnsApi: {} };
    let settings = readSettings();
    let down = new Set();

    function refreshDnsDetail() {
      if (!sim || view.mode !== "dns") return;
      (view.resolvers || []).forEach((group, g) => {
        const detail = host.querySelector('[data-fs-node="resolver-' + g + '"] [data-fs-detail]');
        if (detail) detail.textContent = resolverDetail(settings, group);
      });
      onChange();
    }

    function route(tick, state) {
      settings = readSettings();
      down = state.down;
      const dns = view.mode === "dns";
      const routes = [];
      let g = 0;
      let group = null;
      if (dns) {
        if (!view.resolvers) view.resolvers = initialResolvers(settings, down);
        g = (tick - 1) % RESOLVERS;
        group = view.resolvers[g];
        if (group.remaining <= 0 || group.api === null || group.api >= settings.apiCopies) {
          group.api = resolveDns(g, settings, view, down);
          group.remaining = DNS_TTL;
          group.lookupShown = false;
        }
        if (!group.lookupShown) {
          group.lookupShown = true;
          view.lookupGroup = g;
          routes.push({ path: ["resolver-dns-" + g], kind: "dns" });
          routes.push({ path: ["dns-resolver-" + g], kind: "dns" });
          sim.placement.redraw();
        }
        group.remaining -= 1;
        group.sent += 1;
      }
      const r = computeLab(settings, view, down);
      const entry = api => dns ? ["resolver-api-" + g] : ["c-lb", "lb-api-" + api];
      let api = null;
      if (dns) {
        const load = group.api === null ? 0 : dnsLoad(settings, view, group.api);
        const available = group.api !== null && !down.has("api-" + group.api);
        let rejected = !available;
        if (available && load > API_CAP) {
          memory.dnsApi[group.api] = (memory.dnsApi[group.api] || 0) + 1;
          rejected = rejectByShare(memory.dnsApi[group.api], API_CAP, load, true);
        }
        if (rejected) {
          routes.push({ path: [group.api === null ? "resolver-dns-" + g : "resolver-api-" + g], drop: true, delay: 140 });
          refreshDnsDetail();
          return routes;
        }
        api = group.api;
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
      resetDns: () => {
        view.resolvers = initialResolvers(readSettings(), new Set());
        view.lookupGroup = 0;
        memory.apiCursor = 0;
        memory.invCursor = 0;
        memory.lookupCursor = 0;
        memory.dnsApi = {};
      },
      redraw: () => {
        const current = readSettings();
        if (view.mode === "dns" && view.resolvers) {
          view.resolvers.forEach((group, g) => {
            // A removed API copy cannot remain a cached target.
            if (group.api !== null && group.api >= current.apiCopies) {
              group.api = resolveDns(g, current, view, new Set(sim.down()));
              group.remaining = DNS_TTL;
              group.lookupShown = false;
            }
          });
        }
        const graph = buildGraph(current, view);
        sim.update(graph);
      }
    };
    return sim;
  }

  // ---------- diagrams ----------

  function c4Box(x, y, w, h, kind, name, type, lines) {
    const out = [];
    out.push('<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="4"></rect>');
    out.push('<rect class="c4-box ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"></rect>');
    const cx = x + w / 2;
    out.push('<text class="c4-name" x="' + cx + '" y="' + (y + 27) + '" text-anchor="middle">' + esc(name) + '</text>');
    out.push('<text class="c4-type" x="' + cx + '" y="' + (y + 45) + '" text-anchor="middle">[' + esc(type) + ']</text>');
    (lines || []).forEach((line, i) => {
      out.push('<text class="c4-desc" x="' + cx + '" y="' + (y + 66 + i * 17) + '" text-anchor="middle">' + esc(line) + '</text>');
    });
    return out.join("");
  }

  function c4Node(x, y, w, h, title, type) {
    return '<rect class="c4-deploy" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"></rect>' +
      '<text class="c4-deploy-title" x="' + (x + 18) + '" y="' + (y + 27) + '">' + esc(title) + '</text>' +
      '<text class="c4-type" x="' + (x + 18) + '" y="' + (y + 46) + '">[' + esc(type) + ']</text>';
  }

  function c4Path(points, options = {}) {
    let d = "M " + points[0][0] + " " + points[0][1];
    for (let i = 1; i < points.length - 1; i += 1) {
      const [px, py] = points[i - 1];
      const [x, y] = points[i];
      const [nx, ny] = points[i + 1];
      const before = Math.hypot(x - px, y - py);
      const after = Math.hypot(nx - x, ny - y);
      const r = Math.min(8, before / 2, after / 2);
      d += " L " + (x - (x - px) / before * r) + " " + (y - (y - py) / before * r);
      d += " Q " + x + " " + y + " " + (x + (nx - x) / after * r) + " " + (y + (ny - y) / after * r);
    }
    const last = points[points.length - 1];
    d += " L " + last[0] + " " + last[1];
    return '<path class="c4-arrow' + (options.dashed ? " is-dashed" : "") + '" d="' + d + '"' +
      (options.head === false ? "" : ' marker-end="url(#c4-head)"') + "></path>";
  }

  function c4Label(x, y, text, anchor = "middle") {
    return '<text class="c4-arrow-label" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(text) + "</text>";
  }

  function defs(prefix) {
    return '<defs><marker id="' + prefix + '-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>';
  }

  function deploymentDiagram() {
    const p = [];
    const left = { x: 74, w: 218 };
    const copies = [454, 606, 758];
    const copyW = 142;
    const centers = copies.map(x => x + copyW / 2);
    const gap = 375;
    p.push('<rect class="sd-bg" x="0" y="0" width="960" height="786"></rect>');

    // Boundaries behind every connection and container.
    p.push(c4Node(598, 16, 320, 166, "DNS", "Infrastructure Node"));
    p.push(c4Node(54, 218, 258, 240, "Public tier", "Infrastructure Node"));
    p.push(c4Node(438, 218, 480, 240, "API instances", "Deployment Node"));
    p.push(c4Node(54, 516, 258, 212, "Internal tier", "Infrastructure Node"));
    p.push(c4Node(438, 516, 480, 212, "Inventory instances", "Deployment Node"));

    // DNS lookup is separate from the request path.
    p.push(c4Path([[298, 99], [615, 99]], { dashed: true }));
    p.push(c4Label(450, 87, "DNS query"));
    p.push(c4Path([[615, 143], [295, 143]], { dashed: true }));
    p.push(c4Label(450, 131, "Answer: an address"));

    // Client to public load balancer.
    p.push(c4Path([[71, 121], [30, 121], [30, 361], [71, 361]]));
    p.push(c4Label(44, 201, "HTTPS", "start"));

    // Public load balancer to one of three API instances.
    p.push(c4Path([[298, 361], [gap, 361], [gap, 290], [centers[2], 290]], { head: false }));
    centers.forEach(cx => p.push(c4Path([[cx, 290], [cx, 315]])));
    p.push(c4Label(gap, 393, "Picks one copy"));

    // API instances call inventory through the internal load balancer.
    centers.forEach(cx => p.push(c4Path([[cx, 410], [cx, 434]], { head: false })));
    p.push(c4Path([[centers[2], 434], [gap, 434], [gap, 498], [30, 498], [30, 659], [71, 659]]));
    p.push(c4Label(202, 485, "Via internal LB"));

    p.push(c4Path([[298, 659], [gap, 659], [gap, 588], [centers[2], 588]], { head: false }));
    centers.forEach(cx => p.push(c4Path([[cx, 588], [cx, 613]])));
    p.push(c4Label(gap, 686, "2 calls per"));
    p.push(c4Label(gap, 705, "API request"));

    // Direct alternative bypasses the internal load balancer.
    p.push(c4Path([[centers[2], 434], [940, 434], [940, 766], [centers[0], 766], [centers[0], 709]], { dashed: true }));
    p.push(c4Label(700, 753, "Direct, without an internal LB"));

    p.push(c4Box(left.x, 78, left.w, 86, "is-client", "Client", "Person", ["Uses the public API"]));
    p.push(c4Box(618, 78, 280, 86, "is-dns", "Route 53", "DNS service", ["Routing policy answers"]));
    p.push(c4Box(left.x, 318, left.w, 86, "is-balancer", "Public LB", "Load balancer", ["Spreads API requests"]));
    p.push(c4Box(left.x, 616, left.w, 86, "is-balancer", "Internal LB", "Optional", ["Spreads inventory calls"]));
    copies.forEach((x, i) => {
      p.push(c4Box(x, 318, copyW, 86, "is-api", "API " + names(i), "Container", ["120 requests/s"]));
      p.push(c4Box(x, 616, copyW, 86, "is-inventory", "Inventory " + names(i), "Container", ["200 calls/s"]));
    });

    return '<figure class="sd-figure" data-skill-diagram="c4-deployment">' +
      '<figcaption class="sd-caption"><span class="sd-kind">C4 deployment</span> Where the balancers sit</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 960 786" role="img" aria-labelledby="c4dep-title c4dep-desc">' +
      '<title id="c4dep-title">C4 deployment view of a client, DNS, a public load balancer, three API instances, an internal load balancer and inventory instances</title>' +
      '<desc id="c4dep-desc">The client sends a DNS query and gets an address back, then connects to the public load balancer. The public load balancer picks one of three API instances. Each API instance calls inventory, either through an internal load balancer or directly.</desc>' +
      defs("c4") + p.join("") + '</svg></div></figure>';
  }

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

  function typesTable() {
    const rows = [
      ["DNS routing", "Before the connection, when it answers the DNS query", "The name and its routing policy, such as weighted or failover", "Requests sent to a cached answer until the record expires"],
      ["Layer 4", "Once per connection (per flow for UDP), for the life of that connection", "Protocol, addresses and ports, not the HTTP path", "Requests that share one connection, which all go to the chosen target"],
      ["Layer 7", "Per HTTP request", "The HTTP request, including host and path", "A downstream tier behind the servers it balances"],
      ["Client-side", "In the client, per RPC", "The backends the client knows about", "With pick_first, nothing: all RPCs go to one backend. round_robin spreads per RPC."]
    ];
    return '<figure class="lb-types" data-skill-diagram="lb-types">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> Load balancer types</figcaption>' +
      '<div class="sd-scroll"><table><thead><tr><th scope="col">Type</th><th scope="col">When it picks a target</th><th scope="col">What it can see</th><th scope="col">What it does not spread</th></tr></thead><tbody>' +
      rows.map(row => '<tr><th scope="row">' + esc(row[0]) + '</th><td>' + esc(row[1]) + '</td><td>' + esc(row[2]) + '</td><td>' + esc(row[3]) + '</td></tr>').join("") +
      '</tbody></table></div></figure>';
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
      walkthrough.insertAdjacentHTML("beforeend", deploymentDiagram() + dynamicDiagram() + typesTable());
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

    const view = { mode: "http", internalLb: true, resolvers: null, lookupGroup: 0 };
    const sim = mountPlacement(mount, () => readLabSettings(root), view, () => syncLab());
    const form = section.querySelector("[data-lesson-lab-form]");

    const cachePanel = document.createElement("ul");
    cachePanel.className = "placement-cache";
    cachePanel.setAttribute("aria-label", "Cached DNS answers by resolver group");
    cachePanel.hidden = true;
    sim.root.querySelector(".fs-stage").after(cachePanel);

    function renderCache() {
      cachePanel.hidden = view.mode !== "dns";
      if (cachePanel.hidden) {
        cachePanel.replaceChildren();
        return;
      }
      cachePanel.innerHTML = (view.resolvers || []).map((group, g) => {
        const cache = group.remaining === 0
          ? "cache expired; next request asks DNS again"
          : "cached for " + group.remaining + (group.remaining === 1 ? " request" : " requests") + " (teaching value)";
        return '<li data-resolver-cache="' + g + '"><b>Resolver group ' + (g + 1) + " → " +
          (group.api === null ? "no healthy API" : "API " + names(group.api)) + "</b><span>" + cache + "</span></li>";
      }).join("");
    }

    function syncLab() {
      renderLab(root, readLabSettings(root), view, new Set(sim.down()));
      renderCache();
    }
    function syncGraph() {
      sim.placement.redraw();
      syncLab();
    }

    holder.querySelectorAll("[data-placement-mode]").forEach(button => {
      button.addEventListener("click", () => {
        view.mode = button.dataset.placementMode;
        view.resolvers = null;
        sim.reset();
        if (view.mode === "dns") sim.placement.resetDns();
        holder.querySelectorAll("[data-placement-mode]").forEach(other => other.setAttribute("aria-pressed", other === button ? "true" : "false"));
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
        sim.placement.resetDns();
        sim.placement.redraw();
      }
      syncLab();
    }));
    form.addEventListener("input", afterLab);
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      view.mode = "http";
      view.internalLb = true;
      view.resolvers = null;
      holder.querySelectorAll("[data-placement-mode]").forEach(other => other.setAttribute("aria-pressed", other.dataset.placementMode === "http" ? "true" : "false"));
      holder.querySelector("[data-placement-internal]").checked = true;
      sim.reset();
      afterLab();
    });
  }

  globalThis.PlacementSim = { connect };
})();

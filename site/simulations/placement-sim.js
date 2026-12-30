/**
 * Skill 21 (Load balancer types and placement): visual lab simulation.
 * Uses the same placementLoad model and rates as the numeric lab:
 * 120 requests/s per API copy, 2 inventory calls per served API request, 200 calls/s per inventory copy.
 */
(() => {
  const API_CAP = 120;
  const CALLS_EACH = 2;
  const INVENTORY_CAP = 200;
  const names = index => String.fromCharCode(65 + index);

  function buildGraph(settings, memory) {
    const apiCopies = settings.apiCopies;
    const inventoryCopies = settings.inventoryCopies;
    const nodes = [
      { id: "clients", column: "clients", kind: "client", label: "Clients", detail: settings.apiRequests + " requests/s" },
      { id: "public-lb", column: "public", kind: "balancer", label: "Public LB", detail: "Spreads API calls" }
    ];
    for (let i = 0; i < apiCopies; i += 1) {
      nodes.push({ id: "api-" + i, column: "api", kind: "api", label: "API " + names(i), toggle: true, showCount: true, detail: API_CAP + "/s cap" });
    }
    nodes.push({ id: "internal-lb", column: "internal", kind: "balancer", label: "Internal LB", detail: "Spreads inventory" });
    for (let j = 0; j < inventoryCopies; j += 1) {
      nodes.push({ id: "inv-" + j, column: "inventory", kind: "inventory", label: "Inventory " + names(j), toggle: true, showCount: true, detail: INVENTORY_CAP + "/s cap" });
    }
    const edges = [{ id: "c-lb", from: "clients", to: "public-lb" }];
    for (let i = 0; i < apiCopies; i += 1) {
      edges.push({ id: "lb-api-" + i, from: "public-lb", to: "api-" + i });
      edges.push({ id: "api-int-" + i, from: "api-" + i, to: "internal-lb" });
    }
    for (let j = 0; j < inventoryCopies; j += 1) {
      edges.push({ id: "int-inv-" + j, from: "internal-lb", to: "inv-" + j });
    }
    memory.apiCopies = apiCopies;
    memory.inventoryCopies = inventoryCopies;
    return { nodes, edges };
  }

  function healthy(prefix, count, down) {
    const list = [];
    for (let i = 0; i < count; i += 1) if (!down.has(prefix + i)) list.push(i);
    return list;
  }

  // Even split, same rule as the lab: an odd leftover goes to the earlier copy.
  function share(total, parts, slot) {
    if (parts <= 0) return 0;
    const base = Math.floor(total / parts);
    return base + (slot < total % parts ? 1 : 0);
  }

  function mountPlacement(host, readSettings) {
    const memory = { apiCursor: 0, invCursor: 0, apiCopies: 0, inventoryCopies: 0, window: [] };
    let settings = readSettings();
    const graph = buildGraph(settings, memory);

    function route(tick, state) {
      settings = readSettings();
      const down = state.down;
      const apiUp = healthy("api-", memory.apiCopies, down);
      const invUp = healthy("inv-", memory.inventoryCopies, down);
      if (!apiUp.length) return [{ path: ["c-lb"], drop: true }];
      const apiServed = Math.min(settings.apiRequests, apiUp.length * API_CAP);
      if (settings.apiRequests > 0 && rejectByShare(tick, apiServed, settings.apiRequests)) {
        return [{ path: ["c-lb"], drop: true }];
      }
      const api = apiUp[memory.apiCursor % apiUp.length];
      memory.apiCursor += 1;
      const base = ["c-lb", "lb-api-" + api];
      if (!invUp.length) return [{ path: base.concat(["api-int-" + api]), drop: true }];
      const demand = apiServed * CALLS_EACH;
      const invCapacity = invUp.length * INVENTORY_CAP;
      const routes = [];
      for (let call = 0; call < CALLS_EACH; call += 1) {
        const inv = invUp[memory.invCursor % invUp.length];
        memory.invCursor += 1;
        const over = demand > 0 && rejectByShare(memory.invCursor, Math.min(invCapacity, demand), demand);
        const path = call === 0 ? base.concat(["api-int-" + api, "int-inv-" + inv]) : ["int-inv-" + inv];
        routes.push({ path, drop: over });
      }
      return routes;
    }

    // Spread rejections evenly instead of dropping a block at the end of each window.
    function rejectByShare(index, served, total) {
      if (served >= total) return false;
      if (served <= 0) return true;
      return Math.floor(index * served / total) === Math.floor((index - 1) * served / total);
    }

    const sim = globalThis.FlowSim.mount(host, {
      label: "Clients send requests to the public load balancer, which spreads them across API copies. Each served API request makes inventory calls through an internal load balancer.",
      columns: [
        { id: "clients", label: "Clients" },
        { id: "public", label: "Public entry" },
        { id: "api", label: "API tier" },
        { id: "internal", label: "Internal entry" },
        { id: "inventory", label: "Inventory tier" }
      ],
      nodes: graph.nodes,
      edges: graph.edges,
      route,
      counters: [
        { id: "api", label: "Routed to API copies", nodes: Array.from({ length: 8 }, (_, i) => "api-" + i) },
        { id: "inv", label: "Routed to inventory", nodes: Array.from({ length: 8 }, (_, i) => "inv-" + i) }
      ],      sentLabel: "API requests sent",
      droppedLabel: "Dropped packets",
      interval: 1000
    });
    return sim;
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

  function connect(root, row) {
    if (row !== 21 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-placement-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.placementSim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Watch where each request goes";
    holder.append(heading);
    const mount = document.createElement("div");
    holder.append(mount);
    output.before(holder);
    const sim = mountPlacement(mount, () => readLabSettings(root));
    const form = section.querySelector("[data-lesson-lab-form]");
    const sync = () => {
      const settings = readLabSettings(root);
      const graph = buildGraph(settings, {});
      sim.update(graph);
      const clients = mount.querySelector('[data-fs-node="clients"] [data-fs-detail]');
      if (clients) clients.textContent = settings.apiRequests + " requests/s";
    };
    form.addEventListener("input", sync);
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      sim.reset();
      sync();
    });
  }

  globalThis.PlacementSim = { connect };
})();

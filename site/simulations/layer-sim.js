/**
 * Skill 23 (Layer 4 versus Layer 7 load balancing): UML sequence comparison and a FlowSim lab.
 * Uses the skill 23 lab model: the orders pool finishes 100 requests/s and the media pool 50 requests/s.
 * Default mix: 80 order requests/s and 40 image requests/s on one connection.
 */
(() => {
  const ORDERS_CAP = 100;
  const MEDIA_CAP = 50;
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const format = value => (globalThis.number?.format ?? String)(value);

  // ---------- model ----------

  // Same rule as pathRouting in load-balancing-models.js, plus an optional second
  // TCP connection in layer 4. Requests alternate between the two connections.
  function computeLab(settings, view) {
    const total = settings.orders + settings.images;
    const two = settings.layer !== "l7" && view.secondConnection;
    let ordersReceived;
    let mediaReceived;
    if (settings.layer === "l7") {
      ordersReceived = settings.orders;
      mediaReceived = settings.images;
    } else if (two) {
      ordersReceived = Math.ceil(total / 2);
      mediaReceived = Math.floor(total / 2);
    } else {
      ordersReceived = total;
      mediaReceived = 0;
    }
    const ordersOver = Math.max(0, ordersReceived - ORDERS_CAP);
    const mediaOver = Math.max(0, mediaReceived - MEDIA_CAP);
    return { total, two, ordersReceived, mediaReceived, ordersOver, mediaOver, unserved: ordersOver + mediaOver };
  }

  function statusText(settings, r) {
    if (settings.layer === "l7") {
      return "The path rule sends " + r.ordersReceived + " requests/s to orders and " + r.mediaReceived + " to media. " +
        (r.unserved ? r.unserved + " requests/s are over a pool cap." : "Both pools are within their caps.");
    }
    if (r.two) {
      const over = [];
      if (r.ordersOver) over.push("orders is " + r.ordersOver + " over its " + ORDERS_CAP + " requests/s cap");
      if (r.mediaOver) over.push("media is " + r.mediaOver + " over its " + MEDIA_CAP + " requests/s cap");
      return "Two TCP connections split the " + r.total + " requests/s by connection, not by path: connection 1 carries " +
        r.ordersReceived + " requests/s to the orders pool and connection 2 carries " + r.mediaReceived + " to the media pool. " +
        (over.length ? "Over the cap: " + over.join(", ") + "." : "Both pools are within their caps.");
    }
    return "The connection-level rule sends all " + r.total + " requests/s to the orders pool, which leaves " + r.unserved +
      " over its " + ORDERS_CAP + " requests/s cap. The media pool receives " + r.mediaReceived + ".";
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const layer = form?.elements.namedItem("layer")?.value === "l7" ? "l7" : "l4";
    const read = (key, fallback) => {
      const value = form?.elements.namedItem(key)?.valueAsNumber;
      return Number.isFinite(value) ? Math.max(0, value) : fallback;
    };
    return { layer, orders: read("orders", 80), images: read("images", 40) };
  }

  function renderLab(root, settings, view) {
    const output = root.querySelector("#simulator [data-lesson-lab-output]");
    const status = root.querySelector("[data-lesson-lab-status]");
    if (!output || !status || output.querySelector(".lesson-chart") === null) return;
    const r = computeLab(settings, view);
    const scale = Math.max(r.total, 1);
    const bars = [["Orders pool", r.ordersReceived], ["Media pool", r.mediaReceived]];
    output.querySelectorAll(".lesson-bars li").forEach((li, i) => {
      if (!bars[i]) return;
      li.querySelector(".bar-label b").textContent = format(bars[i][1]) + " requests/s";
      li.querySelector(".bar-fill").style.setProperty("--bar-size", (bars[i][1] * 100 / scale) + "%");
    });
    const axis = output.querySelectorAll(".lesson-axis span");
    if (axis[1]) axis[1].textContent = format(scale) + " requests/s";
    const stats = [r.unserved, ORDERS_CAP, MEDIA_CAP];
    output.querySelectorAll(".lesson-stats dd").forEach((dd, i) => {
      if (stats[i] !== undefined) dd.textContent = format(stats[i]) + " requests/s";
    });
    status.textContent = statusText(settings, r);
  }

  // Spread served requests evenly: request k of n to a pool is dropped when it
  // would push the served share past the pool's capacity.
  function overCap(index, received, cap) {
    if (received <= cap) return false;
    if (cap <= 0) return true;
    return Math.floor(index * cap / received) === Math.floor((index - 1) * cap / received);
  }

  function isImage(tick, settings) {
    const total = settings.orders + settings.images;
    if (total <= 0) return false;
    return Math.floor(tick * settings.images / total) > Math.floor((tick - 1) * settings.images / total);
  }

  // ---------- simulation ----------

  const COLUMNS = [
    { id: "client", label: "Client" },
    { id: "lb", label: "Load balancer" },
    { id: "pools", label: "Pools" }
  ];

  function buildGraph(settings, view) {
    const r = computeLab(settings, view);
    const l7 = settings.layer === "l7";
    const lbDetail = l7 ? "Reads each path" : r.two ? "One target per connection" : "One connection, one target";
    const nodes = [
      { id: "client", column: "client", kind: "client", label: "Client", detail: r.total + " requests/s" },
      { id: "lb", column: "lb", kind: "balancer", label: l7 ? "Layer 7 LB" : "Layer 4 LB", detail: lbDetail, width: 210 },
      {
        id: "orders", column: "pools", kind: "api", label: "Orders pool", showCount: true,
        detail: r.ordersReceived + "/s in · cap " + ORDERS_CAP, full: r.ordersOver > 0
      },
      {
        id: "media", column: "pools", kind: "inventory", label: "Media pool", showCount: true,
        detail: r.mediaReceived + "/s in · cap " + MEDIA_CAP, full: r.mediaOver > 0
      }
    ];
    const edges = [{ id: "c-lb", from: "client", to: "lb" }];
    if (l7) {
      edges.push({ id: "lb-orders", from: "lb", to: "orders", label: "/orders", labelDx: 14, labelDy: -12 });
      edges.push({ id: "lb-media", from: "lb", to: "media", label: "/images", labelDx: 14, labelDy: 24 });
    } else if (r.two) {
      edges.push({ id: "lb-orders", from: "lb", to: "orders", label: "conn 1", labelDx: 14, labelDy: -12 });
      edges.push({ id: "lb-media", from: "lb", to: "media", label: "conn 2", labelDx: 14, labelDy: 24 });
    } else {
      edges.push({ id: "lb-orders", from: "lb", to: "orders" });
      edges.push({ id: "lb-media", from: "lb", to: "media", quiet: true });
    }
    return { columns: COLUMNS, nodes, edges };
  }

  function mountLayer(host, readSettings, view, onChange) {
    let settings = readSettings();
    const memory = { ordersSeen: 0, mediaSeen: 0 };

    function route(tick) {
      settings = readSettings();
      const r = computeLab(settings, view);
      const image = isImage(tick, settings);
      const second = r.two && tick % 2 === 0;
      const pool = settings.layer === "l7" ? (image ? "media" : "orders") : second ? "media" : "orders";
      const received = pool === "orders" ? r.ordersReceived : r.mediaReceived;
      const cap = pool === "orders" ? ORDERS_CAP : MEDIA_CAP;
      const key = pool === "orders" ? "ordersSeen" : "mediaSeen";
      memory[key] += 1;
      const drop = received > 0 && overCap(memory[key], received, cap);
      return [{
        path: ["c-lb", "lb-" + pool],
        drop,
        kind: image ? "image" : "orders",
        tag: r.two ? "c" + (second ? 2 : 1) : ""
      }];
    }

    const graph = buildGraph(settings, view);
    const sim = globalThis.FlowSim.mount(host, {
      label: "Order and image requests pass through a layer 4 or layer 7 load balancer to the orders and media pools.",
      columns: graph.columns,
      nodes: graph.nodes,
      edges: graph.edges,
      route,
      legend: [{ key: "request", label: "/orders request" }, { key: "image", label: "/images request" }],
      toggleHint: false,
      downLegend: false,
      counters: [
        { id: "orders", label: "Arrived at orders", nodes: ["orders"] },
        { id: "media", label: "Arrived at media", nodes: ["media"] }
      ],
      sentLabel: "Requests sent",
      droppedLabel: "Over the cap",
      interval: 1000
    });
    sim.layer = {
      redraw: () => {
        memory.ordersSeen = 0;
        memory.mediaSeen = 0;
        sim.update(buildGraph(readSettings(), view));
      },
      result: () => computeLab(readSettings(), view)
    };
    host.querySelector("[data-fs-reset]")?.addEventListener("click", () => {
      memory.ordersSeen = 0;
      memory.mediaSeen = 0;
    });
    return sim;
  }

  // ---------- UML sequence, side by side ----------

  function head(x, y, w, label, type, kind) {
    return '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<rect class="sd-head ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<text class="sd-head-label l23-head" x="' + (x + w / 2) + '" y="' + (y + 25) + '" text-anchor="middle">' + esc(label) + '</text>' +
      '<text class="c4-type" x="' + (x + w / 2) + '" y="' + (y + 45) + '" text-anchor="middle">' + esc(type) + '</text>';
  }

  function message(x1, x2, y, lines, dashed, dx = 0) {
    const dir = x2 > x1 ? 1 : -1;
    let out = '<line class="sd-msg' + (dashed ? " is-reply" : "") + '" x1="' + (x1 + dir * 7) + '" y1="' + y + '" x2="' + (x2 - dir * 9) + '" y2="' + y + '" marker-end="url(#l23-head)"></line>';
    lines.forEach((line, i) => {
      const ly = y - 10 - (lines.length - 1 - i) * 18;
      out += '<text class="sd-msg-label l23-msg" x="' + ((x1 + x2) / 2 + dx) + '" y="' + ly + '" text-anchor="middle">' + esc(line) + '</text>';
    });
    return out;
  }

  function sequenceDiagram() {
    const p = [];
    const W = 960;
    const H = 640;
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.push('<line class="l23-split" x1="480" y1="16" x2="480" y2="560"></line>');
    p.push('<text class="l23-panel" x="240" y="36" text-anchor="middle">Layer 4: one target per connection</text>');
    p.push('<text class="l23-panel" x="720" y="36" text-anchor="middle">Layer 7: one target per request</text>');

    const L = [62, 190, 318, 428];
    const R = [532, 660, 788, 900];
    const heads = [
      [L[0], "Client", "[Person]", "is-client", 92],
      [L[1], "Layer 4 LB", "[Load balancer]", "is-balancer", 116],
      [L[2], "Orders-1", "[Orders pool]", "is-api", 100],
      [L[3], "Media", "[Media pool]", "is-inventory", 84],
      [R[0], "Client", "[Person]", "is-client", 92],
      [R[1], "Layer 7 LB", "[Load balancer]", "is-balancer", 116],
      [R[2], "Orders pool", "[Target group]", "is-api", 100],
      [R[3], "Media pool", "[Target group]", "is-inventory", 104]
    ];
    heads.forEach(([cx, label, type, kind, w]) => p.push(head(cx - w / 2, 52, w, label, type, kind)));
    L.concat(R).forEach(cx => p.push('<line class="sd-life" x1="' + cx + '" y1="108" x2="' + cx + '" y2="512"></line>'));

    const act = (cx, y1, y2, kind) => p.push('<rect class="sd-activation ' + kind + '" x="' + (cx - 6) + '" y="' + y1 + '" width="12" height="' + (y2 - y1) + '"></rect>');
    act(L[0], 150, 470, "is-client");
    act(L[1], 150, 470, "is-balancer");
    act(L[2], 214, 470, "is-api");
    act(R[0], 160, 470, "is-client");
    act(R[1], 160, 470, "is-balancer");
    act(R[2], 214, 300, "is-api");
    act(R[3], 394, 470, "is-inventory");

    p.push(message(L[0], L[1], 160, ["1. Open one TCP", "connection"]));
    p.push(message(L[1], L[2], 224, ["2. Open one", "connection to", "Orders-1"]));
    p.push(message(L[0], L[1], 292, ["3. GET /orders"]));
    p.push(message(L[1], L[2], 338, ["4. Forward on", "that connection"]));
    p.push(message(L[0], L[1], 404, ["5. GET /images"]));
    p.push(message(L[1], L[2], 450, ["6. Forward on", "that connection"]));
    p.push('<text class="sd-note l23-note" x="240" y="536" text-anchor="middle">The LB never reads the path.</text>');

    p.push(message(R[0], R[1], 170, ["1. GET /orders"]));
    p.push(message(R[1], R[2], 224, ["2. Read request", "path = /orders"]));
    p.push(message(R[0], R[1], 340, ["3. GET /images"]));
    p.push(message(R[1], R[3], 404, ["4. Read request", "path = /images"], false, -56));
    p.push('<text class="sd-note l23-note" x="720" y="536" text-anchor="middle">One connection can reach two pools.</text>');

    p.push('<text class="sd-note" x="480" y="592" text-anchor="middle">Layer 4 picks a target once per TCP connection. Layer 7 reads each HTTP request</text>');
    p.push('<text class="sd-note" x="480" y="616" text-anchor="middle">and can route by path or host.</text>');

    return '<figure class="sd-figure" data-skill-diagram="l4-l7-sequence">' +
      '<figcaption class="sd-caption"><span class="sd-kind">UML sequence</span> One connection choice beside one path choice</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l23-title l23-desc">' +
      '<title id="l23-title">UML sequence diagrams comparing layer 4 and layer 7 load balancing</title>' +
      '<desc id="l23-desc">Layer 4: the client opens one TCP connection to the load balancer, which opens one connection to Orders-1. GET /orders and GET /images on that connection both go to Orders-1, because the load balancer does not read the path. Layer 7: the load balancer reads the path of each request, sends GET /orders to the orders pool and GET /images to the media pool, so requests on one connection can reach two pools.</desc>' +
      '<defs><marker id="l23-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- wiring ----------

  function controlsMarkup() {
    return '<div class="placement-options layer-options" role="group" aria-label="Layer 4 options">' +
      '<label class="placement-internal"><input type="checkbox" data-layer-second> Second TCP connection (layer 4)</label>' +
      '</div>';
  }

  function connect(root, row) {
    if (row !== 23 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", sequenceDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-layer-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim layer-sim";
    holder.dataset.layerSim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Watch where each request goes";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controlsMarkup());
    const mount = document.createElement("div");
    holder.append(mount);
    output.before(holder);

    const view = { secondConnection: false };
    const sim = mountLayer(mount, () => readLabSettings(root), view, () => syncLab());
    const form = section.querySelector("[data-lesson-lab-form]");
    const second = holder.querySelector("[data-layer-second]");

    function syncLab() {
      renderLab(root, readLabSettings(root), view);
    }
    function syncGraph() {
      sim.layer.redraw();
      syncLab();
    }
    function syncControl() {
      const l7 = readLabSettings(root).layer === "l7";
      second.disabled = l7;
      second.closest("label").classList.toggle("is-disabled", l7);
    }

    second.addEventListener("change", () => {
      view.secondConnection = second.checked;
      syncGraph();
    });
    const afterLab = () => queueMicrotask(() => {
      syncControl();
      syncGraph();
    });
    form.addEventListener("input", afterLab);
    form.addEventListener("change", afterLab);
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      view.secondConnection = false;
      second.checked = false;
      sim.reset();
      afterLab();
    });
    syncControl();
    syncLab();
  }

  globalThis.LayerSim = { connect };
})();

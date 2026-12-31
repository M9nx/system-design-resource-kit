/**
 * Skill 37 (Sharding and partitioning strategies): partition tables, a routing flow chart,
 * and a FlowSim lab that routes orders to partitions by customer or by month.
 * Uses the skill 37 lab model: customers and month partitions.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Same rule as partitionTouch in databases-models.js.
  function partitionTouch(strategy, customers, months) {
    if (strategy === "customer") return { one: 1, all: customers };
    return { one: months, all: months };
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const strategy = form?.elements.namedItem("strategy")?.value === "month" ? "month" : "customer";
    const read = (key, fallback, max) => {
      const value = form?.elements.namedItem(key)?.valueAsNumber;
      return Number.isFinite(value) ? Math.min(max, Math.max(1, Math.round(value))) : fallback;
    };
    return { strategy, customers: read("customers", 4, 20), months: read("months", 12, 24) };
  }

  function monthName(m) {
    return m <= 12 ? MONTHS[m - 1] : "Month " + m;
  }

  // ---------- partition tables ----------

  function table(x, y, title, headers, rows, widths) {
    const rowH = 26;
    const w = widths.reduce((a, b) => a + b, 0);
    let out = '<text class="c4-deploy-title p37-title" x="' + x + '" y="' + (y - 10) + '">' + esc(title) + '</text>';
    out += '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + (rowH * (rows.length + 1)) + '"></rect>';
    const line = (cells, ry, head) => {
      let cx = x;
      let s = "";
      cells.forEach((cell, i) => {
        s += '<rect class="p37-cell' + (head ? " is-head" : "") + '" x="' + cx + '" y="' + ry + '" width="' + widths[i] + '" height="' + rowH + '"></rect>';
        s += '<text class="p37-text' + (head ? " is-head" : "") + '" x="' + (cx + 10) + '" y="' + (ry + 18) + '">' + esc(cell) + '</text>';
        cx += widths[i];
      });
      return s;
    };
    out += line(headers, y, true);
    rows.forEach((r, i) => { out += line(r, y + rowH * (i + 1), false); });
    return out;
  }

  function partitionTables() {
    const W = 960;
    const H = 330;
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.push(table(30, 56, "Partitioned by customer: 4 partitions", ["Partition", "Rows held", "One customer reads"], [
      ["orders_c1", "Customer 1 orders", "Customer 1: this partition"],
      ["orders_c2", "Customer 2 orders", "Customer 2: this partition"],
      ["orders_c3", "Customer 3 orders", "Customer 3: this partition"],
      ["orders_c4", "Customer 4 orders", "Customer 4: this partition"]
    ], [120, 150, 190]));
    const monthRows = [];
    for (let m = 1; m <= 6; m += 1) monthRows.push(["orders_" + MONTHS[m - 1].toLowerCase(), MONTHS[m - 1] + " orders", "orders_" + MONTHS[m + 5].toLowerCase(), MONTHS[m + 5] + " orders"]);
    p.push(table(530, 56, "Partitioned by month: 12 partitions", ["Partition", "Rows held", "Partition", "Rows held"], monthRows, [100, 100, 100, 100]));
    p.push('<text class="sd-note" x="480" y="300" text-anchor="middle">PostgreSQL routes each row to one partition by the partition key. These partitions are tables in one database.</text>');
    p.push('<text class="sd-note" x="480" y="324" text-anchor="middle">Range bounds include the lower end and exclude the upper end. A unique key must include every partition-key column.</text>');
    return '<figure class="sd-figure" data-skill-diagram="p37-tables">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Partition tables</span> The same orders partitioned by customer and by month</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + (H + 20) + '" role="img" aria-labelledby="p37t-title p37t-desc">' +
      '<title id="p37t-title">Partition tables for customer partitioning and month partitioning</title>' +
      '<desc id="p37t-desc">By customer, four partitions orders_c1 to orders_c4 each hold one customer\'s orders, so one customer reads one partition and all customers read four. By month, twelve partitions hold orders by month, and one customer\'s orders across the year touch all twelve.</desc>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- routing flow chart ----------

  function box(x, y, w, h, text, kind, sub) {
    let out = '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="4"></rect>' +
      '<rect class="c4-box ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"></rect>' +
      '<text class="c4-name p37-box" x="' + (x + w / 2) + '" y="' + (y + (sub ? 26 : h / 2 + 6)) + '" text-anchor="middle">' + esc(text) + '</text>';
    if (sub) out += '<text class="c4-desc" x="' + (x + w / 2) + '" y="' + (y + 46) + '" text-anchor="middle">' + esc(sub) + '</text>';
    return out;
  }

  function diamond(cx, cy, w, h, lines) {
    let out = '<polygon class="p37-shadow" points="' + (cx + 4) + ',' + (cy - h / 2 + 4) + ' ' + (cx + w / 2 + 4) + ',' + (cy + 4) + ' ' + (cx + 4) + ',' + (cy + h / 2 + 4) + ' ' + (cx - w / 2 + 4) + ',' + (cy + 4) + '"></polygon>' +
      '<polygon class="p37-diamond" points="' + cx + ',' + (cy - h / 2) + ' ' + (cx + w / 2) + ',' + cy + ' ' + cx + ',' + (cy + h / 2) + ' ' + (cx - w / 2) + ',' + cy + '"></polygon>';
    lines.forEach((line, i) => {
      out += '<text class="p37-text is-head" x="' + cx + '" y="' + (cy + 5 + (i - (lines.length - 1) / 2) * 17) + '" text-anchor="middle">' + esc(line) + '</text>';
    });
    return out;
  }

  function flow(d, marker) {
    return '<path class="c4-arrow" d="' + d + '" marker-end="url(#' + marker + ')"></path>';
  }

  function routingChart() {
    const W = 960;
    const H = 470;
    const m = "p37f";
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.push(box(20, 196, 130, 56, "Query", "is-client"));
    p.push(flow("M 150 224 L 196 224", m + "-head"));
    p.push(diamond(300, 224, 200, 110, ["Does the query", "name the", "partition key?"]));
    p.push(flow("M 400 224 L 470 224 L 470 110 L 536 110", m + "-head"));
    p.push('<text class="c4-arrow-label" x="424" y="214" text-anchor="middle">yes</text>');
    p.push(flow("M 400 224 L 470 224 L 470 340 L 536 340", m + "-head"));
    p.push('<text class="c4-arrow-label" x="424" y="300" text-anchor="middle">no</text>');
    p.push(box(540, 76, 180, 68, "Prune", "is-api", "Skip other partitions"));
    p.push(flow("M 720 110 L 770 110", m + "-head"));
    p.push(box(774, 76, 166, 68, "1 partition", "is-inventory", "or a few"));
    p.push(box(540, 306, 180, 68, "Scan", "is-balancer", "Every partition"));
    p.push(flow("M 720 340 L 770 340", m + "-head"));
    p.push(box(774, 306, 166, 68, "All partitions", "is-inventory", "of the table"));
    p.push('<text class="sd-note" x="480" y="424" text-anchor="middle">Customer key: one customer names the key and reads 1 partition. Month key: one customer\'s year does not name a month,</text>');
    p.push('<text class="sd-note" x="480" y="448" text-anchor="middle">so it reads all 12 month partitions. PostgreSQL calls skipping partitions that cannot match pruning.</text>');
    return '<figure class="sd-figure" data-skill-diagram="p37-routing">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Flow chart</span> Routing a query to one partition or to all of them</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="p37f-title p37f-desc">' +
      '<title id="p37f-title">Flow chart of query routing by partition key</title>' +
      '<desc id="p37f-desc">A query is checked for the partition key. If it names the key, other partitions are pruned and one partition or a few are read. If it does not, every partition is scanned.</desc>' +
      '<defs><marker id="' + m + '-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- C4 dynamic view ----------

  function dynamicDiagram() {
    const id = "p37-dynamic";
    const W = 960, H = 704;
    const p = ['<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"/>'];
    const c4 = (x, y, w, kind, name, type, desc) =>
      '<g data-diagram-box><rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="92" rx="4"/>' +
      '<rect class="c4-box ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="92" rx="4"/>' +
      '<text class="c4-name" x="' + (x + w / 2) + '" y="' + (y + 27) + '" text-anchor="middle">' + esc(name) + '</text>' +
      '<text class="c4-type" x="' + (x + w / 2) + '" y="' + (y + 47) + '" text-anchor="middle">[' + esc(type) + ']</text>' +
      desc.map((line, i) => '<text class="c4-desc" x="' + (x + w / 2) + '" y="' + (y + 66 + i * 17) + '" text-anchor="middle">' + esc(line) + '</text>').join("") +
      '</g>';
    const arrow = (d, head = true) => '<path class="c4-arrow" d="' + d + '"' + (head ? ' marker-end="url(#' + id + '-head)"' : '') + '/>';
    const label = (x, y, text, anchor = "middle") => '<text class="c4-arrow-label" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(text) + '</text>';

    p.push('<rect class="c4-deploy" x="16" y="12" width="928" height="290" rx="6"/>');
    p.push('<text class="c4-deploy-title" x="36" y="40">With the partition key: Customer 1</text>');
    p.push(c4(48, 56, 250, "is-client", "App", "Container", ["Reads Customer 1 orders"]));
    p.push(c4(658, 56, 250, "is-balancer", "Router", "PostgreSQL", ["Maps partition key", "to a partition"]));
    p.push(arrow("M 298 102 L 654 102"));
    p.push(label(476, 91, "1. Read Customer 1 orders"));

    p.push(arrow("M 783 148 L 783 190"));
    p.push(label(768, 174, "2. Look up the customer key", "end"));
    p.push(c4(658, 194, 250, "is-api", "Key lookup", "Partition key: customer", ["Customer key:", "Customer 1"]));
    p.push(c4(48, 194, 250, "is-inventory", "orders_c1", "Partition", ["Customer 1 orders", "Other 3 partitions skipped"]));
    p.push(arrow("M 658 240 L 302 240"));
    p.push(label(480, 229, "3. Read 1 partition"));

    p.push('<rect class="c4-deploy" x="16" y="318" width="928" height="318" rx="6"/>');
    p.push('<text class="c4-deploy-title" x="36" y="346">Without the partition key: all customers</text>');
    p.push(c4(48, 360, 250, "is-client", "App", "Container", ["Reads all customers' orders"]));
    p.push(c4(658, 360, 250, "is-balancer", "Router", "PostgreSQL", ["No partition key:", "scans every partition"]));
    p.push(arrow("M 298 406 L 654 406"));
    p.push(label(476, 395, "4. Read all customers' orders"));

    const parts = [40, 266, 492, 718];
    const centers = parts.map(x => x + 100);
    p.push(arrow("M 783 452 L 783 486", false));
    p.push(label(768, 476, "5. Scan all 4 partitions", "end"));
    p.push(arrow("M " + centers[0] + " 486 L " + centers[3] + " 486", false));
    parts.forEach((x, i) => {
      p.push(arrow("M " + centers[i] + " 486 L " + centers[i] + " 526"));
      p.push(c4(x, 530, 200, "is-inventory", "orders_c" + (i + 1), "Partition", ["Customer " + (i + 1) + " orders"]));
    });

    p.push('<text class="sd-note" x="480" y="664" text-anchor="middle">A range can follow dates. A hash uses a modulus and a remainder. The range from 1 to 10 excludes 10.</text>');
    p.push('<text class="sd-note" x="480" y="688" text-anchor="middle">By month, one customer\'s full year does not name a month, so it touches all 12 month partitions.</text>');

    return '<figure class="sd-figure" data-skill-diagram="' + id + '">' +
      '<figcaption class="sd-caption"><span class="sd-kind">C4 dynamic</span> A customer key reads one partition; all customers read four</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="' + id + '-title ' + id + '-desc">' +
      '<title id="' + id + '-title">C4 dynamic view of routing queries to customer partitions</title>' +
      '<desc id="' + id + '-desc">1. The app asks to read Customer 1 orders. 2. The router maps the customer partition key. 3. It reads orders_c1. 4 and 5. A query for all customers does not name the partition key, so the router scans orders_c1, orders_c2, orders_c3 and orders_c4.</desc>' +
      '<defs><marker id="' + id + '-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"/></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- simulation ----------

  function partitionCount(settings) {
    return settings.strategy === "customer" ? settings.customers : settings.months;
  }

  function partitionLabel(settings, i) {
    if (settings.strategy === "customer") return i < settings.customers ? "Customer " + (i + 1) : "New partition " + (i - settings.customers + 1);
    return i < settings.months ? monthName(i + 1) : "New partition " + (i - settings.months + 1);
  }

  // Which partitions a query touches.
  function touched(settings, view) {
    const n = partitionCount(settings);
    if (view.hot) return [0];
    if (settings.strategy === "customer" && view.scope === "one") return [Math.min(view.customer, settings.customers) - 1];
    return Array.from({ length: n }, (_, i) => i);
  }

  function buildGraph(settings, view) {
    const n = partitionCount(settings) + (view.hot && view.added ? 2 : 0);
    const lit = new Set(view.ran ? touched(settings, view) : []);
    const columns = [
      { id: "client", label: "Client" },
      { id: "app", label: "App server" },
      { id: "parts", label: "Partitioned table" }
    ];
    const nodes = [
      { id: "client", column: "client", kind: "client", label: "Client", detail: view.hot ? "Hot key" : view.scope === "one" ? "One customer" : "All customers" },
      { id: "app", column: "app", kind: "api", label: "App server", detail: settings.strategy === "customer" ? "Key: customer" : "Key: month", width: 170 }
    ];
    const edges = [{ id: "c-app", from: "client", to: "app" }];
    for (let i = 0; i < n; i += 1) {
      nodes.push({
        id: "p" + i, column: "parts", kind: "inventory", label: partitionLabel(settings, i),
        detail: lit.has(i) ? (view.hot ? "Hot partition" : "Read") : "Skipped",
        width: 180, pinned: lit.has(i), quiet: view.ran && !lit.has(i), full: view.hot && i === 0
      });
      edges.push({ id: "app-p" + i, from: "app", to: "p" + i, quiet: view.ran && !lit.has(i) });
    }
    return { columns, nodes, edges };
  }

  function resultText(settings, view) {
    if (!view.ran) return "Press Step to run the query.";
    const t = touched(settings, view);
    const n = partitionCount(settings);
    const rows = partitionTouch(settings.strategy, settings.customers, settings.months);
    if (view.hot) {
      return "Every request names the same hot key, so all of them land on the " + partitionLabel(settings, 0) + " partition. " +
        (view.added ? "Adding partitions does not split one key: the hot key still lands on 1 partition." : "One hot key stays on 1 partition.");
    }
    if (settings.strategy === "customer") {
      return view.scope === "one"
        ? "Customer " + Math.min(view.customer, settings.customers) + " names the partition key, so the query reads " + rows.one + " partition and skips " + (n - 1) + "."
        : "All customers touch " + rows.all + " partitions.";
    }
    return view.scope === "one"
      ? "One customer's year does not name a month, so it touches " + rows.one + " month partitions."
      : "The whole shop touches " + rows.all + " month partitions.";
  }

  function syncLab(root, settings, view) {
    if (!view.hot) return;
    const output = root.querySelector("#simulator [data-lesson-lab-output]");
    const status = root.querySelector("[data-lesson-lab-status]");
    if (!output || !status) return;
    output.querySelectorAll(".lesson-bars li").forEach(li => {
      const b = li.querySelector(".bar-label b");
      if (b) b.textContent = "1 partitions";
      li.querySelector(".bar-fill")?.style.setProperty("--bar-size", (100 / Math.max(settings.customers, settings.months, 1)) + "%");
    });
    status.textContent = "Hot key: every request names the same key, so it lands on 1 partition." + (view.added ? " Adding partitions does not split one key." : "");
  }

  function controlsMarkup() {
    return '<div class="placement-options p37-options" role="group" aria-label="Query to run">' +
      '<label class="p37-select">Query <select data-p37-scope><option value="one">One customer</option><option value="all">All customers</option></select></label>' +
      '<label class="p37-select">Customer <select data-p37-customer></select></label>' +
      '<label class="placement-internal"><input type="checkbox" data-p37-hot> Hot key</label>' +
      '<label class="placement-internal"><input type="checkbox" data-p37-added> Add partitions</label>' +
      '</div>' +
      '<p class="p37-result" role="status" data-p37-result></p>';
  }

  function connect(root, row) {
    if (row !== 37 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", partitionTables() + dynamicDiagram() + routingChart());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-p37-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim p37-sim";
    holder.dataset.p37Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Watch which partitions a query reads";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controlsMarkup());
    const mount = document.createElement("div");
    holder.append(mount);
    output.before(holder);

    let settings = readLabSettings(root);
    const view = { scope: "one", customer: 1, hot: false, added: false, ran: false };
    let labOverridden = false;
    const scope = holder.querySelector("[data-p37-scope]");
    const pick = holder.querySelector("[data-p37-customer]");
    const hot = holder.querySelector("[data-p37-hot]");
    const added = holder.querySelector("[data-p37-added]");
    const result = holder.querySelector("[data-p37-result]");

    const sim = globalThis.FlowSim.mount(mount, {
      label: "A query goes through the app server to the partitions of a table.",
      ...buildGraph(settings, view),
      route: () => {
        settings = readLabSettings(root);
        view.ran = true;
        const t = touched(settings, view);
        if (view.hot) return [{ path: ["c-app", "app-p0"] }, { path: ["c-app", "app-p0"], delay: 200 }, { path: ["c-app", "app-p0"], delay: 400 }];
        return t.map((i, k) => ({ path: ["c-app", "app-p" + i], delay: k * 120 }));
      },
      toggleHint: false,
      downLegend: false,
      sentLabel: "Queries sent",
      droppedLabel: "Unserved",
      interval: 1100
    });

    function fillPick() {
      view.customer = Math.min(view.customer, settings.customers);
      pick.innerHTML = Array.from({ length: settings.customers }, (_, i) => '<option value="' + (i + 1) + '">' + (i + 1) + '</option>').join("");
      pick.value = String(view.customer);
      pick.disabled = view.scope === "all" || view.hot;
    }

    function redraw() {
      sim.update(buildGraph(settings, view));
      fillPick();
      added.disabled = !view.hot;
      result.textContent = resultText(settings, view);
      if (view.hot) syncLab(root, settings, view);
      else if (labOverridden) {
        labOverridden = false;
        form.dispatchEvent(new Event("input"));
      }
      if (view.hot) labOverridden = true;
    }

    scope.addEventListener("change", () => { view.scope = scope.value === "all" ? "all" : "one"; redraw(); });
    pick.addEventListener("change", () => { view.customer = Number(pick.value) || 1; redraw(); });
    hot.addEventListener("change", () => { view.hot = hot.checked; if (!view.hot) { view.added = false; added.checked = false; } redraw(); });
    added.addEventListener("change", () => { view.added = added.checked; redraw(); });
    mount.addEventListener("click", event => {
      if (event.target.closest("[data-fs-step], [data-fs-play]")) setTimeout(redraw, 30);
      if (event.target.closest("[data-fs-reset]")) { view.ran = false; setTimeout(redraw, 30); }
    });
    const form = section.querySelector("[data-lesson-lab-form]");
    const afterLab = () => queueMicrotask(() => {
      settings = readLabSettings(root);
      view.ran = false;
      sim.reset();
      redraw();
    });
    form.addEventListener("input", afterLab);
    form.addEventListener("change", afterLab);
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      view.scope = "one";
      view.customer = 1;
      view.hot = false;
      view.added = false;
      scope.value = "one";
      hot.checked = false;
      added.checked = false;
      afterLab();
    });
    redraw();
  }

  globalThis.PartitionSim = { connect };
})();

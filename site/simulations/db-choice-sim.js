/**
 * Skill 32 (SQL versus NoSQL selection): ER diagram with a key-value view, a comparison table,
 * and a small FlowSim lab. Uses the skill 32 lab model: customers and ordersEach order rows per customer.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

  // ---------- model (same rule as accessRows in databases-models.js) ----------

  function accessRows(model, customers, ordersEach) {
    if (model === "session") return { one: 1, all: customers };
    return { one: 1 + ordersEach, all: customers * (1 + ordersEach) };
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const model = form?.elements.namedItem("model")?.value === "session" ? "session" : "tables";
    const read = (key, fallback) => {
      const value = form?.elements.namedItem(key)?.valueAsNumber;
      return Number.isFinite(value) ? Math.max(0, Math.round(value)) : fallback;
    };
    return { model, customers: Math.max(1, read("customers", 4)), ordersEach: read("ordersEach", 3) };
  }

  // ---------- diagrams ----------

  function erBox(x, y, w, name, attrs, kind) {
    const headH = 34;
    const rowH = 26;
    const h = headH + attrs.length * rowH + 8;
    let out = '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="3"></rect>' +
      '<rect class="er-box ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3"></rect>' +
      '<text class="er-title" x="' + (x + w / 2) + '" y="' + (y + 24) + '" text-anchor="middle">' + esc(name) + '</text>' +
      '<line class="er-line" x1="' + x + '" y1="' + (y + headH) + '" x2="' + (x + w) + '" y2="' + (y + headH) + '"></line>';
    attrs.forEach(([text, key], i) => {
      out += '<text class="er-attr' + (key ? " is-key" : "") + '" x="' + (x + 14) + '" y="' + (y + headH + 19 + i * rowH) + '">' + esc(text) + '</text>';
    });
    return out;
  }

  function modelDiagram() {
    const W = 960;
    const H = 336;
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.push('<line class="l23-split" x1="560" y1="16" x2="560" y2="314" stroke="var(--ink)" stroke-dasharray="6 6" opacity=".5"></line>');
    p.push('<text class="c4-deploy-title" x="280" y="36" text-anchor="middle">Relational tables</text>');
    p.push('<text class="c4-deploy-title" x="760" y="36" text-anchor="middle">Key-value store</text>');

    p.push(erBox(40, 70, 190, "customers", [["id (PK)", true], ["name", false]], "is-customers"));
    p.push(erBox(350, 70, 190, "orders", [["id (PK)", true], ["customer_id (FK)", true], ["NOT NULL", false]], "is-orders"));
    // one-to-many: customers 1 ----< orders
    p.push('<path class="er-rel" d="M 230 112 L 350 112"></path>');
    // one side: a single bar; many side: a crow's foot
    p.push('<line class="er-rel" x1="244" y1="101" x2="244" y2="123"></line>');
    p.push('<path class="er-rel" d="M 332 112 L 350 100 M 332 112 L 350 112 M 332 112 L 350 124"></path>');
    p.push('<text class="er-card" x="252" y="104" text-anchor="middle">1</text>');
    p.push('<text class="er-card" x="326" y="100" text-anchor="middle">*</text>');
    p.push('<text class="sd-note" x="290" y="228" text-anchor="middle">orders.customer_id references customers.id</text>');
    p.push('<text class="sd-note" x="290" y="250" text-anchor="middle">customer_id is NOT NULL and must match an existing customer.</text>');
    p.push('<text class="sd-note" x="290" y="288" text-anchor="middle">A read of one customer joins that customer row</text>');
    p.push('<text class="sd-note" x="290" y="310" text-anchor="middle">with the order rows that name it.</text>');

    const kx = 610;
    const vx = 760;
    const cw = 150;
    p.push('<text class="kv-head" x="' + (kx + cw / 2) + '" y="66" text-anchor="middle">key</text>');
    p.push('<text class="kv-head" x="' + (vx + cw / 2) + '" y="66" text-anchor="middle">value</text>');
    for (let i = 1; i <= 4; i += 1) {
      const y = 74 + (i - 1) * 40;
      p.push('<rect class="kv-cell is-key" x="' + kx + '" y="' + y + '" width="' + cw + '" height="34"></rect>');
      p.push('<text class="kv-text" x="' + (kx + 12) + '" y="' + (y + 22) + '">session:' + i + '</text>');
      p.push('<path class="er-rel" d="M ' + (kx + cw) + ' ' + (y + 17) + ' L ' + (vx - 6) + ' ' + (y + 17) + '" marker-end="url(#db32-arrow)"></path>');
      p.push('<rect class="kv-cell is-value" x="' + vx + '" y="' + y + '" width="' + cw + '" height="34"></rect>');
      p.push('<text class="kv-text" x="' + (vx + 12) + '" y="' + (y + 22) + '">session value ' + i + '</text>');
    }
    p.push('<text class="sd-note" x="760" y="262" text-anchor="middle">One key returns one value.</text>');
    p.push('<text class="sd-note" x="760" y="284" text-anchor="middle">No join to the order rows.</text>');

    return '<figure class="sd-figure" data-skill-diagram="db32-model">' +
      '<figcaption class="sd-caption"><span class="sd-kind">ER diagram</span> Two tables linked by a foreign key, beside a key-value map</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="db32-title db32-desc">' +
      '<title id="db32-title">ER diagram of customers and orders beside a key-value session map</title>' +
      '<desc id="db32-desc">The customers table has id and name. The orders table has id and customer_id, a foreign key that references customers.id, so each customer has many orders. The key-value store maps session:1 to session:4 to one value each.</desc>' +
      '<defs><marker id="db32-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  function compareTable() {
    const rows = [
      ["One customer", "Reads the customer row and that customer's order rows: 1 + orders per customer.", "Reads 1 session key."],
      ["Every customer", "Reads every customer row and every order row.", "Reads one session key per customer."],
      ["Related rows", "A join pairs the customer row with the order rows whose customer_id matches.", "No join. The value is whatever was stored under the key."],
      ["Write check", "customer_id is NOT NULL, and a foreign key rejects an order whose customer_id names no customer row.", "The key is chosen by the application. The store does not check another record."]
    ];
    return '<figure class="sd-figure lb-types" data-skill-diagram="db32-compare">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> Relational read versus key lookup</figcaption><table>' +
      '<thead><tr><th scope="col">Question</th><th scope="col">Relational read</th><th scope="col">Key lookup</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join("") +
      '</tbody></table></figure>';
  }

  // ---------- simulation ----------

  const COLUMNS = [
    { id: "client", label: "Client" },
    { id: "app", label: "App server" },
    { id: "stores", label: "Stores" }
  ];

  function buildGraph(settings) {
    const session = settings.model === "session";
    return {
      columns: COLUMNS,
      nodes: [
        { id: "client", column: "client", kind: "client", label: "Client", detail: session ? "Session lookup" : "Customer read" },
        { id: "app", column: "app", kind: "api", label: "App server", detail: session ? "Looks up one key" : "Joins tables" },
        { id: "db", column: "stores", kind: "inventory", label: "Relational DB", detail: settings.customers + " customers, " + settings.customers * settings.ordersEach + " orders", width: 200, quiet: session },
        { id: "kv", column: "stores", kind: "dns", label: "Key-value store", detail: settings.customers + " session keys", width: 200, quiet: !session }
      ],
      edges: [
        { id: "c-app", from: "client", to: "app" },
        { id: "app-db", from: "app", to: "db", quiet: session },
        { id: "app-kv", from: "app", to: "kv", quiet: !session }
      ]
    };
  }

  function panelMarkup(settings, view) {
    const session = settings.model === "session";
    const lit = view.ran;
    const one = view.scope === "one";
    const target = Math.min(view.customer, settings.customers);
    const rows = accessRows(settings.model, settings.customers, settings.ordersEach);
    let customers = "";
    let orders = "";
    let orderNo = 0;
    if (view.insert && lit && !session) {
      orders += '<tr class="is-rejected" data-db32-rejected><td>new</td><td>' + (settings.customers + 1) + '</td></tr>';
    }
    for (let c = 1; c <= settings.customers; c += 1) {
      const on = lit && !session && !view.insert && (!one || c === target);
      customers += '<tr' + (on ? ' class="is-lit"' : "") + ' data-db32-customer="' + c + '"><td>' + c + '</td><td>Customer ' + c + '</td></tr>';
      for (let o = 1; o <= settings.ordersEach; o += 1) {
        orderNo += 1;
        orders += '<tr' + (on ? ' class="is-lit"' : "") + '><td>' + orderNo + '</td><td>' + c + '</td></tr>';
      }
    }

    let keys = "";
    for (let c = 1; c <= settings.customers; c += 1) {
      const on = lit && session && (!one || c === target);
      keys += '<tr' + (on ? ' class="is-lit"' : "") + ' data-db32-key="' + c + '"><td>session:' + c + '</td><td>session value ' + c + '</td></tr>';
    }
    let result;
    if (!lit) {
      result = "Press Step to send the request.";
    } else if (view.insert && !session) {
      result = "Insert rejected: customer_id " + (settings.customers + 1) + " does not appear in customers. customer_id is NOT NULL, so the foreign key keeps every order tied to an existing customer.";
    } else if (session) {
      result = one
        ? "Session lookup for customer " + target + " opened 1 key."
        : "Session lookups for every customer opened " + rows.all + " keys.";
    } else {
      result = one
        ? "Relational read of customer " + target + " opened 1 customer row + " + settings.ordersEach + " order rows = " + rows.one + " rows."
        : "Relational read of every customer opened " + settings.customers + " customer rows + " + settings.customers * settings.ordersEach + " order rows = " + rows.all + " rows.";
    }
    return '<div class="db32-panel">' +
      '<div class="db32-store' + (session ? " is-idle" : "") + '" data-db32-store="tables"><h4>Relational DB</h4><div class="db32-scroll">' +
      '<table><caption>customers</caption><thead><tr><th>id</th><th>name</th></tr></thead><tbody>' + customers + '</tbody></table>' +
      '<table><caption>orders</caption><thead><tr><th>id</th><th>customer_id</th></tr></thead><tbody>' + orders + '</tbody></table>' +
      '</div></div>' +
      '<div class="db32-store' + (session ? "" : " is-idle") + '" data-db32-store="session"><h4>Key-value store</h4><div class="db32-scroll">' +
      '<table><caption>sessions</caption><thead><tr><th>key</th><th>value</th></tr></thead><tbody>' + keys + '</tbody></table>' +
      '</div></div></div>' +
      '<p class="db32-result" role="status" data-db32-result>' + esc(result) + '</p>';
  }

  function controlsMarkup() {
    return '<div class="placement-options db32-options" role="group" aria-label="Request to send">' +
      '<label class="db32-select">Read <select data-db32-scope><option value="one">One customer</option><option value="all">Every customer</option></select></label>' +
      '<label class="db32-select">Customer <select data-db32-customer-pick></select></label>' +
      '<button type="button" class="button" data-db32-insert>Insert order for missing customer</button>' +
      '</div>';
  }

  function connect(root, row) {
    if (row !== 32 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", modelDiagram() + compareTable());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-db32-sim]")) return;

    const holder = document.createElement("div");
    holder.className = "placement-sim db32-sim";
    holder.dataset.db32Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Watch which records one request opens";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controlsMarkup());
    const mount = document.createElement("div");
    holder.append(mount);
    const panel = document.createElement("div");
    panel.dataset.db32Panel = "";
    holder.append(panel);
    output.before(holder);

    const view = { scope: "one", customer: 1, insert: false, ran: false, pendingInsert: false };
    let settings = readLabSettings(root);

    const sim = globalThis.FlowSim.mount(mount, {
      label: "A client asks the app server for a customer read from relational tables or a session lookup in a key-value store.",
      ...buildGraph(settings),
      route: () => {
        settings = readLabSettings(root);
        const session = settings.model === "session";
        if (view.pendingInsert && !session) return [{ path: ["c-app", "app-db"], drop: true, note: "!" }];
        return [{ path: ["c-app", session ? "app-kv" : "app-db"] }];
      },
      toggleHint: false,
      downLegend: false,
      counters: [
        { id: "db", label: "Reached relational DB", nodes: ["db"] },
        { id: "kv", label: "Reached key-value store", nodes: ["kv"] }
      ],
      sentLabel: "Requests sent",
      droppedLabel: "Rejected writes",
      interval: 1000
    });

    const scope = holder.querySelector("[data-db32-scope]");
    const pick = holder.querySelector("[data-db32-customer-pick]");
    const insert = holder.querySelector("[data-db32-insert]");

    function fillPick() {
      const current = Math.min(view.customer, settings.customers);
      view.customer = current;
      pick.innerHTML = Array.from({ length: settings.customers }, (_, i) => '<option value="' + (i + 1) + '">' + (i + 1) + '</option>').join("");
      pick.value = String(current);
      pick.disabled = view.scope === "all";
    }

    function renderPanel() {
      panel.innerHTML = panelMarkup(settings, view);
    }

    function syncControl() {
      const session = settings.model === "session";
      insert.disabled = session;
      insert.title = session ? "Foreign keys belong to the relational tables." : "";
    }

    function refresh(clearRun) {
      settings = readLabSettings(root);
      if (clearRun) {
        view.ran = false;
        view.insert = false;
        view.pendingInsert = false;
      }
      fillPick();
      syncControl();
      sim.update(buildGraph(settings));
      renderPanel();
    }

    scope.addEventListener("change", () => {
      view.scope = scope.value === "all" ? "all" : "one";
      view.insert = false;
      refresh(false);
    });
    pick.addEventListener("change", () => {
      view.customer = Number(pick.value) || 1;
      view.insert = false;
      refresh(false);
    });
    insert.addEventListener("click", () => {
      view.pendingInsert = true;
      sim.step();
      queueMicrotask(afterStep);
    });

    const afterStep = () => {
      view.insert = view.pendingInsert && settings.model !== "session";
      view.pendingInsert = false;
      view.ran = true;
      renderPanel();
    };
    mount.addEventListener("click", event => {
      if (event.target.closest("[data-fs-step], [data-fs-play]")) queueMicrotask(afterStep);
    });
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => {
      view.ran = false;
      view.insert = false;
      renderPanel();
    });

    const form = section.querySelector("[data-lesson-lab-form]");
    const afterLab = () => queueMicrotask(() => refresh(true));
    form.addEventListener("input", afterLab);
    form.addEventListener("change", afterLab);
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      view.scope = "one";
      view.customer = 1;
      scope.value = "one";
      sim.reset();
      afterLab();
    });
    refresh(true);
  }

  globalThis.DbChoiceSim = { connect };
})();

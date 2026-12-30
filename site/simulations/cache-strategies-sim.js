/* Skill 26: C4 Dynamic diagrams and animated simulation for cache strategies. */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function c4Box(x, y, w, h, kind, name, type, lines) {
    const body = lines.map((line, i) => '<text class="c4-desc" x="' + (x + 12) + '" y="' + (y + 52 + i * 16) + '">' + esc(line) + "</text>").join("");
    return '<g>' +
      '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="4"/>' +
      '<rect class="c4-box is-' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"/>' +
      '<text class="c4-name" x="' + (x + 12) + '" y="' + (y + 22) + '">' + esc(name) + "</text>" +
      '<text class="c4-type" x="' + (x + 12) + '" y="' + (y + 37) + '">' + esc("[" + type + "]") + "</text>" +
      body +
    "</g>";
  }

  function c4Arrow(points, prefix, dashed = false) {
    const d = points.map((p, i) => (i ? "L" : "M") + " " + p[0] + " " + p[1]).join(" ");
    return '<path class="c4-arrow' + (dashed ? " is-dashed" : "") + '" d="' + d + '" marker-end="url(#' + prefix + '-arrow)"/>';
  }

  function c4Label(x, y, text, anchor = "middle") {
    return '<text class="c4-arrow-label" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(text) + "</text>";
  }

  function defs(prefix) {
    return '<defs><marker id="' + prefix + '-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker></defs>';
  }

  function fourBoxes(clientNote, appNote, cacheNote, dbNote) {
    return [
      c4Box(22, 118, 152, 92, "client", "Client", "Caller", clientNote),
      c4Box(246, 118, 170, 92, "api", "App server", "Container", appNote),
      c4Box(500, 32, 180, 92, "dns", "Cache", "In-memory", cacheNote),
      c4Box(500, 204, 180, 92, "inventory", "Database", "Durable store", dbNote)
    ].join("");
  }

  function cacheAsideDiagram() {
    const p = "cs26-aside";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 364" role="img" aria-label="C4 Dynamic diagram for cache-aside write and next read miss">',
      defs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="364"/>',
      fourBoxes(["Updates price", "100 -> 80"], ["Writes DB first,", "then DELs cache"], ["No SET on write;", "filled on miss"], ["Source of truth", "price: 80"]),
      c4Arrow([[174, 152], [246, 152]], p),
      c4Label(210, 141, "1. Write 80"),
      c4Arrow([[416, 184], [500, 236]], p),
      c4Label(456, 232, "2. UPDATE 80"),
      c4Arrow([[416, 140], [500, 86]], p),
      c4Label(450, 95, "3. DEL key"),
      c4Arrow([[246, 178], [174, 178]], p, true),
      c4Label(210, 198, "4. Ack"),
      // Next read miss annotated on the right
      '<rect class="c4-deploy" x="712" y="26" width="226" height="276" rx="6"/>',
      '<text class="c4-deploy-title" x="726" y="52">Next read (cache miss)</text>',
      '<text class="c4-desc" x="726" y="82">5. App -> Cache: GET key (miss)</text>',
      '<text class="c4-desc" x="726" y="110">6. App -> DB: SELECT -> 80</text>',
      '<text class="c4-desc" x="726" y="138">7. App -> Cache: SET key = 80</text>',
      '<text class="c4-desc" x="726" y="166">8. App -> Client: return 80</text>',
      '<text class="c4-type" x="726" y="210">[Key rule]</text>',
      '<text class="c4-desc" x="726" y="232">Cache-aside writes usually DEL</text>',
      '<text class="c4-desc" x="726" y="250">the key rather than SET the new</text>',
      '<text class="c4-desc" x="726" y="268">value, to avoid racing writers.</text>',
      '<text class="sd-note" x="22" y="344">Cache-aside: UPDATE the durable store first, then DEL the cached copy so the next read reloads 80.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-cache-aside"><figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span> Cache-aside: write DB, delete cache, load on miss</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function writeThroughDiagram() {
    const p = "cs26-through";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 364" role="img" aria-label="C4 Dynamic diagram for app-managed write-through">',
      defs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="364"/>',
      fourBoxes(["Updates price", "100 -> 80"], ["Updates DB,", "then Cache"], ["Updated in same", "write: 80"], ["Committed first", "price: 80"]),
      c4Arrow([[174, 152], [246, 152]], p),
      c4Label(210, 141, "1. Write 80"),
      c4Arrow([[416, 184], [500, 236]], p),
      c4Label(456, 232, "2. UPDATE 80"),
      c4Arrow([[416, 140], [500, 86]], p),
      c4Label(452, 95, "3. SET 80"),
      c4Arrow([[246, 178], [174, 178]], p, true),
      c4Label(210, 198, "4. Ack (both)"),
      '<rect class="c4-deploy" x="712" y="26" width="226" height="276" rx="6"/>',
      '<text class="c4-deploy-title" x="726" y="52">App-managed pattern</text>',
      '<text class="c4-desc" x="726" y="80">Shown here: ElastiCache-style</text>',
      '<text class="c4-desc" x="726" y="98">write-through (app writes DB</text>',
      '<text class="c4-desc" x="726" y="116">then cache). Redis-managed</text>',
      '<text class="c4-desc" x="726" y="134">write-through routes via cache.</text>',
      '<text class="c4-type" x="726" y="176">[Not atomic]</text>',
      '<text class="c4-desc" x="726" y="198">DB commit and cache SET are</text>',
      '<text class="c4-desc" x="726" y="216">two separate calls. If SET</text>',
      '<text class="c4-desc" x="726" y="234">fails, the cache stays stale</text>',
      '<text class="c4-desc" x="726" y="252">until deleted or expired.</text>',
      '<text class="sd-note" x="22" y="344">Write-through: every write pays for both the database UPDATE and the cache SET before returning.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-write-through"><figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span> Write-through (app-managed): update DB and cache before ack</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function writeBehindDiagram() {
    const p = "cs26-back";
    const svg = [
      '<svg class="sd-svg" viewBox="0 0 960 364" role="img" aria-label="C4 Dynamic diagram for write-behind asynchronous flush">',
      defs(p),
      '<rect class="sd-bg" x="0" y="0" width="960" height="364"/>',
      fourBoxes(["Updates price", "100 -> 80"], ["Writes cache,", "acks right away"], ["Holds dirty 80", "until flush"], ["Still 100 at ack;", "80 after flush"]),
      c4Arrow([[174, 152], [246, 152]], p),
      c4Label(210, 141, "1. Write 80"),
      c4Arrow([[416, 140], [500, 86]], p),
      c4Label(444, 95, "2. SET 80 (dirty)"),
      c4Arrow([[246, 178], [174, 178]], p, true),
      c4Label(210, 198, "3. Ack (fast)"),
      c4Arrow([[590, 124], [590, 204]], p, true),
      c4Label(590, 168, "4. Later flush: UPDATE 80"),
      '<rect class="c4-deploy" x="712" y="26" width="226" height="276" rx="6"/>',
      '<text class="c4-deploy-title" x="726" y="52">Durability window</text>',
      '<text class="c4-desc" x="726" y="82">At step 3 (ack):</text>',
      '<text class="c4-desc" x="726" y="102">Cache = 80 (dirty)</text>',
      '<text class="c4-desc" x="726" y="122">Database = 100 (old)</text>',
      '<text class="c4-type" x="726" y="164">[Failure risk]</text>',
      '<text class="c4-desc" x="726" y="186">If the cache dies before step 4,</text>',
      '<text class="c4-desc" x="726" y="204">the acknowledged 80 is lost</text>',
      '<text class="c4-desc" x="726" y="222">and the database still has 100.</text>',
      '<text class="c4-desc" x="726" y="248">After flush: both hold 80.</text>',
      '<text class="sd-note" x="22" y="344">Write-behind (write-back): the client gets an ack before the database is updated; flush runs asynchronously later.</text>',
      "</svg>"
    ].join("");
    return '<figure class="sd-figure" data-skill-diagram="c4-write-behind"><figcaption class="sd-caption"><span class="sd-kind">C4 Dynamic</span> Write-behind (write-back): write cache now, flush DB later</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }


  function valuesTable() {
    const rows = [
      ["Cache-aside (after write)", "Empty (DEL key)", "80", "No — DB already has 80; next read misses and loads 80"],
      ["Write-through (after ack)", "80", "80", "No — DB committed 80 before ack (not atomic if SET fails)"],
      ["Write-behind (before flush)", "80 (dirty)", "100", "Yes — cache holds the only copy of 80 until flush"],
      ["Write-behind (after flush)", "80", "80", "No — async flush wrote 80 to the durable store"]
    ];
    return '<figure class="lb-types" data-skill-diagram="cache-strategy-values">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> Cache value and store value after writing 100 -> 80</figcaption>' +
      '<div class="sd-scroll"><table><thead><tr><th scope="col">Strategy &amp; moment</th><th scope="col">Cache value</th><th scope="col">Store value</th><th scope="col">Lost if cache fails?</th></tr></thead><tbody>' +
      rows.map(row => '<tr><th scope="row">' + esc(row[0]) + "</th><td>" + esc(row[1]) + "</td><td>" + esc(row[2]) + "</td><td>" + esc(row[3]) + "</td></tr>").join("") +
      "</tbody></table></div></figure>";
  }


  const COLUMNS = [
    { id: "client", label: "Client" },
    { id: "app", label: "App" },
    { id: "cache", label: "Cache" },
    { id: "db", label: "Database" }
  ];

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const strategy = form?.elements.namedItem("strategy")?.value || "aside";
    const flushed = Boolean(form?.elements.namedItem("flushed")?.checked);
    return { strategy, flushed };
  }

  function computeState(settings, down) {
    const cacheDown = down.has("cache");
    const { strategy, flushed } = settings;
    if (strategy === "back" && !flushed) {
      if (cacheDown) {
        return {
          durable: 100,
          nextRead: 100,
          cacheVal: "Lost (cache down)",
          lostLabel: "Lost (cache died)",
          status: "The cache failed before the write-behind flush reached the store. Price 80 is lost; the store and the next read both return 100."
        };
      }
      return {
        durable: 100,
        nextRead: 80,
        cacheVal: "80 (dirty, unflushed)",
        lostLabel: "Yes",
        status: "Write-behind shows 80 from the cache while the store still has 100. Losing the cache before the flush drops the new price."
      };
    }
    if (strategy === "back") {
      return {
        durable: 80,
        nextRead: 80,
        cacheVal: cacheDown ? "Down (DB has 80)" : "80 (flushed)",
        lostLabel: "No",
        status: cacheDown
          ? "The flush already stored 80 before the cache went down. The store and the next read still return 80."
          : "The flush stored 80. A cache read and the store both return 80."
      };
    }
    if (strategy === "through") {
      return {
        durable: 80,
        nextRead: 80,
        cacheVal: cacheDown ? "Down (DB has 80)" : "80",
        lostLabel: "No",
        status: cacheDown
          ? "Write-through committed 80 to the database, while the cache SET failed because the cache is down. The next read falls back to 80."
          : "Write-through stores 80 in the database and the cache before it finishes. The next read is 80."
      };
    }
    return {
      durable: 80,
      nextRead: 80,
      cacheVal: cacheDown ? "Down (DB has 80)" : "Empty (DEL) -> 80 on read",
      lostLabel: "No",
      status: cacheDown
        ? "Cache-aside already wrote 80 to the database. With the cache down, reads go straight to the database and still return 80."
        : "Cache-aside writes 80 to the store and drops the cached 100. The next read loads 80."
    };
  }

  function buildGraph(settings, down) {
    const s = computeState(settings, down);
    const { strategy, flushed } = settings;
    const isBack = strategy === "back";
    const appDetail = strategy === "aside"
      ? "UPDATE DB, DEL cache"
      : strategy === "through"
        ? "UPDATE DB, SET cache"
        : flushed
          ? "SET cache + flush"
          : "SET cache (no flush)";
    const nodes = [
      { id: "client", column: "client", kind: "client", label: "Client", detail: "Price 100 -> 80" },
      { id: "app", column: "app", kind: "api", label: "App server", detail: appDetail },
      { id: "cache", column: "cache", kind: "cache", label: "Cache", detail: s.cacheVal, toggle: true, pinned: isBack && !flushed && !down.has("cache") },
      { id: "db", column: "db", kind: "db", label: "Database", detail: "Durable: " + s.durable }
    ];
    const edges = [
      { id: "c-a", from: "client", to: "app" },
      { id: "a-cache", from: "app", to: "cache", dashed: strategy === "aside" },
      { id: "a-db", from: "app", to: "db", kind: "bypass", quiet: isBack },
      { id: "cache-db", from: "cache", to: "db", dashed: true, quiet: !isBack || !flushed }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function mountStrategySim(host, readSettings, onChange) {
    const initial = buildGraph(readSettings(), new Set());
    let sim;
    function route(tick, state) {
      const { strategy, flushed } = readSettings();
      const cacheDown = state.down.has("cache");
      if (strategy === "aside") {
        if (tick % 2 === 1) {
          return [
            { path: ["c-a", "a-db"], note: "80" },
            { path: ["a-cache"], note: "DEL", drop: cacheDown, after: { index: 0, node: "app" } }
          ];
        }
        const routes = [
          { path: ["c-a", "a-cache"], note: "GET", drop: cacheDown },
          { path: ["a-db"], note: "80", after: { index: 0, node: "app" } }
        ];
        if (!cacheDown) routes.push({ path: ["a-cache"], note: "SET", delay: 360 });
        return routes;
      }
      if (strategy === "through") {
        return [
          { path: ["c-a", "a-db"], note: "80" },
          { path: ["a-cache"], note: "SET", drop: cacheDown, after: { index: 0, node: "app" } }
        ];
      }
      const routes = [{ path: ["c-a", "a-cache"], note: "80", drop: cacheDown }];
      if (flushed && !cacheDown) {
        routes.push({ path: ["cache-db"], note: "FL", after: { index: 0, node: "cache" } });
      }
      return routes;
    }

    sim = globalThis.FlowSim.mount(host, {
      ...initial,
      route,
      label: "Cache strategy write and read simulation",
      sentLabel: "Operations",
      dropLabel: "Cache failures",
      legendHint: "Click Cache to simulate losing it before a flush.",
      onToggle: () => {
        redraw();
        onChange?.();
      }
    });

    function redraw() {
      const next = buildGraph(readSettings(), new Set(sim.down()));
      sim.update(next);
    }

    sim.strategies = { redraw };
    return sim;
  }


  function renderLab(root, settings, down) {
    const output = root.querySelector("#simulator [data-lesson-lab-output]");
    const status = root.querySelector("[data-lesson-lab-status]");
    if (!output || !status || output.querySelector(".lesson-chart") === null) return;
    const r = computeState(settings, down);
    const bars = [
      ["Durable store", r.durable],
      ["Next read", r.nextRead]
    ];
    output.querySelectorAll(".lesson-bars li").forEach((li, i) => {
      if (!bars[i]) return;
      li.querySelector(".bar-label b").textContent = String(bars[i][1]);
      li.querySelector(".bar-fill").style.setProperty("--bar-size", bars[i][1] + "%");
    });
    const dds = output.querySelectorAll(".lesson-stats dd");
    if (dds[0]) dds[0].textContent = r.lostLabel;
    status.textContent = r.status;
  }

  function controlsMarkup() {
    return '<div class="placement-options" role="group" aria-label="Write-behind flush controls">' +
      '<button type="button" class="button" data-cache-flush>Flush write-behind to DB now</button>' +
      '<button type="button" class="button" data-cache-kill aria-pressed="false">Kill cache</button>' +
    "</div>";
  }

  function connect(root, row) {
    if (row !== 26 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", cacheAsideDiagram() + writeThroughDiagram() + writeBehindDiagram() + valuesTable());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-cache-strategies-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.cacheStrategiesSim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Watch how each strategy updates the cache and store";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controlsMarkup());
    const mount = document.createElement("div");
    holder.append(mount);
    output.before(holder);

    const readout = document.createElement("ul");
    readout.className = "placement-cache";
    readout.setAttribute("aria-label", "Live cache and store values");
    readout.dataset.cacheValues = "";

    const sim = mountStrategySim(mount, () => readLabSettings(root), () => syncLab());
    sim.root.querySelector(".fs-stage").after(readout);

    const form = section.querySelector("[data-lesson-lab-form]");
    const flushBtn = holder.querySelector("[data-cache-flush]");
    const killBtn = holder.querySelector("[data-cache-kill]");

    function syncLab() {
      const settings = readLabSettings(root);
      const down = new Set(sim.down());
      const r = computeState(settings, down);
      renderLab(root, settings, down);
      const cacheDown = down.has("cache");
      flushBtn.disabled = settings.strategy !== "back" || settings.flushed || cacheDown;
      killBtn.setAttribute("aria-pressed", cacheDown ? "true" : "false");
      killBtn.textContent = cacheDown ? "Restore cache" : "Kill cache";
      readout.innerHTML = [
        ["Cache value", r.cacheVal],
        ["Store value", String(r.durable)],
        ["Next read", String(r.nextRead)]
      ].map(([k, v]) => "<li><b>" + esc(k) + "</b><span>" + esc(v) + "</span></li>").join("");
    }

    flushBtn.addEventListener("click", () => {
      const box = form.elements.namedItem("flushed");
      if (box && !box.checked) {
        box.checked = true;
        form.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });

    killBtn.addEventListener("click", () => {
      sim.toggle("cache");
    });

    const afterLab = () => queueMicrotask(() => {
      sim.strategies.redraw();
      syncLab();
    });
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", afterLab);
    form.addEventListener("input", afterLab);
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => {
      sim.reset();
      afterLab();
    });
    syncLab();
  }

  globalThis.CacheStrategiesSim = { connect };
})();

/**
 * Skill 35 (Replication): C4 Deployment of two regions in three variants, C4 Dynamic write paths,
 * and a FlowSim lab for leader-follower, multi-leader and leaderless replication.
 * Uses the skill 35 lab model: writers, acknowledgements and conflicts per mode and region count.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

  // Same rule as replicationPlan in databases-models.js.
  function replicationPlan(mode, regions) {
    if (mode === "leader") return { writers: 1, acks: 1, conflicts: 0 };
    if (mode === "multi") return { writers: regions, acks: 1, conflicts: regions > 1 ? 1 : 0 };
    return { writers: regions, acks: 2, conflicts: 0 };
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const raw = form?.elements.namedItem("mode")?.value;
    const mode = raw === "multi" || raw === "leaderless" ? raw : "leader";
    const value = form?.elements.namedItem("regions")?.valueAsNumber;
    const regions = Number.isFinite(value) ? Math.min(6, Math.max(1, Math.round(value))) : 2;
    return { mode, regions };
  }

  const MODE_NAMES = { leader: "Leader-follower", multi: "Multi-leader", leaderless: "Leaderless" };

  // ---------- shared drawing helpers ----------

  function c4Box(x, y, w, h, kind, name, type, lines) {
    const cx = x + w / 2;
    let out = '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" rx="4"></rect>' +
      '<rect class="c4-box ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"></rect>' +
      '<text class="c4-name r35-name" x="' + cx + '" y="' + (y + 24) + '" text-anchor="middle">' + esc(name) + '</text>' +
      '<text class="c4-type" x="' + cx + '" y="' + (y + 42) + '" text-anchor="middle">[' + esc(type) + ']</text>';
    (lines || []).forEach((line, i) => {
      out += '<text class="c4-desc" x="' + cx + '" y="' + (y + 62 + i * 17) + '" text-anchor="middle">' + esc(line) + '</text>';
    });
    return out;
  }

  function region(x, y, w, h, title, type = "Region") {
    return '<rect class="c4-deploy" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"></rect>' +
      '<text class="c4-deploy-title r35-region" x="' + (x + 12) + '" y="' + (y + 24) + '">' + esc(title) + '</text>' +
      '<text class="c4-type" x="' + (x + 12) + '" y="' + (y + 41) + '">[' + esc(type) + ']</text>';
  }

  function arrow(d, marker, dashed) {
    return '<path class="c4-arrow' + (dashed ? " is-dashed" : "") + '" d="' + d + '" marker-end="url(#' + marker + ')"></path>';
  }

  function label(x, y, text, anchor = "middle") {
    return '<text class="c4-arrow-label r35-label" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(text) + '</text>';
  }

  function defs(prefix) {
    return '<defs><marker id="' + prefix + '-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker>' +
      '<marker id="' + prefix + '-open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10" class="sd-arrow-open"></path></marker></defs>';
  }

  // ---------- C4 Deployment, three variants ----------

  function deploymentDiagram() {
    const W = 960;
    const H = 560;
    const p = [];
    const m = "r35dep";
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    const panels = [
      [12, "Leader-follower"],
      [328, "Multi-leader"],
      [644, "Leaderless (Dynamo, 2007)"]
    ];
    panels.forEach(([x, title]) => {
      p.push('<rect class="r35-panel" x="' + x + '" y="12" width="304" height="470" rx="6"></rect>');
      p.push('<text class="c4-deploy-title" x="' + (x + 152) + '" y="40" text-anchor="middle">' + esc(title) + '</text>');
    });

    // Leader-follower
    p.push(region(32, 58, 264, 150, "Region A"));
    p.push(c4Box(60, 108, 208, 80, "is-api", "Primary", "Database", ["Accepts writes", "Produces WAL"]));
    p.push(region(32, 290, 264, 150, "Region B"));
    p.push(c4Box(60, 340, 208, 80, "is-inventory", "Standby", "Database", ["Applies WAL", "Read-only queries"]));
    p.push(arrow("M 164 188 L 164 340", m + "-head"));
    p.push(label(176, 256, "WAL (async by default)", "start"));
    p.push('<text class="sd-note r35-note" x="164" y="466" text-anchor="middle">One writer. The standby follows.</text>');

    // Multi-leader
    p.push(region(348, 58, 264, 150, "Region A"));
    p.push(c4Box(376, 108, 208, 80, "is-api", "Leader A", "Database", ["Accepts writes"]));
    p.push(region(348, 290, 264, 150, "Region B"));
    p.push(c4Box(376, 340, 208, 80, "is-api", "Leader B", "Database", ["Accepts writes"]));
    p.push(arrow("M 440 188 L 440 340", m + "-head"));
    p.push(arrow("M 520 340 L 520 188", m + "-head"));
    p.push(label(480, 256, "replicate"));
    p.push('<text class="sd-note r35-note" x="480" y="466" text-anchor="middle">Same profile edited in both: 1 conflict.</text>');

    // Leaderless
    p.push(region(664, 58, 264, 382, "Replica set, N = 3", "Replicas"));
    p.push(c4Box(692, 112, 208, 76, "is-balancer", "Replica 1", "Coordinator", ["In the preference list"]));
    p.push(c4Box(692, 226, 208, 70, "is-inventory", "Replica 2", "Replica", []));
    p.push(c4Box(692, 334, 208, 70, "is-inventory", "Replica 3", "Replica", []));
    p.push(arrow("M 740 188 L 740 226", m + "-head"));
    p.push(arrow("M 852 188 L 852 226 L 852 334", m + "-head"));
    p.push(label(796, 214, "write"));
    p.push('<text class="sd-note r35-note" x="796" y="466" text-anchor="middle">Coordinator waits for W = 2 of 3.</text>');

    p.push('<text class="sd-note" x="480" y="512" text-anchor="middle">Leader-follower: PostgreSQL log shipping, one primary. Multi-leader: a writer in each region.</text>');
    p.push('<text class="sd-note" x="480" y="536" text-anchor="middle">Leaderless: any node may receive a write; a node in the key\'s preference list coordinates it. Common (N, R, W) = (3, 2, 2).</text>');

    return '<figure class="sd-figure" data-skill-diagram="r35-deployment">' +
      '<figcaption class="sd-caption"><span class="sd-kind">C4 deployment</span> Two regions, three ways to place the writers</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="r35dep-title r35dep-desc">' +
      '<title id="r35dep-title">C4 deployment view of leader-follower, multi-leader and leaderless replication</title>' +
      '<desc id="r35dep-desc">Leader-follower: Region A holds the primary, which accepts writes and produces WAL; Region B holds a standby that applies the WAL and answers read-only queries. Multi-leader: Region A and Region B each hold a leader that accepts writes, and the leaders replicate to each other. Leaderless: three replicas, and replica 1, a node in the key\'s preference list, coordinates the write and waits for 2 of 3.</desc>' +
      defs(m) + p.join("") + '</svg></div></figure>';
  }

  // ---------- C4 Dynamic write paths ----------

  function head(x, y, w, name, type, kind) {
    return '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="52" rx="4"></rect>' +
      '<rect class="sd-head ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="52" rx="4"></rect>' +
      '<text class="sd-head-label r35-head" x="' + (x + w / 2) + '" y="' + (y + 23) + '" text-anchor="middle">' + esc(name) + '</text>' +
      '<text class="c4-type" x="' + (x + w / 2) + '" y="' + (y + 41) + '" text-anchor="middle">' + esc(type) + '</text>';
  }

  function message(x1, x2, y, text, marker, dashed) {
    const dir = x2 > x1 ? 1 : -1;
    return '<line class="sd-msg' + (dashed ? " is-reply" : "") + '" x1="' + (x1 + dir * 7) + '" y1="' + y + '" x2="' + (x2 - dir * 9) + '" y2="' + y + '" marker-end="url(#' + marker + ')"></line>' +
      '<text class="sd-msg-label r35-msg" x="' + ((x1 + x2) / 2) + '" y="' + (y - 9) + '" text-anchor="middle">' + esc(text) + '</text>';
  }

  function selfMessage(x, y, lines, marker) {
    let out = '<path class="sd-msg" d="M ' + (x + 7) + ' ' + y + ' h 34 v 22 h -32" marker-end="url(#' + marker + ')"></path>';
    lines.forEach((line, i) => {
      out += '<text class="sd-msg-label r35-msg" x="' + (x + 50) + '" y="' + (y + 6 + i * 17) + '">' + esc(line) + '</text>';
    });
    return out;
  }

  function dynamicDiagram() {
    const W = 960;
    const H = 470;
    const m = "r35dyn";
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    const titles = [[170, "Leader-follower"], [490, "Multi-leader"], [800, "Leaderless"]];
    titles.forEach(([x, t]) => p.push('<text class="c4-deploy-title" x="' + x + '" y="32" text-anchor="middle">' + t + '</text>'));
    p.push('<line class="r35-split" x1="330" y1="16" x2="330" y2="440"></line>');
    p.push('<line class="r35-split" x1="640" y1="16" x2="640" y2="440"></line>');

    const lanes = [
      [[50, "Client", "[Person]", "is-client", 76], [170, "Primary", "[Region A]", "is-api", 96], [280, "Standby", "[Region B]", "is-inventory", 90]],
      [[370, "Client", "[Person]", "is-client", 76], [490, "Leader A", "[Region A]", "is-api", 96], [600, "Leader B", "[Region B]", "is-api", 90]],
      [[680, "Client", "[Person]", "is-client", 76], [790, "Coordinator", "[Replica 1]", "is-balancer", 110], [905, "Replicas", "[2 and 3]", "is-inventory", 90]]
    ];
    lanes.forEach(group => {
      group.forEach(([cx, name, type, kind, w]) => {
        p.push(head(cx - w / 2, 48, w, name, type, kind));
        p.push('<line class="sd-life" x1="' + cx + '" y1="100" x2="' + cx + '" y2="400"></line>');
      });
    });

    // Leader-follower
    p.push(message(50, 170, 150, "1. Write", m + "-head"));
    p.push(message(170, 50, 210, "2. Ack", m + "-open", true));
    p.push(message(170, 280, 280, "3. WAL record", m + "-head"));
    p.push('<text class="sd-note r35-note" x="170" y="430" text-anchor="middle">Ack does not wait for the standby.</text>');

    // Multi-leader
    p.push(message(370, 490, 150, "1. Write profile", m + "-head"));
    p.push(message(490, 370, 200, "2. Ack", m + "-open", true));
    p.push(message(600, 490, 270, "3. Concurrent edit", m + "-head"));
    p.push(message(490, 600, 330, "4. Replicate", m + "-head"));
    p.push('<text class="sd-note r35-note" x="490" y="430" text-anchor="middle">Both edits kept: 1 conflict to resolve.</text>');

    // Leaderless
    p.push(message(680, 790, 150, "1. Write", m + "-head"));
    p.push(message(790, 905, 210, "2. Forward write", m + "-head"));
    p.push(selfMessage(790, 262, ["3. Store locally"], m + "-head"));
    p.push(message(905, 790, 330, "4. Ack (2 of 3)", m + "-open", true));
    p.push(message(790, 680, 380, "5. Ack", m + "-open", true));
    p.push('<text class="sd-note r35-note" x="800" y="430" text-anchor="middle">W = 2 counts the coordinator.</text>');

    return '<figure class="sd-figure" data-skill-diagram="r35-dynamic">' +
      '<figcaption class="sd-caption"><span class="sd-kind">C4 dynamic</span> The write path in each replication mode</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="r35dyn-title r35dyn-desc">' +
      '<title id="r35dyn-title">Dynamic views of the write path for leader-follower, multi-leader and leaderless replication</title>' +
      '<desc id="r35dyn-desc">Leader-follower: the client writes to the primary, the primary acknowledges, then sends the WAL record to the standby. Multi-leader: a client writes the profile in leader A and gets an ack; a concurrent edit reaches leader B; the leaders replicate and keep both edits as one conflict. Leaderless: the client writes to the coordinator, the coordinator forwards the write to replicas 2 and 3 and stores it locally, acknowledges when 2 of 3 have it, and acknowledges the client.</desc>' +
      '<defs><marker id="' + m + '-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker>' +
      '<marker id="' + m + '-open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10" class="sd-arrow-open"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- simulation ----------

  const LETTERS = ["A", "B", "C", "D", "E", "F"];

  function regionIds(regions) {
    return LETTERS.slice(0, regions);
  }

  function buildGraph(settings, view) {
    const ids = regionIds(settings.regions);
    if (settings.mode === "leaderless") {
      return {
        columns: [
          { id: "client", label: "Client" },
          { id: "entry", label: "Receiving node" },
          { id: "coord", label: "Coordinator" },
          { id: "replicas", label: "Other replicas" }
        ],
        nodes: [
          { id: "client", column: "client", kind: "client", label: "Client", detail: "Writes the profile" },
          { id: "entry", column: "entry", kind: "inventory", label: "Replica 3", detail: "Any node may receive", width: 180, showCount: true },
          { id: "coord", column: "coord", kind: "balancer", label: "Replica 1", detail: "Preference list coordinator", width: 210, showCount: true },
          { id: "r2", column: "replicas", kind: "inventory", label: "Replica 2", detail: view.acks >= 2 ? "Has the write" : "Replica", showCount: true }
        ],
        edges: [
          { id: "c-entry", from: "client", to: "entry" },
          { id: "entry-coord", from: "entry", to: "coord", dashed: false },
          { id: "coord-r2", from: "coord", to: "r2" },
          { id: "coord-entry", from: "coord", to: "entry", offset: 22, dashed: true }
        ]
      };
    }
    const many = settings.regions > 2;
    const columns = [{ id: "client", label: "Client" }, { id: "region-A", label: "Region A" }];
    if (settings.regions === 2) columns.push({ id: "region-B", label: "Region B" });
    if (many) columns.push({ id: "others", label: "Regions " + ids[1] + " to " + ids[ids.length - 1] });
    const nodes = [{ id: "client", column: "client", kind: "client", label: "Client", detail: settings.mode === "multi" ? "Writes in any region" : "Writes to the primary" }];
    const edges = [];
    ids.forEach((l, i) => {
      const leader = settings.mode === "multi" || i === 0;
      const version = view.versions[l];
      let detail;
      if (settings.mode === "leader") detail = i === 0 ? "Primary: accepts writes" : "Standby: applies WAL";
      else detail = version ? "Profile " + version : "Leader: accepts writes";
      const reached = settings.mode === "leader" ? view.target === l || (view.lastRead && l === "B") : view.target === l || (view.conflict && view.other === l);
      nodes.push({
        id: "db-" + l, column: i === 0 ? "region-A" : many ? "others" : "region-B",
        kind: leader ? "api" : "inventory",
        label: settings.mode === "leader" ? (i === 0 ? "Primary" : "Standby " + l) : "Leader " + l,
        detail, width: 190, showCount: true
      });
      if (i === 0) edges.push({ id: "c-A", from: "client", to: "db-A" });
      else {
        edges.push({ id: "c-" + l, from: "client", to: "db-" + l, kind: "bypass", exit: "bottom", quiet: !reached });
        if (settings.mode === "leader") edges.push({ id: "wal-" + l, from: "db-A", to: "db-" + l, label: "WAL", labelDy: -8 });
        else {
          edges.push({ id: "rep-" + l, from: "db-A", to: "db-" + l, label: many ? "" : "replicate", labelDy: -8 });
          edges.push({ id: "back-" + l, from: "db-" + l, to: "db-A", offset: 20, dashed: true });
        }
      }
    });
    return { columns, nodes, edges };
  }

  function controlsMarkup() {
    return '<div class="placement-options r35-options" role="group" aria-label="Replication actions">' +
      '<label class="r35-select" data-r35-target-label>Send to <select data-r35-target></select></label>' +
      '<button type="button" class="button" data-r35-read>Read from standby</button>' +
      '<button type="button" class="button" data-r35-conflict>Conflicting write in another region</button>' +
      '</div>' +
      '<p class="r35-result" role="status" data-r35-result></p>';
  }

  function connect(root, row) {
    if (row !== 35 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", deploymentDiagram() + dynamicDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-r35-sim]")) return;

    const holder = document.createElement("div");
    holder.className = "placement-sim r35-sim";
    holder.dataset.r35Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Watch who accepts a write";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controlsMarkup());
    const mount = document.createElement("div");
    holder.append(mount);
    output.before(holder);

    let settings = readLabSettings(root);
    const view = { target: "A", versions: {}, conflict: false, other: "B", acks: 0, message: "" };
    const result = holder.querySelector("[data-r35-result]");
    const targetLabel = holder.querySelector("[data-r35-target-label]");
    const target = holder.querySelector("[data-r35-target]");
    const readButton = holder.querySelector("[data-r35-read]");
    const conflictButton = holder.querySelector("[data-r35-conflict]");

    function otherRegion() {
      return settings.regions > 1 ? "B" : "A";
    }

    function route() {
      settings = readLabSettings(root);
      const action = view.action || "write";
      view.action = "write";
      if (action !== "read") view.lastRead = false;
      if (settings.mode === "leaderless") {
        view.acks = 2;
        view.message = "Replica 3 received the write and forwarded it to replica 1, the coordinator in the key's preference list. The coordinator stored it and sent it to replica 2. It acknowledged after 2 of 3 replicas had the write, counting itself.";
        return [
          { path: ["c-entry", "entry-coord"], tag: "write" },
          { path: ["coord-r2"], tag: "write", delay: 900 }
        ];
      }
      if (settings.mode === "leader") {
        if (action === "read") {
          const standby = settings.regions > 1 ? "B" : null;
          if (!standby) {
            view.message = "There is no standby in this lab when there is 1 region.";
            return [];
          }
          view.lastRead = true;
          view.message = "The hot standby in region B answered a read-only query.";
          return [{ path: ["c-B"], tag: "read", kind: "image" }];
        }
        if (view.target !== "A") {
          view.message = "Region " + view.target + " is a standby. It refused the write: only the primary accepts writes.";
          return [{ path: ["c-" + view.target], drop: true, tag: "write" }];
        }
        const wal = regionIds(settings.regions).slice(1).map((l, i) => ({ path: ["wal-" + l], tag: "WAL", kind: "probe", delay: 900 + i * 150 }));
        view.message = wal.length
          ? "The primary accepted the write and acknowledged it. It then shipped the WAL record to " + (wal.length === 1 ? "the standby, which applies it." : "the " + wal.length + " standbys, which apply it.")
          : "The primary accepted the write and acknowledged it. There is no standby.";
        return [{ path: ["c-A"], tag: "write" }].concat(wal);
      }
      // multi-leader
      if (action === "conflict") {
        const other = otherRegion();
        view.other = other;
        if (other === "A") {
          view.message = "With 1 region there is no other leader, so this lab counts 0 conflicts.";
          return [];
        }
        view.versions.A = view.versions.A || "v1 from A";
        view.versions[other] = "v1 from " + other;
        view.conflict = true;
        view.message = "Region " + other + " accepted its own edit of the same profile. Both versions exist, so this lab counts 1 conflict for the application to resolve.";
        return [
          { path: ["c-" + other], tag: "edit " + other },
          { path: ["back-" + other], tag: "edit " + other, kind: "image", delay: 900 }
        ];
      }
      const to = view.target;
      view.versions[to] = "v1 from " + to;
      const spread = regionIds(settings.regions).filter(l => l !== to).map((l, i) => ({
        path: l === "A" ? ["back-" + to] : to === "A" ? ["rep-" + l] : ["back-" + to, "rep-" + l],
        tag: "edit " + to, kind: "image", delay: 900 + i * 150
      }));
      view.message = "Leader " + to + " accepted the write and acknowledged it." + (spread.length ? " It replicates the edit to the other " + (spread.length === 1 ? "leader." : "leaders.") : "");
      if (to !== "A" && spread.length) {
        // route through A is not drawn for other pairs; send directly is not available, so replicate via A.
      }
      return [{ path: ["c-" + to], tag: "edit " + to }].concat(spread);
    }

    const sim = globalThis.FlowSim.mount(mount, {
      label: "Writes moving through leader-follower, multi-leader or leaderless replicas.",
      ...buildGraph(settings, view),
      route,
      legend: [{ key: "request", label: "Write" }, { key: "image", label: "Read or replicated edit" }, { key: "probe", label: "WAL or replica ack" }],
      toggleHint: false,
      downLegend: false,
      counters: [],
      sentLabel: "Writes sent",
      droppedLabel: "Refused writes",
      tickLabel: "Write",
      interval: 1100
    });

    function fillTargets() {
      const ids = regionIds(settings.regions);
      if (!ids.includes(view.target)) view.target = "A";
      target.innerHTML = ids.map((l, i) => '<option value="' + l + '">Region ' + l + (settings.mode === "leader" ? (i === 0 ? " (primary)" : " (standby)") : "") + '</option>').join("");
      target.value = view.target;
      const leaderless = settings.mode === "leaderless";
      targetLabel.hidden = leaderless;
      readButton.hidden = settings.mode !== "leader";
      readButton.disabled = settings.regions < 2;
      conflictButton.hidden = settings.mode !== "multi";
    }

    function redraw() {
      sim.update(buildGraph(settings, view));
      fillTargets();
      result.textContent = view.message || "Press Step to send a write.";
    }

    function resetView() {
      view.versions = {};
      view.conflict = false;
      view.acks = 0;
      view.message = "";
    }

    target.addEventListener("change", () => {
      view.target = target.value;
    });
    readButton.addEventListener("click", () => {
      view.action = "read";
      sim.step();
      setTimeout(redraw, 50);
    });
    conflictButton.addEventListener("click", () => {
      view.action = "conflict";
      sim.step();
      setTimeout(redraw, 50);
    });
    mount.addEventListener("click", event => {
      if (event.target.closest("[data-fs-step], [data-fs-play]")) setTimeout(redraw, 50);
      if (event.target.closest("[data-fs-reset]")) {
        resetView();
        setTimeout(redraw, 50);
      }
    });

    const form = section.querySelector("[data-lesson-lab-form]");
    const afterLab = () => queueMicrotask(() => {
      settings = readLabSettings(root);
      view.target = "A";
      resetView();
      sim.reset();
      redraw();
    });
    form.addEventListener("input", afterLab);
    form.addEventListener("change", afterLab);
    form.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", afterLab);
    redraw();
  }

  globalThis.ReplicationSim = { connect };
})();

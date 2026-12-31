/**
 * Skill 38 (Consistent hashing): ring diagrams and a ring simulation.
 * A key belongs to the first node clockwise with a position strictly larger than the key,
 * wrapping to the lowest node. Same rule as clockwiseOwner in databases-models.js.
 * The lesson ring uses positions 10, 30, 40, 50 and 80. The virtual-node ring uses
 * example positions, not a production token list.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const TAU = Math.PI * 2;

  function clockwiseOwner(key, positions) {
    const sorted = [...positions].sort((a, b) => a - b);
    const next = sorted.find(p => p > key);
    return next === undefined ? sorted[0] : next;
  }

  function pt(cx, cy, r, pos) {
    const a = pos / 100 * TAU;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  }
  const f = n => n.toFixed(1);

  // Arc clockwise from one position to another, on radius r.
  function arcPath(cx, cy, r, from, to) {
    let span = to - from;
    if (span <= 0) span += 100;
    const [x1, y1] = pt(cx, cy, r, from);
    const [x2, y2] = pt(cx, cy, r, to);
    return "M " + f(x1) + " " + f(y1) + " A " + r + " " + r + " 0 " + (span > 50 ? 1 : 0) + " 1 " + f(x2) + " " + f(y2);
  }

  const NODE_COLORS = { A: "is-a", B: "is-b", C: "is-c" };

  /**
   * ring: { nodes: [{pos, label, kind, added}], keys: [{pos, moved}], arrows: true }
   */
  function drawRing(cx, cy, r, ring, marker) {
    const out = [];
    out.push('<circle class="h38-ring" cx="' + cx + '" cy="' + cy + '" r="' + r + '"></circle>');
    // clockwise hint at the top right
    out.push('<path class="h38-clock" d="' + arcPath(cx, cy, 52, 60, 90) + '" marker-end="url(#' + marker + '-clock)"></path>');
    out.push('<text class="h38-small" x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle">clockwise</text>');
    const [zx, zy] = pt(cx, cy, r, 0);
    out.push('<line class="h38-zero" x1="' + f(zx) + '" y1="' + f(zy - 8) + '" x2="' + f(zx) + '" y2="' + f(zy + 8) + '"></line>');
    out.push('<text class="h38-small" x="' + f(zx - 12) + '" y="' + f(zy - 12) + '" text-anchor="end">0 / 100</text>');

    if (ring.arrows !== false) {
      ring.keys.forEach(k => {
        const owner = ring.nodes.find(n => n.pos === clockwiseOwner(k.pos, ring.nodes.map(n => n.pos)));
        out.push('<path class="h38-arc' + (k.moved ? " is-moved" : "") + '" d="' + arcPath(cx, cy, r, k.pos, owner.pos) + '" marker-end="url(#' + marker + (k.moved ? "-moved" : "-head") + ')"></path>');
      });
    }

    ring.nodes.forEach(n => {
      const [x, y] = pt(cx, cy, r, n.pos);
      const [lx, ly] = pt(cx, cy, r + 30 + (n.out || 0), n.pos);
      const anchor = lx > cx + 8 ? "start" : lx < cx - 8 ? "end" : "middle";
      const dy = (n.dy || 0) + (ly > cy + r * 0.6 ? 14 : ly < cy - r * 0.6 ? -4 : 5);
      out.push('<rect class="h38-node ' + (NODE_COLORS[n.kind] || "") + (n.added ? " is-added" : "") + (n.removed ? " is-removed" : "") + '" x="' + f(x - 9) + '" y="' + f(y - 9) + '" width="18" height="18" rx="3"></rect>');
      out.push('<text class="h38-label' + (n.added ? " is-added" : "") + '" x="' + f(lx) + '" y="' + f(ly + dy) + '" text-anchor="' + anchor + '">' + esc(n.label) + '</text>');
    });

    ring.keys.forEach(k => {
      const [x, y] = pt(cx, cy, r, k.pos);
      const [lx, ly] = pt(cx, cy, r - 30, k.pos);
      out.push('<circle class="h38-key' + (k.moved ? " is-moved" : "") + '" cx="' + f(x) + '" cy="' + f(y) + '" r="6"></circle>');
      out.push('<text class="h38-keylabel' + (k.moved ? " is-moved" : "") + '" x="' + f(lx) + '" y="' + f(ly + 5) + '" text-anchor="middle">' + esc(k.label || ("Key " + k.pos)) + '</text>');
    });
    return out.join("");
  }

  function defs(marker) {
    const m = (id, cls) => '<marker id="' + marker + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="' + cls + '"></path></marker>';
    return "<defs>" + m("-head", "h38-head") + m("-moved", "h38-head-moved") + m("-clock", "h38-head-clock") + "</defs>";
  }

  function ringDiagram() {
    const W = 960, H = 500;
    const m = "h38d";
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.push('<text class="c4-deploy-title" x="240" y="40" text-anchor="middle">Start: nodes at 40 and 80</text>');
    p.push('<text class="c4-deploy-title" x="720" y="40" text-anchor="middle">After adding a node at 30</text>');
    p.push(drawRing(240, 250, 130, {
      nodes: [{ pos: 40, label: "Node 40", kind: "A" }, { pos: 80, label: "Node 80", kind: "B" }],
      keys: [{ pos: 10 }, { pos: 50 }]
    }, m));
    p.push(drawRing(720, 250, 130, {
      nodes: [{ pos: 30, label: "Node 30", kind: "C", added: true }, { pos: 40, label: "Node 40", kind: "A" }, { pos: 80, label: "Node 80", kind: "B" }],
      keys: [{ pos: 10, moved: true }, { pos: 50 }]
    }, m));
    p.push('<text class="sd-note" x="480" y="470" text-anchor="middle">Key 10 moves from node 40 to node 30. Key 50 stays at node 80. 1 of 2 keys moved.</text>');
    p.push('<text class="sd-note" x="480" y="492" text-anchor="middle">A key past every node wraps around: key 90 would belong to 40 before the new node, and to 30 after it.</text>');
    return '<figure class="sd-figure" data-skill-diagram="h38-ring">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Ring diagram</span> Keys go to the first node clockwise</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="h38d-title h38d-desc">' +
      '<title id="h38d-title">Consistent hashing ring before and after adding a node at 30</title>' +
      '<desc id="h38d-desc">With nodes at 40 and 80, key 10 walks clockwise to 40 and key 50 walks to 80. After a node is added at 30, key 10 stops at 30 and key 50 still stops at 80, so 1 of 2 keys moved.</desc>' +
      defs(m) + p.join("") + "</svg></div></figure>";
  }

  // Example virtual-node positions. Each physical node gets three positions.
  const VNODES = {
    A: [15, 50, 85],
    B: [30, 65, 95],
    C: [12, 45, 72]
  };

  const VNODE_DY = { A50: 20 };

  function vnodeRing() {
    const W = 960, H = 500;
    const m = "h38v";
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    const mk = (kinds, keys) => {
      const nodes = [];
      kinds.forEach(k => VNODES[k].forEach(pos => nodes.push({ pos, label: k + " " + pos, kind: k, added: k === "C", dy: VNODE_DY[k + pos] || 0, out: pos === 12 && k === "C" ? 22 : 0 })));
      return { nodes, keys };
    };
    p.push('<text class="c4-deploy-title" x="240" y="40" text-anchor="middle">Nodes A and B, three positions each</text>');
    p.push('<text class="c4-deploy-title" x="720" y="40" text-anchor="middle">Node C joins with three positions</text>');
    p.push(drawRing(240, 250, 130, mk(["A", "B"], [{ pos: 10 }, { pos: 50 }]), m));
    const before = mk(["A", "B"], []).nodes.map(n => n.pos);
    const after = mk(["A", "B", "C"], []).nodes.map(n => n.pos);
    const keys = [10, 50].map(pos => ({ pos, moved: clockwiseOwner(pos, before) !== clockwiseOwner(pos, after) }));
    p.push(drawRing(720, 250, 130, mk(["A", "B", "C"], keys), m));
    p.push('<text class="sd-note" x="480" y="470" text-anchor="middle">Each square is one position (a virtual node) of a physical node. A key still goes to the first position clockwise.</text>');
    p.push('<text class="sd-note" x="480" y="492" text-anchor="middle">These positions are examples for this lesson. Cassandra 2.x used 256 random tokens per node by default.</text>');
    return '<figure class="sd-figure" data-skill-diagram="h38-vnodes">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Ring diagram</span> Virtual nodes: several positions per physical node</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="h38v-title h38v-desc">' +
      '<title id="h38v-title">Consistent hashing ring with virtual nodes</title>' +
      '<desc id="h38v-desc">Nodes A and B each hold three positions on the ring. When node C joins with three positions, it takes keys from more than one arc.</desc>' +
      defs(m) + p.join("") + "</svg></div></figure>";
  }

  // ---------- UML sequence ----------

  function sequenceDiagram() {
    const id = "h38-sequence";
    const W = 960, H = 730;
    const lanes = [
      ["Client", "[Person]", 96, "is-client"],
      ["Coordinator", "[Finds the owner]", 294, "is-balancer"],
      ["Node 30", "[Added later]", 490, "is-health"],
      ["Node 40", "[Ring node]", 678, "is-api"],
      ["Node 80", "[Ring node]", 864, "is-inventory"]
    ];
    const p = ['<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"/>'];

    lanes.forEach(([label, type, cx, kind], i) => {
      p.push('<line class="sd-life" x1="' + cx + '" y1="' + (i === 2 ? 386 : 80) + '" x2="' + cx + '" y2="650"/>');
      p.push('<g data-diagram-box><rect class="sd-head-shadow" x="' + (Number(cx) - 76) + '" y="22" width="160" height="62" rx="4"/>' +
        '<rect class="sd-head ' + kind + '" x="' + (Number(cx) - 80) + '" y="18" width="160" height="62" rx="4"/>' +
        '<text class="sd-head-label" x="' + cx + '" y="44" text-anchor="middle">' + esc(label) + '</text>' +
        '<text class="c4-type" x="' + cx + '" y="66" text-anchor="middle">' + esc(type) + '</text></g>');
    });

    const frame = (y, h, text, w) => {
      p.push('<rect class="sd-frame" x="16" y="' + y + '" width="928" height="' + h + '" rx="3"/>');
      p.push('<g data-diagram-frame><path class="sd-frame-tab" d="M16 ' + y + ' h' + w + ' v28 h-' + (w - 12) + ' l-12 -12 z"/>' +
        '<text class="sd-frame-label" x="26" y="' + (y + 19) + '">' + esc(text) + '</text></g>');
    };
    const msg = (y, from, to, lines) => {
      const x1 = Number(lanes[from][2]), x2 = Number(lanes[to][2]);
      const dir = x2 > x1 ? 1 : -1;
      p.push('<line class="sd-msg" x1="' + x1 + '" y1="' + y + '" x2="' + (x2 - dir * 3) + '" y2="' + y + '" marker-end="url(#' + id + '-head)"/>');
      lines.forEach((line, i) => {
        p.push('<text class="sd-msg-label" x="' + (x1 + x2) / 2 + '" y="' + (y - 9 - (lines.length - 1 - i) * 18) + '" text-anchor="middle">' + esc(line) + '</text>');
      });
    };
    const note = (y, text) => {
      p.push('<g data-diagram-box><rect class="sd-head is-balancer" x="190" y="' + y + '" width="580" height="34" rx="4"/>' +
        '<text class="c4-deploy-title" x="480" y="' + (y + 22) + '" text-anchor="middle" >' + esc(text) + '</text></g>');
    };

    frame(96, 274, "lookup [nodes at 40 and 80]", 270);
    msg(164, 0, 1, ["1. Keys 10, 50 and 90"]);
    note(180, "2. Key position, then first node clockwise (strictly larger)");
    msg(254, 1, 3, ["3. Key 10 → Node 40"]);
    msg(300, 1, 4, ["4. Key 50 → Node 80"]);
    msg(346, 1, 3, ["5. Key 90 wraps → Node 40"]);

    frame(386, 272, "add node 30 [nodes at 30, 40 and 80]", 370);
    msg(452, 0, 1, ["6. Keys 10, 50 and 90"]);
    note(468, "7. Key position, then first node clockwise on the new ring");
    msg(542, 1, 2, ["8. Key 10 → Node 30"]);
    msg(588, 1, 4, ["9. Key 50 → Node 80"]);
    msg(634, 1, 2, ["10. Key 90 → Node 30"]);

    p.push('<text class="sd-note" x="480" y="688" text-anchor="middle">Only keys between 80 and 30, wrapping around, move to node 30. Key 10 and key 90 move; key 50 stays at 80.</text>');
    p.push('<text class="sd-note" x="480" y="712" text-anchor="middle">This lab uses the key positions as given and does not hash them first.</text>');

    return '<figure class="sd-figure" data-skill-diagram="' + id + '">' +
      '<figcaption class="sd-caption"><span class="sd-kind">UML sequence</span> Looking up keys on the ring before and after adding node 30</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="' + id + '-title ' + id + '-desc">' +
      '<title id="' + id + '-title">UML sequence of lookups on a consistent hashing ring</title>' +
      '<desc id="' + id + '-desc">With nodes at 40 and 80, key 10 goes to node 40, key 50 goes to node 80, and key 90 wraps around to node 40. After adding node 30, keys 10 and 90 go to node 30, and key 50 stays at node 80.</desc>' +
      '<defs><marker id="' + id + '-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"/></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- simulation ----------

  function lessonNodes(added, removed) {
    const nodes = [{ pos: 40, label: "Node 40", kind: "A" }, { pos: 80, label: "Node 80", kind: "B" }];
    if (added) nodes.push({ pos: 30, label: "Node 30", kind: "C", added: true });
    return nodes.filter(n => !(removed && n.pos === 40));
  }

  function vnodeNodes(added, removed) {
    const nodes = [];
    ["A", "B", "C"].forEach(k => {
      if (k === "C" && !added) return;
      if (k === "A" && removed) return;
      VNODES[k].forEach(pos => nodes.push({ pos, label: k + " " + pos, kind: k, added: k === "C", dy: VNODE_DY[k + pos] || 0, out: pos === 12 && k === "C" ? 22 : 0 }));
    });
    return nodes;
  }

  function ownerName(pos, nodes) {
    const n = nodes.find(x => x.pos === pos);
    return n ? n.label : String(pos);
  }

  function controls() {
    return '<div class="placement-options h38-options" role="group" aria-label="Ring changes">' +
      '<label><input type="checkbox" data-h38-add> <span data-h38-add-label>Add node at 30</span></label>' +
      '<label><input type="checkbox" data-h38-remove> Remove node 40</label>' +
      '<label><input type="checkbox" data-h38-k90> Show key 90</label>' +
      '<label><input type="checkbox" data-h38-vnode> Virtual nodes</label>' +
      "</div>" +
      '<div class="sd-scroll h38-stage"></div>' +
      '<p class="h38-result" role="status" data-h38-result></p>' +
      '<table class="h38-table" data-h38-table></table>';
  }

  function connect(root, row) {
    if (row !== 38 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", ringDiagram() + sequenceDiagram() + vnodeRing());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-h38-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim h38-sim";
    holder.dataset.h38Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Move nodes on the ring and see which keys change owner";
    holder.append(heading);
    holder.insertAdjacentHTML("beforeend", controls());
    output.before(holder);

    const form = section.querySelector("[data-lesson-lab-form]");
    const labAdd = form?.elements.namedItem("addNode");
    const add = holder.querySelector("[data-h38-add]");
    const remove = holder.querySelector("[data-h38-remove]");
    const k90 = holder.querySelector("[data-h38-k90]");
    const vnode = holder.querySelector("[data-h38-vnode]");
    const stage = holder.querySelector(".h38-stage");
    const result = holder.querySelector("[data-h38-result]");
    const table = holder.querySelector("[data-h38-table]");

    // The lab chart, stats and status follow the same ring state and the same visible keys as the drawing.
    // In the lesson state (no removal, no virtual nodes, key 90 hidden) the lab keeps its own text and numbers.
    const labStatus = section.querySelector("[data-lesson-lab-status]");
    const statsList = () => output.querySelector(".lesson-stats");
    function syncLab(added, removed, vn, rows, show90) {
      if (!output || !labStatus || !output.querySelector(".lesson-chart")) return;
      const lesson = !removed && !vn && !show90;
      const nodes = vn ? vnodeNodes(added, removed) : lessonNodes(added, removed);
      const base = vn ? vnodeNodes(false, false) : lessonNodes(false, false);
      const moved = rows.filter(r => r.moved).length;
      const name = (pos, list) => vn ? ownerName(pos, list) : String(pos);
      let status;
      if (lesson) {
        status = added ? "Key 10 moves from 40 to 30. Key 50 stays at 80." : "Key 10 stays at 40. Key 50 stays at 80.";
      } else {
        status = rows.map(r => "Key " + r.key + (r.moved ? " moves from " : " stays at ") + name(r.start, base) + (r.moved ? " to " + name(r.now, nodes) : "") + ".").join(" ");
      }
      const owners = rows.map(r => vn ? ownerName(r.now, nodes) : r.now);
      setLab(moved, rows.length - moved, rows.length, rows.map(r => r.key), owners, status, !lesson);
    }
    function setLab(moved, stayed, total, keys, owners, status, changed) {
      const values = [moved, stayed];
      output.querySelectorAll(".lesson-bars li").forEach((li, i) => {
        if (values[i] === undefined) return;
        li.querySelector(".bar-label b").textContent = values[i] + " keys";
        li.querySelector(".bar-fill").style.setProperty("--bar-size", (values[i] * 100 / total) + "%");
      });
      const axis = output.querySelectorAll(".lesson-axis span");
      if (axis[1]) axis[1].textContent = total + " keys";
      const caption = output.querySelector(".lesson-chart figcaption");
      if (caption) caption.textContent = total === 3 ? "Keys on this three-key ring" : "Keys on this two-key ring";
      const list = statsList();
      if (list) {
        while (list.children.length > keys.length) list.lastElementChild.remove();
        while (list.children.length < keys.length) {
          const div = document.createElement("div");
          div.append(document.createElement("dt"), document.createElement("dd"));
          list.append(div);
        }
        keys.forEach((key, i) => {
          list.children[i].querySelector("dt").textContent = "Owner of " + key;
          list.children[i].querySelector("dd").textContent = String(owners[i]);
        });
      }
      labStatus.textContent = status;
      output.dataset.h38Changed = changed ? "true" : "false";
    }

    function draw() {
      const added = add.checked, removed = remove.checked, vn = vnode.checked;
      holder.querySelector("[data-h38-add-label]").textContent = vn ? "Add node C" : "Add node at 30";
      remove.parentElement.lastChild.textContent = vn ? " Remove node A" : " Remove node 40";
        const nodes = vn ? vnodeNodes(added, removed) : lessonNodes(added, removed);
      const base = vn ? vnodeNodes(false, false) : lessonNodes(false, false);
      const keys = [10, 50].concat(k90.checked ? [90] : []);
      const rows = keys.map(k => {
        const start = clockwiseOwner(k, base.map(n => n.pos));
        const now = clockwiseOwner(k, nodes.map(n => n.pos));
        return { key: k, start, now, moved: start !== now };
      });
      const W = 720, H = 440;
      stage.innerHTML = '<svg class="sd-svg h38-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Consistent hashing ring">' +
        defs("h38s") + '<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>' +
        drawRing(360, 225, 140, { nodes, keys: rows.map(r => ({ pos: r.key, moved: r.moved })) }, "h38s") +
        "</svg>";
      const moved = rows.filter(r => r.moved).length;
      const parts = rows.map(r => "Key " + r.key + (r.moved ? " moves from " : " stays at ") + ownerName(r.start, base) + (r.moved ? " to " + ownerName(r.now, nodes) : "") + ".");
      result.textContent = parts.join(" ") + " " + moved + " of " + rows.length + " keys moved.";
      syncLab(added, removed, vn, rows, k90.checked);
      table.innerHTML = "<thead><tr><th>Key</th><th>Owner at start</th><th>Owner now</th><th>Moved</th></tr></thead><tbody>" +
        rows.map(r => '<tr' + (r.moved ? ' class="is-moved"' : "") + "><td>" + r.key + "</td><td>" + esc(ownerName(r.start, base)) + "</td><td>" + esc(ownerName(r.now, nodes)) + "</td><td>" + (r.moved ? "Yes" : "No") + "</td></tr>").join("") +
        "</tbody>";
    }

    function syncFromLab() {
      if (labAdd) add.checked = !!labAdd.checked;
      draw();
    }
    add.checked = labAdd ? !!labAdd.checked : true;
    add.addEventListener("change", () => {
      if (labAdd && !!labAdd.checked !== add.checked) {
        labAdd.checked = add.checked;
        labAdd.dispatchEvent(new Event("input", { bubbles: true }));
      }
      draw();
    });
    [remove, k90, vnode].forEach(el => el.addEventListener("change", draw));
    form?.addEventListener("change", () => queueMicrotask(syncFromLab));
    form?.addEventListener("input", () => queueMicrotask(syncFromLab));
    form?.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", () => queueMicrotask(() => { remove.checked = false; k90.checked = false; vnode.checked = false; syncFromLab(); }));
    draw();
  }

  globalThis.RingSim = { connect };
})();

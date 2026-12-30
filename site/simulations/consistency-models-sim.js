/* Skill 9: UML sequence diagram, 3-column visibility table and FlowSim for strong, eventual and causal consistency. */
(() => {
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  const LANES = [
    { id: "writer", label: "Writer", kind: "client", x: 92 },
    { id: "replier", label: "Replier", kind: "client", x: 256 },
    { id: "leader", label: "Leader", kind: "api", x: 454 },
    { id: "follower", label: "Follower", kind: "health", x: 662 },
    { id: "reader", label: "Reader", kind: "inventory", x: 866 }
  ];

  function laneX(id) {
    return LANES.find(l => l.id === id).x;
  }

  function seqDefs(prefix) {
    return '<defs>' +
      '<marker id="' + prefix + '-solid" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" class="sd-arrow-filled"/></marker>' +
      '<marker id="' + prefix + '-open" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9" class="sd-arrow-open"/></marker>' +
    "</defs>";
  }

  function sequenceDiagram() {
    const prefix = "cm9-seq";
    const height = 510;
    const heads = LANES.map(l => {
      const w = 128;
      const x = l.x - w / 2;
      return '<g>' +
        '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="22" width="' + w + '" height="40" rx="4"/>' +
        '<rect class="sd-head is-' + l.kind + '" x="' + x + '" y="18" width="' + w + '" height="40" rx="4"/>' +
        '<text class="sd-head-label" x="' + l.x + '" y="44" text-anchor="middle">' + esc(l.label) + "</text>" +
        '<line class="sd-life" x1="' + l.x + '" y1="58" x2="' + l.x + '" y2="' + (height - 46) + '"/>' +
      "</g>";
    }).join("");

    const msgs = [
      { from: "writer", to: "leader", y: 102, label: "0 ms: Original post committed" },
      { from: "replier", to: "leader", y: 148, label: "50 ms: Reply committed (depends on post)" },
      { from: "leader", to: "follower", y: 194, label: "100 ms: Reply arrives first (out of order)" },
      { from: "reader", to: "follower", y: 244, label: "120 ms read: eventual = Reply; causal holds it" },
      { from: "reader", to: "leader", y: 288, label: "120 ms: Read leader (Strong) -> Post + Reply", reply: true },
      { from: "leader", to: "follower", y: 336, label: "180 ms: Original post arrives -> Causal releases both" },
      { from: "reader", to: "follower", y: 386, label: "200 ms read: all show Post + Reply", reply: true }
    ];

    const msgHtml = msgs.map(m => {
      const x1 = laneX(m.from);
      const x2 = laneX(m.to);
      const mid = (x1 + x2) / 2;
      const marker = m.reply ? prefix + "-open" : prefix + "-solid";
      const cls = "sd-msg" + (m.reply ? " is-reply" : "");
      return '<g>' +
        '<line class="' + cls + '" x1="' + x1 + '" y1="' + m.y + '" x2="' + x2 + '" y2="' + m.y + '" marker-end="url(#' + marker + ')"/>' +
        '<text class="sd-msg-label" x="' + mid + '" y="' + (m.y - 8) + '" text-anchor="middle">' + esc(m.label) + "</text>" +
      "</g>";
    }).join("");

    const svg = '<svg class="sd-svg" viewBox="0 0 960 ' + height + '" role="img" aria-label="UML sequence diagram showing post at 0 ms, reply at 50 ms, out-of-order follower arrival at 100 ms and 180 ms, and reads at 120 ms and 200 ms">' +
      seqDefs(prefix) +
      '<rect class="sd-bg" x="0" y="0" width="960" height="' + height + '"/>' +
      heads + msgHtml +
      '<text class="sd-note" x="24" y="' + (height - 28) + '">Strong here means linearizability (not serializability). A causal replica must hold the reply until its dependency</text>' +
      '<text class="sd-note" x="24" y="' + (height - 8) + '">arrives; it never shows the reply first and fixes it later.</text>' +
      "</svg>";
    return '<figure class="sd-figure" data-skill-diagram="seq-consistency-order"><figcaption class="sd-caption"><span class="sd-kind">UML Sequence</span> Out-of-order replication: Post (0 ms), Reply (50 ms), Read (120 ms vs 200 ms)</figcaption><div class="sd-scroll">' + svg + "</div></figure>";
  }

  function comparisonTable() {
    const rows = [
      ["Read at 120 ms", "Original post + Reply", "Reply only (out of order)", "Neither (holds Reply until Post arrives)"],
      ["Read at 200 ms", "Original post + Reply", "Original post + Reply", "Original post + Reply"],
      ["Key boundary", "Linearizable (real-time order; not serializability)", "No fixed 'N seconds' guarantee", "Orders causally related writes; concurrent writes may differ"]
    ];
    return '<figure class="lb-types" data-skill-diagram="consistency-columns">' +
      '<figcaption class="sd-caption"><span class="sd-kind">Table</span> What each read path shows at 120 ms and 200 ms</figcaption>' +
      '<div class="sd-scroll"><table><thead><tr><th scope="col">Moment / Rule</th><th scope="col">Strong (Leader)</th><th scope="col">Eventual (Follower)</th><th scope="col">Causal (Follower)</th></tr></thead><tbody>' +
      rows.map(r => '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td>" + esc(r[3]) + "</td></tr>").join("") +
      "</tbody></table></div></figure>";
  }

  const COLUMNS = [
    { id: "writers", label: "Writers", nodeX: 16, nodeWidth: 200 },
    { id: "leader", label: "Leader", nodeX: 256, nodeWidth: 200 },
    { id: "follower", label: "Follower", nodeX: 506, nodeWidth: 200 },
    { id: "reader", label: "Reader", nodeX: 744, nodeWidth: 200 }
  ];

  function readSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const at = Math.max(0, Number(form?.elements.namedItem("at")?.valueAsNumber) || 0);
    const parent = Math.max(0, Number(form?.elements.namedItem("parent")?.valueAsNumber) || 0);
    const reply = Math.max(50, Number(form?.elements.namedItem("reply")?.valueAsNumber) || 50);
    return { at, parent, reply };
  }

  function computeState(s, model) {
    const vis = globalThis.visiblePosts
      ? globalThis.visiblePosts(s.at, s.parent, s.reply)
      : {
          strong: s.at >= 50 ? ["Original post", "Reply"] : ["Original post"],
          eventual: [...(s.at >= s.parent ? ["Original post"] : []), ...(s.at >= s.reply ? ["Reply"] : [])],
          causal: [...(s.at >= s.parent ? ["Original post"] : []), ...(s.at >= s.parent && s.at >= s.reply ? ["Reply"] : [])]
        };
    const seen = vis[model] || vis.causal;
    const replyParked = model === "causal" && s.at >= s.reply && s.at < s.parent;
    const outOfOrder = model === "eventual" && s.at >= s.reply && s.at < s.parent;
    return { vis, seen, replyParked, outOfOrder };
  }

  function buildGraph(s, model) {
    const st = computeState(s, model);
    const followerDetail = st.replyParked
      ? "Reply held for Post @ " + s.parent + " ms"
      : st.outOfOrder
        ? "Has Reply only (Post @ " + s.parent + "ms)"
        : s.at >= Math.max(s.parent, s.reply)
          ? "Has Post + Reply"
          : s.at >= s.parent
            ? "Has Post only"
            : "Waiting for replication";
    const readerText = st.seen.length ? st.seen.join(" + ") : "No messages yet";
    const nodes = [
      { id: "writer", column: "writers", kind: "client", label: "Writer", detail: "Post @ 0 ms" },
      { id: "replier", column: "writers", kind: "client", label: "Replier", detail: "Reply @ 50 ms" },
      { id: "leader", column: "leader", kind: "api", label: "Leader", detail: s.at >= 50 ? "Post + Reply" : "Post only" },
      { id: "follower", column: "follower", kind: "dns", label: "Follower (" + model + ")", detail: followerDetail, pinned: st.replyParked },
      { id: "reader", column: "reader", kind: "db", label: "Reader @ " + s.at + " ms", detail: readerText }
    ];
    const edges = [
      { id: "w-l", from: "writer", to: "leader" },
      { id: "r-l", from: "replier", to: "leader" },
      { id: "l-f", from: "leader", to: "follower" },
      { id: "f-rd", from: "follower", to: "reader", dashed: model === "strong" },
      { id: "l-rd", from: "leader", to: "reader", kind: "bypass", quiet: model !== "strong" }
    ];
    return { columns: COLUMNS, nodes, edges };
  }

  function mountConsistencySim(host, root, state) {
    let sim;
    const initial = buildGraph(readSettings(root), state.model);

    function route() {
      const s = readSettings(root);
      const st = computeState(s, state.model);
      if (state.model === "strong") {
        return [
          { path: ["w-l", "l-rd"], note: "POST" },
          ...(s.at >= 50 ? [{ path: ["r-l", "l-rd"], note: "REPLY", delay: 220 }] : [])
        ];
      }
      if (st.replyParked) {
        return [
          { path: ["r-l", "l-f"], note: "HELD", drop: true },
          { path: ["w-l"], note: "POST @" + s.parent, delay: 260 }
        ];
      }
      if (st.outOfOrder) {
        return [
          { path: ["r-l", "l-f", "f-rd"], note: "REPLY ONLY" },
          { path: ["w-l"], note: "POST @" + s.parent, delay: 260 }
        ];
      }
      const pkts = [];
      if (s.at >= s.parent) pkts.push({ path: ["w-l", "l-f", "f-rd"], note: "POST" });
      if (s.at >= s.reply) pkts.push({ path: ["r-l", "l-f", "f-rd"], note: "REPLY", delay: 220 });
      return pkts.length ? pkts : [{ path: ["w-l"], note: "0ms" }];
    }

    sim = globalThis.FlowSim.mount(host, {
      ...initial,
      route,
      label: "Animated consistency simulation showing strong, eventual and causal reads",
      sentLabel: "Reads stepped",
      dropLabel: "Parked / held replies",
      toggleHint: false,
      legendHint: "In causal mode at 120 ms, the reply is parked on the follower until the original post arrives."
    });

    function redraw() {
      sim.update(buildGraph(readSettings(root), state.model));
    }
    sim.consistency = { redraw };
    return sim;
  }

  function controlsMarkup() {
    return '<div class="placement-options" role="group" aria-label="Consistency model and read time">' +
      '<div class="placement-modes" role="group" aria-label="Read model">' +
        '<button type="button" class="button" data-cm-model="strong" aria-pressed="false">Strong (Leader)</button>' +
        '<button type="button" class="button" data-cm-model="eventual" aria-pressed="false">Eventual (Follower)</button>' +
        '<button type="button" class="button" data-cm-model="causal" aria-pressed="true">Causal (Follower)</button>' +
      "</div>" +
      '<div class="placement-modes" role="group" aria-label="Read time presets">' +
        '<button type="button" class="button" data-cm-time="120" aria-pressed="true">Read @ 120 ms</button>' +
        '<button type="button" class="button" data-cm-time="200" aria-pressed="false">Read @ 200 ms</button>' +
      "</div>" +
    "</div>";
  }

  function connect(root, row) {
    if (row !== 9 || !root) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", sequenceDiagram() + comparisonTable());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    const form = section?.querySelector("[data-lesson-lab-form]");
    if (!section || !output || !form || !globalThis.FlowSim || section.querySelector("[data-cm-sim]")) return;

    const state = { model: "causal" };
    const holder = document.createElement("div");
    holder.className = "placement-sim";
    holder.dataset.cmSim = "";
    holder.innerHTML = '<h3>Watch the post and reply travel to the follower</h3>' +
      '<p class="meta">Switch consistency models or read time (120 ms vs 200 ms) to see when the causal follower parks the reply until the post arrives.</p>' +
      controlsMarkup() +
      '<div data-cm-host></div>';
    output.before(holder);

    const sim = mountConsistencySim(holder.querySelector("[data-cm-host]"), root, state);
    const modelBtns = holder.querySelectorAll("[data-cm-model]");
    const timeBtns = holder.querySelectorAll("[data-cm-time]");

    function sync() {
      const s = readSettings(root);
      modelBtns.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.cmModel === state.model)));
      timeBtns.forEach(btn => btn.setAttribute("aria-pressed", String(Number(btn.dataset.cmTime) === s.at)));
      sim.consistency.redraw();
    }

    modelBtns.forEach(btn => btn.addEventListener("click", () => {
      state.model = btn.dataset.cmModel;
      sync();
    }));

    timeBtns.forEach(btn => btn.addEventListener("click", () => {
      form.elements.namedItem("at").value = btn.dataset.cmTime;
      form.dispatchEvent(new Event("input", { bubbles: true }));
    }));

    form.addEventListener("input", sync);
    // Reset lab (form.reset) fires no input event; also return the model toggle to Causal.
    function restoreDefaults() {
      if (resetLabForm) {
        form.reset();
        form.dispatchEvent(new Event("input", { bubbles: true }));
      }
      state.model = "causal";
      sync();
    }
    // FlowSim Reset only rewinds the animation, so also put the lab inputs back to their defaults.
    let resetLabForm = false;
    function afterResetClick(event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !target.closest("[data-lesson-lab-reset], [data-fs-reset]")) return;
      resetLabForm = Boolean(target.closest("[data-fs-reset]"));
      // Reset lab also rewinds the playback so the request counter goes back to 0.
      if (!resetLabForm) sim?.reset();
      restoreDefaults();
      queueMicrotask(restoreDefaults);
      requestAnimationFrame(() => {
        restoreDefaults();
        resetLabForm = false;
      });
    }
    section.addEventListener("click", afterResetClick);
    sync();
  }

  globalThis.ConsistencyModelsSim = { connect };
})();

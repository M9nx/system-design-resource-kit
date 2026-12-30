/**
 * FlowSim: shared, data-driven SVG + GSAP simulation of requests moving through a system.
 *
 *   const sim = FlowSim.mount(host, {
 *     label: "Accessible name for the diagram",
 *     columns: [{ id: "clients", label: "Clients" }, ...],   // left-to-right lanes
 *     nodes: [{ id, column, label, detail?, kind?, toggle?, toggleLabel? }],
 *     edges: [{ id, from, to, kind?: "curve" | "line" }],
 *     route(tick, state) -> [{ path: [edgeId...], drop?: boolean, note?: string }],
 *     counters?: [{ id, label, nodes: [nodeId...] }],
 *     interval?: ms between ticks at 1x,
 *     onToggle?(nodeId, down),
 *     onChange?(snapshot)
 *   });
 *   sim.update({ nodes, edges });  sim.play(); sim.pause(); sim.step(); sim.reset(); sim.destroy();
 *
 * Nodes are laid out by column. A route is a list of edge ids walked by one packet.
 * prefers-reduced-motion starts paused and makes Step jump straight to the result.
 */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const WIDTH = 960;
  const NODE_W = 150;
  const NODE_H = 64;
  const ROW_GAP = 22;
  const TOP = 58;
  const BOTTOM = 26;

  function el(name, attrs = {}, text) {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function roundedPath(points) {
    let d = "M " + points[0][0] + " " + points[0][1];
    for (let i = 1; i < points.length - 1; i += 1) {
      const [px, py] = points[i - 1];
      const [x, y] = points[i];
      const [nx, ny] = points[i + 1];
      const inLen = Math.hypot(x - px, y - py);
      const outLen = Math.hypot(nx - x, ny - y);
      const r = Math.min(10, inLen / 2, outLen / 2);
      if (!inLen || !outLen) {
        d += " L " + x + " " + y;
        continue;
      }
      d += " L " + (x - (x - px) / inLen * r) + " " + (y - (y - py) / inLen * r);
      d += " Q " + x + " " + y + " " + (x + (nx - x) / outLen * r) + " " + (y + (ny - y) / outLen * r);
    }
    const last = points[points.length - 1];
    return d + " L " + last[0] + " " + last[1];
  }

  function reducedMotion() {
    return globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  }

  function mount(host, options) {
    if (!host) return null;
    host._flowSim?.destroy();
    const gsap = globalThis.gsap;
    const motionPath = globalThis.MotionPathPlugin;
    if (gsap && motionPath) gsap.registerPlugin(motionPath);

    let nodes = options.nodes.map(node => ({ ...node }));
    let edges = options.edges.map(edge => ({ ...edge }));
    let columns = options.columns;
    const interval = options.interval ?? 1100;
    const state = { tick: 0, down: new Set(nodes.filter(n => n.down).map(n => n.id)), counts: new Map(), sent: 0, dropped: 0 };
    let playing = false;
    let generation = 0;
    let speed = 1;
    let timer = 0;
    let inFlight = 0;
    const tweens = new Set();
    const reduced = reducedMotion();

    const root = document.createElement("div");
    root.className = "fs-sim";
    root.dataset.flowSim = "";

    const controls = document.createElement("div");
    controls.className = "fs-controls";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Simulation controls");
    controls.innerHTML = `
      <button type="button" class="button primary fs-play" data-fs-play aria-pressed="false">Play</button>
      <button type="button" class="button" data-fs-step>Step</button>
      <button type="button" class="button" data-fs-reset>Reset</button>
      ${options.probe ? '<button type="button" class="button" data-fs-probe>' + (options.probe.label || "Probe") + "</button>" : ""}
      <label class="fs-speed">Speed
        <select data-fs-speed>
          <option value="0.5">0.5×</option>
          <option value="1" selected>1×</option>
          <option value="2">2×</option>
        </select>
      </label>
      <span class="fs-tick" data-fs-tick>Request 0</span>`;

    const stage = document.createElement("div");
    stage.className = "fs-stage";
    const svg = el("svg", { class: "fs-svg", role: "group", "aria-label": options.label || "Request simulation" });
    const defs = el("defs");
    defs.innerHTML = `
      <marker id="fs-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" class="fs-arrow-head"></path>
      </marker>
      <pattern id="fs-dots" width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="1.5" cy="1.5" r="1.3" class="fs-dot-grid"></circle>
      </pattern>`;
    const background = el("rect", { class: "fs-bg", x: 0, y: 0, width: WIDTH, height: 10 });
    const lanes = el("g", { class: "fs-lanes" });
    const wireLayer = el("g", { class: "fs-wires" });
    const nodeLayer = el("g", { class: "fs-nodes" });
    const packetLayer = el("g", { class: "fs-packets" });
    const burstLayer = el("g", { class: "fs-bursts" });
    svg.append(defs, background, lanes, wireLayer, nodeLayer, packetLayer, burstLayer);
    stage.append(svg);

    const legend = document.createElement("ul");
    legend.className = "fs-legend";
    legend.innerHTML = `
      ${(options.legend || [{ key: "request", label: "Request" }]).map(item => '<li><i class="fs-key fs-key-' + item.key + '"></i>' + item.label + '</li>').join("")}
      <li><i class="fs-key fs-key-drop"></i>Unserved</li>
      ${options.downLegend === false ? "" : '<li><i class="fs-key fs-key-down"></i>Out of rotation</li>'}
      ${options.toggleHint === false ? "" : "<li class=\"fs-legend-hint\">Select a server to take it out or bring it back.</li>"}`;

    const counters = document.createElement("dl");
    counters.className = "fs-counters";
    counters.setAttribute("aria-live", "off");

    root.append(controls, stage, legend, counters);
    host.replaceChildren(root);

    const nodeEls = new Map();
    const edgeEls = new Map();
    let layout = new Map();
    let svgHeight = 0;

    function columnIndex(id) {
      return Math.max(0, columns.findIndex(column => column.id === id));
    }

    function computeLayout() {
      layout = new Map();
      const byColumn = columns.map(column => nodes.filter(node => node.column === column.id));
      const rows = Math.max(1, ...byColumn.map(list => list.length));
      const baseHeight = TOP + rows * NODE_H + (rows - 1) * ROW_GAP + BOTTOM;
      const height = baseHeight + (edges.some(edge => edge.kind === "bypass") ? 48 : 0);
      const span = WIDTH / columns.length;
      byColumn.forEach((list, ci) => {
        const block = list.length * NODE_H + (list.length - 1) * ROW_GAP;
        const start = TOP + (baseHeight - TOP - BOTTOM - block) / 2;
        list.forEach((node, ri) => {
          const column = columns[ci];
          const w = node.width || column.nodeWidth || NODE_W;
          const x = column.nodeX ?? (span * ci + span / 2 - w / 2);
          const cx = x + w / 2;
          const y = start + ri * (NODE_H + ROW_GAP);
          layout.set(node.id, { x, y, cx, cy: y + NODE_H / 2, w, h: NODE_H });
        });
      });
      return { height, span };
    }

    function columnEdge(ci) {
      if (ci === 0) return 0;
      const column = columns[ci];
      const previous = columns[ci - 1];
      if (column.nodeX !== undefined && previous.nodeX !== undefined) {
        return (previous.nodeX + (previous.nodeWidth || NODE_W) + column.nodeX) / 2;
      }
      return WIDTH / columns.length * ci;
    }

    function edgePath(edge) {
      const a = layout.get(edge.from);
      const b = layout.get(edge.to);
      if (!a || !b) return "";
      if (edge.kind === "bypass") {
        const halfGap = (WIDTH / columns.length - NODE_W) / 2;
        const fromIndex = columnIndex(nodes.find(node => node.id === edge.from).column);
        const toIndex = columnIndex(nodes.find(node => node.id === edge.to).column);
        const next = columns[fromIndex + 1];
        const previous = columns[toIndex - 1];
        const exitX = next && next.nodeX !== undefined ? (a.x + a.w + next.nodeX) / 2 : a.x + a.w + halfGap;
        const entryX = previous && previous.nodeX !== undefined
          ? (previous.nodeX + (previous.nodeWidth || NODE_W) + b.x) / 2
          : b.x - halfGap;
        const busY = svgHeight - 24;
        const leftX = a.x / 2;
        const start = edge.exit === "bottom"
          ? [[a.cx, a.y + a.h + 5], [a.cx, busY]]
          : edge.exit === "left"
            ? [[a.x - 3, a.cy], [leftX, a.cy], [leftX, busY]]
            : [[a.x + a.w + 5, a.cy], [exitX, a.cy], [exitX, busY]];
        const points = start.concat([
          [entryX, busY],
          [entryX, b.cy],
          [b.x - 3, b.cy]
        ]);
        return roundedPath(points);
      }
      if (edge.offset) {
        const dir = b.cx >= a.cx ? 1 : -1;
        const sx = dir > 0 ? a.x + a.w + 5 : a.x - 3;
        const tx = dir > 0 ? b.x - 3 : b.x + b.w + 7;
        const sy = a.cy + edge.offset;
        const ty = b.cy + edge.offset;
        const mid = (tx - sx) / 2;
        return "M " + sx + " " + sy + " C " + (sx + mid) + " " + sy + ", " + (tx - mid) + " " + ty + ", " + tx + " " + ty;
      }
      const forward = b.cx >= a.cx;
      const x1 = forward ? a.x + a.w : a.x;
      const x2 = forward ? b.x : b.x + b.w;
      const y1 = a.cy;
      const y2 = b.cy;
      if (Math.abs(y1 - y2) < 1 || edge.kind === "line") return `M ${x1} ${y1} L ${x2} ${y2}`;
      const dx = (x2 - x1) * 0.5;
      return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    }

    function draw() {
      const { height, span } = computeLayout();
      svgHeight = height;
      svg.setAttribute("viewBox", `0 0 ${WIDTH} ${height}`);
      background.setAttribute("height", height);
      lanes.replaceChildren();
      columns.forEach((column, ci) => {
        const left = columnEdge(ci);
        const right = ci + 1 < columns.length ? columnEdge(ci + 1) : WIDTH;
        if (ci > 0) lanes.append(el("line", { class: "fs-lane-divider", x1: left, y1: 14, x2: left, y2: height - 12 }));
        lanes.append(el("text", { class: "fs-lane-label", x: column.nodeX !== undefined ? column.nodeX + (column.nodeWidth || NODE_W) / 2 : (left + right) / 2, y: 34, "text-anchor": "middle" }, column.label));
      });

      wireLayer.replaceChildren();
      edgeEls.clear();
      edges.forEach(edge => {
        const down = state.down.has(edge.from) || state.down.has(edge.to);
        const path = el("path", { class: "fs-wire" + (down ? " is-down" : "") + (edge.quiet ? " is-quiet" : "") + (edge.dashed ? " is-dashed" : "") + (edge.hidden ? " is-hidden" : ""), d: edgePath(edge), "data-fs-edge": edge.id });
        if (!down) path.setAttribute("marker-end", "url(#fs-arrow)");
        wireLayer.append(path);
        edgeEls.set(edge.id, path);
        if (edge.label) {
          const length = path.getTotalLength();
          const middle = path.getPointAtLength(length / 2);
          wireLayer.append(el("text", {
            class: "fs-wire-label",
            x: middle.x + (edge.labelDx || 0),
            y: middle.y + (edge.labelDy ?? -9),
            "text-anchor": "middle"
          }, edge.label));
        }
      });

      nodeLayer.replaceChildren();
      nodeEls.clear();
      nodes.forEach(node => {
        const box = layout.get(node.id);
        const down = state.down.has(node.id);
        const group = el("g", {
          class: `fs-node is-${node.kind || "server"}${down ? " is-down" : ""}${node.full ? " is-full" : ""}${node.quiet ? " is-quiet" : ""}${node.pinned ? " is-pinned" : ""}`,
          "data-fs-node": node.id,
          transform: `translate(${box.x} ${box.y})`
        });
        group.append(el("rect", { class: "fs-node-shadow", x: 5, y: 5, width: box.w, height: box.h, rx: 4 }));
        group.append(el("rect", { class: "fs-node-box", x: 0, y: 0, width: box.w, height: box.h, rx: 4 }));
        group.append(el("rect", { class: "fs-node-icon", x: 12, y: 13, width: 10, height: 10, rx: 2 }));
        const label = el("text", { class: "fs-node-label", x: 30, y: 24 }, node.label);
        group.append(label);
        const detail = el("text", { class: "fs-node-detail", x: 12, y: 48, "data-fs-detail": "" }, down ? (node.downDetail || "Out of rotation") : (node.detail || ""));
        group.append(detail);
        if (node.detail2) group.append(el("text", { class: "fs-node-detail", x: 12, y: 66, "data-fs-detail2": "" }, node.detail2));
        if (node.toggle) {
          group.setAttribute("role", "button");
          group.setAttribute("tabindex", "0");
          group.setAttribute("aria-pressed", down ? "true" : "false");
          group.setAttribute("aria-label", `${node.label}: ${down ? "out of rotation, select to bring back" : "in rotation, select to take out"}`);
          group.classList.add("is-toggle");
          const activate = () => toggle(node.id);
          group.addEventListener("click", activate);
          group.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              activate();
            }
          });
        }
        nodeLayer.append(group);
        nodeEls.set(node.id, group);
      });
      renderCounters();
      renderNodeCounts();
    }

    function renderNodeCounts() {
      nodeLayer.querySelectorAll("[data-fs-count-badge]").forEach(badge => badge.remove());
      nodes.forEach(node => {
        if (!node.showCount) return;
        const group = nodeEls.get(node.id);
        const box = layout.get(node.id);
        if (!group || !box) return;
        const down = state.down.has(node.id);
        const badge = el("g", { "data-fs-count-badge": "", class: "fs-badge" + (down ? " is-down" : ""), transform: "translate(" + (box.w - 10) + " -15)" });
        const value = String(state.counts.get(node.id) || 0);
        const w = Math.max(30, 14 + value.length * 9);
        badge.append(el("rect", { x: -w + 16, y: 0, width: w, height: 22, rx: 11 }));
        badge.append(el("text", { x: -w / 2 + 16, y: 15.5, "text-anchor": "middle" }, value));
        group.append(badge);
      });
    }

    function renderCounters() {
      counters.replaceChildren();
      const items = [{ id: "__sent", label: options.sentLabel || "Requests sent", value: state.sent }]
        .concat((options.counters || []).map(counter => ({
          id: counter.id,
          label: counter.label,
          value: counter.nodes.reduce((sum, id) => sum + (state.counts.get(id) || 0), 0),
          down: counter.nodes.every(id => state.down.has(id))
        })))
        .concat([{ id: "__dropped", label: options.droppedLabel || "Unserved", value: state.dropped, drop: true }]);
      items.forEach(item => {
        const wrap = document.createElement("div");
        if (item.drop) wrap.className = "is-drop";
        const dt = document.createElement("dt");
        dt.textContent = item.label;
        const dd = document.createElement("dd");
        dd.textContent = String(item.value);
        dd.dataset.fsCount = item.id;
        wrap.append(dt, dd);
        counters.append(wrap);
      });
      root.querySelector("[data-fs-tick]").textContent = (options.tickLabel || "Request") + " " + state.tick;
      nodes.forEach(node => {
        const group = nodeEls.get(node.id);
        if (!group || !node.showCount) return;
        const detail = group.querySelector("[data-fs-detail]");
        if (state.down.has(node.id)) detail.textContent = node.downDetail || "Out of rotation";
        else detail.textContent = node.detail || "";
      });
      renderNodeCounts();
      options.onChange?.(snapshot());
    }

    function snapshot() {
      return {
        tick: state.tick,
        sent: state.sent,
        dropped: state.dropped,
        counts: Object.fromEntries(state.counts),
        down: [...state.down]
      };
    }

    function arrive(nodeId, drop) {
      const group = nodeEls.get(nodeId);
      if (!group) return;
      const box = layout.get(nodeId);
      if (!reduced) {
        group.classList.remove("is-arrive");
        void group.getBoundingClientRect();
        group.classList.add("is-arrive");
      }
      const glow = el("rect", { class: "fs-glow" + (drop ? " is-drop" : ""), x: box.x, y: box.y, width: box.w, height: box.h, rx: 4 });
      burstLayer.append(glow);
      if (gsap && !reduced) {
        gsap.fromTo(glow, { opacity: 0.28 }, { opacity: 0, duration: 0.6 / speed, onComplete: () => glow.remove() });
      } else {
        setTimeout(() => glow.remove(), 500);
      }
    }

    function travel(route, animate, reached) {
      const pathIds = route.path || [];
      if (!pathIds.length) return Promise.resolve();
      const drop = Boolean(route.drop);
      const routeEdges = pathIds.filter(id => edgeEls.has(id)).map(id => edges.find(edge => edge.id === id));
      const segments = pathIds.map(id => edgeEls.get(id)).filter(Boolean);
      if (!segments.length) return Promise.resolve();
      const packet = el("g", { class: "fs-packet" + (drop ? " is-drop" : "") });
      packet.append(el("circle", { r: 10 }));
      if (route.kind) packet.classList.add("is-" + route.kind);
      packet.append(el("circle", { class: "fs-packet-core", r: 4 }));
      if (route.note) packet.append(el("text", { y: 4, "text-anchor": "middle" }, route.note));
      if (route.tag) {
        packet.classList.add("has-tag");
        const tag = el("g", { class: "fs-packet-tag" });
        const label = el("text", { y: -18, "text-anchor": "middle" }, route.tag);
        tag.append(label);
        packet.append(tag);
        const width = route.tag.length * 7.4 + 12;
        tag.insertBefore(el("rect", { x: -width / 2, y: -32, width, height: 19, rx: 3 }), label);
      }
      packetLayer.append(packet);
      const lastEdge = edges.find(edge => edge.id === pathIds[pathIds.length - 1]);
      const finish = () => {
        packet.remove();
        if (route.background) {
          if (lastEdge) arrive(lastEdge.to, drop);
          return;
        }
        if (lastEdge) {
          if (drop) state.dropped += 1;
          else state.counts.set(lastEdge.to, (state.counts.get(lastEdge.to) || 0) + 1);
          arrive(lastEdge.to, drop);
        }
        renderCounters();
      };
      if (!animate || !gsap || !motionPath) {
        const end = segments[segments.length - 1];
        const length = end.getTotalLength();
        const point = end.getPointAtLength(length * 0.5);
        packet.setAttribute("transform", `translate(${point.x} ${point.y})`);
        if (!animate) {
          if (!route.background) routeEdges.slice(0, -1).forEach(edge => {
            if (edge) state.counts.set(edge.to, (state.counts.get(edge.to) || 0) + 1);
          });
          finish();
          return Promise.resolve();
        }
      }
      inFlight += 1;
      return new Promise(resolve => {
        const timeline = gsap.timeline({
          onComplete: () => {
            tweens.delete(timeline);
            inFlight -= 1;
            finish();
            resolve();
          }
        });
        tweens.add(timeline);
        segments.forEach((segment, index) => {
          const length = segment.getTotalLength();
          const duration = Math.max(0.3, Math.min(0.8, length / 260)) / speed;
          if (index === 0) {
            timeline.fromTo(packet, { opacity: 0 }, { opacity: 1, duration: 0.12 / speed }, 0);
          }
          timeline.to(packet, {
            duration,
            ease: "none",
            motionPath: { path: segment, align: segment, alignOrigin: [0.5, 0.5] }
          }, index === 0 ? 0 : "+=0.04");
          const edge = routeEdges[index];
          if (edge && index < segments.length - 1 && !route.background) timeline.call(() => {
            state.counts.set(edge.to, (state.counts.get(edge.to) || 0) + 1);
            arrive(edge.to, false);
            renderCounters();
            reached?.(edge.to);
          });
        });
        if (drop) timeline.to(packet, { scale: 1.6, opacity: 0, duration: 0.25 / speed, transformOrigin: "50% 50%" });
      });
    }

    function runTick(animate) {
      state.tick += 1;
      state.sent += 1;
      const routes = options.route(state.tick, { down: new Set(state.down), nodes, edges }) || [];
      renderCounters();
      const current = generation;
      const arrivals = routes.map(() => {
        const waiters = new Set();
        let resolveAll;
        const finished = new Promise(resolve => { resolveAll = resolve; });
        return { waiters, finished, resolveAll };
      });
      return Promise.all(routes.map((route, index) => new Promise(resolve => {
        const arrival = arrivals[index];
        const start = () => {
          if (current !== generation) {
            resolve();
            return;
          }
          travel(route, animate, node => {
            arrival.waiters.forEach(waiter => {
              if (waiter.node === node) waiter.resolve();
            });
          }).then(() => {
            arrival.resolveAll();
            resolve();
          });
        };
        if (!animate || index === 0) {
          start();
          return;
        }
        if (route.after) {
          const previous = arrivals[route.after.index];
          const arrived = new Promise(done => previous.waiters.add({ node: route.after.node, resolve: done }));
          Promise.race([arrived, previous.finished]).then(() => {
            if (current !== generation) {
              resolve();
              return;
            }
            start();
          });
          return;
        }
        const delay = setTimeout(start, (route.delay ?? index * 140) / speed);
        tweens.add({ kill: () => clearTimeout(delay) });
      })));
    }

    function schedule() {
      clearTimeout(timer);
      if (!playing) return;
      timer = setTimeout(async () => {
        if (!playing) return;
        if (inFlight < 6) runTick(!reduced);
        schedule();
      }, interval / speed);
    }

    // Probes run on their own clock, separate from request ticks.
    let probeTimer = 0;
    let probeTick = 0;
    function scheduleProbe() {
      clearTimeout(probeTimer);
      if (!playing || !options.probe) return;
      probeTimer = setTimeout(() => {
        if (!playing) return;
        runProbe(!reduced);
        scheduleProbe();
      }, (options.probe.interval ?? interval) / speed);
    }

    function runProbe(animate) {
      if (!options.probe) return Promise.resolve();
      probeTick += 1;
      const routes = options.probe.route(probeTick, { down: new Set(state.down), nodes, edges }) || [];
      const current = generation;
      return Promise.all(routes.map(route => travel({ ...route, background: true }, animate))).then(() => {
        if (current === generation) options.probe.onDone?.(probeTick);
      });
    }

    function setPlaying(next) {
      playing = next;
      const button = controls.querySelector("[data-fs-play]");
      button.textContent = playing ? "Pause" : "Play";
      button.setAttribute("aria-pressed", playing ? "true" : "false");
      root.classList.toggle("is-playing", playing);
      schedule();
      scheduleProbe();
    }

    function toggle(id) {
      if (state.down.has(id)) state.down.delete(id);
      else state.down.add(id);
      draw();
      options.onToggle?.(id, state.down.has(id));
    }

    function reset() {
      generation += 1;
      setPlaying(false);
      tweens.forEach(tween => tween.kill());
      tweens.clear();
      inFlight = 0;
      packetLayer.replaceChildren();
      burstLayer.replaceChildren();
      state.tick = 0;
      probeTick = 0;
      state.sent = 0;
      state.dropped = 0;
      state.counts.clear();
      state.down = new Set(nodes.filter(node => node.down).map(node => node.id));
      draw();
    }

    controls.querySelector("[data-fs-play]").addEventListener("click", () => setPlaying(!playing));
    controls.querySelector("[data-fs-step]").addEventListener("click", () => {
      setPlaying(false);
      runTick(!reduced);
    });
    controls.querySelector("[data-fs-reset]").addEventListener("click", reset);
    controls.querySelector("[data-fs-probe]")?.addEventListener("click", () => runProbe(!reduced));
    controls.querySelector("[data-fs-speed]").addEventListener("change", event => {
      speed = Number(event.target.value) || 1;
      tweens.forEach(tween => tween.timeScale?.(speed));
      schedule();
      scheduleProbe();
    });

    const onVisibility = () => {
      tweens.forEach(tween => {
        if (!tween.pause) return;
        if (document.hidden) tween.pause();
        else tween.resume();
      });
    };
    document.addEventListener("visibilitychange", onVisibility);

    draw();
    if (reduced) {
      root.classList.add("is-reduced");
      controls.querySelector("[data-fs-play]").title = "Reduced motion: packets jump to their destination";
    } else {
      setPlaying(true);
    }

    const api = {
      root,
      play: () => setPlaying(true),
      pause: () => setPlaying(false),
      step: () => runTick(!reduced),
      reset,
      toggle,
      snapshot,
      down: () => [...state.down],
      update(next) {
        if (next.columns) columns = next.columns;
        if (next.nodes) nodes = next.nodes.map(node => ({ ...node }));
        if (next.edges) edges = next.edges.map(edge => ({ ...edge }));
        const ids = new Set(nodes.map(node => node.id));
        [...state.down].forEach(id => { if (!ids.has(id)) state.down.delete(id); });
        [...state.counts.keys()].forEach(id => { if (!ids.has(id)) state.counts.delete(id); });
        draw();
      },
      destroy() {
        setPlaying(false);
        clearTimeout(probeTimer);
        tweens.forEach(tween => tween.kill());
        document.removeEventListener("visibilitychange", onVisibility);
        host.replaceChildren();
        if (host._flowSim === api) delete host._flowSim;
      }
    };
    host._flowSim = api;
    return api;
  }

  globalThis.FlowSim = { mount, reducedMotion };
})();

/**
 * Request Flow Simulation — shared SVG + GSAP request-path visuals.
 * Motion UX: small dots on wires; +N and full-box glow on arrival; DB shows +1 · N waiting when aggregate API cap exceeds db cap.
 * Requires bursts SVG <g> on every drawScene call. Respects prefers-reduced-motion and holdMotion.
 */
(() => {
  const flowNS = "http://www.w3.org/2000/svg";
  const flowStops = new Set();
  const config = { measureScene: null };

  function format(value) {
    return (globalThis.number?.format ?? String)(value);
  }

  function flowEl(name, attrs, text) {
    const element = document.createElementNS(flowNS, name);
    Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value));
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function prefersReducedMotion() {
    return globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  }

  function haltAll() {
    [...flowStops].forEach(stop => stop());
    flowStops.clear();
  }

  function holdMotion(host, timelines) {
    let seen = false;
    const apply = () => {
      const run = seen && !document.hidden && !prefersReducedMotion();
      timelines.forEach(tween => (run ? tween.play() : tween.pause()));
    };
    const observer = new IntersectionObserver(([entry]) => {
      seen = Boolean(entry?.isIntersecting);
      apply();
    }, { threshold: 0.2 });
    observer.observe(host);
    document.addEventListener("visibilitychange", apply);
    const stop = () => {
      timelines.forEach(tween => tween.kill());
      observer.disconnect();
      document.removeEventListener("visibilitychange", apply);
      flowStops.delete(stop);
    };
    flowStops.add(stop);
    return stop;
  }

  function sceneBox(scene, compact) {
    const count = Math.max(1, scene.servers.length);
    const columns = scene.balancer ? 4 : 3;
    const half = compact
      ? { w: columns > 3 ? 48 : 50, h: 26 }
      : { w: columns > 3 ? 54 : 58, h: 32 };
    const gap = compact ? 22 : 30;
    const height = Math.max(compact ? 188 : 280, (count - 1) * (half.h * 2 + gap) + half.h * 2 + 28);
    return {
      width: compact ? 640 : 760,
      height,
      half,
      inset: compact ? 14 : 16,
      riders: compact ? 2 : 3,
      compact
    };
  }

  function placeScene(scene, box) {
    const { width, height, half } = box;
    const columns = scene.balancer ? 4 : 3;
    const gap = (width - half.w * 2 * columns - 16) / (columns - 1);
    const xAt = index => 8 + half.w + index * (half.w * 2 + gap);
    const mid = height / 2;
    const servers = scene.servers.map((server, index) => {
      const top = half.h + 10;
      const bottom = height - half.h - 10;
      const y = scene.servers.length === 1 ? mid : top + index * ((bottom - top) / (scene.servers.length - 1));
      return { ...server, x: xAt(scene.balancer ? 2 : 1), y };
    });
    return {
      clients: { x: xAt(0), y: mid },
      balancer: scene.balancer ? { x: xAt(1), y: mid } : null,
      servers,
      database: { x: xAt(columns - 1), y: mid }
    };
  }

  function segmentPath(from, to, half, inset) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const rim = (px, py) => Math.min(half.w / Math.max(Math.abs(px), 0.001), half.h / Math.max(Math.abs(py), 0.001));
    const room = len - rim(ux, uy) - rim(-ux, -uy);
    const pad = Math.min(inset, Math.max(0, (room - 18) / 2));
    const start = { x: from.x + ux * (rim(ux, uy) + pad), y: from.y + uy * (rim(ux, uy) + pad) };
    const end = { x: to.x - ux * rim(-ux, -uy), y: to.y - uy * rim(-ux, -uy) };
    const travel = (end.x - start.x) * ux + (end.y - start.y) * uy;
    const midX = (start.x + end.x) / 2;
    const straight = Math.abs(start.y - end.y) < 8;
    const d = straight
      ? `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`
      : `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${midX.toFixed(1)} ${start.y.toFixed(1)}, ${midX.toFixed(1)} ${end.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    return { d, travel };
  }

  function arriveBurst(target, drop, amount, bursts, half, compact, label) {
    if (!target?.rect || amount < 1) return;
    const width = half.w * 2;
    const height = half.h * 2;
    const x = Number(target.rect.getAttribute("x"));
    const y = Number(target.rect.getAttribute("y"));
    const radius = Number(target.rect.getAttribute("rx")) || (compact ? 14 : 16);
    const glow = flowEl("rect", {
      x, y, width, height, rx: radius,
      class: "flow-glow " + (drop ? "is-red" : "is-green")
    });
    bursts.append(glow);
    const burst = flowEl("text", {
      x: target.x,
      y: y - 6,
      "text-anchor": "middle",
      class: "flow-burst" + (drop ? " is-drop" : "")
    }, label ?? `+${amount}`);
    bursts.append(burst);
    target.rect.classList.add("is-arrive", drop ? "is-arrive-red" : "is-arrive-green");
    if (globalThis.gsap) {
      gsap.fromTo(burst, { opacity: 0, attr: { y: y + 4 } }, { opacity: 1, attr: { y: y - 10 }, duration: 0.22, ease: "power2.out" });
      gsap.to(burst, { opacity: 0, attr: { y: y - 22 }, duration: 0.38, delay: 0.42, onComplete: () => burst.remove() });
      gsap.to(glow, { opacity: 0, duration: 0.55, delay: 0.08, onComplete: () => glow.remove() });
      gsap.delayedCall(0.55, () => target.rect.classList.remove("is-arrive", "is-arrive-red", "is-arrive-green"));
    } else {
      setTimeout(() => {
        burst.remove();
        glow.remove();
        target.rect.classList.remove("is-arrive", "is-arrive-red", "is-arrive-green");
      }, 400);
    }
  }

  function placeRiders(layer, path, hop) {
    const { live, count, drop, timelines, target, compact, half, bursts, dbWaiting } = hop;
    const length = path.getTotalLength();
    if (!length || !target) return;
    const riders = drop ? 1 : Math.max(1, count);
    const tokenR = compact ? 6 : 7;
    for (let i = 0; i < riders; i += 1) {
      const token = flowEl("circle", { r: tokenR, class: "flow-token" + (drop ? " is-drop" : "") });
      layer.append(token);
      const burstAtArrival = drop ? 1 : (i === 0 ? riders : 0);
      let arrived = false;
      const paint = progress => {
        const t = Math.max(0, Math.min(1, progress));
        const point = path.getPointAtLength(t * length);
        token.setAttribute("cx", point.x.toFixed(2));
        token.setAttribute("cy", point.y.toFixed(2));
        let opacity = 1;
        if (t < 0.06) opacity = t / 0.06;
        else if (t >= 0.98) opacity = 0;
        token.style.opacity = String(live ? opacity : (t >= 0.98 ? 0 : 1));
        if (!live) return;
        if (t < 0.15) arrived = false;
        if (t >= 0.985 && !arrived && burstAtArrival) {
          arrived = true;
          arriveBurst(target, drop, burstAtArrival, bursts, half, compact, dbBurstLabel(drop, dbWaiting, burstAtArrival));
        }
      };
      const park = drop ? 0.55 : 0.2 + (riders === 1 ? 0.24 : (i / riders) * 0.45);
      if (!live || !globalThis.gsap) {
        const parked = Math.min(0.97, park);
        paint(parked);
        if (burstAtArrival && parked >= 0.985) {
          arriveBurst(target, drop, burstAtArrival, bursts, half, compact, dbBurstLabel(drop, dbWaiting, burstAtArrival));
        }
        token.style.opacity = "1";
        continue;
      }
      const state = { p: drop ? 0.35 : 0.18 + (i / riders) * 0.35 };
      paint(state.p);
      const tween = gsap.to(state, {
        p: state.p + 1,
        duration: drop ? 1.2 : 1.75,
        ease: "none",
        repeat: -1,
        paused: true,
        onUpdate: () => {
          const phase = ((state.p % 1) + 1) % 1;
          paint(phase);
        }
      });
      timelines.push(tween);
    }
  }

  function dbBurstLabel(drop, dbWaiting, burstAtArrival) {
    if (drop || !burstAtArrival) return null;
    return dbWaiting > 0 ? `+1 · ${dbWaiting} waiting` : null;
  }

  function dbArrivalWaiting({ riders, healthyPaths, dbLimited }) {
    if (!dbLimited) return 0;
    const inflight = healthyPaths ? Math.min(riders, healthyPaths) : 0;
    return Math.max(0, inflight - 1);
  }

  function measureForScene(scene, reveal, measureScene) {
    const measure = measureScene || config.measureScene;
    if (!measure) {
      return { api: 0, path: 0, served: 0, excess: 0, loads: new Map(), limit: "", dbUsed: 0 };
    }
    return measure({ ...scene, db: reveal === "path" ? scene.db : 1e9 });
  }

  function drawScene(layer, model) {
    const {
      wires, nodes, tokens, bursts, timelines, live, half, inset = 12, riders = 2, compact = false, measureScene
    } = layer;
    const { clients, balancer, servers, database, scene } = model;
    const reveal = scene.reveal || "path";
    const measured = measureForScene(scene, reveal, measureScene);
    const stepped = Boolean(scene.reveal);
    const lastHealthy = [...scene.servers].reverse().find(server => !server.down) || null;
    wires.replaceChildren();
    nodes.replaceChildren();
    tokens.replaceChildren();
    bursts.replaceChildren();
    const labelY = compact ? -3 : -7;
    const detailY = compact ? 13 : 15;
    const radius = compact ? 14 : 16;
    const paint = (point, label, detail, tone, quiet, focus) => {
      const rect = flowEl("rect", {
        x: point.x - half.w, y: point.y - half.h, width: half.w * 2, height: half.h * 2, rx: radius,
        class: "flow-node " + (quiet ? "is-wait" : tone) + (focus ? " is-focus" : "")
      });
      nodes.append(
        flowEl("rect", {
          x: point.x - half.w + 4, y: point.y - half.h + 4, width: half.w * 2, height: half.h * 2, rx: radius,
          class: "flow-shadow" + (quiet ? " is-quiet" : "")
        }),
        rect,
        flowEl("text", { x: point.x, y: point.y + labelY, "text-anchor": "middle", class: "flow-label" + (quiet ? " is-quiet" : "") }, label),
        flowEl("text", { x: point.x, y: point.y + detailY, "text-anchor": "middle", class: "flow-detail" + (quiet ? " is-quiet" : "") }, detail)
      );
      return { rect, x: point.x, y: point.y };
    };
    paint(clients, "Clients", `${format(scene.demand)} RPS`, "is-client", false, stepped && reveal === "clients");
    const balancerNode = balancer ? paint(balancer, "Balancer", "Routes", "is-balancer", false, false) : null;
    const serverNodes = servers.map((server, index) => {
      const source = scene.servers[index];
      const used = measured.loads.get(source) || 0;
      const quiet = reveal === "clients";
      const detail = source.down ? "Down" : quiet ? "Later" : reveal === "api" ? `${format(source.cap)} cap` : `${format(used)} / ${format(source.cap)}`;
      const tone = source.down ? "is-down" : reveal === "path" && measured.limit.startsWith("API") && used === source.cap ? "is-full" : "is-api";
      return paint(server, source.name, detail, tone, quiet, stepped && reveal === "api" && !source.down);
    });
    const dbQuiet = reveal !== "path";
    const dbPaths = reveal === "path" ? scene.servers.filter(source => !source.down).length : 0;
    const dbLimited = reveal === "path" && measured.api > scene.db;
    const dbWaiting = dbArrivalWaiting({ riders, healthyPaths: dbPaths, dbLimited });
    const dbCapText = `${format(measured.dbUsed)} / ${format(scene.db)}`;
    const databaseNode = paint(
      database,
      "Database",
      dbQuiet ? "Later" : (dbWaiting > 0 ? `${dbCapText} · ${dbWaiting} waiting` : dbCapText),
      dbLimited ? "is-full" : "is-db",
      dbQuiet,
      stepped && reveal === "path"
    );
    const hopCtx = { live, timelines, compact, half, bursts };
    const addHop = (from, to, destination, { active, down, drop, count, dbWaiting = 0 }) => {
      const geometry = segmentPath(from, to, half, inset);
      const path = flowEl("path", { d: geometry.d, class: "flow-wire" + (down ? " is-down" : "") + (active ? "" : " is-quiet") });
      wires.append(path);
      if (!active || geometry.travel < 14 || !destination) return;
      if (down) {
        placeRiders(tokens, path, { ...hopCtx, count: 1, drop: true, target: destination });
        return;
      }
      placeRiders(tokens, path, { ...hopCtx, count, drop: false, target: destination, dbWaiting });
      if (drop) placeRiders(tokens, path, { ...hopCtx, count: 1, drop: true, target: destination, dbWaiting: 0 });
    };
    const apiLimited = reveal !== "api" && measured.api <= scene.db;
    if (balancer) addHop(clients, balancer, balancerNode, { active: true, count: riders });
    servers.forEach((server, index) => {
      const source = scene.servers[index];
      const towardApi = reveal !== "clients" || !balancer;
      const dropApi = Boolean(measured.excess) && source === lastHealthy && !source.down && (reveal === "api" || (reveal === "path" && apiLimited));
      addHop(balancer || clients, server, serverNodes[index], {
        active: towardApi,
        down: Boolean(source.down) && towardApi,
        drop: dropApi,
        count: balancer ? 1 : riders
      });
      const towardDb = reveal === "path" && !source.down;
      const dropDb = towardDb && Boolean(measured.excess) && source === lastHealthy && !apiLimited;
      addHop(server, database, databaseNode, {
        active: towardDb,
        drop: dropDb,
        count: 1,
        dbWaiting: towardDb ? dbWaiting : 0
      });
    });
  }

  function mountFlowPair(host, scenes) {
    host._stop?.();
    const measureScene = config.measureScene;
    const row = document.createElement("div");
    row.className = "flow-pair";
    const boards = scenes.map(scene => {
      const state = measureScene ? measureScene(scene) : { served: 0, excess: 0, limit: "" };
      const card = document.createElement("article");
      card.className = "flow-card";
      card.innerHTML = `<h3>${scene.title}</h3><p><strong>${format(state.served)}</strong> served · ${format(state.excess)} unserved</p><p class="meta">${state.limit}</p>`;
      const box = sceneBox(scene, true);
      const board = flowEl("svg", {
        viewBox: `0 0 ${box.width} ${box.height}`,
        class: "flow-svg is-compact",
        role: "img"
      });
      const wires = flowEl("g", {});
      const nodes = flowEl("g", {});
      const tokens = flowEl("g", {});
      const bursts = flowEl("g", {});
      board.append(flowEl("title", {}, `${scene.title}. ${state.served} served of ${scene.demand}.`), wires, nodes, tokens, bursts);
      card.append(board);
      row.append(card);
      return { scene, box, wires, nodes, tokens, bursts };
    });
    host.replaceChildren(row);
    const timelines = [];
    const live = !prefersReducedMotion() && Boolean(globalThis.gsap);
    boards.forEach(board => {
      const placed = placeScene(board.scene, board.box);
      drawScene({
        wires: board.wires,
        nodes: board.nodes,
        tokens: board.tokens,
        bursts: board.bursts,
        timelines,
        live,
        half: board.box.half,
        inset: board.box.inset,
        riders: board.box.riders,
        compact: true,
        measureScene
      }, { ...placed, scene: board.scene });
    });
    host._stop = holdMotion(row, timelines);
  }

  function mountFlowStep(host, scene) {
    if (!host || !scene) return;
    host._stop?.();
    const measureScene = config.measureScene;
    const box = sceneBox(scene, false);
    const board = flowEl("svg", {
      viewBox: `0 0 ${box.width} ${box.height}`,
      class: "flow-svg",
      role: "img",
      "aria-hidden": "true"
    });
    const wires = flowEl("g", {});
    const nodes = flowEl("g", {});
    const tokens = flowEl("g", {});
    const bursts = flowEl("g", {});
    board.append(wires, nodes, tokens, bursts);
    const status = document.createElement("p");
    status.textContent = scene.status;
    host.replaceChildren(board, status);
    const timelines = [];
    const placed = placeScene(scene, box);
    drawScene({
      wires, nodes, tokens, bursts, timelines,
      live: !prefersReducedMotion() && Boolean(globalThis.gsap),
      half: box.half,
      inset: box.inset,
      riders: box.riders,
      measureScene
    }, { ...placed, scene });
    host._stop = holdMotion(host, timelines);
  }

  function configure(options) {
    if (options?.measureScene) config.measureScene = options.measureScene;
  }

  globalThis.RequestFlow = {
    configure,
    dbArrivalWaiting,
    flowEl,
    prefersReducedMotion,
    haltAll,
    holdMotion,
    sceneBox,
    placeScene,
    segmentPath,
    drawScene,
    mountFlowPair,
    mountFlowStep
  };
})();
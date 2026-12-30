/**
 * Skill 15 (HTTP, HTTPS and TLS): UML sequence of TCP, TLS 1.3 and HTTP, and a FlowSim lab
 * that steps through connection setup to the first response byte.
 * Uses the skill 15 lab model requestTiming. Defaults: new connection, 80 ms RTT, 120 ms server work.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const format = value => (globalThis.number?.format ?? String)(value);

  // Same rules as requestTiming in networking-models.js.
  function requestTiming(mode, rtt, serviceMs) {
    const tcp = mode === "reuse" ? 0 : rtt;
    const tls = mode === "reuse" ? 0 : rtt;
    const http = mode === "invalid" ? null : rtt + serviceMs;
    return { tcp, tls, http, total: http === null ? null : tcp + tls + http };
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const raw = form?.elements.namedItem("mode")?.value;
    const mode = raw === "reuse" || raw === "invalid" ? raw : "cold";
    const read = (key, fallback, min, max) => {
      const control = form?.elements.namedItem(key);
      const value = control?.valueAsNumber;
      if (!Number.isFinite(value) || (control && !control.validity.valid)) return fallback;
      return Math.min(max, Math.max(min, value));
    };
    return { mode, rtt: read("roundTrip", 80, 1, 1000), server: read("server", 120, 0, 5000) };
  }

  // Stages of the attempt, in order. Each stage is one Step.
  function stages(s) {
    const t = requestTiming(s.mode, s.rtt, s.server);
    const list = [];
    if (s.mode !== "reuse") {
      list.push({ id: "tcp", name: "TCP handshake", at: t.tcp });
      list.push({ id: "tls", name: s.mode === "invalid" ? "TLS handshake, certificate rejected" : "TLS 1.3 handshake", at: t.tcp + t.tls });
    }
    if (s.mode !== "invalid") list.push({ id: "http", name: "HTTP request and first response byte", at: t.total });
    return list;
  }

  // ---------- UML sequence ----------

  function head(x, y, w, label, type, kind) {
    return '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<rect class="sd-head ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<text class="sd-head-label" x="' + (x + w / 2) + '" y="' + (y + 25) + '" text-anchor="middle">' + esc(label) + '</text>' +
      '<text class="c4-type" x="' + (x + w / 2) + '" y="' + (y + 45) + '" text-anchor="middle">' + esc(type) + '</text>';
  }

  function message(x1, x2, y, label, dashed, m) {
    const dir = x2 > x1 ? 1 : -1;
    return '<line class="sd-msg' + (dashed ? " is-reply" : "") + '" x1="' + (x1 + dir * 7) + '" y1="' + y + '" x2="' + (x2 - dir * 9) + '" y2="' + y + '" marker-end="url(#' + m + ')"></line>' +
      '<text class="sd-msg-label l15-msg" x="' + ((x1 + x2) / 2) + '" y="' + (y - 9) + '" text-anchor="middle">' + esc(label) + '</text>';
  }

  function sequenceDiagram() {
    const W = 960, H = 720, m = "l15-arrow";
    const C = 250, S = 710;
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    p.push(head(C - 70, 20, 140, "Client", "[Browser]", "is-client"));
    p.push(head(S - 70, 20, 140, "Server", "[Web server]", "is-api"));
    p.push('<line class="sd-life" x1="' + C + '" y1="76" x2="' + C + '" y2="660"></line>');
    p.push('<line class="sd-life" x1="' + S + '" y1="76" x2="' + S + '" y2="660"></line>');
    const band = (y, h, label, time) => {
      p.push('<rect class="l15-band" x="40" y="' + y + '" width="880" height="' + h + '" rx="4"></rect>');
      p.push('<text class="l15-band-label" x="54" y="' + (y + 22) + '">' + esc(label) + '</text>');
      p.push('<text class="l15-band-time" x="906" y="' + (y + 22) + '" text-anchor="end">' + esc(time) + '</text>');
    };
    band(96, 150, "TCP handshake", "1 round trip: 80 ms");
    p.push(message(C, S, 146, "SYN", false, m));
    p.push(message(S, C, 186, "SYN-ACK", true, m));
    p.push(message(C, S, 226, "ACK", false, m));
    band(258, 196, "TLS 1.3 handshake", "1 round trip: 80 ms");
    p.push(message(C, S, 308, "ClientHello", false, m));
    p.push(message(S, C, 350, "ServerHello", true, m));
    p.push(message(S, C, 390, "Certificate", true, m));
    p.push(message(S, C, 430, "Finished", true, m));
    band(466, 150, "HTTP request and first response byte", "1 round trip + 120 ms server work: 200 ms");
    p.push(message(C, S, 520, "Finished, then HTTP GET", false, m));
    p.push(message(S, C, 580, "First response byte", true, m));
    p.push('<text class="sd-note l15-note" x="480" y="690" text-anchor="middle">New connection: 80 + 80 + 80 + 120 = 360 ms. Reused idle connection: setup is done, so 200 ms.</text>');
    p.push('<text class="sd-note l15-note" x="480" y="710" text-anchor="middle">A certificate failure stops the client during TLS, so no HTTP request is sent and no HTTP status comes back.</text>');
    return '<figure class="sd-figure" data-skill-diagram="l15-sequence">' +
      '<figcaption class="sd-caption"><span class="sd-kind">UML sequence</span> TCP, then TLS 1.3, then HTTP over a new HTTPS connection</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l15-title l15-desc">' +
      '<title id="l15-title">UML sequence diagram of TCP, TLS 1.3 and HTTP on a new HTTPS connection</title>' +
      '<desc id="l15-desc">The client and server exchange SYN, SYN-ACK and ACK for the TCP handshake, one round trip of 80 ms. The TLS 1.3 handshake sends ClientHello, then ServerHello, Certificate and Finished, one round trip of 80 ms. The client sends Finished and HTTP GET, and the first response byte arrives after one round trip plus 120 ms of server work. A new connection takes 360 ms and a reused idle connection takes 200 ms. A certificate failure stops the client during TLS, before any HTTP request.</desc>' +
      '<defs><marker id="' + m + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- simulation ----------

  const COLUMNS = [{ id: "client", label: "Client" }, { id: "server", label: "Server" }];
  const MODE_LABEL = { cold: "New TCP + TLS 1.3 connection", reuse: "Reused connection", invalid: "Certificate check fails" };

  function buildGraph(s, done) {
    const list = stages(s);
    const current = done > 0 ? list[Math.min(done, list.length) - 1] : null;
    const finished = done >= list.length;
    const t = requestTiming(s.mode, s.rtt, s.server);
    let serverDetail = "Server work " + format(s.server) + " ms";
    if (s.mode === "invalid" && finished) serverDetail = "Certificate rejected";
    else if (finished) serverDetail = "First byte sent";
    let clientDetail = "Round trip " + format(s.rtt) + " ms";
    if (current) clientDetail = "At " + format(current.at) + " ms";
    return {
      columns: COLUMNS,
      nodes: [
        { id: "client", column: "client", kind: "client", label: "Client", detail: clientDetail, width: 180 },
        { id: "server", column: "server", kind: "api", label: "Server", detail: serverDetail, width: 180 }
      ],
      edges: [
        { id: "c-s", from: "client", to: "server", offset: -14, label: "to server", labelDy: -22 },
        { id: "s-c", from: "server", to: "client", offset: 14, label: "to client", labelDy: 30 }
      ]
    };
  }

  function stageListMarkup(s, done) {
    const list = stages(s);
    return '<ol class="l15-stages" data-l15-stages>' + list.map((st, i) => {
      const state = i < done ? (st.id === "tls" && s.mode === "invalid" ? "is-failed" : "is-done") : "is-todo";
      const time = i < done ? format(st.at) + " ms" : "";
      return '<li class="' + state + '"><span>' + esc(st.name) + '</span><b>' + esc(time) + '</b></li>';
    }).join("") + (s.mode === "invalid" ? '<li class="is-skipped"><span>HTTP request and first response byte</span><b>Not sent</b></li>' : "") +
      (s.mode === "reuse" ? '<li class="is-skipped"><span>TCP and TLS setup</span><b>Already done</b></li>' : "") + "</ol>";
  }

  function resultText(s, done) {
    const list = stages(s);
    const t = requestTiming(s.mode, s.rtt, s.server);
    if (done === 0) {
      if (s.mode === "reuse") return "Press Step. The connection is already open, so only the HTTP request and first response byte run.";
      if (s.mode === "invalid") return "Press Step. The TCP handshake runs, then the certificate check fails during TLS.";
      return "Press Step to run the TCP handshake, then TLS 1.3, then HTTP.";
    }
    const st = list[Math.min(done, list.length) - 1];
    if (done < list.length) return st.name + " done at " + format(st.at) + " ms. Next: " + list[done].name + ".";
    if (s.mode === "invalid") return "Stopped at " + format(t.tcp + t.tls) + " ms during TLS: the certificate check failed. No HTTP request was sent, so no HTTP status comes back.";
    return "First response byte at " + format(t.total) + " ms" + (s.mode === "reuse" ? " on the reused connection." : " on the new connection.");
  }

  function connect(root, row) {
    if (row !== 15 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", sequenceDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-l15-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim l15-sim";
    holder.dataset.l15Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Step through connection setup to the first response byte";
    holder.append(heading);
    const mount = document.createElement("div");
    holder.append(mount);
    const stagesBox = document.createElement("div");
    holder.append(stagesBox);
    const result = document.createElement("p");
    result.className = "l15-result";
    result.setAttribute("role", "status");
    result.dataset.l15Result = "";
    holder.append(result);
    output.before(holder);

    let done = 0;
    let settings = readLabSettings(root);

    const sim = globalThis.FlowSim.mount(mount, {
      label: "A client connects to a server with TCP and TLS 1.3, then sends an HTTP request and waits for the first response byte.",
      ...buildGraph(settings, 0),
      route: () => {
        settings = readLabSettings(root);
        const list = stages(settings);
        if (done >= list.length) done = 0;
        const st = list[done];
        done += 1;
        queueMicrotask(refresh);
        if (st.id === "tcp") return [{ path: ["c-s"], tag: "SYN" }, { path: ["s-c"], tag: "SYN-ACK", delay: 400 }, { path: ["c-s"], tag: "ACK", delay: 800 }];
        if (st.id === "tls") {
          const routes = [{ path: ["c-s"], kind: "dns", tag: "ClientHello" }, { path: ["s-c"], kind: "dns", tag: "ServerHello, certificate", delay: 450 }];
          if (settings.mode === "invalid") routes.push({ path: ["s-c"], kind: "dns", tag: "Certificate rejected", drop: true, delay: 900 });
          else routes.push({ path: ["c-s"], kind: "dns", tag: "Finished", delay: 900 });
          return routes;
        }
        return [{ path: ["c-s"], tag: "GET" }, { path: ["s-c"], tag: "First byte", delay: 600 }];
      },
      legend: [{ key: "request", label: "TCP and HTTP" }, { key: "dns", label: "TLS" }],
      toggleHint: false,
      downLegend: false,
      counters: [
        { id: "server", label: "Reached server", nodes: ["server"] },
        { id: "client", label: "Reached client", nodes: ["client"] }
      ],
      sentLabel: "Stages run",
      droppedLabel: "Stopped",
      tickLabel: "Stage",
      interval: 2600
    });

    function refresh() {
      settings = readLabSettings(root);
      done = Math.min(done, stages(settings).length);
      sim.update(buildGraph(settings, done));
      stagesBox.innerHTML = stageListMarkup(settings, done);
      result.textContent = resultText(settings, done);
    }

    const form = section.querySelector("[data-lesson-lab-form]");
    const resetRun = () => { done = 0; sim.reset(); queueMicrotask(refresh); };
    const afterLab = () => queueMicrotask(() => { done = 0; sim.reset(); refresh(); });
    form?.addEventListener("input", afterLab);
    form?.addEventListener("change", afterLab);
    form?.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", resetRun);
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => { done = 0; queueMicrotask(refresh); });
    refresh();
  }

  globalThis.TlsSim = { connect };
})();

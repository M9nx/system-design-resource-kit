/**
 * Skill 14 (DNS and how requests are routed): UML sequence from the DNS lookup to the HTTP request,
 * and a FlowSim lab for a cached DNS answer and its expiry.
 * Uses the skill 14 lab model dnsLookup: the resolver caches 192.0.2.10 at t = 0, the authoritative
 * record changes to 192.0.2.20 at the move time. Defaults: TTL 60 s, move at 20 s, lookup at 45 s.
 */
(() => {
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const format = value => (globalThis.number?.format ?? String)(value);
  const OLD_IP = "192.0.2.10";
  const NEW_IP = "192.0.2.20";

  // Same rules as dnsLookup in networking-models.js.
  function dnsLookup(ttl, movedAt, lookupAt) {
    const cached = lookupAt < ttl;
    return {
      cached,
      address: !cached && lookupAt >= movedAt ? NEW_IP : OLD_IP,
      remaining: cached ? ttl - lookupAt : ttl
    };
  }

  function readLabSettings(root) {
    const form = root.querySelector("[data-lesson-lab-form]");
    const read = (key, fallback, min, max) => {
      const control = form?.elements.namedItem(key);
      const value = control?.valueAsNumber;
      if (!Number.isFinite(value) || (control && !control.validity.valid)) return fallback;
      return Math.min(max, Math.max(min, value));
    };
    return { ttl: read("ttl", 60, 5, 3600), moved: read("moved", 20, 1, 7200), lookup: read("lookup", 45, 0, 7200) };
  }

  // ---------- UML sequence ----------

  function head(x, y, w, label, type, kind) {
    return '<rect class="sd-head-shadow" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<rect class="sd-head ' + kind + '" x="' + x + '" y="' + y + '" width="' + w + '" height="56" rx="4"></rect>' +
      '<text class="sd-head-label l14-head" x="' + (x + w / 2) + '" y="' + (y + 25) + '" text-anchor="middle">' + esc(label) + '</text>' +
      '<text class="c4-type" x="' + (x + w / 2) + '" y="' + (y + 45) + '" text-anchor="middle">' + esc(type) + '</text>';
  }

  function message(x1, x2, y, label, dashed, m) {
    const dir = x2 > x1 ? 1 : -1;
    return '<line class="sd-msg' + (dashed ? " is-reply" : "") + '" x1="' + (x1 + dir * 7) + '" y1="' + y + '" x2="' + (x2 - dir * 9) + '" y2="' + y + '" marker-end="url(#' + m + ')"></line>' +
      '<text class="sd-msg-label l14-msg" x="' + ((x1 + x2) / 2) + '" y="' + (y - 9) + '" text-anchor="middle">' + esc(label) + '</text>';
  }

  function sequenceDiagram() {
    const W = 960, H = 760, m = "l14-arrow";
    const p = [];
    p.push('<rect class="sd-bg" x="0" y="0" width="' + W + '" height="' + H + '"></rect>');
    const X = { client: 90, resolver: 270, root: 440, tld: 590, auth: 740, origin: 890 };
    [["client", "Client", "[Browser]", "is-client", 110], ["resolver", "Recursive resolver", "[DNS]", "is-health", 170],
     ["root", "Root", "[DNS server]", "is-health", 110], ["tld", "TLD server", "[DNS server]", "is-health", 120],
     ["auth", "Authoritative", "[DNS server]", "is-health", 130], ["origin", "Origin", "[Web server]", "is-api", 110]
    ].forEach(([id, label, type, kind, w]) => p.push(head(X[id] - w / 2, 24, w, label, type, kind)));
    Object.values(X).forEach(cx => p.push('<line class="sd-life" x1="' + cx + '" y1="80" x2="' + cx + '" y2="700"></line>'));

    p.push('<text class="l14-panel" x="24" y="118">DNS lookup with an empty resolver cache</text>');
    p.push(message(X.client, X.resolver, 160, "1. Where is books.example?", false, m));
    p.push(message(X.resolver, X.root, 206, "2. books.example?", false, m));
    p.push(message(X.root, X.resolver, 252, "3. Ask the .example TLD servers", true, m));
    p.push(message(X.resolver, X.tld, 298, "4. books.example?", false, m));
    p.push(message(X.tld, X.resolver, 344, "5. Ask the authoritative servers", true, m));
    p.push(message(X.resolver, X.auth, 390, "6. books.example?", false, m));
    p.push(message(X.auth, X.resolver, 436, "7. A 192.0.2.10, TTL 60 s", true, m));
    p.push(message(X.resolver, X.client, 482, "8. 192.0.2.10", true, m));
    p.push('<text class="l14-panel" x="24" y="530">Then the web request</text>');
    p.push(message(X.client, X.origin, 572, "9. TCP connect to 192.0.2.10", false, m));
    p.push(message(X.client, X.origin, 618, "10. HTTP GET /books/7", false, m));
    p.push(message(X.origin, X.client, 664, "11. HTTP response", true, m));
    p.push('<text class="sd-note l14-note" x="480" y="730" text-anchor="middle">DNS resolves the host name books.example. The path /books/7 is sent later, in the HTTP request, so DNS never sees it.</text>');

    return '<figure class="sd-figure" data-skill-diagram="l14-sequence">' +
      '<figcaption class="sd-caption"><span class="sd-kind">UML sequence</span> DNS lookup, then TCP connect, then HTTP</figcaption>' +
      '<div class="sd-scroll"><svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="l14-title l14-desc">' +
      '<title id="l14-title">UML sequence diagram of a DNS lookup followed by the HTTP request</title>' +
      '<desc id="l14-desc">The client asks the recursive resolver where books.example is. The resolver asks a root server, which points to the .example TLD servers, then asks a TLD server, which points to the authoritative servers, then asks an authoritative server, which returns A 192.0.2.10 with a TTL of 60 s. The resolver returns 192.0.2.10 to the client. The client then opens a TCP connection to 192.0.2.10 and sends HTTP GET /books/7 to the origin, which replies with an HTTP response.</desc>' +
      '<defs><marker id="' + m + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sd-arrow-filled"></path></marker></defs>' +
      p.join("") + '</svg></div></figure>';
  }

  // ---------- simulation ----------

  const COLUMNS = [
    { id: "client", label: "Client" },
    { id: "resolver", label: "Recursive resolver" },
    { id: "dns", label: "DNS servers" },
    { id: "origin", label: "Origin" }
  ];

  function buildGraph(s, r, ran) {
    const oldUsed = ran && r.address === OLD_IP;
    const newUsed = ran && r.address === NEW_IP;
    return {
      columns: COLUMNS,
      nodes: [
        { id: "client", column: "client", kind: "client", label: "Client", detail: ran ? "Got " + r.address : "Lookup at " + format(s.lookup) + " s" },
        {
          id: "resolver", column: "resolver", kind: "dns", label: "Resolver", width: 190,
          detail: r.cached ? "Cached, " + format(r.remaining) + " s left" : "Fresh lookup"
        },
        { id: "dns", column: "dns", kind: "dns", label: "DNS servers", width: 170, detail: "Record " + (s.lookup >= s.moved ? NEW_IP : OLD_IP), quiet: r.cached },
        { id: "old", column: "origin", kind: "api", label: "Old origin", detail: oldUsed ? "Gets /books/7" : OLD_IP, quiet: ran && !oldUsed },
        { id: "new", column: "origin", kind: "api", label: "New origin", detail: newUsed ? "Gets /books/7" : NEW_IP, quiet: ran && !newUsed }
      ],
      edges: [
        { id: "c-r", from: "client", to: "resolver", label: "DNS", labelDy: -10 },
        { id: "r-dns", from: "resolver", to: "dns", quiet: r.cached },
        { id: "c-old", from: "client", to: "old", kind: "bypass", exit: "bottom" },
        { id: "c-new", from: "client", to: "new", kind: "bypass", exit: "bottom" }
      ]
    };
  }

  function resultText(s, r, ran) {
    if (!ran) return "Press Step to look up books.example and then send GET /books/7.";
    const lookup = r.cached
      ? "At " + format(s.lookup) + " s the resolver returns its cached " + OLD_IP + ", with " + format(r.remaining) + " s of the " + format(s.ttl) + " s TTL left. It does not ask the root, TLD or authoritative servers."
      : "At " + format(s.lookup) + " s the cached answer has expired. The resolver asks the root, TLD and authoritative servers and gets " + r.address + ".";
    const moved = s.lookup >= s.moved && r.address === OLD_IP ? " The authoritative record already changed to " + NEW_IP + " at " + format(s.moved) + " s." : "";
    return lookup + moved + " The client connects to " + r.address + " and sends GET /books/7 there. DNS never sees the path.";
  }

  function connect(root, row) {
    if (row !== 14 || !root || !globalThis.FlowSim) return;
    const walkthrough = root.querySelector("#walkthrough");
    if (walkthrough && !walkthrough.querySelector("[data-skill-diagram]")) {
      walkthrough.insertAdjacentHTML("beforeend", sequenceDiagram());
    }
    const section = root.querySelector("#simulator");
    const output = section?.querySelector("[data-lesson-lab-output]");
    if (!section || !output || section.querySelector("[data-l14-sim]")) return;
    const holder = document.createElement("div");
    holder.className = "placement-sim l14-sim";
    holder.dataset.l14Sim = "";
    const heading = document.createElement("h3");
    heading.textContent = "Look up books.example, then send the HTTP request to the address returned";
    holder.append(heading);
    const mount = document.createElement("div");
    holder.append(mount);
    const result = document.createElement("p");
    result.className = "l14-result";
    result.setAttribute("role", "status");
    result.dataset.l14Result = "";
    holder.append(result);
    output.before(holder);

    let ran = false;
    let settings = readLabSettings(root);
    const lookup = s => dnsLookup(s.ttl, s.moved, s.lookup);

    const sim = globalThis.FlowSim.mount(mount, {
      label: "A client asks the recursive resolver for books.example, then connects to the returned address and sends GET /books/7.",
      ...buildGraph(settings, lookup(settings), false),
      route: () => {
        settings = readLabSettings(root);
        const r = lookup(settings);
        ran = true;
        queueMicrotask(refresh);
        const routes = [{ path: ["c-r"], kind: "dns", tag: "books.example" }];
        if (!r.cached) routes.push({ path: ["r-dns"], kind: "dns", tag: "fresh lookup", delay: 450 });
        routes.push({ path: [r.address === OLD_IP ? "c-old" : "c-new"], tag: "GET /books/7", delay: 1000 });
        return routes;
      },
      legend: [{ key: "dns", label: "DNS lookup" }, { key: "request", label: "HTTP request" }],
      toggleHint: false,
      downLegend: false,
      counters: [
        { id: "dns", label: "Fresh lookups", nodes: ["dns"] },
        { id: "old", label: "HTTP to old origin", nodes: ["old"] },
        { id: "new", label: "HTTP to new origin", nodes: ["new"] }
      ],
      sentLabel: "Lookups sent",
      droppedLabel: "Unserved",
      tickLabel: "Lookup",
      interval: 2400
    });

    function refresh() {
      settings = readLabSettings(root);
      const r = lookup(settings);
      sim.update(buildGraph(settings, r, ran));
      result.textContent = resultText(settings, r, ran);
    }

    const form = section.querySelector("[data-lesson-lab-form]");
    const afterLab = () => queueMicrotask(refresh);
    form?.addEventListener("input", afterLab);
    form?.addEventListener("change", afterLab);
    const resetRun = () => { ran = false; sim.reset(); queueMicrotask(refresh); };
    form?.querySelector("[data-lesson-lab-reset]")?.addEventListener("click", resetRun);
    mount.querySelector("[data-fs-reset]")?.addEventListener("click", () => { ran = false; queueMicrotask(refresh); });
    refresh();
  }

  globalThis.DnsSim = { connect };
})();

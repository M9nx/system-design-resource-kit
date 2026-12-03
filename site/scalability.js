const scalabilitySections = [
  ["concept", "Core idea"],
  ["walkthrough", "Worked example"],
  ["simulator", "Capacity lab"],
  ["decision", "How to choose"],
  ["practice", "Check your understanding"],
  ["references", "References"]
];

const pathCapacityCases = [
  { name: "Database bottleneck", args: [3, 250, 650], expected: 650 },
  { name: "One API server down", args: [2, 250, 650], expected: 500 },
  { name: "No healthy API servers", args: [0, 250, 650], expected: 0 },
  { name: "Database unavailable", args: [4, 250, 0], expected: 0 },
  { name: "Matching capacity limits", args: [4, 175, 700], expected: 700 },
  { name: "Small fleet, large database", args: [2, 90, 1200], expected: 180 }
];
const pathCapacitySignature = "def path_capacity(healthy_servers, per_server, db_limit):";
const pathCapacityCall = args => `path_capacity(${args.join(", ")})`;

function pathCapacityPractice() {
  const examples = pathCapacityCases.slice(0, 3);
  return codingPanel([
    "Python",
    "Implement path_capacity using the number of healthy API servers, capacity per server, and database capacity. Return the maximum whole number of requests per second the full path can support.",
    examples.map(({ args, expected }) => `${pathCapacityCall(args)} → ${expected}`).join("\n"),
    "First find the combined capacity of the healthy API copies. Compare it with the database limit.",
    `${pathCapacitySignature}\n    api_limit = healthy_servers * per_server\n    return min(api_limit, db_limit)\n\n${examples.map(({ args, expected }) => `assert ${pathCapacityCall(args)} == ${expected}`).join("\n")}`,
    "capacity"
  ], `<form class="code-practice" data-path-capacity-practice>
    <label for="path-capacity-code">Your Python solution</label>
    <textarea id="path-capacity-code" name="code" rows="7" maxlength="8000" required
      aria-describedby="path-capacity-help" spellcheck="false" autocorrect="off" autocapitalize="off">${pathCapacitySignature}
    pass</textarea>
    <p id="path-capacity-help" class="meta">Tests run in your browser. Use built-in Python features.</p>
    <div class="controls">
      <button class="button primary" type="submit">Run tests</button>
      <p class="feedback" role="status"></p>
    </div>
    <ul class="code-practice-results" hidden></ul>
    <details class="details" hidden data-code-output>
      <summary>Printed output</summary>
      <pre></pre>
    </details>
  </form>`);
}

function connectPathCapacityPractice(root) {
  const form = root.querySelector("[data-path-capacity-practice]");
  const editor = form.elements.code;
  const button = form.querySelector("button");
  const status = form.querySelector("[role=status]");
  const results = form.querySelector("ul");
  const output = form.querySelector("[data-code-output]");
  let worker;
  let timeout;

  function stop() {
    clearTimeout(timeout);
    worker?.terminate();
    worker = undefined;
    button.disabled = false;
    editor.readOnly = false;
  }

  function resetFeedback() {
    status.textContent = "";
    delete status.dataset.result;
    results.hidden = true;
    results.replaceChildren();
    output.hidden = true;
    output.open = false;
    output.querySelector("pre").textContent = "";
  }

  function showFeedback({ results: cases, error, output: printed }) {
    stop();
    if (printed) {
      output.querySelector("pre").textContent = printed;
      output.hidden = false;
    }
    if (error) {
      status.dataset.result = "retry";
      status.textContent = error;
      return;
    }
    const passed = cases.filter(result => result.passed).length;
    status.dataset.result = passed === cases.length ? "correct" : "retry";
    status.textContent = `${passed} of ${cases.length} tests passed.`;
    results.replaceChildren(...cases.map((result, index) => {
      const { name, args, expected } = pathCapacityCases[index];
      const item = document.createElement("li");
      const title = document.createElement("strong");
      const call = document.createElement("code");
      const detail = document.createElement("p");
      title.textContent = `${result.passed ? "Pass" : "Fail"} · ${name}`;
      call.textContent = pathCapacityCall(args);
      detail.textContent = result.error
        ? `Expected ${expected} RPS. ${result.error}`
        : `Expected ${expected} RPS. Returned ${result.actual}.`;
      item.dataset.result = result.passed ? "pass" : "fail";
      item.append(title, call, detail);
      return item;
    }));
    results.hidden = false;
  }

  editor.addEventListener("input", resetFeedback);
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (worker) return;
    resetFeedback();
    status.textContent = "Running tests…";
    button.disabled = true;
    editor.readOnly = true;
    try {
      worker = new Worker("./coding/run-python.js");
      worker.onmessage = event => showFeedback(event.data);
      worker.onerror = event => {
        event.preventDefault();
        showFeedback({ error: "The Python runner could not start. Reload the page and try again." });
      };
      timeout = setTimeout(() => {
        showFeedback({ error: "The run timed out. Check for an unfinished loop and try again." });
      }, 6000);
      worker.postMessage({ source: editor.value, functionName: "path_capacity", cases: pathCapacityCases });
    } catch {
      showFeedback({ error: "The Python runner could not start. Reload the page and try again." });
    }
  });
  return stop;
}

function scalabilityContent() {
  return `<section class="panel lesson-section" id="concept" tabindex="-1">
    <h2>What are we trying to scale?</h2>
    <p><strong>Scalability</strong> is a system's ability to handle more work when you give it more resources. An online bookstore may handle 200 requests per second today and need to handle 600 next month. A request per second, or <strong>RPS</strong>, is one request arriving each second.</p>
    <p>Start with a goal. For example, “Serve 600 RPS while at least 95 out of every 100 requests finish within 200 milliseconds.” The test workload should look like the real one. Opening a book page and running a large report can use very different amounts of CPU and database time.</p>
    <div class="concept-pair">
      <article class="concept-block vertical">
        <h3>Scale up · vertical</h3>
        <p>Give the same machine more CPU, memory, or faster storage. The application can often keep the same shape. One machine still has a hardware limit, and losing it can stop the service.</p>
        <div class="topology" role="img" aria-label="Clients send requests to one larger API server, which calls the database">
          <span>Clients</span><span class="topology-connector" aria-hidden="true"></span><span class="topology-server">Larger API</span><span class="topology-connector" aria-hidden="true"></span><span>Database</span>
        </div>
      </article>
      <article class="concept-block horizontal">
        <h3>Scale out · horizontal</h3>
        <p>Run more copies of the application. A <strong>load balancer</strong> routes a new request to a healthy copy. Losing one copy leaves the others available, as long as they have room for the extra work.</p>
        <div class="topology" role="img" aria-label="Clients reach a load balancer, which can choose API A, B or C. Every API uses the shared database.">
          <span>Clients</span><span class="topology-connector" aria-hidden="true"></span><span>Load balancer</span><span class="topology-connector" aria-hidden="true"></span><div class="topology-set"><span>API A</span><span>API B</span><span>API C</span></div><span class="topology-connector" aria-hidden="true"></span><span>Shared database</span>
        </div>
      </article>
    </div>
    <h3>Make every API copy able to help</h3>
    <p>Imagine a user signs in on server A. If their session lives only in A's memory, the next request may reach B and look signed out. For a <strong>stateless API</strong>, any healthy copy can handle the next request. Put persistent data in a shared store and keep the session in a shared store or use a suitable signed session token. A load balancer can keep sending a user to A with a <em>sticky session</em>, but that approach ties the user to A and can make recovery harder.</p>
  </section>
  <section class="panel lesson-section" id="walkthrough" tabindex="-1">
    <h2>Work through a store launch</h2>
    <p>A load test shows that one small API server can handle <strong>250 RPS</strong> at our latency target. A larger server reaches <strong>500 RPS</strong>. The database can handle <strong>650 requests per second</strong> for this mix. In this example each web request makes one database call, and the load balancer has room for the full load.</p>
    <div class="flow-sim" data-flow-sim>
      <div class="flow-scenes" role="group" aria-label="Store launch situations"></div>
      <div class="flow-board">
        <aside class="flow-stat">
          <p>Served</p>
          <strong data-flow-served>0</strong>
          <p data-flow-excess></p>
          <p data-flow-limit></p>
        </aside>
        <svg class="flow-svg" viewBox="0 0 760 340" role="img">
          <title>Requests moving from clients through the API into the database</title>
          <g data-flow-wires></g>
          <g data-flow-nodes></g>
          <g data-flow-tokens></g>
          <g data-flow-bursts></g>
        </svg>
      </div>
      <p class="flow-note" role="status" data-flow-note></p>
      <div class="flow-transport">
        <button type="button" class="button" data-flow-prev>Previous</button>
        <button type="button" class="button" data-flow-next>Next</button>
        <button type="button" class="button primary" data-flow-play>Play</button>
        <button type="button" class="button" data-flow-motion aria-pressed="false">Static</button>
        <button type="button" class="button" data-flow-reset>Reset</button>
      </div>
    </div>
    <p class="lesson-callout"><strong>Capacity follows the bottleneck.</strong> Take the smaller of total available API capacity and database capacity in this model. Adding a fifth API server cannot move a 650 RPS database limit. If one request reads the database twice, convert database operations per second to supported web requests per second before you compare.</p>
  </section>
  <section class="panel lesson-section" id="simulator" tabindex="-1">
    <h2>Compare the two designs</h2>
    <p>These lab rates differ from the 180 / 240 / 140 requests-per-second step-through example. Both designs here get the same traffic and database limit. Turning on an API failure removes one server from each design.</p>
    <div class="scaling-presets" aria-label="Lab presets">
      <button type="button" class="button" data-scaling-preset="launch">Launch</button>
      <button type="button" class="button" data-scaling-preset="spike">Traffic spike</button>
      <button type="button" class="button" data-scaling-preset="failure">One API server fails</button>
      <button type="button" class="button" data-scaling-preset="database">Slow database</button>
    </div>
    <form class="scaling-fields" id="scaling-inputs">
      <label>Incoming requests per second <input type="number" name="demand" min="0" max="5000" value="600" required></label>
      <label>Small API servers <input type="number" name="servers" min="1" max="12" value="3" required></label>
      <label>Database capacity (requests/s) <input type="number" name="database" min="0" max="5000" value="650" required></label>
      <label class="check-field"><input type="checkbox" name="failure"> Simulate one API server down</label>
    </form>
    <div id="scaling-flows"></div>
    <div class="scaling-results" id="scaling-results"></div>
    <p id="scaling-status" class="meta" role="status" aria-live="polite"></p>
    <p class="meta">The bars show which part of the incoming traffic fits within each capacity limit. Excess traffic may queue, time out, or be rejected in a real design.</p>
  </section>
  <section class="panel lesson-section" id="decision" tabindex="-1">
    <h2>Choose based on the measured limit</h2>
    <div class="comparison-wrap"><table class="comparison">
      <thead><tr><th scope="col">What you see</th><th scope="col">What to try</th><th scope="col">Question to ask next</th></tr></thead>
      <tbody>
        <tr><td>One API server runs out of CPU at a moderate load.</td><td>Test a larger server. It may be the simplest change.</td><td>How much headroom remains, and can we resize without unacceptable downtime?</td></tr>
        <tr><td>API work is easy to split, and one server failure must be survivable.</td><td>Add API copies with health checks and shared state.</td><td>Can the remaining copies still handle peak traffic after a failure?</td></tr>
        <tr><td>The database is busy and all API servers have free CPU.</td><td>Inspect slow queries. Use a more suitable index or cache repeated reads when stale data is acceptable.</td><td>Are reads, writes, connections, or disk actually the limit?</td></tr>
        <tr><td>One database writer stays saturated after tuning.</td><td>Reduce unnecessary writes. Evaluate splitting data across databases if the workload can be divided.</td><td>Will the split create a busy partition or complicate joins and transactions?</td></tr>
      </tbody>
    </table></div>
    <p><strong>Read replicas and sharding solve different problems.</strong> A read replica keeps a copy of the same data and can take eligible reads. It can lag behind recent writes. A shard owns a subset of data, such as orders for a group of customers. Sharding can spread data and writes, but queries across shards become harder.</p>
    <p><strong>Estimate real costs.</strong> Compare the larger machine with the small machines, load balancer, shared storage, and maintenance work. For either choice, run a load test and a failure test. Watch latency, error rate, CPU, and the database's connection and query load. Each app copy's connection pool can add load to the same database.</p>
    <details class="lesson-reveal"><summary>Hear a short interview answer</summary><p>“I would measure the slow part first. If the API is the limit and a bigger server gives enough room, that is a simple next step. If traffic keeps growing or an API server can fail, I would spread requests across multiple stateless copies. I would check that the database and remaining copies can still handle peak load during a failure.”</p></details>
  </section>
  <section class="lesson-section" id="practice" tabindex="-1">
    ${quizPanel([
      ["An API fleet can handle 1,000 RPS and its database can handle 400 RPS. What is this request path's limit in the lab model?", ["400 RPS", "1,000 RPS", "1,400 RPS"], 0, "Each request uses both layers. The 400 RPS database is the bottleneck.", "primerScale"],
      ["Four API servers can each do 250 RPS. If one fails and the database is fast enough, what can the remaining fleet handle?", ["500 RPS", "750 RPS", "1,000 RPS"], 1, "Three healthy servers times 250 RPS gives 750 RPS.", "capacity"],
      ["Why put sessions somewhere every API server can access?", ["It increases the speed of every query", "It forces the user to stay on one server", "A different healthy server can continue the user's session"], 2, "Any healthy API copy can read the session even if the previous copy is down.", "stateless"]
    ])}
    ${pathCapacityPractice()}
  </section>
  <section class="panel lesson-section" id="references" tabindex="-1">
    <h2>References</h2>
    <p>The scaling, load balancing, session, and database ideas draw on the <em>System Design Primer</em> by Donne Martin (CC BY 4.0). The store example, lab, and exercises were written for this lesson.</p>
    ${sourceLinks(["primerScale", "primerBalancer", "primerStorage", "stateless", "capacity"], sheetLink("Skills Matrix", 5))}
  </section>`;
}

const launchScenes = [
  {
    label: "200 RPS",
    demand: 200,
    db: 650,
    balancer: false,
    servers: [{ name: "Small API", cap: 250 }],
    note: "One small server has enough capacity. Record latency, errors, and resource use so you have a baseline."
  },
  {
    label: "Larger server",
    demand: 600,
    db: 650,
    balancer: false,
    servers: [{ name: "Larger API", cap: 500 }],
    note: "The API can handle around 500 RPS. The other 100 RPS exceed the target capacity, even though the database has space."
  },
  {
    label: "Three servers",
    demand: 600,
    db: 650,
    balancer: true,
    servers: [{ name: "API A", cap: 250 }, { name: "API B", cap: 250 }, { name: "API C", cap: 250 }],
    note: "Their API capacity adds up to 750 RPS. The database caps the whole path at 650 RPS. The design can handle 600 RPS in this model."
  },
  {
    label: "One copy fails",
    demand: 600,
    db: 650,
    balancer: true,
    servers: [{ name: "API A", cap: 250, down: true }, { name: "API B", cap: 250 }, { name: "API C", cap: 250 }],
    note: "The two remaining copies can do 500 RPS. To still serve 600 RPS after one API failure, start with four small copies or raise the benchmarked capacity per copy."
  }
];

let storeLaunchTimer;
let launchFlow;

function haltStoreLaunch() {
  clearInterval(storeLaunchTimer);
  storeLaunchTimer = undefined;
  launchFlow?.kill();
  launchFlow = null;
  RequestFlow.haltAll();
}

const scaleStepScenes = [
  [
    {
      demand: 200, db: 140, balancer: false, reveal: "clients",
      servers: [{ name: "Large API", cap: 180 }],
      status: "200 requests leave the clients. The API and database are not measured yet."
    },
    {
      demand: 200, db: 140, balancer: false, reveal: "api",
      servers: [{ name: "Large API", cap: 180 }],
      status: "This API can take 180 of the 200. The other 20 do not fit."
    },
    {
      demand: 200, db: 140, balancer: false, reveal: "path",
      servers: [{ name: "Large API", cap: 180 }],
      status: "The database allows 140, so 60 of the 200 stay unserved."
    }
  ],
  [
    {
      demand: 200, db: 140, balancer: true, reveal: "clients",
      servers: [{ name: "API A", cap: 80 }, { name: "API B", cap: 80 }, { name: "API C", cap: 80 }],
      status: "The same 200 requests reach the balancer."
    },
    {
      demand: 200, db: 140, balancer: true, reveal: "api",
      servers: [{ name: "API A", cap: 80 }, { name: "API B", cap: 80 }, { name: "API C", cap: 80 }],
      status: "Three APIs can take 80 each, 240 in total, so all 200 fit."
    },
    {
      demand: 200, db: 140, balancer: true, reveal: "path",
      servers: [{ name: "API A", cap: 80 }, { name: "API B", cap: 80 }, { name: "API C", cap: 80 }],
      status: "The shared database still allows 140, so 60 stay unserved."
    }
  ]
];


function launchState(scene) {
  const healthy = scene.servers.filter(server => !server.down);
  const api = healthy.reduce((sum, server) => sum + server.cap, 0);
  const path = Math.min(api, scene.db);
  const served = Math.min(scene.demand, path);
  const accepted = Math.min(scene.demand, api);
  const loads = new Map(scene.servers.map(server => [server, 0]));
  let remaining = accepted;
  const base = healthy.length ? Math.floor(remaining / healthy.length) : 0;
  let spare = healthy.length ? remaining % healthy.length : 0;
  healthy.forEach(server => {
    const ask = base + (spare > 0 ? 1 : 0);
    if (spare > 0) spare -= 1;
    const take = Math.min(server.cap, ask);
    loads.set(server, take);
    remaining -= take;
  });
  healthy.forEach(server => {
    const extra = Math.min(server.cap - loads.get(server), remaining);
    loads.set(server, loads.get(server) + extra);
    remaining -= extra;
  });
  const limit = scene.demand <= path ? "Headroom remains" : api <= scene.db ? "API sets the limit" : "Database sets the limit";
  return { api, path, served, excess: scene.demand - served, loads, limit, dbUsed: served };
}

function connectStoreLaunch(root) {
  const sim = root.querySelector("[data-flow-sim]");
  if (!sim) return;
  haltStoreLaunch();
  const scenes = sim.querySelector(".flow-scenes");
  const wires = sim.querySelector("[data-flow-wires]");
  const nodes = sim.querySelector("[data-flow-nodes]");
  const tokens = sim.querySelector("[data-flow-tokens]");
  const bursts = sim.querySelector("[data-flow-bursts]");
  const note = sim.querySelector("[data-flow-note]");
  const servedText = sim.querySelector("[data-flow-served]");
  const play = sim.querySelector("[data-flow-play]");
  const motion = sim.querySelector("[data-flow-motion]");
  const previous = sim.querySelector("[data-flow-prev]");
  const next = sim.querySelector("[data-flow-next]");
  let index = 0;
  let shownServed = 0;
  let boardMotion = null;
  const reduced = () => RequestFlow.prefersReducedMotion();
  launchScenes.forEach((scene, sceneIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button";
    button.textContent = `${sceneIndex + 1}. ${scene.label}`;
    button.addEventListener("click", () => {
      pause();
      index = sceneIndex;
      draw();
    });
    scenes.append(button);
  });

  function pause() {
    clearInterval(storeLaunchTimer);
    storeLaunchTimer = undefined;
    launchFlow?.pause();
    play.textContent = "Play";
  }

  function draw() {
    const scene = launchScenes[index];
    const state = launchState(scene);
    const live = motion.getAttribute("aria-pressed") === "true" && !reduced() && globalThis.gsap;
    launchFlow?.kill();
    launchFlow = null;
    boardMotion?.();
    boardMotion = null;
    scenes.querySelectorAll("button").forEach((button, buttonIndex) => {
      button.setAttribute("aria-pressed", String(buttonIndex === index));
    });
    const timelines = [];
    const box = RequestFlow.sceneBox(scene, false);
    const board = sim.querySelector(".flow-svg");
    board.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    board.classList.toggle("is-tight", Boolean(scene.balancer));
    const placed = RequestFlow.placeScene(scene, box);
    RequestFlow.drawScene({
      wires, nodes, tokens, bursts, timelines, live, half: box.half, inset: box.inset, riders: box.riders,
      measureScene: launchState
    }, { ...placed, scene });
    if (live && globalThis.gsap) {
      const proxy = { value: shownServed };
      launchFlow = gsap.to(proxy, {
        value: state.served,
        duration: 0.8,
        ease: "power2.out",
        onUpdate: () => { servedText.textContent = number.format(Math.round(proxy.value)); }
      });
    } else servedText.textContent = number.format(state.served);
    boardMotion = RequestFlow.holdMotion(sim.querySelector(".flow-board"), timelines);
    shownServed = state.served;
    if (!globalThis.gsap) servedText.textContent = number.format(state.served);
    sim.querySelector("[data-flow-excess]").textContent = state.excess ? `${number.format(state.excess)} unserved` : "None waiting";
    sim.querySelector("[data-flow-limit]").textContent = state.limit;
    note.textContent = scene.note;
    previous.disabled = index === 0;
    next.disabled = index === launchScenes.length - 1;
  }

  function show(nextIndex) {
    index = Math.max(0, Math.min(launchScenes.length - 1, nextIndex));
    draw();
  }

  motion.addEventListener("click", () => {
    const pressed = motion.getAttribute("aria-pressed") === "true";
    motion.setAttribute("aria-pressed", String(!pressed));
    motion.textContent = pressed ? "Static" : "Dynamic";
    draw();
  });
  previous.addEventListener("click", () => { pause(); show(index - 1); });
  next.addEventListener("click", () => { pause(); show(index + 1); });
  play.addEventListener("click", () => {
    if (storeLaunchTimer) {
      pause();
      return;
    }
    if (reduced()) {
      show(index === launchScenes.length - 1 ? 0 : index + 1);
      return;
    }
    if (motion.getAttribute("aria-pressed") !== "true") {
      motion.setAttribute("aria-pressed", "true");
      motion.textContent = "Dynamic";
    }
    if (index === launchScenes.length - 1) index = 0;
    play.textContent = "Pause";
    draw();
    storeLaunchTimer = setInterval(() => {
      index += 1;
      if (index === launchScenes.length) {
        pause();
        index = launchScenes.length - 1;
      }
      draw();
    }, 2600);
  });
  sim.querySelector("[data-flow-reset]").addEventListener("click", () => {
    pause();
    motion.setAttribute("aria-pressed", "false");
    motion.textContent = "Static";
    show(0);
  });
  draw();
}

function mountScaleStep(host, scenarioIndex, stepIndex) {
  RequestFlow.mountFlowStep(host, scaleStepScenes[scenarioIndex]?.[stepIndex]);
}

function mountScaleExample(slot) {
  RequestFlow.mountFlowPair(slot, [
    {
      title: "Scale up",
      demand: 200,
      db: 140,
      balancer: false,
      servers: [{ name: "Large API", cap: 180 }]
    },
    {
      title: "Scale out",
      demand: 200,
      db: 140,
      balancer: true,
      servers: [{ name: "API A", cap: 80 }, { name: "API B", cap: 80 }, { name: "API C", cap: 80 }]
    }
  ]);
}

function connectScalingLab(root) {
  connectStoreLaunch(root);
  const form = root.querySelector("#scaling-inputs");
  const results = root.querySelector("#scaling-results");
  const status = root.querySelector("#scaling-status");
  const presets = {
    launch: [600, 3, 650, false],
    spike: [900, 3, 650, false],
    failure: [600, 3, 650, true],
    database: [600, 4, 350, false]
  };
  const [demand, servers, database, failure] = ["demand", "servers", "database", "failure"].map(name => form.elements.namedItem(name));
  function update() {
    if (!form.checkValidity()) {
      results.replaceChildren();
      status.textContent = "Enter numbers within the lab limits.";
      return;
    }
    const incoming = demand.valueAsNumber;
    const copies = servers.valueAsNumber;
    const databaseLimit = database.valueAsNumber;
    const down = failure.checked;
    const { vertical, horizontal } = scalingOutcome(incoming, copies, databaseLimit, down);
    const horizontalServers = Array.from({ length: Math.max(1, copies) }, (_, item) => ({
      name: copies > 4 && item === 3 ? `+${copies - 3}` : `API ${String.fromCharCode(65 + item)}`,
      cap: item === 3 && copies > 4 ? (copies - 3) * 250 : 250,
      down: down && item === 0
    })).slice(0, Math.min(copies, 4));
    RequestFlow.mountFlowPair(root.querySelector("#scaling-flows"), [
      { title: "Scale up", demand: incoming, db: databaseLimit, balancer: false, servers: [{ name: "Larger API", cap: 500, down }] },
      { title: "Scale out", demand: incoming, db: databaseLimit, balancer: copies > 1, servers: horizontalServers }
    ]);
    function resultCard(label, result, style) {
      const ratio = incoming > 0 ? 100 * result.served / incoming : 0;
      const limit = result.api === 0 ? "No API server online"
        : result.api === database.valueAsNumber ? "API and database limits match"
        : result.api < database.valueAsNumber ? "API sets the capacity" : "Database sets the capacity";
      return `<article class="scale-result ${style}">
        <h3>${label}</h3><strong class="result-number">${number.format(result.served)} <span>served/s</span></strong>
        <div class="scale-meter" aria-hidden="true"><span style="width:${ratio}%"></span></div>
        <p><b>${number.format(result.excess)} RPS</b> above capacity</p>
        <p class="meta">API ${number.format(result.api)} RPS · path ${number.format(result.capacity)} RPS<br>${limit}</p>
      </article>`;
    }
    results.innerHTML = resultCard("Scale up", vertical, "vertical") + resultCard("Scale out", horizontal, "horizontal");
    status.textContent = `At ${number.format(incoming)} RPS: scale up serves ${number.format(vertical.served)} RPS; scale out serves ${number.format(horizontal.served)} RPS.`;
  }
  root.querySelectorAll("[data-scaling-preset]").forEach(button => button.addEventListener("click", () => {
    const preset = presets[button.dataset.scalingPreset];
    [demand.value, servers.value, database.value, failure.checked] = preset;
    update();
  }));
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("input", update);
  update();
}

RequestFlow.configure({ measureScene: launchState });

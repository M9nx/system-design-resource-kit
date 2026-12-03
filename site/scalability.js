const scalabilitySections = [
  ["concept", "Core idea"],
  ["walkthrough", "Worked example"],
  ["simulator", "Capacity lab"],
  ["decision", "How to choose"],
  ["practice", "Check your understanding"],
  ["references", "References"]
];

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
    <ol class="walkthrough-list">
      <li><strong>At 200 RPS.</strong> One small server has enough capacity. Record latency, errors, and resource use so you have a baseline.</li>
      <li><strong>At 600 RPS with a larger server.</strong> The API can handle around 500 RPS. The other 100 RPS exceed the target capacity, even though the database has space.</li>
      <li><strong>At 600 RPS with three small servers.</strong> Their API capacity adds up to 750 RPS. The database caps the whole path at 650 RPS. The design can handle 600 RPS in this model.</li>
      <li><strong>If one of those three copies fails.</strong> The two remaining copies can do 500 RPS. To still serve 600 RPS after one API failure, start with four small copies or raise the benchmarked capacity per copy.</li>
    </ol>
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
    ${codingPanel(["Python", "Write path_capacity(healthy_servers, per_server, db_limit). Return the supported request rate under the same assumptions as this lab.", "path_capacity(3, 250, 650) → 650\npath_capacity(2, 250, 650) → 500\npath_capacity(0, 250, 650) → 0", "First find the combined capacity of the healthy API copies. Compare it with the database limit.", "def path_capacity(healthy_servers, per_server, db_limit):\n    api_limit = healthy_servers * per_server\n    return min(api_limit, db_limit)\n\nassert path_capacity(3, 250, 650) == 650\nassert path_capacity(2, 250, 650) == 500\nassert path_capacity(0, 250, 650) == 0", "capacity"])}
  </section>
  <section class="panel lesson-section" id="references" tabindex="-1">
    <h2>References</h2>
    <p>The scaling, load balancing, session, and database ideas draw on the <em>System Design Primer</em> by Donne Martin (CC BY 4.0). The store example, lab, and exercises were written for this lesson.</p>
    ${sourceLinks(["primerScale", "primerBalancer", "primerStorage", "stateless", "capacity"], sheetLink("Skills Matrix", 5))}
  </section>`;
}

function connectScalingLab(root) {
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
    const { vertical, horizontal } = scalingOutcome(incoming, servers.valueAsNumber, database.valueAsNumber, failure.checked);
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

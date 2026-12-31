import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { Script, createContext, runInContext } from "node:vm";
import { assertRunnerSources, baselineCodingChecks, r3Wave1CodingChecks } from "./coding-runner-audit.mjs";
import { selfTest as fingerprintSelfTest } from "./fingerprint-site.mjs";
import { prepareCurriculum, probeBrokenEntry } from "./curriculum-model.mjs";
import { contentSecurityPolicyFor } from "./content-security-policy.mjs";
import { emailConfigSource } from "./email-config.mjs";
import { runEmailFunctionTests } from "../supabase/tests/run-tests.js";

fingerprintSelfTest();
const { data: curriculum } = prepareCurriculum();
probeBrokenEntry();

const site = new URL("../site/", import.meta.url);
const file = name => readFileSync(new URL(name, site), "utf8");
const repoFile = name => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const appSource = repoFile("site/app.js");
const publishSource = repoFile("scripts/fingerprint-site.mjs");
const emitted = repoFile("site/generated/curriculum.js");
assert.match(appSource, /\$\{phaseWorkshopSection\(phase\)\}/);
assert.match(appSource, /data-phase-workshop href="#workshops\/\$\{workshop\.slug\}"/);
assert.match(appSource, /page === "workshops" && subpage/);
assert.match(appSource, /boot\.kind === "workshop"/);
assert.match(publishSource, /join\("workshops", `\$\{workshop\.slug\}\.html`\)/);
assert.equal(curriculum.workshops.length, 6, "Expected one workshop for each of phases 0 through 5");
const workshopSlugs = new Set();
for (const [phase, workshop] of curriculum.workshops.entries()) {
  assert.equal(workshop.phase, phase, `${workshop.slug} is not reachable from phase ${phase}`);
  assert.equal(workshopSlugs.has(workshop.slug), false, `Duplicate workshop slug ${workshop.slug}`);
  workshopSlugs.add(workshop.slug);
  assert.match(emitted, new RegExp(`"slug":${JSON.stringify(workshop.slug)}`));
  assert.match(emitted, new RegExp(`"title":${JSON.stringify(workshop.title)}`));
}
const context = createContext({ setTimeout, clearTimeout, setInterval, clearInterval });
context.window = context;
context.self = context;
const html = file("index.html");
assert.match(html, /Avinash Singh's System Design Resource KIT/);
assert.match(html, /https:\/\/docs\.google\.com\/spreadsheets\/d\/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY\/edit/);
assert.match(html, /104 skills/);
assert.match(html, /links compiled July 2026/);
assert.doesNotMatch(html, /98 skills/);
const readme = repoFile("README.md");
assert.match(readme, /Avinash Singh's System Design Resource KIT/);
assert.match(readme, /https:\/\/docs\.google\.com\/spreadsheets\/d\/1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY\/edit/);
assert.match(readme, /links compiled July 2026/);
assert.match(readme, /104 skills/);
assert.match(readme, /99 skills/);
const matrix = repoFile("docs/simulations/integration-matrix.md");
assert.match(matrix, /Curriculum scale \(99 skills\)/);
assert.doesNotMatch(matrix, /98 skills/);
const progressSource = file("study-progress.js");
assert.match(progressSource, /system-design-study-progress-v1/);
assert.match(progressSource, /system-design-resource-kit-progress/);
assert.match(progressSource, /system-design-progress-v1/);
assert.match(progressSource, /system-design-skills-v1/);
assert.match(progressSource, /sdrk1\./);
assert.match(progressSource, /exportProgressCode/);
assert.match(file("app.js"), /Download progress/);
assert.match(file("app.js"), /Copy progress code/);
assert.match(file("app.js"), /data-progress-confirm/);
assert.doesNotMatch(file("app.js"), /system-design-study-progress-v2/);
const pkg = JSON.parse(repoFile("package.json"));
assert.match(pkg.scripts.build, /astro build/);
assert.match(pkg.scripts.dev, /astro dev/);
assert.ok(pkg.dependencies.astro);
assert.ok(pkg.dependencies["@astrojs/react"]);
assert.ok(pkg.dependencies.react);
const cspSource = repoFile("scripts/content-security-policy.mjs");
assert.match(cspSource, /https:\/\/api\.github\.com/);
assert.match(cspSource, /worker-src 'self' blob:/);
assert.match(cspSource, /script-src \$\{script\.join/);
const openPolicy = contentSecurityPolicyFor({});
assert.match(openPolicy, /script-src 'self' 'wasm-unsafe-eval'/);
assert.doesNotMatch(openPolicy, /script-src[^;]*unsafe-inline/);
assert.doesNotMatch(openPolicy, /'unsafe-eval'/);
assert.match(openPolicy, /https:\/\/api\.github\.com/);
assert.doesNotMatch(openPolicy, /supabase\.co|challenges\.cloudflare\.com/);
const configuredPolicy = contentSecurityPolicyFor({
  PUBLIC_SUPABASE_FUNCTIONS_URL: "https://abcdefghijklmnopqrst.supabase.co/functions/v1",
  PUBLIC_TURNSTILE_SITE_KEY: "1x00000000000000000000AA"
});
assert.match(configuredPolicy, /connect-src 'self' https:\/\/api\.github\.com https:\/\/abcdefghijklmnopqrst\.supabase\.co https:\/\/challenges\.cloudflare\.com/);
assert.match(configuredPolicy, /script-src 'self' 'wasm-unsafe-eval' https:\/\/challenges\.cloudflare\.com/);
assert.doesNotMatch(configuredPolicy, /script-src[^;]*unsafe-inline/);
assert.doesNotMatch(configuredPolicy, /'unsafe-eval'/);
assert.match(configuredPolicy, /frame-src 'self' blob: https:\/\/challenges\.cloudflare\.com/);
assert.doesNotMatch(contentSecurityPolicyFor({
  PUBLIC_SUPABASE_FUNCTIONS_URL: "https://evil.example/functions/v1",
  PUBLIC_TURNSTILE_SITE_KEY: "1x00000000000000000000AA"
}), /evil\.example/);
assert.match(emailConfigSource({}), /"enabled": false/);
assert.match(emailConfigSource({
  PUBLIC_SUPABASE_FUNCTIONS_URL: "https://abcdefghijklmnopqrst.supabase.co/functions/v1/",
  PUBLIC_TURNSTILE_SITE_KEY: "1x00000000000000000000AA"
}), /"enabled": true/);
assert.match(file("email-config.js"), /"enabled": false/);
assert.doesNotMatch(file("email-ui.js"), /data-newsletter[^>\n]*\bchecked\b/);
assert.match(file("email-ui.js"), /Send to this address\?/);
assert.match(file("email-ui.js"), /Try again tomorrow or download the file|prepared\.message/);
const scripts = [...html.matchAll(/<script defer src="\.\/([^"]+)"><\/script>/g)].map(match => match[1]);
for (const name of scripts) {
  const script = new Script(file(name), { filename: name });
  if (name !== "app.js") script.runInContext(context);
}
assertRunnerSources({
  indexHtml: html,
  requestLabHtml: file("request-lab.html"),
  practiceSource: file("coding-practice.js"),
  runnerSource: file("coding/runner.js")
});
runInContext(`
  const baseline = ${JSON.stringify(baselineCodingChecks)};
  const wave1 = ${JSON.stringify(r3Wave1CodingChecks)};
  const supported = new Set(globalThis.RUNNER_LANGUAGES || []);
  const live = [];
  const checkRunner = (result, explanation) => { if (!result) throw new Error(explanation); };
  for (const [row, check] of Object.entries(skillCodingChecks)) {
    live.push({ id: "skill:" + row, ...check });
  }
  for (const [phase, check] of Object.entries(phaseCodingChecks)) {
    live.push({ id: "workshop:" + phase, ...check });
  }
  live.push({ id: "request-lab", ...requestLabCodingCheck });
  checkRunner(live.length >= baseline.length, "A baseline coding check is missing from the registry");
  for (const item of baseline.concat(wave1)) {
    const found = live.find(entry => entry.id === item.id);
    checkRunner(Boolean(found), "Missing coding check " + item.id);
    checkRunner(found.language === item.language && found.signature === item.signature, "Coding check changed: " + item.id);
    checkRunner(supported.has(found.language), item.id + " is not wired to the shared runner");
    checkRunner(Array.isArray(found.tests) && found.tests.length > 0, item.id + " has no tests");
  }
  checkRunner(live.filter(entry => entry.id.startsWith("skill:")).length === 31, "Expected 16 baseline skill checks plus skills 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 35, 37, and 38");
  for (const item of live) {
    checkRunner(supported.has(item.language), item.id + " language is not registered on the runner: " + item.language);
    checkRunner(typeof item.signature === "string" && item.signature, item.id + " is missing a signature");
  }
  const panelLanguage = { Python: "python", JavaScript: "javascript", SQL: "sql" };
  workshops.forEach((workshop, phase) => {
    const check = phaseCodingChecks[phase];
    if (!check) return;
    checkRunner(panelLanguage[workshop.code[0]] === check.language, "Workshop " + phase + " chip does not match its runner language");
  });
`, context);
assert.ok(statSync(new URL("style.css", site)).size);
assert.ok(statSync(new URL("request-lab.html", site)).size);
assert.ok(statSync(new URL("fundamentals-art.webp", site)).size);
assert.ok(statSync(new URL("networking-art.webp", site)).size);

runInContext(String.raw`
  const expect = (result, explanation) => { if (!result) throw new Error(explanation); };
  const hasRef = id => !!references[id];
  const matchRows = (notes, rows, fields, refIndex) => {
    const keys = new Set(notes.map(note => Number(note[0])));
    expect(keys.size === notes.length && notes.length === rows.length, "Missing or repeated note rows");
    expect(rows.every(([row]) => keys.has(row)), "A worksheet row is missing a note");
    for (const note of notes) {
      expect(note.length === fields && note.every(Boolean) && hasRef(note[refIndex]), "Incomplete note " + note[0]);
    }
  };
  {
    const keys = new Set(skillNotes.map(note => Number(note[0])));
    expect(keys.size === skillNotes.length && skillNotes.length === catalog.skills.length, "Missing or repeated skill rows");
    expect(catalog.skills.every(([row]) => keys.has(row)), "A skill row is missing a note");
    for (const note of skillNotes) {
      const upcoming = note[4] === "";
      expect(note.length === 5 && note.slice(0, 4).every(Boolean) && (upcoming || note[4]) && hasRef(note[2]), "Incomplete skill note " + note[0]);
    }
  }
  matchRows(blockNotes, catalog.blocks, 6, 2);
  matchRows(caseNotes, catalog.cases, 7, 1);
  expect(catalog.skills.length === 104 && catalog.blocks.length === 42 && catalog.cases.length === 36, "Unexpected curriculum size");
  expect(catalog.sheetCredit === "Avinash Singh" && catalog.sheetTitle === "System Design Resource KIT", "Missing curriculum credit");
  expect(catalog.sheetSnapshot === "links compiled July 2026", "Missing curriculum snapshot date");
  expect(catalog.sheet.includes("1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY"), "Curriculum sheet URL changed");
  expect(caseNotes.every(note => note[3].split(" ~ ").length === 3), "Each case needs three steps");
  expect(workshops.length === 6, "Expected Phase 0 through Phase 5");
  for (const [phase, workshop] of workshops.entries()) {
    expect(catalog.roadmap.some(row => row[1] === "Phase " + phase), "Missing roadmap row");
    expect(workshop.sections.every(section => section[2].every(hasRef)), "Missing workshop source");
    expect(workshop.quiz.every(q => q[1][q[2]] && hasRef(q[4])), "Invalid quiz answer or source");
    expect(hasRef(workshop.trace[2]) && hasRef(workshop.code[5]), "Missing practice source");
    expect(Boolean(workshop.slug) && Boolean(workshop.title), "Workshop is missing the page linked from its phase");
  }
  const blogRows = readingTopics.flatMap(topic => topic.rows);
  expect(blogRows.length === catalog.blogs.length && new Set(blogRows).size === blogRows.length, "Unexpected blog coverage");
  expect(catalog.blogs.every(([row]) => blogRows.includes(row)), "Missing blog row");
  for (const topic of readingTopics) {
    const [, max, series] = topic.chart;
    expect(hasRef(topic.ref) && topic.flow.length === 3 && series.every(([, start, end]) => 0 <= start && start <= end && end <= max), "Invalid reading or chart");
  }
  const estimate = estimateTraffic(432000, 3, 10000, 2000);
  expect(estimate.average === 5 && estimate.peak === 15 && estimate.gigabytes === 0.6, "Wrong capacity estimate");
  expect(distributeRequests(7, 3, false).map(node => node.requests).join() === "3,2,2", "Wrong round robin outcome");
  expect(distributeRequests(7, 3, true).map(node => node.requests).join() === "4,0,3", "Wrong failover outcome");
  expect(deliveryOutcome(3, true) === 1 && deliveryOutcome(3, false) === 3, "Wrong retry outcome");
  expect(allowedFailures(100000, 99.9) === 100 && allowedFailures(1, 99.99) === 0 && allowedFailures(100, 100) === 0, "Wrong error budget");
  expect(gateOutcome(true).join(" ").includes("sees it occupied") && gateOutcome(false).join(" ").includes("also assigns"), "Wrong race outcome");
  const launch = scalingOutcome(600, 3, 650, false);
  expect(launch.vertical.served === 500 && launch.vertical.excess === 100, "Wrong scale-up limit");
  expect(launch.horizontal.api === 750 && launch.horizontal.capacity === 650 && launch.horizontal.served === 600, "Wrong scale-out limit");
  const failure = scalingOutcome(600, 3, 650, true);
  expect(failure.vertical.served === 0 && failure.horizontal.served === 500, "Wrong outcome after an API failure");
  expect(scalingOutcome(600, 4, 650, true).horizontal.served === 600, "Spare node did not cover one failure");
  expect(scalingOutcome(600, 4, 350, false).horizontal.excess === 250, "Wrong database bottleneck");
  expect(scalingOutcome(0, 1, 0, true).horizontal.served === 0, "Wrong zero-demand outcome");
  const deeperSkills = catalog.skills.filter(([row, category]) => row > 5 && ["Fundamentals", "Networking"].includes(category) && skillMeta.find(skill => skill.row === row).status !== "upcoming");
  const illustrated = deeperSkills.concat([21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 35, 37, 38].map(row => [row, catalog.skills.find(([id]) => id === row)[1]]));
  expect(skillLessons.size === illustrated.length, "Missing illustrated lesson");
  for (const [row, category] of illustrated) {
    const { lesson, lab, artwork } = skillLessons.get(row) ?? {};
    const expectedArt = category === "Load Balancing" || category === "Caching" || category === "Databases" ? "networking" : category.toLowerCase();
    expect(lesson && lab && artwork === expectedArt, "Missing illustrated lesson or lab " + row);
    expect(lesson.art.length === 2 && lesson.example[1].length >= 3 && lesson.refs.every(hasRef), "Incomplete lesson " + row);
    expect(lesson.quiz.every(q => q[1][q[2]] && hasRef(q[4])) && hasRef(lesson.code[5]), "Invalid lesson practice " + row);
    const defaults = Object.fromEntries(lab.fields.map(field => [field.key, field.value]));
    const result = lab.measure(defaults);
    expect(result.bars.length > 1 && result.stats.length > 0, "Incomplete lab output " + row);
    expect(result.bars.every(([, value]) => value === null || value >= 0 && value <= result.scale), "Bar outside lab scale " + row);
  }
  expect(workerBurst(12, 3, 100).p95 === 400 && workerBurst(12, 6, 100).completionsPerSecond === 60, "Wrong burst metrics");
  expect(serviceOutcomes(2, 3, 1).join() === "98,85,99" && serviceOutcomes(100, 20, 100).join() === "0,0,0", "Wrong incident rates");
  expect(partitionOutcomes(false, 80).coordinatedMs === 100 && partitionOutcomes(true, 80).coordinatedMs === null, "Wrong partition handling");
  expect(partitionOutcomes(false, 20).localReply === "1 available seat" && partitionOutcomes(false, 21).localReply === "2 available seats", "Wrong propagation threshold");
  const earlyRead = visiblePosts(120, 180, 100);
  expect(earlyRead.strong.length === 2 && earlyRead.eventual.join() === "Reply" && earlyRead.causal.length === 0, "Wrong replica visibility");
  expect(visiblePosts(200, 180, 100).causal.length === 2, "Causal follower did not catch up");
  const forecast = capacityEstimate(120000, 12, 4, 40);
  expect(forecast.reads === 1440000 && forecast.storageGB === 7.2 && Math.round(forecast.outboundMB * 100) === 267, "Wrong capacity estimates");
  const requirements = requirementsOutcome(500, 490, 480, 99, 95);
  expect(!requirements.successPass && requirements.fastPass && requirements.fastPercent === 96, "Wrong requirements checks");
  expect(requirementsOutcome(10, 11, 0, 90, 80) === null && requirementsOutcome(10000, 9999, 9999, 99.99, 99.99).fastPass, "Wrong acceptance boundary");
  expect(failoverCapacity("zone").sharedPath === 0 && failoverCapacity("zone").independentPath === 250, "Wrong zone failure capacity");
  expect(failoverCapacity("api").sharedPath === 250 && failoverCapacity("database").independentPath === 500, "Wrong component failure capacity");
  expect(cacheExperiment(120, 15).originReads === 8 && cacheExperiment(120, 60).originReads === 2 && cacheExperiment(120, 0).originReads === 240, "Wrong cache expiry counts");
  const cachedDns = dnsLookup(60, 20, 45);
  expect(cachedDns.cached && cachedDns.remaining === 15 && cachedDns.address === "192.0.2.10", "Wrong cached DNS answer");
  expect(dnsLookup(60, 20, 60).address === "192.0.2.20" && dnsLookup(10, 20, 15).address === "192.0.2.10", "Wrong DNS expiry boundary");
  expect(requestTiming("cold", 80, 120).total === 360 && requestTiming("reuse", 80, 120).total === 200, "Wrong HTTP first-byte timing");
  expect(requestTiming("invalid", 80, 120).http === null, "Certificate failure counted as an HTTP exchange");
  expect(transportDelivery(100, true, 100).tcp.join() === "1" && transportDelivery(100, true, 100).udp.join() === "1,3", "Wrong delivery before TCP repair");
  expect(transportDelivery(150, true, 100).tcp.join() === "1,2,3" && transportDelivery(50, false, 100).udp.join() === "1,2", "Wrong transport delivery boundary");
  const updates = streamingExchanges(5, 15, 6);
  expect(updates.events === 11 && updates.longPollHttp === 18 && updates.sseHttp === 7 && updates.socketHttp === 1, "Wrong streaming exchanges");
  expect(streamingExchanges(60, 10, 0).longPolls === 6 && streamingExchanges(60, 10, 0).events === 0, "Wrong timeout or event counting");
  const bytes = readingBytes(7, 128, 2);
  expect(bytes.protobuf === 10 && bytes.framed === 20 && bytes.json === 52, "Wrong payload scale");
  expect(varintBytes(127) === 1 && varintBytes(128) === 2 && varintBytes(4294967295) === 5 && readingBytes(0, 0, 1).protobuf === 0, "Wrong Protobuf byte count");
  const edge = edgeDelivery(8, 5, 30, 80);
  expect(edge.misses === 2 && edge.hits === 6 && edge.averageMs === 40 && edgeDelivery(8, 5, 0, 80).averageMs === 100, "Wrong CDN cache behavior");
  expect(proxyRoute("gateway", "books", false, 80).status === 401 && proxyRoute("gateway", "books", false, 80).upstreamMs === null, "Wrong gateway rejection");
  expect(proxyRoute("forward", "books", false, 80).status === 403 && proxyRoute("reverse", "covers", false, 80).destination === "Image service", "Wrong proxy routing");
  const placed = placementLoad(300, 3, 120, 2, 1, 200);
  expect(placed.apiServed === 300 && placed.inventoryDemand === 600 && placed.inventoryUnserved === 400, "Wrong public and inventory placement");
  expect(placementLoad(300, 3, 120, 2, 3, 200).inventoryUnserved === 0 && placementLoad(0, 1, 120, 2, 1, 200).inventoryUnserved === 0, "Wrong inventory fan-out boundary");
  expect(placementLoad(500, 3, 120, 2, 3, 200).apiServed === 360 && placementLoad(500, 3, 120, 2, 3, 200).inventoryUnserved === 120, "API cap did not limit the inventory fan-out");
  const connected = pathRouting("l4", 80, 40);
  expect(connected.ordersReceived === 120 && connected.mediaReceived === 0 && connected.unserved === 20, "Wrong connection-level routing");
  const split = pathRouting("l7", 80, 40);
  expect(split.ordersReceived === 80 && split.mediaReceived === 40 && split.unserved === 0 && pathRouting("l7", 200, 80).unserved === 130, "Wrong path routing");
  const removed = rotationShare(3, 2, 1, 2, 12);
  expect(removed.accepting === false && removed.a === 12 && removed.b === 0, "Failed server still received requests");
  const kept = rotationShare(1, 2, 0, 2, 12);
  expect(kept.accepting === true && kept.a === 6 && kept.b === 6 && rotationShare(3, 2, 2, 2, 12).accepting === true, "Recovered or healthy server was left out");
  expect(rotationShare(2, 2, 0, 2, 1).b === 0 && rotationShare(0, 2, 0, 2, 1).a === 1, "Wrong single-request rotation");
  const aside = strategyOutcome("aside", false);
  expect(aside.durable === 80 && aside.nextRead === 80 && aside.lost === false && strategyOutcome("through", false).lost === false, "Cache-aside or write-through lost a stored price");
  const pending = strategyOutcome("back", false);
  expect(pending.durable === 100 && pending.nextRead === 80 && pending.lost === true && strategyOutcome("back", true).durable === 80, "Wrong write-behind flush");
  const stale = refillOutcome(false, 1, 2);
  expect(stale.loaded === 100 && stale.stored === 100, "Unguarded refill did not store the old price");
  const guarded = refillOutcome(true, 1, 2);
  expect(guarded.stored === null && refillOutcome(true, 2, 2).stored === 80 && refillOutcome(false, 2, 2).stored === 80, "Wrong guarded refill");
  expect(stampedeLoad(100, false, true).reads === 100 && stampedeLoad(100, true, true).reads === 1 && stampedeLoad(100, true, true).waiting === 99, "Wrong stampede reads");
  expect(stampedeLoad(100, true, false).reads === 100 && stampedeLoad(0, true, true).reads === 0 && stampedeLoad(1, true, true).waiting === 0, "Wrong stampede boundary");
  const tables = accessRows("tables", 4, 3);
  expect(tables.one === 4 && tables.all === 16 && accessRows("session", 4, 3).one === 1 && accessRows("session", 4, 3).all === 4, "Wrong SQL and session row counts");
  expect(accessRows("tables", 1, 0).one === 1 && accessRows("tables", 1, 0).all === 1, "Wrong empty order table count");
  const leader = replicationPlan("leader", 2);
  expect(leader.writers === 1 && leader.conflicts === 0 && replicationPlan("multi", 2).writers === 2 && replicationPlan("multi", 2).conflicts === 1, "Wrong replication writers");
  expect(replicationPlan("leaderless", 2).acks === 2 && replicationPlan("multi", 1).conflicts === 0, "Wrong quorum or single-region conflict");
  expect(partitionTouch("customer", 4, 12).one === 1 && partitionTouch("customer", 4, 12).all === 4 && partitionTouch("month", 4, 12).one === 12, "Wrong partition touch");
  const still = ringMove([10, 50], [40, 80], [40, 80]);
  const added = ringMove([10, 50], [40, 80], [30, 40, 80]);
  expect(still.moved === 0 && added.moved === 1 && added.stayed === 1 && clockwiseOwner(10, [30, 40, 80]) === 30 && clockwiseOwner(50, [30, 40, 80]) === 80 && clockwiseOwner(90, [40, 80]) === 40, "Wrong consistent-hash owners");
  expect(typeof RequestFlow?.drawScene === "function" && typeof RequestFlow?.mountFlowStep === "function", "Request Flow module not loaded");
  const dbWait = RequestFlow.dbArrivalWaiting;
  expect(typeof dbWait === "function", "Request Flow dbArrivalWaiting not exported");
  expect(dbWait({ riders: 3, healthyPaths: 3, dbLimited: true }) === 2, "Wrong DB waiting for three paths");
  expect(dbWait({ riders: 3, healthyPaths: 2, dbLimited: true }) === 1, "Wrong DB waiting for two paths");
  expect(dbWait({ riders: 3, healthyPaths: 2, dbLimited: false }) === 0, "DB waiting must be zero when API-limited");
  expect(dbWait({ riders: 2, healthyPaths: 1, dbLimited: true }) === 0, "Wrong DB waiting for single path");
  const threeServers = launchState({
    demand: 600, db: 650, balancer: true,
    servers: [{ name: "API A", cap: 250 }, { name: "API B", cap: 250 }, { name: "API C", cap: 250 }]
  });
  expect(threeServers.api > 650 && dbWait({ riders: 3, healthyPaths: 3, dbLimited: threeServers.api > 650 }) === 2,
    "Three-server headroom scene must still queue at the DB");
  function checkSolutionExplanation(solution, explanation, label) {
    const lines = solution.split("\n");
    expect(
      explanation?.length === lines.length &&
        lines.every((line, index) => Boolean(line.trim()) === Boolean(explanation[index])),
      "Solution explanations do not match source lines for " + label
    );
  }
  workshops.forEach(({ code }, phase) => {
    checkSolutionExplanation(code[4], phaseCodingExplanations[phase], "phase " + phase);
  });
  for (const [row, { lesson }] of skillLessons) {
    checkSolutionExplanation(lesson.code[4], skillCodingExplanations[row], "skill " + row);
  }
  for (const { code } of workshops.filter(workshop => workshop.code[0] === "JavaScript")) {
    const check = value => expect(value, "JavaScript solution assertion failed");
    new Function("console", code[4])({ assert: check });
  }
  for (const { lesson: { code } } of [...skillLessons.values()].filter(({ lesson }) => lesson.code[0] === "JavaScript")) {
    const check = value => expect(value, "Illustrated lesson JavaScript solution assertion failed");
    new Function("console", code[4])({ assert: check });
  }
`, context);

await runInContext(`(async () => {
  const stored = new Map([
    ["system-design-progress-v1", "[0]"],
    ["system-design-skills-v1", '{"last":5,"done":[5]}']
  ]);
  let writesBlocked = false;
  globalThis.localStorage = {
    getItem: key => stored.get(key) ?? null,
    setItem(key, value) {
      if (writesBlocked) throw new Error("Storage unavailable");
      stored.set(key, value);
    }
  };
  const skillRows = new Set(catalog.skills.map(([row]) => row));
  const progress = createStudyProgress(workshops.length, skillRows);
  const backup = JSON.parse(progress.exportBackup());
  expect(backup.completedPhases.join() === "0" && backup.studiedSkills.join() === "5" && backup.lastSkill === 5,
    "Existing study progress was not included in the backup");
  const otherTab = createStudyProgress(workshops.length, skillRows);
  await otherTab.update(state => state.phases.add(1));
  const incoming = JSON.stringify({ ...backup, completedPhases: [2, 2], studiedSkills: [8], lastSkill: 8 });
  expect(await progress.importBackup(incoming), "Progress import was not saved");
  const reopened = createStudyProgress(workshops.length, skillRows);
  const merged = reopened.exportBackup();
  expect(reopened.state.phases.size === 3 && reopened.state.done.has(5) && reopened.state.done.has(8) && reopened.state.last === 8,
    "Import lost existing progress, duplicated a phase, or selected the wrong resume skill");
  await reopened.importBackup(incoming);
  expect(reopened.exportBackup() === merged, "Reimport changed already merged progress");
  let rejected = false;
  try {
    await reopened.importBackup(JSON.stringify({ ...backup, studiedSkills: [9999] }));
  } catch {
    rejected = true;
  }
  expect(rejected && reopened.exportBackup() === merged, "Invalid backup changed saved progress");
  const code = reopened.exportProgressCode();
  const fromCode = reopened.parseProgressTransfer(code);
  expect(code.startsWith("sdrk1.") && !code.includes("{") && fromCode.lastSkill === 8 && fromCode.studiedSkills.join() === "5,8",
    "Progress code did not round-trip the saved flags");
  let extraRejected = false;
  try {
    reopened.parseProgressTransfer(JSON.stringify({ ...backup, answers: ["spoiler"] }));
  } catch {
    extraRejected = true;
  }
  expect(extraRejected && reopened.exportBackup() === merged, "Extra progress fields were accepted or saved");
  const beforeReplace = stored.get("system-design-study-progress-v1");
  const replaced = createStudyProgress(workshops.length, skillRows);
  const onlyEight = JSON.stringify({ format: backup.format, version: 1, completedPhases: [], studiedSkills: [8], lastSkill: 8 });
  expect(await replaced.importBackup(onlyEight, "replace"), "Replace import was not saved");
  expect(replaced.state.phases.size === 0 && !replaced.state.done.has(5) && replaced.state.done.has(8) && replaced.state.last === 8,
    "Replace kept phases or skills that were not in the backup");
  const storedFormat = JSON.parse(stored.get("system-design-study-progress-v1"));
  expect(storedFormat.format === "system-design-resource-kit-progress" && storedFormat.version === 1 &&
    Object.keys(storedFormat).join() === "format,version,completedPhases,studiedSkills,lastSkill",
    "Stored progress key format changed");
  stored.set("system-design-study-progress-v1", beforeReplace);
  writesBlocked = true;
  expect(!await reopened.importBackup(JSON.stringify({ ...backup, completedPhases: [3], lastSkill: null })),
    "Import reported a failed write as saved");
  expect(JSON.parse(reopened.exportBackup()).completedPhases.join() === "0,1,2,3" && reopened.state.last === 8,
    "Progress was unavailable to export after a storage error");
})()`, context);

await runEmailFunctionTests(async (name, fn) => {
  try {
    await fn();
  } catch (error) {
    throw new Error(`${name}: ${error.message}`);
  }
});

console.log("Checked phase coverage, 177 study entries, 35 blog links, the Fundamentals and Networking lessons, progress backups, and email functions.");

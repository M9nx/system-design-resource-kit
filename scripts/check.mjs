import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { Script, createContext, runInContext } from "node:vm";

const site = new URL("../site/", import.meta.url);
const file = name => readFileSync(new URL(name, site), "utf8");
const context = createContext();
const html = file("index.html");
const scripts = [...html.matchAll(/<script defer src="\.\/([^"]+)"><\/script>/g)].map(match => match[1]);
for (const name of scripts) {
  const script = new Script(file(name), { filename: name });
  if (name !== "app.js") script.runInContext(context);
}
assert.ok(statSync(new URL("style.css", site)).size);
assert.ok(statSync(new URL("request-lab.html", site)).size);
assert.ok(statSync(new URL("fundamentals-art.webp", site)).size);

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
  matchRows(skillNotes, catalog.skills, 5, 2);
  matchRows(blockNotes, catalog.blocks, 6, 2);
  matchRows(caseNotes, catalog.cases, 7, 1);
  expect(catalog.skills.length === 99 && catalog.blocks.length === 42 && catalog.cases.length === 36, "Unexpected curriculum size");
  expect(caseNotes.every(note => note[3].split(" ~ ").length === 3), "Each case needs three steps");
  expect(workshops.length === 6, "Expected Phase 0 through Phase 5");
  for (const [phase, workshop] of workshops.entries()) {
    expect(catalog.roadmap.some(row => row[1] === "Phase " + phase), "Missing roadmap row");
    expect(workshop.sections.every(section => section[2].every(hasRef)), "Missing workshop source");
    expect(workshop.quiz.every(q => q[1][q[2]] && hasRef(q[4])), "Invalid quiz answer or source");
    expect(hasRef(workshop.trace[2]) && hasRef(workshop.code[5]), "Missing practice source");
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
  const deeperSkills = catalog.skills.filter(([row, category]) => row > 5 && category === "Fundamentals");
  expect(Object.keys(fundamentalLessons).length === deeperSkills.length, "Missing Fundamentals lesson");
  expect(Object.keys(fundamentalLabs).length === deeperSkills.length, "Missing Fundamentals lab");
  for (const [row] of deeperSkills) {
    const lesson = fundamentalLessons[row];
    const lab = fundamentalLabs[row];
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
  for (const { code } of workshops.filter(workshop => workshop.code[0] === "JavaScript")) {
    const check = value => expect(value, "JavaScript solution assertion failed");
    new Function("console", code[4])({ assert: check });
  }
  for (const { code } of Object.values(fundamentalLessons).filter(lesson => lesson.code[0] === "JavaScript")) {
    const check = value => expect(value, "Fundamentals JavaScript solution assertion failed");
    new Function("console", code[4])({ assert: check });
  }
`, context);

console.log("Checked phase coverage, 177 study entries, 35 blog links, all eight new Fundamentals lessons, and simulation outcomes.");

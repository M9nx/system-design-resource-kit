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
  for (const { code } of workshops.filter(workshop => workshop.code[0] === "JavaScript")) {
    const check = value => expect(value, "JavaScript solution assertion failed");
    new Function("console", code[4])({ assert: check });
  }
`, context);

console.log("Checked JavaScript syntax, phase coverage, 177 study entries, 35 blog links, quiz targets, and simulation outcomes.");

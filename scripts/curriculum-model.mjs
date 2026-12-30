import assert from "node:assert/strict";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Script, createContext, runInContext } from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const contentDir = join(root, "src/content");
const generatedPath = join(root, "site/generated/curriculum.js");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function requiredText(value, label) {
  if (typeof value !== "string" || value.length === 0) throw new Error(`Invalid ${label}`);
  return value;
}

function wholeNumber(value, label, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) throw new Error(`Invalid ${label}`);
  return value;
}

export function parseSkill(skill) {
  const features = skill?.features;
  if (!features || !["lesson", "quiz", "coding", "lab"].every(name => typeof features[name] === "boolean")) {
    throw new Error("Invalid skill features");
  }
  if (typeof skill.example !== "string") throw new Error("Invalid skill example");
  if (!(skill.lessonId === null || (typeof skill.lessonId === "string" && skill.lessonId.length > 0))) {
    throw new Error("Invalid lesson id");
  }
  if (typeof skill.slug !== "string" || !slugPattern.test(skill.slug)) throw new Error("Invalid skill slug");
  return {
    row: wholeNumber(skill.row, "skill row", 1, Number.MAX_SAFE_INTEGER),
    slug: skill.slug,
    title: requiredText(skill.title, "skill title"),
    category: requiredText(skill.category, "skill category"),
    level: requiredText(skill.level, "skill level"),
    phase: wholeNumber(skill.phase, "skill phase", 0, 6),
    reference: requiredText(skill.reference, "skill reference"),
    explanation: requiredText(skill.explanation, "skill explanation"),
    example: skill.example,
    lessonId: skill.lessonId,
    features: { lesson: features.lesson, quiz: features.quiz, coding: features.coding, lab: features.lab }
  };
}

function parseBlock(block) {
  return {
    row: wholeNumber(block.row, "block row", 1, Number.MAX_SAFE_INTEGER),
    title: requiredText(block.title, "block title"),
    category: requiredText(block.category, "block category"),
    phase: wholeNumber(block.phase, "block phase", 0, 6),
    reference: requiredText(block.reference, "block reference"),
    explanation: requiredText(block.explanation, "block explanation"),
    limit: requiredText(block.limit, "block limit"),
    example: requiredText(block.example, "block example")
  };
}

function parseCase(item) {
  return {
    row: wholeNumber(item.row, "case row", 1, Number.MAX_SAFE_INTEGER),
    title: requiredText(item.title, "case title"),
    level: requiredText(item.level, "case level"),
    reference: requiredText(item.reference, "case reference"),
    requirements: requiredText(item.requirements, "case requirements"),
    stages: requiredText(item.stages, "case stages"),
    tradeoff: requiredText(item.tradeoff, "case tradeoff"),
    question: requiredText(item.question, "case question"),
    answer: requiredText(item.answer, "case answer")
  };
}

function parseWorkshop(item) {
  if (!Array.isArray(item.sections) || item.sections.length === 0) throw new Error("Invalid workshop sections");
  if (!Array.isArray(item.trace) || item.trace.length !== 3) throw new Error("Invalid workshop trace");
  if (!Array.isArray(item.quiz) || item.quiz.length === 0) throw new Error("Invalid workshop quiz");
  if (!Array.isArray(item.code) || item.code.length !== 6) throw new Error("Invalid workshop code");
  if (typeof item.slug !== "string" || !slugPattern.test(item.slug)) throw new Error("Invalid workshop slug");
  return {
    phase: wholeNumber(item.phase, "workshop phase", 0, 5),
    slug: item.slug,
    title: requiredText(item.title, "workshop title"),
    goal: requiredText(item.goal, "workshop goal"),
    sections: item.sections,
    trace: item.trace,
    quiz: item.quiz,
    code: item.code
  };
}

export function skillStatus(skill) {
  const { lesson, quiz, coding, lab } = skill.features;
  if (lesson && quiz && coding && lab) return "complete";
  if (!lesson && !quiz && !coding && !lab && skill.example === "") return "upcoming";
  return "partial";
}

export function slugify(title) {
  return title.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function readJsonDir(dir) {
  return readdirSync(dir).filter(name => name.endsWith(".json")).sort().map(name => JSON.parse(readFileSync(join(dir, name), "utf8")));
}

export function loadCollections(dir = contentDir) {
  return {
    meta: JSON.parse(readFileSync(join(dir, "meta.json"), "utf8")),
    skills: readJsonDir(join(dir, "skills")).map(parseSkill),
    blocks: readJsonDir(join(dir, "blocks")).map(parseBlock),
    cases: readJsonDir(join(dir, "cases")).map(parseCase),
    workshops: readJsonDir(join(dir, "workshops")).map(parseWorkshop).sort((a, b) => a.phase - b.phase)
  };
}

function featureKey(features) {
  return ["lesson", "quiz", "coding", "lab"].map(name => features[name] ? "1" : "0").join("");
}

export function validateCurriculum(data, codeFeatures) {
  const slugs = new Set();
  const rows = new Set();
  for (const skill of data.skills) {
    assert.equal(slugs.has(skill.slug), false, `Duplicate skill slug ${skill.slug}`);
    assert.equal(rows.has(skill.row), false, `Duplicate skill row ${skill.row}`);
    slugs.add(skill.slug);
    rows.add(skill.row);
    const expected = codeFeatures.get(skill.row);
    if (expected) assert.equal(featureKey(skill.features), featureKey(expected), `Skill ${skill.row} features do not match its lesson code`);
    else assert.equal(featureKey(skill.features), "0000", `Skill ${skill.row} claims a lesson piece that is not in the code`);
    const status = skillStatus(skill);
    if (status === "upcoming") assert.equal(skill.example, "", `Upcoming skill ${skill.row} should not include a worked example`);
    if (status === "complete") assert.equal(featureKey(skill.features), "1111", `Complete skill ${skill.row} is missing a piece`);
  }
  assert.equal(data.workshops.length, 6, "Expected workshops for phases 0 through 5");
  data.workshops.forEach((workshop, index) => assert.equal(workshop.phase, index, "Workshop phases must be 0 through 5 in order"));
  const phases = new Set(data.skills.map(skill => skill.phase));
  for (let phase = 0; phase <= 6; phase += 1) {
    if (phase < 6) assert.equal(phases.has(phase), true, `Phase ${phase} has no skills`);
  }
  return data.skills.map(skill => ({ ...skill, status: skillStatus(skill) }));
}

export function curriculumSource(data) {
  const catalog = {
    ...data.meta,
    skills: data.skills.map(skill => [skill.row, skill.category, skill.title, skill.level]),
    blocks: data.blocks.map(block => [block.row, block.title, block.category]),
    cases: data.cases.map(item => [item.row, item.title, item.level])
  };
  const skillNotes = data.skills.map(skill => [String(skill.row), String(skill.phase), skill.reference, skill.explanation, skill.example]);
  const blockNotes = data.blocks.map(block => [String(block.row), String(block.phase), block.reference, block.explanation, block.limit, block.example]);
  const caseNotes = data.cases.map(item => [String(item.row), item.reference, item.requirements, item.stages, item.tradeoff, item.question, item.answer]);
  const workshops = data.workshops.map(({ goal, sections, trace, quiz, code, slug, title }) => ({ goal, sections, trace, quiz, code, slug, title }));
  const skillMeta = data.skills.map(skill => ({
    row: skill.row,
    slug: skill.slug,
    phase: skill.phase,
    status: skillStatus(skill),
    features: skill.features
  }));
  return `var catalog = ${JSON.stringify(catalog)};
var skillNotes = ${JSON.stringify(skillNotes)};
var blockNotes = ${JSON.stringify(blockNotes)};
var caseNotes = ${JSON.stringify(caseNotes)};
var workshops = ${JSON.stringify(workshops)};
var skillMeta = ${JSON.stringify(skillMeta)};
`;
}

export function emitCurriculum(data) {
  mkdirSync(dirname(generatedPath), { recursive: true });
  writeFileSync(generatedPath, curriculumSource(data));
}

function loadCodeFeatures() {
  const site = join(root, "site");
  const context = createContext({ setTimeout, clearTimeout, setInterval, clearInterval });
  context.window = context;
  context.self = context;
  for (const name of [
    "coding-checks.js", "models.js", "simulations/request-flow.js", "scalability.js", "fundamentals.js", "fundamentals-labs.js",
    "networking-models.js", "networking.js", "networking-labs.js", "load-balancing-models.js", "load-balancing.js", "load-balancing-labs.js",
    "caching-models.js", "caching.js", "caching-labs.js", "databases-models.js", "databases.js", "databases-labs.js", "lesson-view.js"
  ]) {
    new Script(readFileSync(join(site, name), "utf8"), { filename: name }).runInContext(context);
  }
  const copied = runInContext(`JSON.stringify([...(() => {
    const features = new Map();
    for (const [row, record] of skillLessons) {
      const lesson = record.lesson;
      const lab = record.lab;
      const coding = skillCodingChecks[row];
      features.set(row, {
        lesson: Boolean(lesson && lesson.heading && lesson.intro),
        quiz: Array.isArray(lesson && lesson.quiz) && lesson.quiz.length > 0 && lesson.quiz.every(item => item[1][item[2]]),
        coding: Boolean(coding && coding.tests && coding.tests.length),
        lab: Boolean(lab && lab.fields && lab.fields.length && typeof lab.measure === "function")
      });
    }
    const lessonSource = scalabilityContent.toString();
    features.set(5, {
      lesson: lessonSource.includes("What are we trying to scale"),
      quiz: lessonSource.includes("quizPanel"),
      coding: typeof pathCapacityPractice === "function",
      lab: typeof connectScalingLab === "function"
    });
    return features;
  })()])`, context);
  return new Map(JSON.parse(copied));
}

export function prepareCurriculum() {
  const data = loadCollections();
  const codeFeatures = loadCodeFeatures();
  const annotated = validateCurriculum(data, codeFeatures);
  emitCurriculum(data);
  return { data, annotated, codeFeatures };
}

export function probeBrokenEntry() {
  const broken = {
    row: 1,
    slug: "not a slug",
    title: "",
    category: "Fundamentals",
    level: "Core",
    phase: 9,
    reference: "",
    explanation: "",
    example: "",
    lessonId: null,
    features: { lesson: true, quiz: false, coding: false, lab: false }
  };
  assert.throws(() => parseSkill(broken), "A broken skill entry was accepted");
  const almost = parseSkill({
    ...broken,
    slug: "broken-skill",
    title: "Broken",
    phase: 1,
    reference: "planned",
    explanation: "A summary."
  });
  assert.throws(() => validateCurriculum({
    meta: { sheet: "x", tabs: {}, roadmap: [], blogs: [], references: [] },
    skills: [almost],
    blocks: [],
    cases: [],
    workshops: []
  }, new Map()), "A skill that claims a missing lesson did not fail validation");
}

function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
}

export function exportCollections() {
  const codeFeatures = loadCodeFeatures();
  const site = join(root, "site");
  const context = createContext({ setTimeout, clearTimeout, setInterval, clearInterval });
  context.window = context;
  context.self = context;
  for (const name of ["catalog.js", "references.js", "skills.js", "blocks.js", "cases.js", "workshops.js", "coding-checks.js", "models.js", "simulations/request-flow.js", "scalability.js", "fundamentals.js", "fundamentals-labs.js", "networking-models.js", "networking.js", "networking-labs.js", "lesson-view.js"]) {
    new Script(readFileSync(join(site, name), "utf8"), { filename: name }).runInContext(context);
  }
  const payload = runInContext(`JSON.stringify({
    catalog,
    skillNotes,
    blockNotes,
    caseNotes,
    workshops
  })`, context);
  const { catalog, skillNotes, blockNotes, caseNotes, workshops } = JSON.parse(payload);
  const features = codeFeatures;
  const notes = new Map(skillNotes.map(note => [Number(note[0]), note]));
  rmSync(join(contentDir, "skills"), { recursive: true, force: true });
  rmSync(join(contentDir, "blocks"), { recursive: true, force: true });
  rmSync(join(contentDir, "cases"), { recursive: true, force: true });
  rmSync(join(contentDir, "workshops"), { recursive: true, force: true });
  const used = new Set();
  for (const [row, category, title, level] of catalog.skills) {
    const note = notes.get(row);
    let slug = slugify(title);
    while (used.has(slug)) slug = `${slug}-${row}`;
    used.add(slug);
    const skillFeatures = features.get(row) ?? { lesson: false, quiz: false, coding: false, lab: false };
    writeJson(join(contentDir, "skills", `${String(row).padStart(3, "0")}-${slug}.json`), {
      row, slug, title, category, level,
      phase: Number(note[1]),
      reference: note[2],
      explanation: note[3],
      example: note[4],
      lessonId: row === 5 ? "scalability" : skillFeatures.lesson ? "illustrated" : null,
      features: skillFeatures
    });
  }
  const blockCatalog = new Map(catalog.blocks.map(item => [item[0], item]));
  for (const [row, phase, reference, explanation, limit, example] of blockNotes) {
    const [, title, category] = blockCatalog.get(Number(row));
    writeJson(join(contentDir, "blocks", `${String(row).padStart(3, "0")}.json`), {
      row: Number(row), title, category, phase: Number(phase), reference, explanation, limit, example
    });
  }
  const caseCatalog = new Map(catalog.cases.map(item => [item[0], item]));
  for (const [row, reference, requirements, stages, tradeoff, question, answer] of caseNotes) {
    const [, title, level] = caseCatalog.get(Number(row));
    writeJson(join(contentDir, "cases", `${String(row).padStart(3, "0")}.json`), {
      row: Number(row), title, level, reference, requirements, stages, tradeoff, question, answer
    });
  }
  workshops.forEach((workshop, phase) => {
    writeJson(join(contentDir, "workshops", `phase-${phase}.json`), { phase, ...workshop });
  });
  const { skills, blocks, cases, ...meta } = catalog;
  void skills; void blocks; void cases;
  writeJson(join(contentDir, "meta.json"), meta);
  console.log(`Exported ${catalog.skills.length} skills, ${catalog.blocks.length} blocks, ${catalog.cases.length} cases, ${workshops.length} workshops.`);
}

if (process.argv[1] && process.argv[1].endsWith("curriculum-model.mjs")) {
  if (process.argv.includes("--export")) exportCollections();
  else if (process.argv.includes("--emit")) {
    const data = loadCollections();
    validateCurriculum(data, loadCodeFeatures());
    emitCurriculum(data);
    console.log(`Wrote ${generatedPath}`);
  }
}

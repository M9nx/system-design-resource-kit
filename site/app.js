"use strict";

const main = document.querySelector("#content");
const phaseTitles = [
  "Foundations", "Building blocks and databases", "Distributed systems",
  "System design case studies", "Reliability and operations", "Low-level design and real systems"
];
const noteMap = notes => new Map(notes.map(([row, ...fields]) => [Number(row), fields]));
const skillsByRow = noteMap(skillNotes);
const blocksByRow = noteMap(blockNotes);
const casesByRow = noteMap(caseNotes);
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const completed = loadProgress();

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem("system-design-progress-v1") || "[]");
    return new Set(Array.isArray(saved) ? saved.filter(i => Number.isInteger(i) && i >= 0 && i < workshops.length) : []);
  } catch {
    return new Set();
  }
}

function escapeHtml(input) {
  return String(input).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function external(label, url) {
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`;
}

function sheetLink(tab, row) {
  const suffix = row ? `&range=A${row}` : "";
  return external(row ? `${tab} · row ${row}` : tab, `${catalog.sheet}#gid=${catalog.tabs[tab]}${suffix}`);
}

function sourceLinks(keys, origin = "") {
  const links = [...new Set(keys)].map(key => external(...references[key]));
  return `<div class="source-links">${[origin, ...links].filter(Boolean).join("")}</div>`;
}

function pageHeading(title, description, eyebrow = "") {
  return `${eyebrow ? `<p class="eyebrow">${escapeHtml(eyebrow)}</p>` : ""}
    <h1 class="page-title">${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>`;
}

function knownPhase(row) {
  const label = `Phase ${row}`;
  return catalog.roadmap.filter(item => item[1] === label);
}

function roadmap() {
  const continuation = phaseTitles.findIndex((_, index) => !completed.has(index));
  const continueIndex = continuation < 0 ? 0 : continuation;
  const cards = workshops.map((workshop, index) => {
    const weeks = knownPhase(index).map(item => item[2]).join(" · ");
    return `<article class="roadmap-card">
      <div class="heading-row"><span class="eyebrow">Phase ${index}</span>${completed.has(index) ? '<span class="chip">Complete</span>' : ""}</div>
      <h3>${phaseTitles[index]}</h3><p class="meta">${escapeHtml(weeks)}</p><p>${escapeHtml(workshop.goal)}</p>
      <div class="card-action"><a class="button" href="#phase-${index}" aria-label="Open ${phaseTitles[index]}">Open phase</a></div>
    </article>`;
  }).join("");
  main.innerHTML = `<section class="hero"><div class="shell hero-grid">
    <div><p class="eyebrow">Learn by following a request</p><h1>Study system design</h1>
    <p class="lead">Work through the roadmap in plain English. Change inputs, trace failures, and explain the trade-offs yourself.</p>
    <a class="button" href="#phase-${continueIndex}">${completed.size ? "Resume study" : "Start Foundations"}</a></div>
    <div class="stack-graphic" aria-label="Example request path"><p>From a user action to stored data</p>
      <div><code>Client</code><span>Open a book page</span></div>
      <div><code>API</code><span>Handle GET /books/7</span></div>
      <div><code>Data</code><span>Read the matching row</span></div>
    </div>
  </div></section>
  <section class="shell content-section" aria-labelledby="roadmap-title">
    <div class="heading-row"><div><h2 id="roadmap-title">Study roadmap</h2><p>${completed.size} of ${workshops.length} phases complete on this browser</p></div>${sheetLink("Roadmap")}</div>
    <div class="roadmap-grid">${cards}</div>
    <p class="source-links">${sheetLink("Roadmap", 17)} <span>Phase 6 is listed in the source roadmap.</span></p>
  </section>`;
}

function trace(title, sequence, reference) {
  const steps = sequence.split(" ~ ");
  return `<div class="trace" data-trace><h3>${escapeHtml(title)}</h3>
    <ol>${steps.map((step, index) => `<li ${index === 0 ? 'aria-current="step"' : "hidden"}>${escapeHtml(step)}</li>`).join("")}</ol>
    <p class="meta" aria-live="polite" data-trace-status>Step 1 of ${steps.length} · ${escapeHtml(steps[0])}</p>
    <div class="trace-buttons"><button class="button" type="button" data-trace-prev disabled>Previous step</button>
    <button class="button primary" type="button" data-trace-next>Next step</button></div>
    ${sourceLinks([reference])}</div>`;
}

function connectTrace(block) {
  let step = 0;
  const stages = [...block.querySelectorAll("li")];
  const previous = block.querySelector("[data-trace-prev]");
  const next = block.querySelector("[data-trace-next]");
  const status = block.querySelector("[data-trace-status]");
  const move = direction => {
    step = Math.max(0, Math.min(stages.length - 1, step + direction));
    stages.forEach((stage, index) => {
      stage.hidden = index > step;
      if (index === step) stage.setAttribute("aria-current", "step");
      else stage.removeAttribute("aria-current");
    });
    previous.disabled = step === 0;
    next.disabled = step === stages.length - 1;
    status.textContent = `Step ${step + 1} of ${stages.length} · ${stages[step].textContent}`;
  };
  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
}

const labs = [
  ["Traffic and storage calculator", [
    ["Requests per day", "requests", 432000, 0, 1000000000],
    ["Peak multiplier", "peak", 3, 1, 100],
    ["Writes per day", "writes", 10000, 0, 1000000000],
    ["Bytes per write", "bytes", 2000, 0, 10000000]
  ], "Use 86,400 seconds per day. Estimate 30 days of raw storage in decimal GB.", "napkin"],
  ["Round-robin lab", [
    ["Incoming requests", "requests", 12, 1, 60],
    ["Backend servers", "nodes", 3, 2, 6],
    ["Mark server B unhealthy", "skip", false]
  ], "Each new request goes to the next healthy backend. This model counts requests after the health decision.", "nginx"],
  ["Retry and deduplication lab", [
    ["Deliveries for event ID A", "deliveries", 3, 1, 20],
    ["Save and check event IDs", "safe", true]
  ], "One operation may arrive more than once. Each delivery would try the same effect.", "stripe"],
  null,
  ["Error budget calculator", [
    ["Eligible requests", "total", 100000, 1, 1000000000],
    ["Success target (%)", "target", 99.9, 0, 100, 0.01]
  ], "The result counts whole failures that fit inside the target for this request window.", "slo"],
  ["Parking race lab", [
    ["Protect check and assignment with one lock", "locked", true]
  ], "Two gates try to take the only free spot. Turn the lock off to see one possible order of events.", "threads"]
];

function numericField([label, key, value, min, max, step = 1]) {
  if (typeof value === "boolean") {
    return `<label><input type="checkbox" name="${key}" ${value ? "checked" : ""}> ${label}</label>`;
  }
  return `<label>${label}<input type="number" name="${key}" value="${value}" min="${min}" max="${max}" step="${step}" required></label>`;
}

function labPanel(phase) {
  const lab = labs[phase];
  if (!lab) {
    return `<section class="panel"><h2>Work a case</h2><p>Open a case, read the requirements and try to draw your own design. Then step through the example.</p>
      <div class="controls"><a class="button primary" href="#cases">All ${catalog.cases.length} scenarios</a><a href="#cases/5">Try the URL shortener</a></div></section>`;
  }
  const [title, fields, explanation, ref] = lab;
  return `<section class="panel"><h2>${title}</h2><p>${explanation}</p>
    <form class="controls" data-lab="${phase}">${fields.map(numericField).join("")}</form>
    <div class="lab-output" aria-live="polite"></div>${sourceLinks([ref])}</section>`;
}

function updateLab(form) {
  const output = form.nextElementSibling;
  if (!form.checkValidity()) {
    output.textContent = "Enter values within the allowed ranges.";
    return;
  }
  const value = key => form.elements.namedItem(key).valueAsNumber;
  const checked = key => form.elements.namedItem(key).checked;
  const fmt = amount => number.format(amount);
  switch (Number(form.dataset.lab)) {
    case 0: {
      const result = estimateTraffic(value("requests"), value("peak"), value("writes"), value("bytes"));
      output.textContent = `Average: ${fmt(result.average)} requests/s. Peak: ${fmt(result.peak)} requests/s. 30-day storage: ${fmt(result.gigabytes)} GB.`;
      break;
    }
    case 1: {
      const nodes = distributeRequests(value("requests"), value("nodes"), checked("skip"));
      output.textContent = nodes.map(node => node.healthy ? `${node.name}: ${node.requests} requests` : `${node.name}: unhealthy`).join(" · ");
      break;
    }
    case 2:
      output.textContent = `${value("deliveries")} deliveries → ${deliveryOutcome(value("deliveries"), checked("safe"))} applied effects.`;
      break;
    case 4:
      output.textContent = `The budget allows ${fmt(allowedFailures(value("total"), value("target")))} failures in this window.`;
      break;
    case 5:
      output.textContent = gateOutcome(checked("locked")).join(". ") + ".";
      break;
  }
}

function quizPanel(questions) {
  return `<section class="panel"><h2>Check your understanding</h2><div class="quiz-list">
    ${questions.map(([question, options, correct, feedback, key], index) => `<fieldset data-correct="${correct}" data-feedback="${escapeHtml(feedback)}">
      <legend>${escapeHtml(question)}</legend>
      ${options.map((option, i) => `<label><input type="radio" name="quiz-${index}" value="${i}"> ${escapeHtml(option)}</label>`).join("")}
      <p class="feedback" aria-live="polite"></p>${sourceLinks([key])}
    </fieldset>`).join("")}</div></section>`;
}

function codingPanel([lang, task, inputs, hint, solution, ref]) {
  return `<section class="panel"><div class="heading-row"><h2>Hand coding</h2><span class="chip">${lang}</span></div>
    <p>${escapeHtml(task)}</p><pre>${escapeHtml(inputs)}</pre>
    <details class="details"><summary>Show a hint</summary><p>${escapeHtml(hint)}</p></details>
    <details class="details"><summary>Show the solution</summary><pre><code>${escapeHtml(solution)}</code></pre></details>
    ${sourceLinks([ref])}</section>`;
}

function phasePage(phase) {
  const workshop = workshops[phase];
  const track = knownPhase(phase);
  const selected = completed.has(phase);
  const skillCount = skillNotes.filter(item => Number(item[1]) === phase).length;
  const blockCount = blockNotes.filter(item => Number(item[1]) === phase).length;
  main.innerHTML = `<div class="shell content-section">
    ${pageHeading(phaseTitles[phase], workshop.goal, `Phase ${phase} · ${track.map(row => row[2]).join(" · ")}`)}
    <div class="phase-grid"><div class="phase-flow">
      <section class="panel"><h2 class="heading-row">Study notes</h2>
        ${workshop.sections.map(([title, detail, refs]) => `<article class="lesson"><h3>${title}</h3><p>${escapeHtml(detail)}</p>${sourceLinks(refs)}</article>`).join("")}
        ${phase === 0 ? '<p class="controls"><a class="button" href="./request-lab.html">Open the browser request lab</a></p>' : ""}
      </section>
      ${labPanel(phase)}
      <section class="panel">${trace(...workshop.trace)}</section>
      ${quizPanel(workshop.quiz)}
      ${codingPanel(workshop.code)}
    </div><aside class="sidebar">
      <section class="panel"><h2>Study this phase</h2>
        <ul class="side-list">${track.map(row => `<li>${escapeHtml(row[3])} · ${sheetLink("Roadmap", row[0])}</li>`).join("")}
        ${skillCount ? `<li><a href="#skills/phase-${phase}">${skillCount} skill notes</a></li>` : ""}
        ${blockCount ? `<li><a href="#blocks/phase-${phase}">${blockCount} building blocks</a></li>` : ""}
        ${phase === 3 ? '<li><a href="#cases">Case studies</a></li>' : ""}
        ${phase === 5 ? '<li><a href="#reading">Engineering blog notes</a></li>' : ""}
        </ul><button class="button complete" type="button" aria-pressed="${selected}">${selected ? "Completed · undo" : "Mark phase complete"}</button></section>
      <section class="panel"><h2>Keep studying</h2><ul class="side-list">
        ${phase > 0 ? `<li><a href="#phase-${phase - 1}">${phaseTitles[phase - 1]}</a></li>` : ""}
        ${phase < workshops.length - 1 ? `<li><a href="#phase-${phase + 1}">${phaseTitles[phase + 1]}</a></li>` : ""}
        <li><a href="#roadmap">Full roadmap</a></li>
      </ul></section>
    </aside></div></div>`;
  main.querySelector(".complete").addEventListener("click", event => {
    if (completed.has(phase)) completed.delete(phase);
    else completed.add(phase);
    try {
      localStorage.setItem("system-design-progress-v1", JSON.stringify([...completed]));
    } catch {
      // The current page can still track completion if storage is unavailable.
    }
    const selectedNow = completed.has(phase);
    event.currentTarget.setAttribute("aria-pressed", String(selectedNow));
    event.currentTarget.textContent = selectedNow ? "Completed · undo" : "Mark phase complete";
  });
  main.querySelectorAll("[data-trace]").forEach(connectTrace);
  main.querySelectorAll("fieldset").forEach(fieldset => fieldset.addEventListener("change", event => {
    const feedback = fieldset.querySelector(".feedback");
    const correct = event.target.value === fieldset.dataset.correct;
    feedback.dataset.result = correct ? "correct" : "retry";
    feedback.textContent = (correct ? "Correct. " : "Try again. ") + fieldset.dataset.feedback;
  }));
  const form = main.querySelector("[data-lab]");
  if (form) {
    form.addEventListener("submit", event => event.preventDefault());
    form.addEventListener("input", () => updateLab(form));
    updateLab(form);
  }
}

function skillCard([row, category, title, level]) {
  const [phase, ref, explanation, example] = skillsByRow.get(row);
  return `<details class="note-card"><summary>${escapeHtml(title)} <span class="chip">${escapeHtml(level)}</span></summary>
    <p class="meta">${escapeHtml(category)} · Phase ${phase}</p>
    <p>${escapeHtml(explanation)}</p><p><strong>Worked example.</strong> ${escapeHtml(example)}</p>
    ${sourceLinks([ref, ...(supplementalReferences[row] || [])], sheetLink("Skills Matrix", row))}
  </details>`;
}

function blockCard([row, title, category]) {
  const [phase, ref, explanation, limit, example] = blocksByRow.get(row);
  return `<details class="note-card"><summary>${escapeHtml(title)} <span class="chip">${escapeHtml(category)}</span></summary>
    <p class="meta">Phase ${phase}</p>
    <p>${escapeHtml(explanation)}</p><p><strong>Trade-off.</strong> ${escapeHtml(limit)}</p>
    <p><strong>Worked example.</strong> ${escapeHtml(example)}</p>
    ${sourceLinks([ref], sheetLink("Building Blocks", row))}</details>`;
}

function caseCard([row, title, level]) {
  return `<article class="note-card"><p class="eyebrow">${escapeHtml(level)}</p><h3><a href="#cases/${row}">${escapeHtml(title)}</a></h3>
    <p>${escapeHtml(casesByRow.get(row)[1])}</p></article>`;
}

const collections = {
  skills: {
    title: "Skills matrix",
    blurb: "Search by idea or open a category. Every skill has a plain-English explanation and a worked example.",
    rows: catalog.skills,
    category: item => item[1],
    note: item => skillsByRow.get(item[0]),
    card: skillCard,
    tab: "Skills Matrix"
  },
  blocks: {
    title: "Building blocks",
    blurb: "Study what each component does, when it helps, and what it adds to your system.",
    rows: catalog.blocks,
    category: item => item[2],
    note: item => blocksByRow.get(item[0]),
    card: blockCard,
    tab: "Building Blocks"
  },
  cases: {
    title: "Case studies",
    blurb: "Choose a design, then step through one scenario. Try the design check before opening its answer.",
    rows: catalog.cases,
    category: item => item[2],
    note: item => casesByRow.get(item[0]),
    card: caseCard,
    tab: "Case Studies"
  }
};

function collectionPage(kind, phase = null) {
  const { title, blurb, rows, category, note, card, tab } = collections[kind];
  const eligible = phase === null ? rows : rows.filter(item => Number(note(item)[0]) === phase);
  const categories = [...new Set(eligible.map(category))];
  main.innerHTML = `<section class="shell content-section">${pageHeading(title, blurb, phase === null ? "" : `Phase ${phase}`)}
    <div class="source-links">${sheetLink(tab)}${phase === null ? "" : `<a href="#${kind}">Show all phases</a>`}</div>
    <div class="toolbar"><label>Search text<input type="search" id="query" placeholder="Search ${title.toLowerCase()}"></label>
    <label>Filter by ${kind === "cases" ? "level" : "category"}<select id="category"><option value="">All</option>
      ${categories.map(value => `<option>${escapeHtml(value)}</option>`).join("")}</select></label></div>
    <p class="result-count meta" aria-live="polite"></p><div class="card-list"></div>
  </section>`;
  const query = main.querySelector("#query");
  const filter = main.querySelector("#category");
  const results = main.querySelector(".card-list");
  function update() {
    const search = query.value.trim().toLowerCase();
    const matches = eligible.filter(item =>
      (!filter.value || category(item) === filter.value) &&
      [...item, ...note(item)].join(" ").toLowerCase().includes(search)
    );
    main.querySelector(".result-count").textContent = `${matches.length} of ${eligible.length} entries`;
    results.innerHTML = matches.length ? matches.map(card).join("") : "<p>Try a different search or category.</p>";
  }
  query.addEventListener("input", update);
  filter.addEventListener("change", update);
  update();
}

function casePage(row) {
  const item = catalog.cases.find(entry => entry[0] === row);
  if (!item) return collectionPage("cases");
  const [, title, level] = item;
  const [ref, requirements, stages, tradeoff, question, answer] = casesByRow.get(row);
  const earlier = catalog.cases.some(entry => entry[0] === row - 1);
  const later = catalog.cases.some(entry => entry[0] === row + 1);
  main.innerHTML = `<section class="shell content-section">
    <p class="heading-row"><a href="#cases">All case studies</a><a href="#phase-3">Phase 3</a></p>
    ${pageHeading(title, requirements, level)}
    <div class="phase-grid"><div class="phase-flow">
      <section class="panel"><h2>Simulate one request</h2>${trace("Worked scenario", stages, ref)}</section>
      <section class="panel"><h2>Design check</h2><p>${escapeHtml(question)}</p><details><summary>Show the answer</summary><p>${escapeHtml(answer)}</p></details>
      ${sourceLinks([ref], sheetLink("Case Studies", row))}</section>
    </div><aside class="panel sidebar"><h2>Trade-off</h2><p>${escapeHtml(tradeoff)}</p>
      <ul class="side-list">${earlier ? `<li><a href="#cases/${row - 1}">Previous case</a></li>` : ""}
      ${later ? `<li><a href="#cases/${row + 1}">Next case</a></li>` : ""}</ul></aside></div>
  </section>`;
  main.querySelectorAll("[data-trace]").forEach(connectTrace);
}

function chart([caption, max, series]) {
  return `<figure><figcaption>${escapeHtml(caption)}</figcaption>
    ${series.map(([label, min, end]) => {
      const point = min === end;
      return `<div class="chart-row"><span>${escapeHtml(label)} <strong>${min && !point ? `${min}–` : ""}${end}</strong></span>
      <div class="chart-track" aria-hidden="true">
        <span class="${point ? "chart-point" : "chart-bar"}" style="left:${100 * min / max}%;${point ? "" : `width:${100 * (end - min) / max}%`}"></span>
      </div></div>`;
    }).join("")}
  </figure>`;
}

function readingPage() {
  main.innerHTML = `<section class="shell content-section">
    ${pageHeading("Engineering blogs", "Read one production example per topic. Compare its decision with another source from the same group.")}
    <div class="source-links">${sheetLink("Engineering Blogs")}</div>
    <div class="toolbar"><label>Choose a topic<select id="topic">${readingTopics.map((topic, i) => `<option value="${i}">${topic.title}</option>`).join("")}</select></label></div>
    <div class="phase-grid" id="reading-detail"></div></section>`;
  const select = main.querySelector("#topic");
  const detail = main.querySelector("#reading-detail");
  const draw = () => {
    const topic = readingTopics[Number(select.value)];
    detail.innerHTML = `<article class="panel"><h2>${escapeHtml(topic.heading)}</h2>
      <p>${escapeHtml(topic.summary)}</p>
      <ol class="viz-flow">${topic.flow.map(stage => `<li>${escapeHtml(stage)}</li>`).join("")}</ol>
      ${chart(topic.chart)}
      <p>${escapeHtml(topic.question)}</p>${sourceLinks([topic.ref])}</article>
      <aside class="panel"><h2>More in this topic</h2><ul class="side-list">${catalog.blogs
        .filter(([row]) => topic.rows.includes(row)).map(([row, title, url]) => `<li>${external(title, url)} <small>${sheetLink("Engineering Blogs", row)}</small></li>`).join("")}</ul></aside>`;
  };
  select.addEventListener("change", draw);
  draw();
}

function sourcesPage() {
  const tabs = ["GitHub Resources", "Books & Docs"];
  main.innerHTML = `<section class="shell content-section">${pageHeading("Source library", "Open the original references beside the lessons, or browse the books and repositories from the curriculum.")}
    <div class="phase-grid">${tabs.map(tab => `<section class="panel"><h2>${tab}</h2>
      <ul class="side-list">${catalog.references.filter(item => item[0] === tab).map(([, row, title, url]) =>
        `<li>${external(title, url)} <small>${sheetLink(tab, row)}</small></li>`).join("")}</ul></section>`).join("")}</div>
  </section>`;
}

function render(focus = false) {
  const [page, subpage] = location.hash.slice(1).split("/");
  if (page === "content") return;
  const phaseMatch = /^phase-([0-5])$/.exec(page);
  const filterMatch = /^phase-([0-5])$/.exec(subpage || "");
  let active = "roadmap";
  if (phaseMatch) {
    phasePage(Number(phaseMatch[1]));
  } else if (page === "cases" && /^\d+$/.test(subpage || "")) {
    active = page;
    casePage(Number(subpage));
  } else if (Object.hasOwn(collections, page)) {
    active = page;
    collectionPage(page, page !== "cases" && filterMatch ? Number(filterMatch[1]) : null);
  } else if (page === "reading" || page === "sources") {
    active = page;
    if (page === "reading") readingPage();
    else sourcesPage();
  } else {
    roadmap();
  }
  document.querySelectorAll("[data-section]").forEach(link => {
    if (link.dataset.section === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (focus) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

document.querySelector(".skip-link").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
window.addEventListener("hashchange", () => render(true));
render();

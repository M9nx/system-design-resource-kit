"use strict";

const content = document.querySelector("#content");
const main = document.querySelector("#route") || content;
const phaseTitles = [
  "Foundations", "Building blocks and databases", "Distributed systems",
  "System design case studies", "Reliability and operations", "Low-level design and real systems",
  "Mock interviews and company practice"
];
const studyPhaseCount = phaseTitles.length;
const noteMap = notes => new Map(notes.map(([row, ...fields]) => [Number(row), fields]));
const skillsByRow = noteMap(skillNotes);
const blocksByRow = noteMap(blockNotes);
const casesByRow = noteMap(caseNotes);
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const collectionState = new Map();
let skillCatalogPath = "skills";
const studyProgress = createStudyProgress(studyPhaseCount, skillsByRow);
const skillMetaByRow = new Map(skillMeta.map(skill => [skill.row, skill]));
const study = studyProgress.state;
const skillPackByRow = new Map((globalThis.skillPack?.skills ?? []).map(skill => [skill.row, skill]));
const diagramViewer = globalThis.createDiagramViewer?.() ?? null;
let stopSkillPack = () => {};
let stopCodingPractice = () => {};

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

function connectCompletion(group, id, pendingLabel, doneLabel) {
  const button = main.querySelector(".complete");
  button.addEventListener("click", () => {
    const done = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(done));
    button.textContent = done ? doneLabel : pendingLabel;
    if (group === "done") {
      const labels = main.querySelector(".reader-header .skill-labels");
      const chip = labels?.querySelector("[data-studied-chip]");
      if (done && labels && !chip) labels.insertAdjacentHTML("beforeend", '<span class="chip studied" data-studied-chip>Studied</span>');
      if (!done && chip) chip.remove();
    }
    studyProgress.update(progress => {
      if (done) progress[group].add(id);
      else progress[group].delete(id);
    });
  });
}

function roadmap() {
  const completed = study.phases;
  const nextPhase = phaseTitles.findIndex((_, index) => !completed.has(index));
  const studyAction = study.last
    ? ['#skills/' + study.last, "Resume last skill"]
    : completed.size && nextPhase >= 0 ? ['#phase-' + nextPhase, "Resume roadmap"] : ["#skills/5", "Start with scalability"];
  const progress = nextPhase < 0
    ? `${completed.size} of ${workshops.length} phases complete`
    : `${completed.size} of ${workshops.length} phases complete · next: ${phaseTitles[nextPhase]}`;
  const navLinks = phaseTitles.map((title, index) => {
    const state = completed.has(index) ? "is-done" : index === nextPhase ? "is-next" : "";
    return `<a class="${state}" href="#journey-phase-${index}"><span>Phase ${index}</span><strong>${escapeHtml(title)}</strong></a>`;
  }).join("");
  const journeyStops = workshops.map((workshop, index) => {
    const weeks = knownPhase(index).map(item => item[2]).join(" · ");
    const skills = skillNotes.filter(item => Number(item[1]) === index).length;
    const blocks = blockNotes.filter(item => Number(item[1]) === index).length;
    const current = index === nextPhase;
    const counts = [`${skills} skill${skills === 1 ? "" : "s"}`, blocks ? `${blocks} building block${blocks === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");
    return `<li class="journey-stop${completed.has(index) ? " is-done" : ""}${current ? " is-next" : ""}" id="journey-phase-${index}" data-title="${escapeHtml(phaseTitles[index])}">
      <article class="journey-card">
        <div class="heading-row"><span class="eyebrow">${current ? "You are here" : "Phase " + index}</span>${completed.has(index) ? '<span class="chip studied">Complete</span>' : ""}</div>
        <h3><a href="#phase-${index}">${escapeHtml(phaseTitles[index])}</a></h3>
        <p class="meta">${escapeHtml(weeks)}</p>
        <p>${escapeHtml(workshop.goal)}</p>
        <ul class="roadmap-steps">${workshop.sections.map(([title]) => `<li>${escapeHtml(title)}</li>`).join("")}</ul>
        <p class="meta">${counts}</p>
        <div class="card-action"><a class="button${current ? " primary" : ""}" href="#phase-${index}">${current ? "Continue phase" : "Open phase"}</a><a class="button" href="#workshops/${workshop.slug}">Phase workshop</a></div>
      </article>
    </li>`;
  }).join("");
  main.innerHTML = `<section class="hero hero-main" aria-labelledby="hero-title">
    <div class="shell hero-main-grid">
      <div class="hero-copy">
        <p class="hero-badge">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="m2 6 6-3.5L14 6 8 9.5 2 6Zm0 3 6 3.5L14 9"/></svg>
          ${phaseTitles.length} phases · ${catalog.skills.length} skills · Case Studies
        </p>
        <h1 id="hero-title">Traffic spikes. <span class="hero-title-highlight">What breaks first?</span></h1>
        <p class="lead">Switch scenarios to see where requests stall. Then build your skills through six phases of lessons and labs.</p>
        <div class="hero-actions">
          <a class="button primary" href="${studyAction[0]}">${studyAction[1]} <span aria-hidden="true">→</span></a>
          <a class="button" href="#journey-start">View roadmap</a>
        </div>
        <p class="hero-meta">Interactive traffic simulation · Browser request lab · <a href="#journey-start">Explore six phases</a></p>
      </div>
      ${document.getElementById("home-flow") ? "" : `<section class="hero-architecture" data-flow-hero aria-labelledby="hero-arch-title"></section>`}
    </div>
  </section>
  <section class="roadmap-journey" id="journey-start" aria-labelledby="journey-title">
    <div class="shell">
      <header class="journey-header heading-row">
        <div>
          <h2 id="journey-title">Ongoing study roadmap</h2>
          <p class="journey-progress">${escapeHtml(progress)}</p>
          <p class="journey-scroll-status meta" role="status" aria-live="polite"></p>
        </div>
        ${sheetLink("Roadmap")}
      </header>
      <div class="journey-layout" data-roadmap-journey>
        <nav class="journey-nav" aria-label="Scroll progress">${navLinks}</nav>
        <div class="journey-track-column">
          <div class="journey-spine" data-journey-spine aria-hidden="true">
            <svg class="journey-spine-svg" focusable="false" role="presentation"></svg>
          </div>
          <ol class="journey-track">${journeyStops}</ol>
        </div>
      </div>
      <p class="source-links">${sheetLink("Roadmap", 17)} <a href="#phase-6">${phaseTitles[6]}</a></p>
    </div>
  </section>
  <section class="contributions-panel" aria-labelledby="contributions-title" id="contributions">
    <div class="shell contributions-shell">
      <header class="contributions-intro">
        <p class="eyebrow">Open source</p>
        <h2 id="contributions-title">Contributions</h2>
        <p class="lead">Help learners see requests move, numbers add up, and bottlenecks surface. Lessons, simulations, diagrams, and docs all land here.</p>
        <div class="contributions-actions">
          <a class="button primary" href="https://github.com/M9nx/system-design-resource-kit/issues">Open an issue</a>
          <a class="button" href="https://github.com/M9nx/system-design-resource-kit/blob/main/CONTRIBUTING.md">CONTRIBUTING.md</a>
        </div>
      </header>
      <div class="contributions-grid">
        <article class="contribution-card">
          <p class="contribution-step" aria-hidden="true">1</p>
          <h3>Start locally</h3>
          <p>Run <code>node scripts/check.mjs</code>, serve <code>site/</code>, and open <code>#skills/5</code> before you open a pull request.</p>
          <a class="button" href="https://github.com/M9nx/system-design-resource-kit/blob/main/CONTRIBUTING.md">Read the guide</a>
        </article>
        <article class="contribution-card">
          <p class="contribution-step" aria-hidden="true">2</p>
          <h3>Simulations &amp; agents</h3>
          <p>Request Flow uses shared <code>flow-*</code> conventions. Extend scene data instead of copying draw logic.</p>
          <a class="button" href="https://github.com/M9nx/system-design-resource-kit/blob/main/AGENTS.md">AGENTS.md</a>
        </article>
        <article class="contribution-card">
          <p class="contribution-step" aria-hidden="true">3</p>
          <h3>Report &amp; discuss</h3>
          <p>Found a wrong rate, broken animation, or curriculum mismatch? Open an issue with the skill row and what you expected.</p>
          <a class="button" href="https://github.com/M9nx/system-design-resource-kit/issues">GitHub issues</a>
        </article>
      </div>
      <p class="contributions-foot meta">Pull requests welcome on <a href="https://github.com/M9nx/system-design-resource-kit">GitHub</a>. Mention the page hash when you report UI bugs.</p>
    </div>
  </section>`;
  const homeFlow = document.getElementById("home-flow");
  const heroGrid = main.querySelector(".hero-main-grid");
  if (homeFlow && heroGrid) {
    heroGrid.append(homeFlow);
    homeFlow.hidden = false;
    homeFlow.dispatchEvent(new Event("flow-start"));
  } else if (typeof connectHomeArchitecture === "function") connectHomeArchitecture(main);
  if (typeof connectRoadmapJourney === "function") connectRoadmapJourney(main);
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

function connectQuizzes(root) {
  root.querySelectorAll("fieldset[data-correct]").forEach(fieldset => fieldset.addEventListener("change", event => {
    const feedback = fieldset.querySelector(".feedback");
    const correct = event.target.value === fieldset.dataset.correct;
    feedback.dataset.result = correct ? "correct" : "retry";
    feedback.textContent = (correct ? "Correct. " : "Try again. ") + fieldset.dataset.feedback;
  }));
}

function codingPanel([lang, task, inputs, hint, solution, ref], check, explanation) {
  return `<section class="panel"><div class="heading-row"><h2>Hand coding</h2><span class="chip">${lang}</span></div>
    <p>${escapeHtml(task)}</p>
    <details class="details code-hint"><summary>Show a hint</summary><p>${escapeHtml(hint)}</p></details>
    <pre>${escapeHtml(inputs)}</pre>
    ${codingEditor(lang, check, explanation)}
    <details class="details"><summary>Show the solution</summary>${codingSolutionTools()}<pre><code data-code-solution>${escapeHtml(solution)}</code></pre></details>
    ${sourceLinks([ref])}</section>`;
}

function phaseSkillItems(phase) {
  return skillMeta.filter(skill => skill.phase === phase).sort((a, b) => a.row - b.row);
}

function phaseWorkshopSection(phase) {
  const workshop = workshops[phase];
  if (!workshop) return "";
  return `<section class="panel phase-workshop" aria-labelledby="phase-workshop-title">
    <h2 id="phase-workshop-title">Phase workshop</h2>
    <p>The skills above are the lesson list. This workshop is the phase lab, quiz, and hand-coding exercise.</p>
    <a class="button primary" data-phase-workshop href="#workshops/${workshop.slug}">${escapeHtml(workshop.title)}</a>
  </section>`;
}

function connectWorkshop(phase) {
  main.querySelectorAll("[data-trace]").forEach(connectTrace);
  connectQuizzes(main);
  const form = main.querySelector("[data-lab]");
  if (form) {
    form.addEventListener("submit", event => event.preventDefault());
    form.addEventListener("input", () => updateLab(form));
    updateLab(form);
  }
  connectCompletion("phases", phase, "Mark phase complete", "Completed · undo");
}

function workshopPage(phase) {
  const workshop = workshops[phase];
  if (!workshop) return roadmap();
  const selected = study.phases.has(phase);
  main.innerHTML = `<div class="shell content-section">
    <p class="heading-row"><a href="#phase-${phase}">Phase ${phase} skills</a></p>
    ${pageHeading(workshop.title, workshop.goal, `Phase ${phase} workshop`)}
    <div class="phase-grid"><div class="phase-flow">
      <section class="panel"><h2 class="heading-row">Study notes</h2>
        ${workshop.sections.map(([title, detail, refs]) => `<article class="lesson"><h3>${escapeHtml(title)}</h3><p>${escapeHtml(detail)}</p>${sourceLinks(refs)}</article>`).join("")}
        ${phase === 0 ? '<div class="controls"><a class="button primary" href="#skills/5">Read the scalability lesson</a><a class="button" href="./request-lab.html">Open the browser request lab</a></div>' : ""}
      </section>
      ${labPanel(phase)}
      <section class="panel">${trace(...workshop.trace)}</section>
      ${quizPanel(workshop.quiz)}
      ${codingPanel(workshop.code, phaseCodingChecks[phase], phaseCodingExplanations[phase])}
    </div><aside class="sidebar">
      <section class="panel"><h2>Phase progress</h2>
        <p>Marking this workshop complete uses the same phase progress as the phase page.</p>
        <button class="button complete" type="button" aria-pressed="${selected}">${selected ? "Completed · undo" : "Mark phase complete"}</button>
      </section>
    </aside></div></div>`;
  connectWorkshop(phase);
}

function phasePage(phase) {
  const skills = phaseSkillItems(phase);
  const studied = skills.filter(skill => study.done.has(skill.row)).length;
  const selected = study.phases.has(phase);
  const items = skills.map(skill => {
    const title = catalog.skills.find(item => item[0] === skill.row)?.[2] || skill.slug;
    const studiedChip = study.done.has(skill.row) ? `<span class="chip studied">Studied</span>` : "";
    return `<li class="phase-skill"><a href="#skills/${skill.row}">${escapeHtml(title)}</a><span class="chip" data-skill-status="${skill.status}">${escapeHtml(skill.status)}</span>${studiedChip}</li>`;
  }).join("");
  const upcomingPhase = skills.length === 0;
  const summary = upcomingPhase
    ? "Upcoming. No skills in this phase yet."
    : `${skills.length} skills in this phase. ${studied} marked studied in this browser.`;
  main.innerHTML = `<div class="shell content-section">
    ${pageHeading(phaseTitles[phase], summary, `Phase ${phase}`)}
    ${upcomingPhase
      ? `<p class="chip" data-phase-status="upcoming">Upcoming, no skills yet</p>`
      : `<ol class="phase-skills">${items}</ol>${phaseWorkshopSection(phase)}
    <div class="controls">
      <button class="button complete" type="button" aria-pressed="${selected}">${selected ? "Completed · undo" : "Mark phase complete"}</button>`}
    ${upcomingPhase ? `<div class="controls">` : ""}
      ${phase > 0 ? `<a class="button" href="#phase-${phase - 1}">${escapeHtml(phaseTitles[phase - 1])}</a>` : ""}
      ${phase < phaseTitles.length - 1 ? `<a class="button" href="#phase-${phase + 1}">${escapeHtml(phaseTitles[phase + 1])}</a>` : ""}
      <a class="button" href="#roadmap">Full roadmap</a>
    </div>
  </div>`;
  if (!upcomingPhase) connectCompletion("phases", phase, "Mark phase complete", "Completed · undo");
  const form = main.querySelector("[data-lab]");
  if (form) {
    form.addEventListener("submit", event => event.preventDefault());
    form.addEventListener("input", () => updateLab(form));
    updateLab(form);
  }
}

function skillCard([row, category, title, level]) {
  const [phase, , explanation] = skillsByRow.get(row);
  const full = row === 5 || skillLessons.has(row);
  const action = full ? "Read lesson" : "Open skill";
  const preview = row === 5 ? "Compare a bigger server with a fleet of smaller ones. Test rising traffic, an API failure, and a database bottleneck." : skillLessons.get(row)?.lesson.summary || explanation;
  return `<article class="note-card skill-card${row === 5 ? " featured-skill" : ""}${study.done.has(row) ? " is-studied" : ""}">
    <div class="skill-labels"><span class="chip">${escapeHtml(level)}</span>${study.done.has(row) ? '<span class="chip studied">Studied</span>' : ""}</div>
    <h2>${escapeHtml(title)}</h2>
    <p class="meta">${escapeHtml(category)} · Phase ${phase}</p>
    <p>${escapeHtml(preview)}</p>
    <div class="card-action"><a class="button ${full ? "primary" : ""}" href="#skills/${row}" aria-label="${action}: ${escapeHtml(title)}">${action}</a></div>
  </article>`;
}

function packAssetUrl(src) {
  return "./skill-pack/" + String(src).replace(/^\.\//, "");
}

function packAnchor(label, url) {
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = label;
  return link;
}

function packImageLink(image, title) {
  const link = document.createElement("a");
  link.className = "pack-figure-link";
  link.href = packAssetUrl(image.src);
  link.target = "_blank";
  link.rel = "noopener";
  link.setAttribute("aria-label", "Open full-size " + title.toLowerCase());
  const img = document.createElement("img");
  img.src = link.href;
  img.alt = image.alt || "";
  if (image.width) img.width = image.width;
  if (image.height) img.height = image.height;
  link.append(img);
  diagramViewer?.attach(link, { ...image, src: link.href }, title);
  return link;
}

function packFigure(image, title, hint = "") {
  const figure = document.createElement("figure");
  figure.className = "pack-figure";
  const caption = document.createElement("figcaption");
  const label = document.createElement("strong");
  label.textContent = title;
  caption.append(label);
  if (hint) {
    const tip = document.createElement("p");
    tip.className = "pack-figure-hint meta";
    tip.textContent = hint;
    caption.append(tip);
  }
  figure.append(packImageLink(image, title), caption);
  return figure;
}

function insertConceptDiagram(section, record) {
  const figure = packFigure(record.images.concept, "Concept diagram", "Open the diagram to zoom on a small screen.");
  figure.id = "pack-concept";
  figure.tabIndex = -1;
  const row = document.createElement("div");
  row.className = "pack-concept-layout";
  const intro = section.querySelector(".lesson-intro");
  if (intro) {
    intro.replaceWith(row);
    row.append(intro, figure);
    return;
  }
  const movable = [];
  for (const child of [...section.children]) {
    if (child.matches(".concept-pair, h3, .lesson-terms, dl")) break;
    movable.push(child);
  }
  if (!movable.length) {
    section.prepend(figure);
    return;
  }
  const text = document.createElement("div");
  text.className = "pack-concept-copy";
  movable[0].before(row);
  text.append(...movable);
  row.append(text, figure);
}

function referenceGallery(record) {
  const catalogFigures = globalThis.skillPack?.referenceFigures;
  const figures = (record.referenceFigures || []).map(id => catalogFigures?.[id]).filter(Boolean);
  if (!figures.length) return null;
  const section = document.createElement("section");
  section.className = "panel lesson-section pack-reference-figures";
  section.id = "pack-references";
  section.tabIndex = -1;
  const heading = document.createElement("h2");
  heading.id = "pack-references-title";
  heading.textContent = "Diagrams from public references";
  section.setAttribute("aria-labelledby", heading.id);
  section.append(heading);
  const note = document.createElement("p");
  note.className = "meta";
  note.textContent = "These sourced figures sit beside the lesson visuals. Read the caption, then open a diagram when the labels are hard to see.";
  section.append(note);
  const grid = document.createElement("div");
  grid.className = "pack-reference-grid";
  for (const reference of figures) {
    const figure = document.createElement("figure");
    figure.className = "pack-figure";
    const link = packImageLink(reference, reference.title);
    link.querySelector("img").loading = "lazy";
    const caption = document.createElement("figcaption");
    const strong = document.createElement("strong");
    strong.textContent = reference.title;
    const reading = document.createElement("p");
    reading.textContent = reference.caption;
    const credit = document.createElement("p");
    credit.className = "pack-reference-credit";
    credit.append(
      document.createTextNode(`${reference.creator} · `),
      packAnchor("Source", reference.source),
      document.createTextNode(" · "),
      packAnchor(reference.license, reference.licenseUrl)
    );
    caption.append(strong, reading, credit);
    figure.append(link, caption);
    grid.append(figure);
  }
  section.append(grid);
  return section;
}

function appendPackToc(hasGallery) {
  const list = main.querySelector(".reader-nav ol");
  if (!list) return;
  const items = [["pack-concept", "Concept diagram"], ["pack-example", "Interactive example"]];
  if (hasGallery) items.push(["pack-references", "Reference diagrams"]);
  for (const [id, label] of items) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "jump-button";
    button.dataset.jump = id;
    button.textContent = label;
    item.append(button);
    list.append(item);
  }
}

function mergePackReferences(record) {
  const section = main.querySelector("#references");
  if (!section || !record.references?.length) return;
  const links = section.querySelector(".source-links") || section.appendChild(Object.assign(document.createElement("div"), { className: "source-links" }));
  const seen = new Set([...links.querySelectorAll("a")].map(anchor => anchor.href));
  for (const reference of record.references) {
    if (!reference?.url || seen.has(reference.url)) continue;
    if (/^Skills Matrix\b/i.test(reference.title || "")) continue;
    seen.add(reference.url);
    links.append(packAnchor(reference.title, reference.url));
  }
}

function attachSkillPack(record) {
  const content = main.querySelector(".reader-content");
  const cover = document.createElement("img");
  cover.className = "skill-cover";
  cover.alt = "";
  cover.width = 1200;
  cover.height = 720;
  cover.decoding = "async";
  cover.src = packAssetUrl(record.images.cover.src);
  content.prepend(cover);

  const conceptHost = content.querySelector("#concept, #core-note");
  if (conceptHost) insertConceptDiagram(conceptHost, record);

  const note = content.querySelector("#core-note");
  if (note) {
    const summary = note.querySelector("h3");
    if (summary?.textContent === "Worked example") {
      summary.textContent = "Example in one sentence";
      const body = summary.nextElementSibling;
      if (body && record.workedExample && body.textContent.trim() !== record.workedExample) {
        body.textContent = record.workedExample;
      }
    }
    const definition = note.querySelector("h2 + p");
    if (definition && record.definition) definition.textContent = record.definition;
  }

  const example = document.createElement("section");
  example.className = "panel lesson-section pack-example";
  example.id = "pack-example";
  example.tabIndex = -1;
  const heading = document.createElement("h2");
  heading.textContent = "Interactive example";
  const lead = document.createElement("p");
  lead.className = "meta";
  lead.textContent = record.row <= 20
    ? "These teaching rates belong to the diagrams and walkthrough. Any live graph earlier or later on this page uses its own inputs."
    : "Follow each scenario beside the comparison diagram. Open the diagram when the labels are hard to read.";
  const layout = document.createElement("div");
  layout.className = "pack-example-layout";
  const comparison = packFigure(record.images.example, "Worked-example comparison", "Open the comparison to zoom and scroll.");
  comparison.classList.add("pack-example-art");
  comparison.querySelector("img").loading = "lazy";
  const mount = document.createElement("div");
  mount.className = "pack-example-sim";
  layout.append(mount, comparison);
  const parts = [heading, lead];
  if (record.row === 5 && typeof mountScaleExample === "function") {
    const slot = document.createElement("div");
    parts.push(slot);
    example.append(...parts, layout);
    mountScaleExample(slot);
  } else {
    example.append(...parts, layout);
  }

  const gallery = referenceGallery(record);
  const walkthrough = content.querySelector("#walkthrough");
  const references = content.querySelector("#references");
  const insertBefore = references || content.querySelector(".skill-neighbors");
  if (walkthrough) walkthrough.after(example);
  else if (note) note.after(example);
  else if (insertBefore) insertBefore.before(example);
  if (gallery) {
    if (references) references.before(gallery);
    else example.after(gallery);
  }

  mergePackReferences(record);
  appendPackToc(Boolean(gallery));
  return globalThis.SkillStudyPack.mount(mount, record, {
    showNumeric: record.row > 20,
    stage: record.row === 5 ? layout : null
  });
}

function skillPage(row) {
  const index = catalog.skills.findIndex(item => item[0] === row);
  if (index < 0) return collectionPage("skills");
  content.dataset.labSkill = String(row);
  const [, category, title, level] = catalog.skills[index];
  const [phase, ref, explanation, example] = skillsByRow.get(row);
  const scalability = row === 5;
  const illustrated = skillLessons.get(row);
  const packRecord = skillPackByRow.get(row);
  const sections = scalability ? scalabilitySections : illustrated ? illustratedLessonSections : [["core-note", "Study note"], ["references", "References"]];
  const sources = [ref, ...(supplementalReferences[row] || [])];
  const neighbors = [catalog.skills[index - 1], catalog.skills[index + 1]];
  const summary = scalability
    ? "Learn when a larger machine helps, when to add more machines, and how to find the limit that actually matters."
    : illustrated?.lesson.summary || packRecord?.definition || explanation;
  studyProgress.update(progress => { progress.last = row; });
  main.innerHTML = `<div class="shell content-section skill-reader">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><ol>
      <li><a href="#${skillCatalogPath}">Skills</a></li><li><a href="#phase-${phase}">Phase ${phase}: ${escapeHtml(phaseTitles[phase] || "")}</a></li><li><span aria-current="page">${escapeHtml(title)}</span></li>
    </ol></nav>
    <header class="reader-header"><div class="skill-labels"><span class="chip">${escapeHtml(level)}</span><span class="chip muted-chip">${escapeHtml(category)}</span>${study.done.has(row) ? '<span class="chip studied" data-studied-chip>Studied</span>' : ""}</div>
      <h1 class="page-title">${escapeHtml(title)}</h1>
      ${skillMetaByRow.get(row) ? `<p class="meta">Status <span class="chip" data-skill-status="${skillMetaByRow.get(row).status}">${escapeHtml(skillMetaByRow.get(row).status)}</span></p>` : ""}
      <p>${escapeHtml(summary)}</p>
    </header>
    <div class="reader-grid">
      <aside class="sidebar reader-nav">
        <nav class="panel" aria-label="On this page">
          <details class="reader-toc" ${window.matchMedia("(min-width: 57.01rem)").matches ? "open" : ""}>
            <summary>On this page</summary>
            <ol>${sections.map(([id, label]) => `<li><button type="button" class="jump-button" data-jump="${id}">${label}</button></li>`).join("")}</ol>
          </details>
          <button class="button complete" type="button" aria-pressed="${study.done.has(row)}">${study.done.has(row) ? "Studied · undo" : "Mark skill studied"}</button>
        </nav>
      </aside>
      <div class="reader-content">
        ${scalability ? scalabilityContent() : illustrated ? illustratedLessonContent(row, illustrated) : `<section class="panel lesson-section" id="core-note" tabindex="-1">
          <h2>Study note</h2><p>${escapeHtml(explanation)}</p>${example ? `<h3>Worked example</h3><p>${escapeHtml(example)}</p>` : ""}
        </section><section class="panel lesson-section" id="references" tabindex="-1">
          <h2>References</h2>${sourceLinks(sources, sheetLink("Skills Matrix", row))}
        </section>`}
        <nav class="skill-neighbors" aria-label="Previous and next skill">${neighbors.map((other, i) => other ? `
          <a class="panel${i === 0 ? "" : " is-next"}" href="#skills/${other[0]}" rel="${i === 0 ? "prev" : "next"}"><span class="eyebrow">${i === 0 ? "← Previous skill" : "Next skill →"}</span><strong>${escapeHtml(other[2])}</strong></a>` : "").join("")}        </nav>
      </div>
    </div></div>`;
  connectCompletion("done", row, "Mark skill studied", "Studied · undo");
  if (scalability) connectScalingLab(main);
  if (scalability) globalThis.ScalabilitySim?.connect(main, row);
  if (illustrated) connectLessonLab(main, illustrated.lab);
  if (illustrated) globalThis.PlacementSim?.connect(main, row);
  if (illustrated) globalThis.CacheStrategiesSim?.connect(main, row);
  if (illustrated) globalThis.CacheInvalidationSim?.connect(main, row);
  if (illustrated) globalThis.CacheStampedeSim?.connect(main, row);
  if (illustrated) globalThis.LayerSim?.connect(main, row);
  if (illustrated) globalThis.HealthSim?.connect(main, row);
  if (illustrated) globalThis.DbChoiceSim?.connect(main, row);
  if (illustrated) globalThis.ReplicationSim?.connect(main, row);
  if (illustrated) globalThis.PartitionSim?.connect(main, row);
  if (illustrated) globalThis.RingSim?.connect(main, row);
  if (illustrated) globalThis.TradeoffSim?.connect(main, row);
  if (illustrated) globalThis.DnsSim?.connect(main, row);
  if (illustrated) globalThis.TlsSim?.connect(main, row);
  if (illustrated) globalThis.TransportSim?.connect(main, row);
  if (illustrated) globalThis.LiveUpdatesSim?.connect(main, row);
  if (illustrated) globalThis.GrpcSim?.connect(main, row);
  if (illustrated) globalThis.CdnSim?.connect(main, row);
  if (illustrated) globalThis.ProxySim?.connect(main, row);
  if (illustrated) globalThis.LatencyThroughputSim?.connect(main, row);
  if (illustrated) globalThis.AvailabilityDurabilitySim?.connect(main, row);
  if (illustrated) globalThis.CapPacelcSim?.connect(main, row);
  if (illustrated) globalThis.ConsistencyModelsSim?.connect(main, row);
  if (illustrated) globalThis.EstimationDiagram?.connect(main, row);
  if (illustrated) globalThis.EstimationSim?.connect(main, row);
  if (illustrated) globalThis.RequirementsDiagram?.connect(main, row);
  if (illustrated) globalThis.SpofSim?.connect(main, row);
  if (scalability || illustrated) connectQuizzes(main);
  if (packRecord) stopSkillPack = attachSkillPack(packRecord);
  main.querySelectorAll("[data-jump]").forEach(button => button.addEventListener("click", () => {
    const section = document.getElementById(button.dataset.jump);
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: "start" });
  }));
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
    blurb: `${catalog.skills.length} skills. Study Fundamentals and Networking with full lessons, illustrations, and live graphs. Search the rest of the matrix for study notes.`,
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
  const path = kind + (phase === null ? "" : "/phase-" + phase);
  if (kind === "skills") skillCatalogPath = path;
  const eligible = phase === null ? rows : rows.filter(item => Number(note(item)[0]) === phase);
  const categories = [...new Set(eligible.map(category))];
  main.innerHTML = `<section class="shell content-section">${pageHeading(title, blurb, phase === null ? "" : `Phase ${phase}`)}
    <div class="toolbar catalog-toolbar"><label>Search text<input type="search" id="query" placeholder="Search ${title.toLowerCase()}"></label>
    <label>Filter by ${kind === "cases" ? "level" : "category"}<select id="category"><option value="">All</option>
      ${categories.map(value => `<option>${escapeHtml(value)}</option>`).join("")}</select></label>
    <button type="button" class="button" id="clear-filters">Clear filters</button></div>
    <div class="catalog-meta"><p class="result-count meta" aria-live="polite"></p>${kind === "skills" ? `<p class="catalog-progress meta" data-studied-count>${eligible.filter(item => study.done.has(item[0])).length} of ${eligible.length} marked studied</p>` : ""}<div class="source-links">${sheetLink(tab)}${phase === null ? "" : `<a href="#${kind}">Show all phases</a>`}</div></div>
    <div class="card-list catalog-grid${kind === "skills" ? " skill-grid" : ""}"></div>
  </section>`;
  const query = main.querySelector("#query");
  const filter = main.querySelector("#category");
  const clear = main.querySelector("#clear-filters");
  const results = main.querySelector(".card-list");
  const previous = collectionState.get(path);
  query.value = previous?.search ?? "";
  filter.value = previous?.category ?? "";
  function update() {
    collectionState.set(path, { search: query.value, category: filter.value });
    const search = query.value.trim().toLowerCase();
    clear.disabled = !query.value && !filter.value;
    const matches = eligible.filter(item =>
      (!filter.value || category(item) === filter.value) &&
      [...item, ...note(item)].join(" ").toLowerCase().includes(search)
    );
    main.querySelector(".result-count").textContent = `${matches.length} of ${eligible.length} entries`;
    results.innerHTML = matches.length ? matches.map(card).join("") : "<p>Try a different search or category.</p>";
  }
  query.addEventListener("input", update);
  filter.addEventListener("change", update);
  clear.addEventListener("click", () => {
    query.value = "";
    filter.value = "";
    update();
    query.focus();
  });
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

function progressPage() {
  main.innerHTML = `<section class="shell content-section">
    ${pageHeading("Study progress", "Your browser saves your place as you study. A download or progress code stays on this device until you import it somewhere else.")}
    <div class="phase-grid">
      <section class="panel" aria-labelledby="progress-summary-title">
        <h2 id="progress-summary-title">Your activity</h2>
        <dl class="lesson-stats">
          <div><dt>Completed phases</dt><dd data-progress-phases></dd></div>
          <div><dt>Studied skills</dt><dd data-progress-skills></dd></div>
        </dl>
        <p data-progress-resume></p>
      </section>
      <section class="panel" aria-labelledby="progress-backup-title">
        <h2 id="progress-backup-title">Progress backup</h2>
        <p>Download a JSON file or copy a short progress code. Neither one is uploaded. Import reads a file or a pasted code, then asks you to merge with the progress in this browser or replace it.</p>
        <div class="controls">
          <button class="button primary" type="button" data-progress-download>Download progress</button>
          <button class="button" type="button" data-progress-copy>Copy progress code</button>
        </div>
        <div class="progress-transfer">
          <label class="progress-file">Choose a progress file
            <input type="file" accept=".json,application/json,text/plain,.txt" data-progress-file>
          </label>
          <label for="progress-code">Or paste a progress code</label>
          <textarea id="progress-code" data-progress-code spellcheck="false" autocapitalize="off" autocomplete="off" rows="5"></textarea>
          <button class="button" type="button" data-progress-import>Import progress</button>
        </div>
        <p class="feedback" data-progress-status role="status"></p>
        <dialog class="progress-dialog" data-progress-confirm aria-labelledby="progress-confirm-title">
          <form method="dialog">
            <h2 id="progress-confirm-title">Merge or replace progress?</h2>
            <p data-progress-confirm-summary></p>
            <div class="controls">
              <button class="button primary" type="submit" value="merge">Merge</button>
              <button class="button" type="submit" value="replace">Replace</button>
              <button class="button" type="submit" value="cancel">Cancel</button>
            </div>
          </form>
        </dialog>
      </section>
      ${emailPanelHtml()}
    </div>
  </section>`;
  const phaseCount = main.querySelector("[data-progress-phases]");
  const skillCount = main.querySelector("[data-progress-skills]");
  const resume = main.querySelector("[data-progress-resume]");
  const downloadButton = main.querySelector("[data-progress-download]");
  const copyButton = main.querySelector("[data-progress-copy]");
  const importButton = main.querySelector("[data-progress-import]");
  const fileInput = main.querySelector("[data-progress-file]");
  const codeBox = main.querySelector("[data-progress-code]");
  const status = main.querySelector("[data-progress-status]");
  const confirmDialog = main.querySelector("[data-progress-confirm]");

  function updateSummary() {
    phaseCount.textContent = `${study.phases.size} of ${studyPhaseCount}`;
    skillCount.textContent = `${study.done.size} of ${skillsByRow.size}`;
    const last = catalog.skills.find(([row]) => row === study.last);
    resume.innerHTML = last ? `Resume <a href="#skills/${last[0]}">${escapeHtml(last[2])}</a>` : "Open a skill to save your place.";
  }

  function chooseImportMode(summary) {
    confirmDialog.querySelector("[data-progress-confirm-summary]").textContent = summary;
    return new Promise(resolve => {
      const finish = () => {
        confirmDialog.removeEventListener("close", finish);
        resolve(confirmDialog.returnValue || "cancel");
      };
      confirmDialog.addEventListener("close", finish);
      confirmDialog.showModal();
    });
  }

  downloadButton.addEventListener("click", () => {
    const file = new Blob([studyProgress.exportBackup()], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "system-design-progress.json";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    updateSummary();
    delete status.dataset.result;
    status.textContent = "Progress file downloaded.";
  });

  copyButton.addEventListener("click", async () => {
    const code = studyProgress.exportProgressCode();
    delete status.dataset.result;
    try {
      await navigator.clipboard.writeText(code);
      status.textContent = "Progress code copied.";
    } catch {
      codeBox.value = code;
      codeBox.focus();
      codeBox.select();
      status.textContent = "Progress code is in the box. Copy it from there.";
    }
  });

  fileInput.addEventListener("change", async () => {
    const [file] = fileInput.files;
    fileInput.value = "";
    if (!file) return;
    delete status.dataset.result;
    if (file.size > 1024 * 1024) {
      status.dataset.result = "retry";
      status.textContent = "Choose a progress backup smaller than 1 MB.";
      return;
    }
    try {
      codeBox.value = await file.text();
      status.textContent = "File ready. Choose Import progress, then merge or replace.";
    } catch {
      status.dataset.result = "retry";
      status.textContent = "That file could not be read. Paste the progress code instead.";
    }
  });

  importButton.addEventListener("click", async () => {
    if (importButton.getAttribute("aria-disabled") === "true") return;
    let backup;
    try {
      backup = studyProgress.parseProgressTransfer(codeBox.value);
    } catch (error) {
      status.dataset.result = "retry";
      status.textContent = error.message || "Try the progress file or code again.";
      return;
    }
    const phases = new Set(backup.completedPhases).size;
    const skills = new Set(backup.studiedSkills).size;
    const phaseLabel = phases === 1 ? "phase" : "phases";
    const skillLabel = skills === 1 ? "skill" : "skills";
    const summary = `This backup lists ${phases} completed ${phaseLabel} and ${skills} studied ${skillLabel}. Merge keeps progress already saved in this browser and adds these. Replace removes progress saved in this browser and keeps only this backup.`;
    const mode = await chooseImportMode(summary);
    importButton.focus();
    if (mode !== "merge" && mode !== "replace") {
      delete status.dataset.result;
      status.textContent = "Import cancelled.";
      return;
    }
    importButton.setAttribute("aria-disabled", "true");
    delete status.dataset.result;
    status.textContent = "Importing progress…";
    try {
      const saved = await studyProgress.importBackup(codeBox.value, mode);
      updateSummary();
      const verb = mode === "replace" ? "replaced" : "merged";
      status.textContent = saved
        ? `Progress ${verb}.`
        : `Progress ${verb} for this tab. Download a backup before closing it.`;
    } catch (error) {
      status.dataset.result = "retry";
      status.textContent = error.message || "Try the progress file or code again.";
    } finally {
      importButton.removeAttribute("aria-disabled");
    }
  });
  updateSummary();
  connectEmailPanel(main, studyProgress);
}

function privacyPage() {
  main.innerHTML = privacyPageHtml();
  connectPrivacyForm(main);
}

function locationRoute() {
  if (location.hash.length > 1) return location.hash.slice(1);
  const boot = window.__boot;
  if (!boot) return "";
  if (boot.kind === "skill") return `skills/${boot.row}`;
  if (boot.kind === "phase") return `phase-${boot.phase}`;
  if (boot.kind === "case") return `cases/${boot.row}`;
  if (boot.kind === "workshop") return `workshops/${boot.slug}`;
  return "";
}

function parkHomeFlow() {
  const flow = document.getElementById("home-flow");
  const park = document.getElementById("home-flow-park");
  if (!flow || !park) return;
  flow.dispatchEvent(new Event("flow-stop"));
  flow.hidden = true;
  park.append(flow);
}

function render(focus = false) {
  const [page, subpage] = locationRoute().split("/");
  const roadmapAnchor = !subpage && /^(journey-start|journey-phase-[0-6]|contributions)$/.test(page);
  const roadmapTarget = roadmapAnchor && document.getElementById(page);
  if (page === "content") return;
  if (roadmapTarget) {
    roadmapTarget.scrollIntoView();
    return;
  }
  delete content.dataset.labSkill;
  studyProgress.refresh();
  stopSkillPack();
  stopSkillPack = () => {};
  stopCodingPractice();
  stopCodingPractice = () => {};
  if (typeof haltStoreLaunch === "function") haltStoreLaunch();
  if (typeof haltHomeArchitecture === "function") haltHomeArchitecture();
  if (typeof haltRoadmapJourney === "function") haltRoadmapJourney();
  parkHomeFlow();
  diagramViewer?.close();
  const phaseMatch = /^phase-([0-6])$/.exec(page);
  const filterMatch = /^phase-([0-6])$/.exec(subpage || "");
  let active = "roadmap";
  if (phaseMatch) {
    phasePage(Number(phaseMatch[1]));
  } else if (page === "skills" && /^\d+$/.test(subpage || "")) {
    active = page;
    skillPage(Number(subpage));
  } else if (page === "workshops" && subpage) {
    const workshopPhase = workshops.findIndex(item => item.slug === subpage);
    if (workshopPhase >= 0) workshopPage(workshopPhase);
    else roadmap();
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
  } else if (page === "progress") {
    active = page;
    progressPage();
  } else if (page === "privacy") {
    active = page;
    privacyPage();
  } else {
    roadmap();
  }
  stopCodingPractice = connectCodingPractice(main);
  document.querySelectorAll("[data-section]").forEach(link => {
    if (link.dataset.section === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  // On narrow screens the nav is one scrollable row, so bring the current link into view.
  const currentLink = document.querySelector(".mast nav [aria-current]");
  const navRow = currentLink?.parentElement;
  if (navRow && navRow.scrollWidth > navRow.clientWidth) {
    const linkBox = currentLink.getBoundingClientRect();
    const rowBox = navRow.getBoundingClientRect();
    navRow.scrollLeft += linkBox.left - rowBox.left - (rowBox.width - linkBox.width) / 2;
  }
  if (roadmapAnchor) {
    document.getElementById(page)?.scrollIntoView();
  } else if (focus) {
    window.scrollTo(0, 0);
    (content || main).focus({ preventScroll: true });
  }
}

const skillTotal = document.querySelector("[data-skill-total]");
if (skillTotal) skillTotal.textContent = `${catalog.skills.length} skills`;

document.querySelector(".skip-link").addEventListener("click", event => {
  event.preventDefault();
  (content || main).focus();
  main.scrollIntoView();
});
window.addEventListener("hashchange", () => render(true));
render();

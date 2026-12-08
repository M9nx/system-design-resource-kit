const skillLessons = new Map();
for (const [lessons, labs, artwork] of [
  [fundamentalLessons, fundamentalLabs, "fundamentals"],
  [networkingLessons, networkingLabs, "networking"],
  [loadBalancingLessons, loadBalancingLabs, "networking"],
  [cachingLessons, cachingLabs, "networking"],
  [databaseLessons, databaseLabs, "networking"]
]) {
  Object.entries(lessons).forEach(([row, lesson], tile) => {
    skillLessons.set(Number(row), { lesson, lab: labs[row], artwork, tile: lesson.artTile ?? tile });
  });
}

const illustratedLessonSections = [
  ["concept", "Core idea"],
  ["walkthrough", "Worked example"],
  ["simulator", "Live graph"],
  ["decision", "How to apply it"],
  ["practice", "Check your understanding"],
  ["references", "References"]
];

function illustratedLessonContent(row, { lesson, lab, artwork, tile }) {
  const [alt, caption] = lesson.art;
  const x = tile % 4 * 100 / 3;
  const y = Math.floor(tile / 4) * 100;
  return `<section class="panel lesson-section" id="concept" tabindex="-1">
    <div class="lesson-intro">
      <div><h2>${escapeHtml(lesson.heading)}</h2><p>${escapeHtml(lesson.intro)}</p></div>
      <figure class="lesson-illustration">
        <div class="lesson-art ${artwork}" role="img" aria-label="${escapeHtml(alt)}" style="--art-x:${x}%;--art-y:${y}%"></div>
        <figcaption>${escapeHtml(caption)}</figcaption>
      </figure>
    </div>
    <dl class="lesson-terms">${lesson.terms.map(([term, meaning]) =>
      `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(meaning)}</dd></div>`).join("")}</dl>
  </section>
  <section class="panel lesson-section" id="walkthrough" tabindex="-1">
    <h2>${escapeHtml(lesson.example[0])}</h2>
    <ol class="walkthrough-list">${lesson.example[1].map(step => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
  </section>
  <section class="panel lesson-section" id="simulator" tabindex="-1">
    <h2>${escapeHtml(lab.title)}</h2>
    <p>${escapeHtml(lab.description)}</p>
    <form class="lesson-controls" data-lesson-lab-form>
      ${lab.fields.map(lessonLabField).join("")}
      <div><button type="button" class="button" data-lesson-lab-reset>Reset lab</button></div>
    </form>
    <div data-lesson-lab-output></div>
    <p class="lesson-status meta" role="status" data-lesson-lab-status></p>
  </section>
  <section class="panel lesson-section" id="decision" tabindex="-1">
    <h2>${escapeHtml(lesson.takeaway[0])}</h2>
    <p>${escapeHtml(lesson.takeaway[1])}</p>
  </section>
  <section class="lesson-section" id="practice" tabindex="-1">
    ${quizPanel(lesson.quiz)}
    ${codingPanel(lesson.code, skillCodingChecks[row], skillCodingExplanations[row])}
  </section>
  <section class="panel lesson-section" id="references" tabindex="-1">
    <h2>References</h2>
    <p>The lesson draws on Donne Martin’s <em>System Design Primer</em> (CC BY 4.0) and the sources below. The examples and lab values were created for this lesson.</p>
    ${sourceLinks(lesson.refs, sheetLink("Skills Matrix", row))}
  </section>`;
}

function lessonLabField({ key, label, value, min, max, step = 1, options }) {
  const name = escapeHtml(key);
  const title = escapeHtml(label);
  if (options) {
    return `<label>${title}<select name="${name}">${options.map(([id, text]) => `<option value="${escapeHtml(id)}"${id === value ? " selected" : ""}>${escapeHtml(text)}</option>`).join("")}</select></label>`;
  }
  if (typeof value === "boolean") {
    return `<label class="lesson-checkbox"><input type="checkbox" name="${name}"${value ? " checked" : ""}> ${title}</label>`;
  }
  return `<label>${title}<input type="number" name="${name}" value="${value}" min="${min}" max="${max}" step="${step}" required></label>`;
}

function lessonLabChart({ chart, unit, scale, bars }) {
  const format = value => lessonLabValue(value, unit);
  return `<figure class="lesson-chart">
    <figcaption>${escapeHtml(chart)}</figcaption>
    <div class="lesson-axis" aria-hidden="true"><span>0</span><span>${escapeHtml(format(scale))}</span></div>
    <ul class="lesson-bars">
      ${bars.map(([label, value, emptyText, target]) => `<li>
        <div class="bar-label"><span>${escapeHtml(label)}</span><b>${escapeHtml(value === null ? emptyText : format(value))}</b></div>
        <div class="bar-track" aria-hidden="true">
          <span class="bar-fill" style="--bar-size:${(value ?? 0) * 100 / scale}%"></span>
          ${typeof target === "number" ? `<span class="bar-target" style="--target:${target * 100 / scale}%"></span>` : ""}
        </div>
        ${typeof target === "number" ? `<p class="meta">Target ${escapeHtml(format(target))}</p>` : ""}
      </li>`).join("")}
    </ul>
  </figure>`;
}

function lessonLabValue(value, unit = "") {
  if (typeof value !== "number") return value;
  const suffix = unit && unit !== "%" ? " " + unit : unit;
  return number.format(value) + suffix;
}

function connectLessonLab(root, lab) {
  const form = root.querySelector("[data-lesson-lab-form]");
  const output = root.querySelector("[data-lesson-lab-output]");
  const status = root.querySelector("[data-lesson-lab-status]");
  function update() {
    const invalid = form.querySelector(":invalid");
    if (invalid) {
      output.replaceChildren();
      status.textContent = invalid.validationMessage;
      return;
    }
    const settings = Object.fromEntries(lab.fields.map(field => {
      const control = form.elements.namedItem(field.key);
      const value = typeof field.value === "boolean" ? control.checked
        : field.options ? control.value : control.valueAsNumber;
      return [field.key, value];
    }));
    const result = lab.measure(settings);
    output.innerHTML = result.bars ? lessonLabChart(result) +
      `<dl class="lesson-stats">${result.stats.map(([label, value, unit]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(lessonLabValue(value, unit))}</dd></div>`).join("")}</dl>` : "";
    status.textContent = result.status;
  }
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("input", update);
  form.querySelector("[data-lesson-lab-reset]").addEventListener("click", () => {
    form.reset();
    update();
  });
  update();
}

(() => {
  const labs = { ...fundamentalLabs, ...networkingLabs, ...packExtraLabs };
  let chartSequence = 0;

  function node(tag, text, className) {
    const result = document.createElement(tag);
    if (text !== undefined) result.textContent = text;
    if (className) result.className = className;
    return result;
  }

  function button(text, click) {
    const result = node("button", text);
    result.type = "button";
    result.addEventListener("click", click);
    return result;
  }

  function mountWalkthrough(root, skill, flowHost) {
    let currentCase = 0;
    let currentStep = 0;
    let timer;
    const control = node("label", "Scenario", "pack-control");
    const select = node("select");
    skill.scenarios.forEach((scenario, index) => select.add(new Option(scenario.label, String(index))));
    control.append(select);

    const list = node("ol", undefined, "pack-timeline");
    const stageNotes = skill.stages.map((name, index) => {
      const item = node("li");
      const move = button((index + 1) + ". " + name, () => {
        pause();
        currentStep = index;
        update();
      });
      const detail = node("p");
      item.append(move, detail);
      list.append(item);
      return { move, detail };
    });

    const controls = node("div", undefined, "pack-transport");
    const previous = button("Previous", () => advance(-1));
    const next = button("Next step", () => advance(1));
    const reducedMotion = () => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
    const play = button("Play", () => {
      if (timer) {
        pause();
        return;
      }
      if (reducedMotion()) {
        if (currentStep === skill.stages.length - 1) {
          currentStep = 0;
          update();
        } else advance(1);
        return;
      }
      if (currentStep === skill.stages.length - 1) currentStep = 0;
      play.textContent = "Pause";
      update();
      timer = setInterval(() => {
        currentStep += 1;
        update();
        if (currentStep === skill.stages.length - 1) pause();
      }, 2200);
    });
    const reset = button("Reset", () => {
      pause();
      currentStep = 0;
      update();
    });
    controls.append(previous, next, play, reset);
    const announcement = node("p", undefined, "pack-sr");
    announcement.setAttribute("role", "status");
    if (!flowHost) root.append(node("h3", "Step through the example"));
    root.append(control, list, controls, announcement);

    function pause() {
      clearInterval(timer);
      timer = undefined;
      play.textContent = "Play";
    }

    function advance(delta) {
      pause();
      currentStep = Math.min(skill.stages.length - 1, Math.max(0, currentStep + delta));
      update();
    }

    function update() {
      const steps = skill.scenarios[currentCase].steps;
      stageNotes.forEach(({ move, detail }, i) => {
        if (i === currentStep) move.setAttribute("aria-current", "step");
        else move.removeAttribute("aria-current");
        detail.hidden = i > currentStep;
        detail.textContent = i > currentStep ? "" : steps[i];
      });
      previous.disabled = currentStep === 0;
      next.disabled = currentStep === skill.stages.length - 1;
      announcement.textContent = `Step ${currentStep + 1}. ${skill.stages[currentStep]}. ${steps[currentStep]}`;
      if (flowHost && typeof mountScaleStep === "function") mountScaleStep(flowHost, currentCase, currentStep);
    }

    select.addEventListener("change", () => {
      pause();
      currentCase = Number(select.value);
      currentStep = 0;
      update();
    });
    update();
    return () => {
      pause();
      flowHost?._stop?.();
    };
  }

  function numericInput(field, change) {
    const pair = node("label", field.label, "pack-control");
    let input;
    if (field.options) {
      input = node("select");
      field.options.forEach(([key, label]) => input.add(new Option(label, key)));
      input.value = field.value;
      input.addEventListener("change", () => change(input.value));
    } else if (typeof field.value === "boolean") {
      input = node("input");
      input.type = "checkbox";
      input.checked = field.value;
      input.addEventListener("change", () => change(input.checked));
    } else {
      input = node("input");
      input.type = "number";
      input.value = field.value;
      input.min = field.min;
      input.max = field.max;
      input.step = field.step || 1;
      input.addEventListener("input", () => {
        if (input.value !== "" && input.validity.valid) change(input.valueAsNumber);
      });
      input.addEventListener("change", () => {
        if (input.value === "" || !input.validity.valid) {
          const raw = input.value === "" ? field.value : input.valueAsNumber;
          const clamped = Math.min(field.max, Math.max(field.min, raw));
          const rounded = field.min + Math.round((clamped - field.min) / Number(input.step)) * Number(input.step);
          const accepted = Number(Math.min(field.max, Math.max(field.min, rounded)).toFixed(8));
          input.value = accepted;
          change(accepted);
        }
      });
    }
    pair.append(input);
    return pair;
  }

  function mountNumericLab(root, lab) {
    const panel = node("section", undefined, "pack-numeric");
    const values = Object.fromEntries(lab.fields.map(field => [field.key, field.value]));
    const inputs = node("div", undefined, "pack-fields");
    const output = node("div");
    const status = node("p", undefined, "pack-chart-status");
    status.setAttribute("aria-live", "polite");
    const chartId = "pack-chart-" + ++chartSequence;

    lab.fields.forEach(field => inputs.append(numericInput(field, value => {
      values[field.key] = value;
      update();
    })));

    function update() {
      const state = lab.measure(values);
      status.textContent = state.status || "";
      if (!state.chart) {
        output.replaceChildren();
        return;
      }
      const scale = Math.max(state.scale, ...state.bars.map(([, value]) => value || 0), 1e-12);
      const title = node("h4", state.chart);
      title.id = chartId;
      const bars = node("ul", undefined, "pack-bars");
      bars.setAttribute("aria-labelledby", chartId);
      state.bars.forEach(([label, value, emptyText, threshold]) => {
        const item = node("li");
        const empty = value === null || value === undefined;
        const suffix = state.unit ? " " + state.unit : "";
        const displayValue = empty ? (emptyText || "No result") : value + suffix;
        const info = node("div", undefined, "pack-bar-label");
        info.append(node("span", label), node("strong", displayValue));
        const track = node("div", undefined, "pack-bar-track");
        track.setAttribute("aria-hidden", "true");
        const fill = node("div", undefined, "pack-bar-fill");
        const percentage = amount => Math.max(0, Math.min(100, amount / scale * 100));
        fill.style.width = (empty ? 0 : percentage(value)) + "%";
        track.append(fill);
        if (typeof threshold === "number") {
          const tick = node("span", undefined, "pack-bar-threshold");
          tick.style.left = percentage(threshold) + "%";
          track.append(tick);
        }
        item.append(info, track);
        if (typeof threshold === "number") item.append(node("small", "Target " + threshold + suffix));
        bars.append(item);
      });

      const stats = node("dl", undefined, "pack-stats");
      state.stats.forEach(([label, value, unit]) => {
        const item = node("div");
        item.append(node("dt", label), node("dd", unit ? value + " " + unit : String(value)));
        stats.append(item);
      });
      output.replaceChildren(title, bars, stats);
    }

    panel.append(node("h3", lab.title), node("p", lab.description), inputs, output, status);
    root.append(panel);
    update();
  }

  function mount(root, skill, { showNumeric = true, stage = null } = {}) {
    root.classList.add("pack-workbench");
    root.replaceChildren();
    const intro = node("section", undefined, "pack-walkthrough");
    let flowHost = null;
    if (stage && skill.row === 5 && typeof mountScaleStep === "function") {
      const title = node("h3", "Step through the example", "pack-step-title");
      flowHost = node("div", undefined, "step-flow");
      stage.prepend(title, flowHost);
    }
    root.append(intro);
    const stop = mountWalkthrough(intro, skill, flowHost);
    if (showNumeric && labs[skill.row]) mountNumericLab(root, labs[skill.row]);
    return stop;
  }

  globalThis.SkillStudyPack = Object.freeze({ mount });
})();

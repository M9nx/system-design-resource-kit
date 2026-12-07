"use strict";

const PANEL_LANGUAGE = { Python: "python", JavaScript: "javascript", SQL: "sql" };
let editorLoader;
let helpSerial = 0;

function loadCodeEditor() {
  if (globalThis.mountCodeEditor) return Promise.resolve();
  editorLoader ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "./coding/editor.js";
    script.onload = () => (globalThis.mountCodeEditor ? resolve() : reject(new Error("missing editor")));
    script.onerror = () => reject(new Error("The code editor could not load."));
    document.head.append(script);
  });
  return editorLoader;
}

function starterFor(language, check) {
  if (!check) return "";
  if (language === "Python") return `${check.signature}\n    pass`;
  if (language === "SQL") return "-- Write your SQL here.\n";
  if (String(check.signature).startsWith("class ")) return `${check.signature} {\n    // Write your solution here.\n}\n`;
  return `${check.signature} {\n    // Write your solution here.\n}`;
}

function codingEditor(language, check, explanation) {
  const helpId = `coding-help-${helpSerial += 1}`;
  const config = encodeURIComponent(JSON.stringify({ language, check, explanation, helpId }));
  return `<form class="code-practice" data-coding-practice="${config}">
    <div class="code-editor">
      <div class="code-editor-toolbar">
        <span class="code-editor-label">Your code</span>
        <div class="code-editor-tools">
          <button class="button" type="button" data-code-copy>Copy code</button>
          <button class="button" type="button" data-code-paste>Paste</button>
        </div>
      </div>
      <div class="code-editor-mount" data-code-mount></div>
    </div>
    <p id="${helpId}" class="meta">${check ? "Tests run in your browser. A run that never finishes is stopped." : "Run this exercise in your local environment."}</p>
    <p class="meta code-clipboard-status" data-code-clipboard role="status"></p>
    ${check ? `<div class="controls">
      <button class="button primary" type="submit" disabled>Run tests</button>
      <p class="feedback" data-code-status role="status"></p>
    </div>
    <ul class="code-practice-results" hidden></ul>
    <details class="details" hidden data-code-output>
      <summary>Printed output</summary>
      <pre></pre>
    </details>` : ""}
  </form>`;
}

function codingSolutionTools() {
  return `<div class="controls">
    <button class="button" type="button" data-copy-solution>Copy solution</button>
    <span class="meta" data-solution-status role="status"></span>
  </div>`;
}

function addCodingWalkthrough(solution, explanation) {
  if (!explanation?.length) return;
  const codeBlock = solution.parentElement;
  const lines = solution.textContent.split("\n");
  const displayLines = document.createDocumentFragment();
  const heading = document.createElement("h3");
  const list = document.createElement("ol");
  heading.textContent = "Line-by-line explanation";
  list.className = "code-walkthrough";

  lines.forEach((line, index) => {
    const codeLine = document.createElement("span");
    codeLine.textContent = line;
    if (index > 0) displayLines.append("\n");
    displayLines.append(codeLine);
    if (explanation[index]) {
      const item = document.createElement("li");
      item.value = index + 1;
      item.textContent = explanation[index];
      list.append(item);
    }
  });

  codeBlock.classList.add("code-solution");
  solution.replaceChildren(displayLines);
  codeBlock.after(heading, list);
}

function connectCodingPractice(root) {
  const form = root.querySelector("[data-coding-practice]");
  if (!form) return () => {};
  const { language, check, explanation, helpId } = JSON.parse(decodeURIComponent(form.dataset.codingPractice));
  const section = form.closest("section");
  const solution = section.querySelector("[data-code-solution]");
  addCodingWalkthrough(solution, explanation);
  const clipStatus = form.querySelector("[data-code-clipboard]");
  const paste = form.querySelector("[data-code-paste]");
  const mount = form.querySelector("[data-code-mount]");
  const starter = starterFor(language, check);
  let editor;
  let stopTests = () => {};
  let cancelled = false;
  let onEditorChange = () => { clipStatus.textContent = ""; };

  async function copyText(text, label, feedback, selectText) {
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = `${label} copied.`;
    } catch {
      selectText();
      feedback.textContent = "Text selected. Use your device’s Copy command.";
    }
  }

  form.querySelector("[data-code-copy]").addEventListener("click", () => {
    if (!editor) return;
    copyText(editor.getValue(), "Code", clipStatus, () => editor.selectAll());
  });
  section.querySelector("[data-copy-solution]").addEventListener("click", () => {
    copyText(solution.textContent, "Solution", section.querySelector("[data-solution-status]"), () => {
      const selection = getSelection();
      const range = document.createRange();
      range.selectNodeContents(solution);
      selection.removeAllRanges();
      selection.addRange(range);
    });
  });
  paste.addEventListener("click", async () => {
    if (!editor) return;
    try {
      const text = await navigator.clipboard.readText();
      if (!form.isConnected) return;
      if (!text) {
        clipStatus.textContent = "Your clipboard is empty.";
        return;
      }
      const replaceStarter = editor.getValue() === starter;
      if (replaceStarter) editor.setValue("");
      const truncated = editor.insert(text);
      editor.focus();
      clipStatus.textContent = truncated ? "Pasted up to the editor’s character limit." : "Code pasted.";
    } catch {
      editor.focus();
      clipStatus.textContent = "Use your device’s Paste command in the editor.";
    }
  });

  loadCodeEditor().then(() => {
    if (cancelled || !form.isConnected) return;
    editor = mountCodeEditor(mount, {
      language: PANEL_LANGUAGE[language] || "javascript",
      value: starter,
      describedBy: helpId,
      onChange() { onEditorChange(); }
    });
    if (check) {
      stopTests = connectCodingTests(form, language, check, editor, paste, reset => {
        onEditorChange = () => {
          clipStatus.textContent = "";
          reset();
        };
      });
    }
    else form.addEventListener("submit", event => event.preventDefault());
  }).catch(() => {
    const status = form.querySelector("[data-code-status]");
    if (!status) return;
    status.dataset.result = "retry";
    status.textContent = "The code editor could not load. Reload the page and try again.";
  });

  return () => {
    cancelled = true;
    stopTests();
    editor?.destroy();
  };
}

function runnerRequest(language, check, code) {
  return {
    language: PANEL_LANGUAGE[language],
    code,
    signature: check.signature,
    timeoutMs: globalThis.RUNNER_TIMEOUT_MS,
    tests: check.tests.map((test, index) => ({
      name: test.name || test[2] || `Test ${index + 1}`,
      check: test.check || test[0],
      expected: test.expected || test[1]
    }))
  };
}

function connectCodingTests(form, language, check, editor, paste, watchEdits) {
  const button = form.querySelector("[type=submit]");
  const status = form.querySelector("[data-code-status]");
  const results = form.querySelector("ul");
  const output = form.querySelector("[data-code-output]");
  const printedOutput = output.querySelector("pre");
  let active;
  button.disabled = false;

  function resetFeedback() {
    status.textContent = "";
    delete status.dataset.result;
    delete status.dataset.runStatus;
    delete status.dataset.errorType;
    delete status.dataset.runMs;
    results.hidden = true;
    results.replaceChildren();
    output.hidden = true;
    output.open = false;
    printedOutput.textContent = "";
  }

  function release(run) {
    if (active !== run) return;
    active = undefined;
    button.disabled = false;
    paste.disabled = false;
    editor.setReadOnly(false);
  }

  function showResult(run, result) {
    if (active !== run || !form.isConnected) return;
    release(run);
    if (!result || result.status === "killed") return;
    status.dataset.runStatus = result.status;
    status.dataset.errorType = result.errorType || "";
    status.dataset.runMs = String(result.durationMs ?? "");
    if (result.stdout) {
      printedOutput.textContent = result.stdout;
      output.hidden = false;
    }
    const cases = Array.isArray(result.tests) ? result.tests : [];
    const graded = result.status === "ok" && cases.length === check.tests.length &&
      cases.every(entry => entry && typeof entry.passed === "boolean");
    if (!graded) {
      status.dataset.result = "retry";
      if (result.status === "timeout") {
        status.textContent = result.stderr;
      } else {
        const label = result.errorType || "Error";
        const detail = result.stderr || "The runner returned an incomplete result. Try again.";
        status.textContent = detail.startsWith(label) ? detail : `${label}: ${detail}`;
      }
      return;
    }
    const passed = cases.filter(entry => entry.passed).length;
    status.dataset.result = passed === cases.length ? "correct" : "retry";
    status.textContent = `${passed} of ${cases.length} tests passed.`;
    if (typeof reportLabCount === "function") reportLabCount(passed === cases.length);
    results.replaceChildren(...cases.map((entry, index) => {
      const spec = check.tests[index];
      const item = document.createElement("li");
      const title = document.createElement("strong");
      const call = document.createElement("code");
      const detail = document.createElement("p");
      title.textContent = `${entry.passed ? "Pass" : "Fail"} · ${entry.name || spec[2] || `Test ${index + 1}`}`;
      call.textContent = spec.check || spec[0];
      detail.textContent = entry.message || "No result message.";
      item.dataset.result = entry.passed ? "pass" : "fail";
      item.append(title, call, detail);
      return item;
    }));
    results.hidden = false;
  }

  watchEdits(resetFeedback);

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (active) return;
    resetFeedback();
    const request = runnerRequest(language, check, editor.getValue());
    if (!request.language || !globalThis.RUNNER_LANGUAGES?.includes(request.language)) {
      status.dataset.result = "retry";
      status.dataset.errorType = "RunnerError";
      status.textContent = "RunnerError: This exercise is not on the shared runner yet.";
      return;
    }
    status.textContent = "Running tests…";
    button.disabled = true;
    paste.disabled = true;
    editor.setReadOnly(true);
    const run = runCode(request);
    active = run;
    run.result.then(result => showResult(run, result)).catch(() => {
      showResult(run, { status: "error", errorType: "RunnerError", stderr: "The code runner could not start. Reload the page and try again.", tests: [] });
    });
  });

  return () => {
    const run = active;
    active = undefined;
    run?.cancel();
    button.disabled = false;
    paste.disabled = false;
    editor.setReadOnly(false);
  };
}

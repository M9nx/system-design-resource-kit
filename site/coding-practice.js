"use strict";

function codingEditor(language, check, explanation) {
  const config = encodeURIComponent(JSON.stringify({ language, check, explanation }));
  return `<form class="code-practice" data-coding-practice="${config}">
    <div class="code-editor">
      <div class="code-editor-toolbar">
        <label for="hand-coding-editor">Your code</label>
        <div class="code-editor-tools">
          <button class="button" type="button" data-code-copy>Copy code</button>
          <button class="button" type="button" data-code-paste>Paste</button>
        </div>
      </div>
      <div class="code-editor-body">
        <div class="code-editor-gutter" aria-hidden="true"><div>1</div></div>
        <textarea id="hand-coding-editor" name="code" rows="7" maxlength="8000" wrap="off"
          aria-describedby="hand-coding-help" spellcheck="false" autocorrect="off" autocapitalize="off" required></textarea>
      </div>
    </div>
    <p id="hand-coding-help" class="meta">${check ? "Tests run in your browser." : "Run this exercise in your local environment."}</p>
    <p class="meta code-clipboard-status" data-code-clipboard role="status"></p>
    ${check ? `<div class="controls">
      <button class="button primary" type="submit">Run tests</button>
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
  const { language, check, explanation } = JSON.parse(decodeURIComponent(form.dataset.codingPractice));
  const section = form.closest("section");
  const solution = section.querySelector("[data-code-solution]");
  addCodingWalkthrough(solution, explanation);
  const editor = form.elements.code;
  const gutter = form.querySelector(".code-editor-gutter > div");
  const clipStatus = form.querySelector("[data-code-clipboard]");
  const paste = form.querySelector("[data-code-paste]");
  const starter = check ? language === "Python"
    ? `${check.signature}\n    pass`
    : `${check.signature} {\n    // Write your solution here.\n}` : "";
  editor.value = starter;
  let lineCount = 0;

  function syncScroll() {
    gutter.style.transform = `translateY(-${editor.scrollTop}px)`;
  }

  function syncLines() {
    const count = editor.value.split("\n").length;
    if (count !== lineCount) {
      gutter.textContent = Array.from({ length: count }, (_, index) => index + 1).join("\n");
      lineCount = count;
    }
    syncScroll();
  }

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
    copyText(editor.value, "Code", clipStatus, () => { editor.focus(); editor.select(); });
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
    try {
      const text = await navigator.clipboard.readText();
      if (!form.isConnected || editor.readOnly) return;
      if (!text) {
        clipStatus.textContent = "Your clipboard is empty.";
        return;
      }
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      const replaceStarter = start === end && editor.value === starter;
      const from = replaceStarter ? 0 : start;
      const to = replaceStarter ? editor.value.length : end;
      const room = editor.maxLength - (editor.value.length - (to - from));
      editor.setRangeText(text.slice(0, room), from, to, "end");
      editor.focus();
      editor.dispatchEvent(new Event("input", { bubbles: true }));
      clipStatus.textContent = text.length > room ? "Pasted up to the editor’s character limit." : "Code pasted.";
    } catch {
      editor.focus();
      clipStatus.textContent = "Use your device’s Paste command in the editor.";
    }
  });
  editor.addEventListener("scroll", syncScroll);
  editor.addEventListener("input", () => {
    syncLines();
    clipStatus.textContent = "";
  });
  syncLines();

  if (check) return connectCodingTests(form, language, check, editor, paste);
  form.addEventListener("submit", event => event.preventDefault());
  return () => {};
}

function connectCodingTests(form, language, check, editor, paste) {
  const button = form.querySelector("[type=submit]");
  const status = form.querySelector("[data-code-status]");
  const results = form.querySelector("ul");
  const output = form.querySelector("[data-code-output]");
  const printedOutput = output.querySelector("pre");
  let disposeRunner;
  let timeout;

  function stop() {
    clearTimeout(timeout);
    disposeRunner?.();
    disposeRunner = undefined;
    button.disabled = false;
    paste.disabled = false;
    editor.readOnly = false;
  }

  function resetFeedback() {
    status.textContent = "";
    delete status.dataset.result;
    results.hidden = true;
    results.replaceChildren();
    output.hidden = true;
    output.open = false;
    printedOutput.textContent = "";
  }

  function showFeedback(message) {
    stop();
    const { results: cases, error, output: printed } = message ?? {};
    if (typeof printed === "string" && printed) {
      printedOutput.textContent = printed;
      output.hidden = false;
    }
    const validCases = Array.isArray(cases) && cases.length === check.tests.length &&
      cases.every(result => result && typeof result.passed === "boolean");
    if (error || !validCases) {
      status.dataset.result = "retry";
      status.textContent = error || "The runner returned an incomplete result. Try again.";
      return;
    }
    const passed = cases.filter(result => result.passed).length;
    status.dataset.result = passed === cases.length ? "correct" : "retry";
    status.textContent = `${passed} of ${cases.length} tests passed.`;
    if (typeof reportLabCount === "function") reportLabCount(passed === cases.length);
    results.replaceChildren(...cases.map((result, index) => {
      const [expression, expected, name] = check.tests[index];
      const item = document.createElement("li");
      const title = document.createElement("strong");
      const call = document.createElement("code");
      const detail = document.createElement("p");
      title.textContent = `${result.passed ? "Pass" : "Fail"} · ${name || `Test ${index + 1}`}`;
      call.textContent = expression;
      detail.textContent = result.error
        ? `Expected ${expected}. ${result.error}`
        : `Expected ${expected}. Returned ${result.actual}.`;
      item.dataset.result = result.passed ? "pass" : "fail";
      item.append(title, call, detail);
      return item;
    }));
    results.hidden = false;
  }

  editor.addEventListener("input", resetFeedback);
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (disposeRunner) return;
    resetFeedback();
    status.textContent = "Running tests…";
    button.disabled = true;
    paste.disabled = true;
    editor.readOnly = true;

    const unavailable = () => showFeedback({ error: "The code runner could not start. Reload the page and try again." });
    const payload = { source: editor.value, signature: check.signature, tests: check.tests };
    try {
      if (language === "Python") {
        const worker = new Worker("./coding/run-python.js");
        disposeRunner = () => worker.terminate();
        worker.onmessage = event => showFeedback(event.data);
        worker.onerror = event => { event.preventDefault(); unavailable(); };
        worker.postMessage(payload);
      } else {
        disposeRunner = startJavaScriptTests(payload, showFeedback);
      }
      timeout = setTimeout(() => {
        showFeedback({ error: "The run timed out. Check for an unfinished loop and try again." });
      }, 6000);
    } catch {
      unavailable();
    }
  });
  return stop;
}

function startJavaScriptTests(payload, onResult) {
  const sandbox = document.createElement("iframe");
  sandbox.hidden = true;
  sandbox.title = "JavaScript exercise runner";
  sandbox.setAttribute("sandbox", "allow-scripts");
  // A blob worker inherits the opaque origin and network restrictions of this frame.
  sandbox.srcdoc = `<!doctype html>
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:">
    <script>
      addEventListener("message", event => {
        if (event.source !== parent) return;
        const { script, payload } = event.data;
        const url = URL.createObjectURL(new Blob([script], { type: "text/javascript" }));
        const worker = new Worker(url);
        worker.onmessage = event => {
          parent.postMessage(event.data, "*");
          worker.terminate();
          URL.revokeObjectURL(url);
        };
        worker.onerror = () => parent.postMessage({ error: "The JavaScript runner could not start." }, "*");
        worker.postMessage(payload);
      }, { once: true });
    </script>`;
  const receive = event => {
    if (event.source === sandbox.contentWindow && event.origin === "null") onResult(event.data);
  };
  window.addEventListener("message", receive);
  sandbox.addEventListener("load", () => {
    sandbox.contentWindow.postMessage({ script: `(${javaScriptTestWorker.toString()})();`, payload }, "*");
  }, { once: true });
  document.body.append(sandbox);
  return () => {
    window.removeEventListener("message", receive);
    sandbox.remove();
  };
}

function javaScriptTestWorker() {
  const sendResult = self.postMessage.bind(self);
  self.onmessage = ({ data: { source, tests } }) => {
    let output = "";
    const print = (...values) => {
      if (output.length < 2000) output += (values.map(String).join(" ") + "\n").slice(0, 2000 - output.length);
    };
    const errorText = error => String(error).slice(0, 500);
    try {
      const expressions = tests.map(([expression, expected]) => `() => [(${expression}), (${expected})]`);
      const load = new Function("console", `"use strict";\n${source}\nreturn [${expressions.join(",")}];`);
      const checks = load({ log: print, info: print, warn: print, error: print, assert: (value, ...message) => {
        if (!value) print("Assertion failed.", ...message);
      } });
      const results = checks.map(check => {
        try {
          const [actual, expected] = check();
          return { passed: actual === expected, actual: String(JSON.stringify(actual) ?? actual).slice(0, 150) };
        } catch (error) {
          return { passed: false, error: errorText(error) };
        }
      });
      sendResult({ results, output });
    } catch (error) {
      sendResult({ error: errorText(error), output });
    }
  };
}

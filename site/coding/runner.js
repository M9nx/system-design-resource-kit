"use strict";

// Stable runner contract: docs/coding/runner.md
// R3 wave 1 (skills 21, 23, 24) should call runCode and should not add another executor.

const RUNNER_LANGUAGES = ["javascript", "python", "sql"];
const DEFAULT_TIMEOUT_MS = 3000;
const MAX_TIMEOUT_MS = 10000;
const TIMEOUT_MESSAGE = "The run timed out. An infinite loop was stopped. You can edit the code and run tests again.";
const WORKERS = {
  python: "./coding/run-python.js",
  sql: "./coding/run-sql.js"
};
const WORKER_OPTIONS = {
  python: { type: "module" }
};
const workerPool = new Map();

function runnerNow() {
  return typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
}

function emptyResult(overrides) {
  return {
    status: "error",
    stdout: "",
    stderr: "",
    tests: [],
    errorType: "Error",
    durationMs: 0,
    ...overrides
  };
}

function errorTypeFrom(text) {
  const match = String(text).match(/[A-Za-z_][A-Za-z0-9_]*(?:Error|Exception)/);
  return match ? match[0] : "Error";
}

function timeoutMsFor(request) {
  const requested = Number(request && request.timeoutMs);
  if (!Number.isFinite(requested) || requested <= 0) return DEFAULT_TIMEOUT_MS;
  return Math.min(requested, MAX_TIMEOUT_MS);
}

function legacyTests(data, request) {
  const cases = Array.isArray(data?.results) ? data.results : [];
  const specs = Array.isArray(request.tests) ? request.tests : [];
  return cases.map((entry, index) => {
    const spec = specs[index] || {};
    const expected = spec.expected ?? "";
    const name = spec.name || `Test ${index + 1}`;
    const message = entry?.error
      ? `Expected ${expected}. ${entry.error}`
      : `Expected ${expected}. Returned ${entry?.actual}.`;
    return { name, passed: Boolean(entry?.passed), message };
  });
}

function normalizeWorkerData(data, request) {
  if (data && (data.status === "ok" || data.status === "error" || data.status === "timeout" || data.status === "killed")) {
    return data;
  }
  const stdout = typeof data?.output === "string" ? data.output : "";
  const error = typeof data?.error === "string" ? data.error : "";
  if (error && !Array.isArray(data?.results)) {
    if (/time limit|timed out|infinite loop/i.test(error)) {
      return { status: "timeout", errorType: "Timeout", stderr: TIMEOUT_MESSAGE, stdout, tests: [] };
    }
    return { status: "error", errorType: errorTypeFrom(error), stderr: error, stdout, tests: [] };
  }
  const tests = legacyTests(data, request);
  if (tests.some(entry => /time limit|timed out|infinite loop/i.test(entry.message || ""))) {
    return { status: "timeout", errorType: "Timeout", stderr: TIMEOUT_MESSAGE, stdout, tests: [] };
  }
  return { status: "ok", errorType: "", stderr: "", stdout, tests };
}

function createRun(timeoutMs, start) {
  let finished = false;
  let cleanup = () => {};
  let timer;
  let settle;
  const result = new Promise(resolve => { settle = resolve; });
  const started = runnerNow();
  function finish(value) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    const fatal = !value || value.status === "timeout" || value.status === "killed" || value.errorType === "RunnerError";
    const stop = cleanup;
    cleanup = () => {};
    stop(fatal);
    settle(emptyResult({ ...value, durationMs: Math.round(runnerNow() - started) }));
  }
  function arm() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      finish({ status: "timeout", errorType: "Timeout", stderr: TIMEOUT_MESSAGE, stdout: "", tests: [] });
    }, timeoutMs);
  }
  try {
    cleanup = start(finish, arm) || (() => {});
  } catch {
    finish({ status: "error", errorType: "RunnerError", stderr: "The code runner could not start. Reload the page and try again.", tests: [] });
  }
  return {
    result,
    cancel() {
      finish({ status: "killed", errorType: "Killed", stderr: "", tests: [] });
    }
  };
}

function runJavaScript(request, timeoutMs) {
  return createRun(timeoutMs, (finish, arm) => {
    arm();
    const jobId = `js-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const iframe = document.createElement("iframe");
    iframe.hidden = true;
    iframe.title = "JavaScript exercise sandbox";
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.src = "./coding/js-sandbox.html";
    const onMessage = event => {
      if (event.source !== iframe.contentWindow || event.origin !== "null") return;
      if (!event.data || event.data.jobId !== jobId) return;
      finish(event.data.result || { status: "error", errorType: "RunnerError", stderr: "The runner returned an incomplete result.", tests: [] });
    };
    window.addEventListener("message", onMessage);
    iframe.addEventListener("load", () => {
      iframe.contentWindow?.postMessage({ jobId, request }, "*");
    }, { once: true });
    document.body.append(iframe);
    return () => {
      window.removeEventListener("message", onMessage);
      iframe.remove();
    };
  });
}

function workerPayload(request) {
  const tests = Array.isArray(request.tests) ? request.tests : [];
  return {
    type: "run",
    request,
    source: request.code,
    signature: request.signature,
    tests: tests.map(test => [test.check, test.expected, test.name])
  };
}

function runTrustedWorker(url, request, timeoutMs) {
  return createRun(timeoutMs, (finish, arm) => {
    let entry = workerPool.get(url);
    if (!entry) {
      const worker = new Worker(url, WORKER_OPTIONS[request.language] || {});
      let markReady;
      const ready = new Promise(resolve => { markReady = resolve; });
      const onReady = event => {
        if (event.data?.type !== "ready") return;
        worker.removeEventListener("message", onReady);
        markReady();
      };
      worker.addEventListener("message", onReady);
      entry = { worker, ready };
      workerPool.set(url, entry);
    }
    let listening = false;
    let cancelled = false;
    const onMessage = event => {
      if (event.data?.type === "ready") return;
      finish(normalizeWorkerData(event.data, request));
    };
    const onError = event => {
      event.preventDefault();
      finish({ status: "error", errorType: "RunnerError", stderr: "The code runner could not start. Reload the page and try again.", tests: [] });
    };
    const bootTimer = setTimeout(() => {
      finish({ status: "error", errorType: "RunnerError", stderr: "The code runner could not start. Reload the page and try again.", tests: [] });
    }, 20000);
    entry.ready.then(() => {
      clearTimeout(bootTimer);
      if (cancelled) return;
      entry.worker.addEventListener("message", onMessage);
      entry.worker.addEventListener("error", onError);
      listening = true;
      entry.worker.postMessage(workerPayload(request));
      arm();
    });
    return fatal => {
      cancelled = true;
      clearTimeout(bootTimer);
      if (listening) {
        entry.worker.removeEventListener("message", onMessage);
        entry.worker.removeEventListener("error", onError);
      }
      if (!fatal) return;
      entry.worker.terminate();
      if (workerPool.get(url)?.worker === entry.worker) workerPool.delete(url);
    };
  });
}

function runCode(request) {
  const language = request && request.language;
  const timeoutMs = timeoutMsFor(request);
  if (!RUNNER_LANGUAGES.includes(language)) {
    return {
      result: Promise.resolve(emptyResult({
        status: "error",
        errorType: "RunnerError",
        stderr: `The ${language || "requested"} runner is not available on this page.`
      })),
      cancel() {}
    };
  }
  if (language === "javascript") return runJavaScript(request, timeoutMs);
  return runTrustedWorker(WORKERS[language], request, timeoutMs);
}

globalThis.RUNNER_LANGUAGES = RUNNER_LANGUAGES;
globalThis.RUNNER_TIMEOUT_MS = DEFAULT_TIMEOUT_MS;
globalThis.runCode = runCode;

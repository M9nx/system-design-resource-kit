// Frozen pre-R2 inventory. QA R2-1 fails if any of these 21 checks disappears
// or stops dispatching through runCode. New checks (SQL, rewritten Java, R3
// skills 21, 23, and 24) are extra and must use a language in RUNNER_LANGUAGES.

export const baselineCodingChecks = [
  { id: "skill:5", language: "python", signature: "def path_capacity(healthy_servers, per_server, db_limit):", path: "/#skills/5" },
  { id: "skill:6", language: "python", signature: "def finish_times(jobs, workers, service_ms):", path: "/#skills/6" },
  { id: "skill:7", language: "python", signature: "def success_percentage(good, total):", path: "/#skills/7" },
  { id: "skill:8", language: "javascript", signature: "function coordinatedWrite(split, roundTripMs)", path: "/#skills/8" },
  { id: "skill:9", language: "javascript", signature: "function mayShowReply(parentVisible, replyArrived)", path: "/#skills/9" },
  { id: "skill:10", language: "python", signature: "def average_rps(users_per_day, calls_per_user):", path: "/#skills/10" },
  { id: "skill:11", language: "python", signature: "def passes_target(good, eligible, target_percent):", path: "/#skills/11" },
  { id: "skill:12", language: "javascript", signature: "function canServe(paths, failed)", path: "/#skills/12" },
  { id: "skill:13", language: "python", signature: "def is_hit(now_seconds, expires_at):", path: "/#skills/13" },
  { id: "skill:14", language: "python", signature: "def is_fresh(cached_at, now, ttl):", path: "/#skills/14" },
  { id: "skill:15", language: "javascript", signature: "function firstByte(rtt, serverMs, reused)", path: "/#skills/15" },
  { id: "skill:16", language: "python", signature: "def prefix_length(received):", path: "/#skills/16" },
  { id: "skill:17", language: "python", signature: "def poll_end(start, timeout, next_event):", path: "/#skills/17" },
  { id: "skill:18", language: "python", signature: "def varint_bytes(value):", path: "/#skills/18" },
  { id: "skill:19", language: "javascript", signature: "function countMisses(requests, gap, ttl)", path: "/#skills/19" },
  { id: "skill:20", language: "javascript", signature: "function upstream(path)", path: "/#skills/20" },
  { id: "workshop:0", language: "python", signature: "def find_book(book_id, books):", path: "/#workshops/traffic-and-storage-calculator" },
  { id: "workshop:2", language: "javascript", signature: "function countUnique(ids)", path: "/#workshops/retry-and-deduplication-lab" },
  { id: "workshop:3", language: "python", signature: "def encode62(n):", path: "/#workshops/case-workshop" },
  { id: "workshop:4", language: "javascript", signature: "function retryDelay(step)", path: "/#workshops/error-budget-calculator" },
  { id: "request-lab", language: "python", signature: "def get_status(path, pages):", path: "/request-lab.html" }
];

// R3 wave 1 landed on main while R2 was in review. These are not part of the
// frozen pre-R2 21, and they must still grade through runCode.
export const r3Wave1CodingChecks = [
  { id: "skill:21", language: "javascript", signature: "function inventoryUnserved(apiRequests, callsEach, copies, perCopy)", path: "/#skills/21" },
  { id: "skill:23", language: "javascript", signature: "function ordersPool(layer, orders, images)", path: "/#skills/23" },
  { id: "skill:24", language: "javascript", signature: "function inRotation(failures, failureLimit, successes, successLimit)", path: "/#skills/24" }
];

export function assertRunnerSources({ indexHtml, requestLabHtml, practiceSource, runnerSource }) {
  const errors = [];
  const fail = (message) => errors.push(message);
  if (!indexHtml.includes("./coding/runner.js")) fail("index.html does not load the shared runner");
  if (!requestLabHtml.includes("./coding/runner.js")) fail("request-lab.html does not load the shared runner");
  if (indexHtml.indexOf("./coding/runner.js") > indexHtml.indexOf("./coding-practice.js")) {
    fail("runner.js must load before coding-practice.js");
  }
  if (!practiceSource.includes("runCode(")) fail("coding practice does not call runCode");
  if (practiceSource.includes("new Worker(") || practiceSource.includes("new Function(") || practiceSource.includes("startJavaScriptTests")) {
    fail("coding practice still starts its own JavaScript or Python executor");
  }
  if (!runnerSource.includes("function runCode(")) fail("runner.js does not define runCode");
  if (!runnerSource.includes('new Worker("./coding/run-python.js")') && !runnerSource.includes('python: "./coding/run-python.js"')) {
    fail("Python checks are not dispatched to the Python worker");
  }
  if (!runnerSource.includes("./coding/js-sandbox.html")) fail("JavaScript checks are not dispatched to the sandbox");
  if (baselineCodingChecks.length !== 21) fail("The pre-R2 baseline must list 21 coding checks");
  const python = baselineCodingChecks.filter(item => item.language === "python" && item.id !== "request-lab");
  const javascript = baselineCodingChecks.filter(item => item.language === "javascript");
  if (python.length !== 12 || javascript.length !== 8) {
    fail(`Expected 12 Python and 8 JavaScript baseline checks, found ${python.length} and ${javascript.length}`);
  }
  if (!baselineCodingChecks.some(item => item.id === "request-lab" && item.language === "python")) {
    fail("The request lab Python check is missing from the baseline");
  }
  if (errors.length) throw new Error(errors.join("\n"));
}

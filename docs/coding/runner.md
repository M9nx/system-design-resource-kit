# Shared code runner

Coding checks call one browser runner. The page does not send code, answers, or progress to a server. Skills 21, 23, and 24 are JavaScript checks on this contract: `inventoryUnserved`, `ordersPool`, and `inRotation`. Add later checks the same way. Do not change `system-design-study-progress-v1`.

## Call

`runCode(request)` returns `{ result: Promise<RunResult>, cancel() }`.

```js
runCode({
  language: "javascript", // "python" or "sql" once that runtime is registered
  code: "function retryDelay(step) {\n  return Math.min(800, 100 * 2 ** step);\n}\n",
  signature: "function retryDelay(step)",
  timeoutMs: 3000,
  tests: [
    { name: "First try", check: "retryDelay(0)", expected: "100" },
    { name: "Cap", check: "retryDelay(9)", expected: "800" }
  ]
});
```

`check` and `expected` are expressions in that language. `signature` is the declaration the lesson asked for. Python uses it to find the function. JavaScript tests call the function from `check`. `timeoutMs` defaults to 3000 and is capped at 10000. `cancel()` stops the run without grading it (`status: "killed"`).

Languages the page can run are listed on `RUNNER_LANGUAGES`. A check whose language is missing there does not get a passing grade.

## Result

```js
{
  status: "ok", // "error" | "timeout" | "killed"
  stdout: "",
  stderr: "",
  durationMs: 12,
  errorType: "", // SyntaxError, TypeError, Timeout, RunnerError, SQLITE_CONSTRAINT, ...
  tests: [{ name: "First try", passed: true, message: "Expected 100. Returned 100." }]
}
```

`status: "ok"` means the run finished. Individual tests can still fail. `timeout` means the runner killed the worker or sandbox and the page can run again. `error` means the program did not produce a full set of test results; `errorType` is the name to show.

The practice UI copies `status` to `data-run-status`, `errorType` to `data-error-type`, and `durationMs` to `data-run-ms` on `[data-code-status]`. Those fields stay in the browser.

## Add a JavaScript check

1. Add `skillCodingChecks[row] = { language: "javascript", signature: "function name(...)", tests: [["name(...)", "expectedExpr", "Case name"]] }`.
2. Point the lesson panel at that object. The chip language must be `JavaScript`.
3. Keep the solution line-by-line explanation aligned with the solution source.
4. Do not start a `Worker`, `new Function`, or another iframe from the lesson. `coding-practice.js` is the only caller of `runCode`.

For skills 21, 23, and 24, follow that list. Tuple tests are normalized to `{ name, check, expected }` before they reach the runner. Prefer the object form for new SQL checks (`check` is a statement or the marker `constraint`).

## Runtimes

| Language | Where it runs | Loaded |
| --- | --- | --- |
| `javascript` | Sandboxed iframe (`coding/js-sandbox.html`, `allow-scripts` only) plus a blob worker | With the runner, on a run |
| `python` | Module worker `coding/run-python.js` using self-hosted Pyodide 314.0.8 | Only when a Python exercise runs |
| `sql` | `coding/run-sql.js` worker using self-hosted sql.js 1.17.0 | On a SQL run |

JavaScript learner code is not evaluated on the page. The sandbox origin is opaque, so it cannot read the page DOM or `localStorage`. Python and SQL workers are terminated when the timeout fires. There is no hosted execution service.

import { loadPyodide } from "./vendor/pyodide/pyodide.mjs";

// Pyodide 314.0.8 (MPL-2.0). Classic workers are rejected by this release,
// so the runner starts this file with { type: "module" }.
const indexURL = new URL("./vendor/pyodide/", import.meta.url).href;
let ready;

function boot() {
  ready ??= loadPyodide({
    indexURL,
    packageBaseUrl: indexURL,
    packages: [],
    stdin: () => "",
    stdout: () => {},
    stderr: () => {}
  });
  return ready;
}

const harness = `
import io, json, sys
buffer = io.StringIO()
previous = sys.stdout
sys.stdout = buffer
namespace = {"__name__": "exercise"}
status = "ok"
error_type = ""
stderr = ""
results = []
tests = json.loads(USER_TESTS)
try:
    exec(USER_CODE, namespace)
except BaseException as error:
    status = "error"
    error_type = type(error).__name__
    stderr = f"{error_type}: {error}"
else:
    def same(actual, expected):
        if isinstance(actual, bool) or isinstance(expected, bool):
            if isinstance(actual, bool) != isinstance(expected, bool):
                return False
        return actual == expected
    def shown(value):
        try:
            return repr(value)[:150]
        except Exception:
            return "<unprintable>"
    for index, test in enumerate(tests):
        name = test.get("name") or f"Test {index + 1}"
        expected_src = test.get("expected", "")
        try:
            actual = eval(test["check"], namespace)
            expected = eval(expected_src, namespace)
            passed = bool(same(actual, expected))
            message = f"Expected {expected_src}. Returned {shown(actual)}."
        except BaseException as error:
            passed = False
            message = f"Expected {expected_src}. {type(error).__name__}: {error}"
        results.append({"name": name, "passed": passed, "message": message[:500]})
sys.stdout = previous
json.dumps({
    "status": status,
    "stdout": buffer.getvalue()[:2000],
    "stderr": stderr[:500],
    "errorType": error_type,
    "tests": results
})
`;

boot().then(() => self.postMessage({ type: "ready" })).catch(error => {
  self.postMessage({ status: "error", errorType: "RunnerError", stderr: String(error?.message || error).slice(0, 500), stdout: "", tests: [] });
});

self.onmessage = async event => {
  const request = event.data?.request || {};
  const tests = Array.isArray(request.tests) ? request.tests : [];
  try {
    const pyodide = await boot();
    pyodide.globals.set("USER_CODE", typeof request.code === "string" ? request.code : "");
    pyodide.globals.set("USER_TESTS", JSON.stringify(tests.map((test, index) => ({
      name: test.name || `Test ${index + 1}`,
      check: String(test.check),
      expected: String(test.expected)
    }))));
    const encoded = pyodide.runPython(harness);
    const result = JSON.parse(String(encoded));
    if (typeof encoded?.destroy === "function") encoded.destroy();
    self.postMessage(result);
  } catch (error) {
    self.postMessage({
      status: "error",
      stdout: "",
      stderr: String(error?.message || error).slice(0, 500),
      errorType: error?.name || "Error",
      tests: []
    });
  }
};

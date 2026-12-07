"use strict";

// sql.js 1.17.0 (MIT). Files are copied from node_modules by scripts/vendor-runners.mjs.
importScripts("./vendor/sql/sql-wasm.js");

let ready;

function boot() {
  ready ??= initSqlJs({
    locateFile: () => new URL("./vendor/sql/sql-wasm.wasm", self.location).toString()
  });
  return ready;
}

function errorType(error) {
  return error && typeof error.code === "string" && error.code ? error.code : "Error";
}

function isConstraint(error) {
  return typeof error?.code === "string" && error.code.startsWith("SQLITE_CONSTRAINT");
}

function formatRows(result) {
  const table = Array.isArray(result) ? result[0] : undefined;
  if (!table || !Array.isArray(table.values)) return "";
  return table.values.map(row => row.map(value => (value == null ? "" : String(value))).join("|")).join("\n");
}

boot().then(() => self.postMessage({ type: "ready" })).catch(error => {
  self.postMessage({ status: "error", errorType: "RunnerError", stderr: String(error?.message || error).slice(0, 500), stdout: "", tests: [] });
});

self.onmessage = async event => {
  const request = event.data?.request || {};
  const code = typeof request.code === "string" ? request.code : "";
  const tests = Array.isArray(request.tests) ? request.tests : [];
  try {
    const SQL = await boot();
    const db = new SQL.Database();
    let failure = null;
    try {
      db.exec(code);
    } catch (error) {
      failure = error;
    }
    if (failure && !isConstraint(failure)) {
      db.close();
      self.postMessage({
        status: "error",
        stdout: "",
        stderr: String(failure.message || failure).slice(0, 500),
        errorType: errorType(failure),
        tests: []
      });
      return;
    }
    const results = tests.map((test, index) => {
      const name = test.name || `Test ${index + 1}`;
      if (test.check === "constraint") {
        const passed = isConstraint(failure);
        return {
          name,
          passed,
          message: passed
            ? "The extra insert was rejected by the table constraint."
            : "Both inserts were stored. A primary key or unique constraint has to reject the duplicate short code."
        };
      }
      try {
        const actual = formatRows(db.exec(String(test.check)));
        return {
          name,
          passed: actual === String(test.expected),
          message: `Expected ${test.expected}. Returned ${actual || "no rows"}.`
        };
      } catch (error) {
        return { name, passed: false, message: `${errorType(error)}: ${String(error.message || error).slice(0, 300)}` };
      }
    });
    db.close();
    self.postMessage({ status: "ok", stdout: "", stderr: "", errorType: "", tests: results });
  } catch (error) {
    self.postMessage({
      status: "error",
      stdout: "",
      stderr: String(error?.message || error).slice(0, 500),
      errorType: errorType(error),
      tests: []
    });
  }
};

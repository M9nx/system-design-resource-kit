import { expect, test } from "@playwright/test";
import { baselineCodingChecks, r3Wave1CodingChecks } from "../scripts/coding-runner-audit.mjs";
import { fillCode, runSolution } from "./code-editor.mjs";

const timeoutCopy = "The run timed out. An infinite loop was stopped. You can edit the code and run tests again.";
let cspViolations = [];

test.beforeEach(async ({ page }) => {
  cspViolations = [];
  page.on("console", message => {
    const text = message.text();
    if (text.includes("Content Security Policy") || text.includes("CSP_VIOLATION")) cspViolations.push(text);
  });
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", event => {
      console.error(`CSP_VIOLATION ${event.violatedDirective} ${event.blockedURI} ${event.sample}`);
    });
  });
});

test.afterEach(() => {
  expect(cspViolations, cspViolations.join("\n")).toEqual([]);
});

async function expectGrade(page, result) {
  const status = page.locator("[data-code-status]");
  await expect(status).toHaveAttribute("data-result", result, { timeout: 15_000 });
  return status;
}

test("every baseline coding check grades a right answer through the runner", async ({ page }) => {
  test.setTimeout(240_000);
  expect(baselineCodingChecks).toHaveLength(21);
  expect(r3Wave1CodingChecks).toHaveLength(3);
  for (const item of [...baselineCodingChecks, ...r3Wave1CodingChecks]) {
    await page.goto(item.path);
    await runSolution(page);
    await page.getByRole("button", { name: "Run tests" }).click();
    const status = await expectGrade(page, "correct");
    await expect(status).toHaveAttribute("data-run-status", "ok");
    await expect(status).toContainText(/tests passed/);
  }
});

test("JavaScript right, wrong, and broken programs report distinct results", async ({ page }) => {
  await page.goto("/#skills/8");
  await fillCode(page, "function coordinatedWrite(split, roundTripMs) {\n  if (split) return null;\n  return 20 + roundTripMs;\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expectGrade(page, "correct");

  await fillCode(page, "function coordinatedWrite() {\n  return 1;\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const wrong = await expectGrade(page, "retry");
  await expect(wrong).toHaveAttribute("data-run-status", "ok");
  await expect(wrong).toContainText("0 of 2 tests passed.");
  await expect(page.locator(".code-practice-results li").first()).toContainText("Fail");

  await fillCode(page, "function coordinatedWrite( {\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const broken = await expectGrade(page, "retry");
  await expect(broken).toHaveAttribute("data-error-type", "SyntaxError");
  await expect(broken).toContainText("SyntaxError");
});

test("a JavaScript infinite loop is stopped and the page can run again", async ({ page }) => {
  test.setTimeout(30_000);
  await page.goto("/#skills/8");
  await fillCode(page, "function coordinatedWrite() {\n  while (true) {}\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const status = page.locator("[data-code-status]");
  await expect(status).toHaveText(timeoutCopy, { timeout: 15_000 });
  await expect(status).toHaveAttribute("data-run-status", "timeout");
  await expect(status).toHaveAttribute("data-error-type", "Timeout");
  await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
  await runSolution(page);
  await page.getByRole("button", { name: "Run tests" }).click();
  await expectGrade(page, "correct");
});

test("sandboxed JavaScript cannot read the page localStorage or DOM", async ({ page }) => {
  await page.goto("/#skills/8");
  await page.evaluate(() => localStorage.setItem("sdrk-sandbox-probe", "sandbox-secret-value"));
  await fillCode(page, "function coordinatedWrite() {\n  return localStorage.getItem('sdrk-sandbox-probe') + document.body.textContent;\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expectGrade(page, "retry");
  const results = page.locator(".code-practice-results");
  await expect(results).toContainText(/ReferenceError|SecurityError/);
  await expect(results).not.toContainText("sandbox-secret-value");
  await expect(page.locator("[data-code-status]")).not.toContainText("sandbox-secret-value");
  const stored = await page.evaluate(() => localStorage.getItem("sdrk-sandbox-probe"));
  expect(stored).toBe("sandbox-secret-value");
  await page.evaluate(() => localStorage.removeItem("sdrk-sandbox-probe"));
});

test("Python right, wrong, broken, and infinite programs stay on the runner", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/#skills/6");
  await fillCode(page, "def finish_times(jobs, workers, service_ms):\n    return [(job // workers + 1) * service_ms for job in range(jobs)]\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expectGrade(page, "correct");

  await fillCode(page, "def finish_times(jobs, workers, service_ms):\n    return [0]\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const wrong = await expectGrade(page, "retry");
  await expect(wrong).toHaveAttribute("data-run-status", "ok");
  await expect(wrong).toContainText("0 of 2 tests passed.");

  await fillCode(page, "def finish_times(jobs, workers, service_ms)\n    return []\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const broken = page.locator("[data-code-status]");
  await expect(broken).toHaveAttribute("data-result", "retry", { timeout: 15_000 });
  await expect(broken).toHaveAttribute("data-run-status", "error");
  const errorType = await broken.getAttribute("data-error-type");
  expect(errorType).toBeTruthy();
  await expect(broken).toContainText(errorType);

  await fillCode(page, "def finish_times(jobs, workers, service_ms):\n    while True:\n        pass\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(broken).toHaveText(timeoutCopy, { timeout: 15_000 });
  await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
  await fillCode(page, "def finish_times(jobs, workers, service_ms):\n    return [(job // workers + 1) * service_ms for job in range(jobs)]\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expectGrade(page, "correct");
});

test("Phase 1 SQL workshop grades right, wrong, broken, and infinite programs locally", async ({ page }) => {
  test.setTimeout(40_000);
  const urls = [];
  page.on("request", request => urls.push(request.url()));
  await page.goto("/#workshops/round-robin-lab");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Round-robin lab");
  await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
  await runSolution(page);
  await page.getByRole("button", { name: "Run tests" }).click();
  const passed = await expectGrade(page, "correct");
  await expect(passed).toHaveAttribute("data-run-status", "ok");

  await fillCode(page, "CREATE TABLE links (code TEXT, url TEXT);\nINSERT INTO links VALUES ('Z7', 'https://example.org/a');\nINSERT INTO links VALUES ('Z7', 'https://example.org/b');\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const wrong = await expectGrade(page, "retry");
  await expect(wrong).toHaveAttribute("data-run-status", "ok");
  await expect(wrong).toContainText("0 of 2 tests passed.");
  await expect(page.locator(".code-practice-results")).toContainText("Fail");

  await fillCode(page, "CREAT TABLE links (code TEXT PRIMARY KEY, url TEXT);\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const broken = await expectGrade(page, "retry");
  await expect(broken).toHaveAttribute("data-error-type", "SQLITE_ERROR");
  await expect(broken).toContainText("SQLITE_ERROR");

  await fillCode(page, "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c LIMIT 50000) SELECT sum(a.x + b.x) FROM c AS a, c AS b;\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(page.locator("[data-code-status]")).toHaveText(timeoutCopy, { timeout: 15_000 });
  await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
  await runSolution(page);
  await page.getByRole("button", { name: "Run tests" }).click();
  await expectGrade(page, "correct");

  expect(urls.some(url => url.includes("pyodide"))).toBe(false);
  expect(urls.some(url => url.includes("/coding/vendor/sql/sql-wasm.wasm"))).toBe(true);
  const blocked = urls.filter(url => /judge0|piston|jdoodle|wandbox|glot\.io|emkc\.org|sql\.js\.org/i.test(url));
  expect(blocked).toEqual([]);
});

test("Phase 5 parking drill keeps the lock pattern and grades in JavaScript", async ({ page }) => {
  await page.goto("/#workshops/parking-race-lab");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Parking race lab");
  await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
  await runSolution(page);
  await page.getByRole("button", { name: "Run tests" }).click();
  await expectGrade(page, "correct");
  await fillCode(page, "class Spot {\n  tryOccupy() { return false; }\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const wrong = await expectGrade(page, "retry");
  await expect(wrong).toHaveAttribute("data-run-status", "ok");
  await expect(wrong).toContainText("1 of 3 tests passed.");
});

test("Pyodide loads only when a Python exercise runs", async ({ page }) => {
  test.setTimeout(60_000);
  const urls = [];
  page.on("request", request => urls.push(request.url()));
  await page.goto("/#skills/8");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(page.locator("[data-code-status]")).toHaveAttribute("data-run-status", "ok", { timeout: 15_000 });
  expect(urls.some(url => url.includes("pyodide"))).toBe(false);
  await page.goto("/#skills/6");
  await runSolution(page);
  await page.getByRole("button", { name: "Run tests" }).click();
  await expectGrade(page, "correct");
  expect(urls.some(url => url.includes("/coding/vendor/pyodide/pyodide.asm.wasm"))).toBe(true);
  expect(urls.filter(url => /jsdelivr\.net|pyodide\.org/i.test(url))).toEqual([]);
});

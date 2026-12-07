import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const storageKey = "system-design-study-progress-v1";
const saved = {
  format: "system-design-resource-kit-progress",
  version: 1,
  completedPhases: [0, 2],
  studiedSkills: [5, 8],
  lastSkill: 8
};

let cspViolations = [];

test.beforeEach(async ({ page }) => {
  cspViolations = [];
  page.on("console", message => {
    const text = message.text();
    if (text.includes("Content Security Policy") || text.includes("CSP_VIOLATION")) cspViolations.push(text);
  });
  await page.addInitScript(payload => {
    localStorage.setItem(payload.key, payload.serialized);
    localStorage.setItem("system-design-progress-v1", "[4]");
    localStorage.setItem("system-design-skills-v1", JSON.stringify({ last: 6, done: [6] }));
  }, { key: storageKey, serialized: JSON.stringify(saved) });
});

test.afterEach(() => {
  expect(cspViolations, cspViolations.join("\n")).toEqual([]);
});

async function storedProgress(page) {
  return page.evaluate(key => localStorage.getItem(key), storageKey);
}

async function importText(page, text, choice) {
  await page.getByLabel("Or paste a progress code").fill(text);
  await page.getByRole("button", { name: "Import progress" }).click();
  await expect(page.getByRole("dialog", { name: "Merge or replace progress?" })).toBeVisible();
  await page.getByRole("button", { name: choice }).click();
}

test("download and import replace round-trip without leaving the browser", async ({ page }) => {
  const external = [];
  page.on("request", request => {
    const url = request.url();
    if (/supabase|resend|turnstile|cloudflare/i.test(url)) external.push(url);
  });
  await page.goto("/#progress");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Study progress");
  await expect(page.getByRole("button", { name: "Email me my progress" })).toHaveCount(0);
  await expect(page.locator("script[src*='turnstile'], script[src*='supabase']")).toHaveCount(0);
  await expect(page.locator("[data-progress-skills]")).toHaveText("2 of 104");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download progress" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("system-design-progress.json");
  const file = readFileSync(await download.path(), "utf8");
  expect(Object.keys(JSON.parse(file)).sort()).toEqual([
    "completedPhases", "format", "lastSkill", "studiedSkills", "version"
  ]);
  expect(await storedProgress(page)).toBe(JSON.stringify(saved));

  const other = {
    ...saved,
    completedPhases: [4],
    studiedSkills: [11],
    lastSkill: 11
  };
  await importText(page, JSON.stringify(other), "Replace");
  await expect(page.locator("[data-progress-status]")).toHaveText("Progress replaced.");
  await expect(page.locator("[data-progress-phases]")).toHaveText("1 of 7");
  await expect(page.locator("[data-progress-skills]")).toHaveText("1 of 104");
  expect(JSON.parse(await storedProgress(page)).studiedSkills).toEqual([11]);

  await page.locator("[data-progress-file]").setInputFiles({
    name: "system-design-progress.json",
    mimeType: "application/json",
    buffer: Buffer.from(file)
  });
  await expect(page.locator("[data-progress-code]")).toHaveValue(file);
  await page.getByRole("button", { name: "Import progress" }).click();
  await page.getByRole("button", { name: "Replace" }).click();
  await expect(page.locator("[data-progress-status]")).toHaveText("Progress replaced.");
  await expect(page.locator("[data-progress-phases]")).toHaveText("2 of 7");
  await expect(page.locator("[data-progress-skills]")).toHaveText("2 of 104");
  await expect(page.locator("[data-progress-resume] a")).toHaveAttribute("href", "#skills/8");
  expect(JSON.parse(await storedProgress(page))).toEqual(saved);
  expect(await page.evaluate(() => localStorage.getItem("system-design-progress-v1"))).toBe("[4]");
  expect(external).toEqual([]);
});

test("copy progress code merges and replace drops skills that are not in the code", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#progress");
  await page.getByRole("button", { name: "Copy progress code" }).click();
  await expect(page.locator("[data-progress-status]")).toHaveText("Progress code copied.");
  const code = await page.evaluate(() => navigator.clipboard.readText());
  expect(code.startsWith("sdrk1.")).toBe(true);
  expect(code.includes("{")).toBe(false);

  const extra = {
    ...saved,
    completedPhases: [1],
    studiedSkills: [6],
    lastSkill: 6
  };
  await importText(page, JSON.stringify(extra), "Merge");
  await expect(page.locator("[data-progress-status]")).toHaveText("Progress merged.");
  await expect(page.locator("[data-progress-phases]")).toHaveText("3 of 7");
  await expect(page.locator("[data-progress-skills]")).toHaveText("3 of 104");
  expect(JSON.parse(await storedProgress(page))).toEqual({
    ...saved,
    completedPhases: [0, 1, 2],
    studiedSkills: [5, 6, 8],
    lastSkill: 6
  });

  await page.getByLabel("Or paste a progress code").fill(code);
  await page.getByRole("button", { name: "Import progress" }).click();
  await page.getByRole("button", { name: "Replace" }).click();
  await expect(page.locator("[data-progress-status]")).toHaveText("Progress replaced.");
  expect(JSON.parse(await storedProgress(page))).toEqual(saved);
  expect(await page.evaluate(() => localStorage.getItem("system-design-skills-v1"))).toBe(JSON.stringify({ last: 6, done: [6] }));
});

test("cancel and invalid progress leave the saved blob unchanged", async ({ page }) => {
  await page.goto("/#progress");
  const original = await storedProgress(page);
  await importText(page, original, "Cancel");
  await expect(page.locator("[data-progress-status]")).toHaveText("Import cancelled.");
  expect(await storedProgress(page)).toBe(original);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const rejected = [
    "{",
    "sdrk1.!!!!",
    "[]",
    JSON.stringify({ ...saved, version: 2 }),
    JSON.stringify({ ...saved, studiedSkills: [9999] }),
    JSON.stringify({ ...saved, answers: ["a spoiler"] }),
    JSON.stringify({ ...saved, lastSkill: "8" }),
    ""
  ];
  for (const text of rejected) {
    await page.getByLabel("Or paste a progress code").fill(text);
    await page.getByRole("button", { name: "Import progress" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("[data-progress-status]")).toHaveAttribute("data-result", "retry");
    expect(await storedProgress(page)).toBe(original);
  }
});

test("progress backup controls fit a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#progress");
  const panel = page.locator("[aria-labelledby='progress-backup-title']");
  await expect(panel.getByRole("button", { name: "Download progress" })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Copy progress code" })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Import progress" })).toBeVisible();
  const overflow = await panel.evaluate(element => element.scrollWidth > element.clientWidth + 1);
  expect(overflow).toBe(false);
});

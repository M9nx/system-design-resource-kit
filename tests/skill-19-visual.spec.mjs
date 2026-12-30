import { expect, test } from "@playwright/test";

async function openSkill19(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/19");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const bars = page => page.locator("#simulator .lesson-bars b");
const stats = page => page.locator("#simulator .lesson-stats dd");
const log = page => page.locator("[data-l19-log] li");
const entry = page => page.locator("[data-l19-entry]");

async function setNumber(page, name, value) {
  const input = page.locator('#simulator input[name="' + name + '"]');
  await input.fill(String(value));
  await input.dispatchEvent("input");
}

async function step(sim, n) {
  for (let i = 0; i < n; i++) await sim.locator("[data-fs-step]").click();
}

test("skill 19 shows the CDN deployment view and the hit and miss dynamic view", async ({ page }) => {
  await openSkill19(page);
  const deployment = page.locator('[data-skill-diagram="l19-deployment"]');
  await expect(deployment).toBeVisible();
  for (const text of ["Reader", "DNS", "Edge cache", "Origin server", "CDN edge location (POP)", "On a miss"]) {
    await expect(deployment).toContainText(text);
  }
  const dynamic = page.locator('[data-skill-diagram="l19-dynamic"]');
  await expect(dynamic.locator(".sd-msg")).toHaveCount(8);
  await expect(dynamic).toContainText("4. Cached copy, 20 ms");
  await expect(dynamic).toContainText("6. Store until TTL ends, then return, 100 ms");
});

test("skill 19 default run fetches from the origin at 0 and 30 s and hits six times", async ({ page }) => {
  const sim = await openSkill19(page);
  await expect(entry(page)).toHaveText("Empty");
  await expect(log(page)).toHaveCount(8);
  await expect(page.locator("[data-l19-summary]")).toContainText("Whole run: 6 hits, 2 origin fetches, average 40 ms.");
  await step(sim, 7);
  await expect(log(page).nth(0)).toContainText("Miss, origin fetch");
  await expect(log(page).nth(6)).toContainText("Miss, origin fetch");
  await expect(log(page).nth(6)).toContainText("Expires at 60 s");
  await expect(log(page).nth(7)).toContainText("Not sent yet");
  await expect(entry(page)).toHaveText("Stored, expires at 60 s");
  await expect(sim.locator(".fs-counters dd")).toHaveText(["7", "7", "2", "0"]);
  await step(sim, 1);
  await expect(log(page).nth(7)).toContainText("Hit");
  await expect(page.locator("[data-l19-summary]")).toContainText("Requests shown: 8 of 8. Hits: 6. Origin fetches: 2.");
  await expect(bars(page)).toHaveText(["8 requests", "2 requests"]);
  await expect(stats(page)).toHaveText(["6", "40 ms"]);
});

test("skill 19 with a zero TTL sends every request to the origin", async ({ page }) => {
  const sim = await openSkill19(page);
  await setNumber(page, "ttl", 0);
  await step(sim, 8);
  await expect(log(page).filter({ hasText: "Miss, origin fetch" })).toHaveCount(8);
  await expect(entry(page)).toHaveText("No reuse, TTL 0 s");
  await expect(page.locator("[data-l19-summary]")).toContainText("average 100 ms");
  await expect(bars(page)).toHaveText(["8 requests", "8 requests"]);
  await expect(stats(page)).toHaveText(["0", "100 ms"]);
});

test("skill 19 Reset lab restores the empty edge, counters, log and chart to the defaults", async ({ page }) => {
  const sim = await openSkill19(page);
  await setNumber(page, "ttl", 10);
  await setNumber(page, "requests", 5);
  await step(sim, 3);
  await expect(sim.locator(".fs-counters dd").first()).toHaveText("3");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator('#simulator input[name="ttl"]')).toHaveValue("30");
  await expect(page.locator('#simulator input[name="requests"]')).toHaveValue("8");
  await expect(sim.locator(".fs-counters dd")).toHaveText(["0", "0", "0", "0"]);
  await expect(sim.locator("[data-fs-tick]")).toHaveText("Request 0");
  await expect(sim.locator(".fs-node-detail")).toContainText(["8 requests, 5 s apart", "Empty", "Adds 80 ms on a miss"]);
  await expect(entry(page)).toHaveText("Empty");
  await expect(log(page)).toHaveCount(8);
  await expect(log(page).filter({ hasText: "Not sent yet" })).toHaveCount(8);
  await expect(page.locator("[data-l19-summary]")).toContainText("Whole run: 6 hits, 2 origin fetches, average 40 ms.");
  await expect(bars(page)).toHaveText(["8 requests", "2 requests"]);
  await expect(stats(page)).toHaveText(["6", "40 ms"]);
});

test("skill 19 diagrams do not widen the page at 390 px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSkill19(page);
  const widths = await page.evaluate(() => {
    const withDiagrams = document.documentElement.scrollWidth;
    const figures = [...document.querySelectorAll("#walkthrough [data-skill-diagram]")];
    figures.forEach(f => { f.style.display = "none"; });
    const withoutDiagrams = document.documentElement.scrollWidth;
    figures.forEach(f => { f.style.display = ""; });
    return { withDiagrams, withoutDiagrams };
  });
  expect(widths.withDiagrams).toBe(widths.withoutDiagrams);
});

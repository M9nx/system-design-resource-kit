import { expect, test } from "@playwright/test";

async function openSkill31(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/31");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

test("skill 31 shows the C4 dynamic diagram and the 3-client sequence with DB reads bar", async ({ page }) => {
  await openSkill31(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-stampede-singleflight"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-stampede-singleflight"]')).toContainText("17,000/s -> 1,300/s");
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-stampede-bar"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-stampede-bar"]')).toContainText("100 DB reads");
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-stampede-bar"]')).toContainText("1 DB read (99 wait)");
});

test("skill 31 simulation syncs with burst size, single-flight lock, failure and cold cache", async ({ page }) => {
  const sim = await openSkill31(page);
  const form = page.locator("[data-lesson-lab-form]");
  const readsBar = page.locator("#simulator .lesson-bars li").first().locator("b");
  const waitBar = page.locator("#simulator .lesson-bars li").nth(1).locator("b");
  const readout = page.locator("[data-stampede-readout]");

  // Default: 100 requests, single-flight OFF -> 100 DB reads, 0 waiting
  await expect(readsBar).toHaveText("100 requests");
  await expect(waitBar).toHaveText("0 requests");
  await expect(sim.locator('[data-fs-node="db"]')).toContainText("DB reads: 100");
  await expect(readout).toContainText("100 of 100 requests");

  // Turn single-flight ON -> 1 DB read, 99 waiting
  await form.locator('[name="singleFlight"]').check();
  await expect(readsBar).toHaveText("1 requests");
  await expect(waitBar).toHaveText("99 requests");
  await expect(sim.locator('[data-fs-node="db"]')).toContainText("DB reads: 1");
  await expect(sim.locator('[data-fs-node="cache"]')).toContainText("Lock token: 1 loader");
  await expect(readout).toContainText("99 callers");

  // Refresh fails -> falls back to all 100 reading DB, and stepping records a failed refresh
  await form.locator('[name="refreshSucceeds"]').uncheck();
  await expect(readsBar).toHaveText("100 requests");
  await expect(sim.locator('[data-fs-node="db"]')).toContainText("DB reads: 100");
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters .is-drop dd")).toHaveText("1");

  // Switch trigger to cold cache (restart)
  await page.locator('[data-stampede-trigger="cold"]').click();
  await expect(sim.locator('[data-fs-node="c3"]')).toContainText("Cold cache (restart)");
  await expect(readout).toContainText("Cold empty cache (restart)");
});

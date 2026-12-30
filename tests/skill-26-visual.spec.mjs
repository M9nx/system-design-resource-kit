import { expect, test } from "@playwright/test";

async function openSkill26(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/26");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

test("skill 26 shows three C4 Dynamic strategy diagrams and the values table", async ({ page }) => {
  await openSkill26(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-cache-aside"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-cache-aside"]')).toContainText("3. DEL key");
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-write-through"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-write-through"]')).toContainText("Not atomic");
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-write-behind"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-write-behind"]')).toContainText("4. Later flush: UPDATE 80");
  await expect(page.locator('#walkthrough [data-skill-diagram="cache-strategy-values"] table')).toBeVisible();
});

test("skill 26 simulation syncs with strategy, flush and cache failure", async ({ page }) => {
  const sim = await openSkill26(page);
  const form = page.locator("[data-lesson-lab-form]");
  const status = page.locator("[data-lesson-lab-status]");
  const durableBar = page.locator("#simulator .lesson-bars li").first().locator("b");
  const nextReadBar = page.locator("#simulator .lesson-bars li").nth(1).locator("b");
  const readout = page.locator("[data-cache-values]");

  // Default: cache-aside
  await expect(durableBar).toHaveText("80");
  await expect(nextReadBar).toHaveText("80");
  await expect(sim.locator('[data-fs-node="db"]')).toContainText("Durable: 80");
  await expect(readout).toContainText("Empty (DEL)");

  // Switch to write-behind (unflushed)
  await form.locator('[name="strategy"]').selectOption("back");
  await expect(durableBar).toHaveText("100");
  await expect(nextReadBar).toHaveText("80");
  await expect(sim.locator('[data-fs-node="db"]')).toContainText("Durable: 100");
  await expect(sim.locator('[data-fs-node="cache"]')).toContainText("80 (dirty, unflushed)");
  await expect(status).toContainText("Losing the cache before the flush drops the new price");

  // Kill cache before flush -> 80 is lost, both store and next read return 100
  await page.locator("[data-cache-kill]").click();
  await expect(durableBar).toHaveText("100");
  await expect(nextReadBar).toHaveText("100");
  await expect(status).toContainText("Price 80 is lost");
  await expect(page.locator("#simulator .lesson-stats dd").first()).toHaveText("Lost (cache died)");

  // Restore cache and click Flush now -> both become 80
  await page.locator("[data-cache-kill]").click();
  await page.locator("[data-cache-flush]").click();
  await expect(durableBar).toHaveText("80");
  await expect(nextReadBar).toHaveText("80");
  await expect(sim.locator('[data-fs-node="db"]')).toContainText("Durable: 80");
  await expect(status).toContainText("The flush stored 80");

  // Step the simulation and confirm packets advance counters
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters dd").first()).toHaveText("1");
});

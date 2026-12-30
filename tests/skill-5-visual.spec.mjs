import { expect, test } from "@playwright/test";

test("skill 5 shows C4 Deployment three-snapshot diagram, numbers table and existing Request Flow", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/5");
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-scaling-deployment"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-scaling-deployment"]')).toContainText("Usually needs a stop to resize");
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-scaling-deployment"]')).toContainText("More API copies do NOT scale DB");
  await expect(page.locator('#walkthrough [data-skill-diagram="scaling-numbers-table"] table')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="scaling-numbers-table"]')).toContainText("650 RPS");
  // Existing Request Flow remains intact
  await expect(page.locator("#walkthrough [data-flow-sim] .flow-svg")).toBeVisible();
  await expect(page.locator("#scaling-flows")).toContainText("Scale up");
  await expect(page.locator("#scaling-flows")).toContainText("Scale out");
});

test("skill 5 stateless session overlay syncs with session mode and server failure", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/5");
  const overlay = page.locator("[data-stateless-overlay]");
  await expect(overlay).toBeVisible();
  await expect(overlay.locator("[data-session-tier]")).toHaveText("Stateful (in-memory)");
  await expect(overlay.locator("[data-session-note]")).toContainText("sticks the user to one box");

  // Trigger one API server down via lab checkbox
  await page.locator('#scaling-inputs [name="failure"]').check();
  await expect(overlay.locator("[data-session-fail]")).toHaveText("API A sessions dropped");

  // Switch to shared session store
  await overlay.locator('[data-session-mode="shared"]').click();
  await expect(overlay.locator("[data-session-tier]")).toHaveText("Stateless API tier");
  await expect(overlay.locator("[data-session-fail]")).toHaveText("Surviving copies continue");
  await expect(overlay.locator("[data-session-note]")).toContainText("remaining 2 API copies");
});

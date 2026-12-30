import { expect, test } from "@playwright/test";

test("skill 10 shows estimation table, quantity flow chart, live unit table and no moving-dot simulation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/10");
  await expect(page.locator('#walkthrough [data-skill-diagram="estimation-table"] table')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="estimation-table"]')).toContainText("21.33 Mbps");
  await expect(page.locator('#walkthrough [data-skill-diagram="flow-estimation-chain"] svg')).toBeVisible();
  await expect(page.locator("#simulator [data-flow-sim]")).toHaveCount(0);

  // Live table recalculates with lab inputs and displays MB/s + Mbps side by side
  const live = page.locator("[data-estimation-live]");
  await expect(live).toContainText("2.67 MB/s");
  await expect(live).toContainText("21.33 Mbps");
  await page.locator('[data-lesson-lab-form] [name="peak"]').fill("8");
  await expect(live).toContainText("5.33 MB/s");
  await expect(live).toContainText("42.67 Mbps");
});

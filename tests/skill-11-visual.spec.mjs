import { expect, test } from "@playwright/test";

test("skill 11 shows requirements table, UML activity diagram, grader check and no moving-dot simulation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/11");
  await expect(page.locator('#walkthrough [data-skill-diagram="requirements-table"] table')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="requirements-table"]')).toContainText("Rolling 30 days");
  await expect(page.locator('#walkthrough [data-skill-diagram="uml-requirements-activity"] svg')).toBeVisible();
  await expect(page.locator("#simulator [data-flow-sim]")).toHaveCount(0);

  // Default 500 / 490 / 480 -> 98% misses 99%, 96% passes 95%
  await expect(page.locator("[data-req-avail]")).toHaveText("98% (Missed)");
  await expect(page.locator("[data-req-lat]")).toHaveText("96% (Passed)");
  await expect(page.locator("[data-req-verdict]")).toHaveText("Failed");

  // Raise succeeded to 495 (99%) -> all pass; then inject duplicate save -> fails functional check
  await page.locator('[data-lesson-lab-form] [name="succeeded"]').fill("495");
  await expect(page.locator("[data-req-verdict]")).toHaveText("Passed all checks");
  await page.locator("[data-req-dupe]").check();
  await expect(page.locator("[data-req-func]")).toHaveText("Failed (duplicate entry)");
  await expect(page.locator("[data-req-verdict]")).toHaveText("Failed (functional bug)");
});

test("skill 11 Reset lab clears the duplicate-save check and regrades from the defaults", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/11");
  await page.locator('[data-lesson-lab-form] [name="succeeded"]').fill("495");
  await page.locator("[data-req-dupe]").check();
  await expect(page.locator("[data-req-func]")).toHaveText("Failed (duplicate entry)");
  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator("[data-req-dupe]")).not.toBeChecked();
  await expect(page.locator("[data-req-func]")).toHaveText("Passed (1 entry)");
  await expect(page.locator("[data-req-avail]")).toHaveText("98% (Missed)");
  await expect(page.locator("[data-req-lat]")).toHaveText("96% (Passed)");
  await expect(page.locator("[data-req-verdict]")).toHaveText("Failed");
  await expect(page.locator('[data-lesson-lab-form] [name="succeeded"]')).toHaveValue("490");
});

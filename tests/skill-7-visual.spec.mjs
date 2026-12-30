import { expect, test } from "@playwright/test";

async function openSkill7(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/7");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

test("skill 7 shows C4 Deployment, table of nines and checkout state machine", async ({ page }) => {
  await openSkill7(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-ard-deployment"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="nines-table"] table')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="nines-table"]')).toContainText("Durability, NOT availability");
  await expect(page.locator('#walkthrough [data-skill-diagram="uml-checkout-state"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="uml-checkout-state"]')).toContainText("Interrupted (3 / 20)");
});

test("skill 7 targeted fault buttons update only their own counter and stay synced with lab", async ({ page }) => {
  const sim = await openSkill7(page);
  const bars = page.locator("#simulator .lesson-bars li b");

  // Default lesson sample: 98%, 85%, 99%
  await expect(page.locator("[data-ard-avail]")).toHaveText("98% (98/100)");
  await expect(page.locator("[data-ard-rel]")).toHaveText("85% (17/20)");
  await expect(page.locator("[data-ard-dur]")).toHaveText("99% (99/100)");

  // Restart API -> availability drops to 96%, reliability & durability unchanged
  await page.locator('[data-ard-action="restart"]').click();
  await expect(page.locator("[data-ard-avail]")).toHaveText("96% (96/100)");
  await expect(page.locator("[data-ard-rel]")).toHaveText("85% (17/20)");
  await expect(page.locator("[data-ard-dur]")).toHaveText("99% (99/100)");
  await expect(bars.nth(0)).toHaveText("96%");

  // Kill worker -> reliability drops to 80% (16/20), others unchanged
  await page.locator('[data-ard-action="kill"]').click();
  await expect(page.locator("[data-ard-rel]")).toHaveText("80% (16/20)");
  await expect(bars.nth(1)).toHaveText("80%");

  // Lose redundant Copy C -> durability stays 99%, Copy C marked down
  await page.locator('[data-ard-action="copy"]').click();
  await expect(sim.locator('[data-fs-node="copyC"]')).toHaveClass(/is-down/);
  await expect(page.locator("[data-ard-dur]")).toHaveText("99% (99/100)");

  // Reset restores defaults
  await page.locator('[data-ard-action="reset"]').click();
  await expect(page.locator("[data-ard-avail]")).toHaveText("98% (98/100)");
  await expect(page.locator("[data-ard-rel]")).toHaveText("85% (17/20)");
  await expect(page.locator("[data-ard-dur]")).toHaveText("99% (99/100)");
  await expect(bars.nth(0)).toHaveText("98%");
});

test("skill 7 Reset lab restores the incident drawing, counters and Copy C toggle", async ({ page }) => {
  const sim = await openSkill7(page);
  const bars = page.locator("#simulator .lesson-bars li b");
  const defaults = async () => {
    await expect(page.locator("[data-ard-avail]")).toHaveText("98% (98/100)");
    await expect(page.locator("[data-ard-rel]")).toHaveText("85% (17/20)");
    await expect(page.locator("[data-ard-dur]")).toHaveText("99% (99/100)");
    await expect(sim.locator('[data-fs-node="api"]')).toContainText("Accepting (98% avail)");
    await expect(sim.locator('[data-fs-node="client"]')).toContainText("98/100 reqs ok");
    await expect(sim.locator('[data-fs-node="copyC"]')).not.toHaveClass(/is-down/);
    await expect(sim.locator('[data-fs-node="copyC"]')).toContainText("Independent location");
    await expect(page.locator('[data-ard-action="copy"]')).toHaveAttribute("aria-pressed", "false");
    await expect(bars.nth(0)).toHaveText("98%");
  };
  await defaults();

  await page.locator('[data-ard-action="restart"]').click();
  await page.locator('[data-ard-action="kill"]').click();
  await page.locator('[data-ard-action="copy"]').click();
  await expect(page.locator("[data-ard-avail]")).toHaveText("96% (96/100)");
  await expect(sim.locator('[data-fs-node="api"]')).toContainText("Accepting (96% avail)");
  await expect(sim.locator('[data-fs-node="copyC"]')).toHaveClass(/is-down/);
  await page.locator("[data-lesson-lab-reset]").click();
  await defaults();

  await page.locator('[data-ard-action="restart"]').click();
  await sim.locator("[data-fs-reset]").click();
  await defaults();
});

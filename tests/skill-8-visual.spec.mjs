import { expect, test } from "@playwright/test";

async function openSkill8(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/8");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

test("skill 8 shows C4 Deployment, CAP partition sequence and PACELC sequence", async ({ page }) => {
  await openSkill8(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-cap-deployment"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-cap-partition"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-cap-partition"]')).toContainText("fast error != availability");
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-pacelc-else"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-pacelc-else"]')).toContainText("Ack in 100 ms");
});

test("skill 8 simulation syncs with link split, round-trip time and CP/AP policy", async ({ page }) => {
  const sim = await openSkill8(page);
  const bars = page.locator("#simulator .lesson-bars li b");
  const stats = page.locator("#simulator .lesson-stats dd");

  // Default: healthy link (80 ms RTT), CP/Wait -> 100 ms ack, B shows 1 seat
  await expect(sim.locator('[data-fs-node="buyer"]')).toContainText("100 ms");
  await expect(sim.locator('[data-fs-node="regB"]')).toContainText("1 seat (synced)");
  await expect(bars.nth(0)).toHaveText("100 ms");
  await expect(stats.nth(0)).toHaveText("1 available seat");

  // Break the link -> CP refuses write and read
  await page.locator("[data-cap-split]").click();
  await expect(sim.locator('[data-fs-node="link"]')).toHaveClass(/is-down/);
  await expect(sim.locator('[data-fs-node="buyer"]')).toContainText("No ack (refused)");
  await expect(sim.locator('[data-fs-node="regB"]')).toContainText("Refused (cannot verify)");
  await expect(bars.nth(0)).toHaveText("No acknowledgment");
  await expect(stats.nth(0)).toHaveText("Refused under this policy");

  // Switch to AP/Local during split -> A acks in 20 ms, B still shows 2
  await page.locator('[data-cap-policy="ap"]').click();
  await expect(sim.locator('[data-fs-node="buyer"]')).toContainText("20 ms (local ack)");
  await expect(sim.locator('[data-fs-node="regB"]')).toContainText("2 seats (conflict risk!)");
  await expect(bars.nth(1)).toHaveText("20 ms");
  await expect(stats.nth(1)).toHaveText("2 available seats");
});

test("skill 8 Reset lab restores the healthy link, CP policy and lab chart", async ({ page }) => {
  const sim = await openSkill8(page);
  const bars = page.locator("#simulator .lesson-bars li b");
  const defaults = async () => {
    await expect(sim.locator('[data-fs-node="link"]')).not.toHaveClass(/is-down/);
    await expect(sim.locator('[data-fs-node="link"]')).toContainText("Link Healthy");
    await expect(sim.locator('[data-fs-node="buyer"]')).toContainText("100 ms");
    await expect(sim.locator('[data-fs-node="regB"]')).toContainText("1 seat (synced)");
    await expect(page.locator('[data-cap-policy="cp"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-cap-policy="ap"]')).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("[data-cap-split]")).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator('[data-lesson-lab-form] [name="split"]')).not.toBeChecked();
    await expect(bars.nth(0)).toHaveText("100 ms");
  };
  await defaults();

  await page.locator("[data-cap-split]").click();
  await page.locator('[data-cap-policy="ap"]').click();
  await expect(sim.locator('[data-fs-node="link"]')).toHaveClass(/is-down/);
  await expect(sim.locator('[data-fs-node="regB"]')).toContainText("2 seats (conflict risk!)");
  await page.locator("[data-lesson-lab-reset]").click();
  await defaults();

  await page.locator('[name="split"]').check();
  await page.locator('[data-cap-policy="ap"]').click();
  await sim.locator("[data-fs-reset]").click();
  await defaults();
});

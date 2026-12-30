import { expect, test } from "@playwright/test";

async function openSkill12(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/12");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

test("skill 12 shows C4 Deployment and C4 Dynamic checkout failure diagrams", async ({ page }) => {
  await openSkill12(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-spof-deployment"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-spof-deployment"]')).toContainText("Multi-AZ Load Balancer");
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-spof-deployment"]')).toContainText("Not a read replica");
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-spof-dynamic"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-spof-dynamic"]')).toContainText("DB Primary FAILED");
});

test("skill 12 simulation syncs with shared/independent design, zone failure and API B failure", async ({ page }) => {
  const sim = await openSkill12(page);
  const bars = page.locator("#simulator .lesson-bars li b");
  const stats = page.locator("#simulator .lesson-stats dd");

  // Default lab failure is "zone" (all of Zone A offline)
  // Independent Multi-AZ: Entry B + API B + promoted DB Standby serve 250/s (< 400 peak)
  await expect(sim.locator('[data-fs-node="client"]')).toContainText("250/s (below 400 peak)");
  await expect(sim.locator('[data-fs-node="dbStandby"]')).toContainText("Promoted (after delay)");
  await expect(bars.nth(0)).toHaveText("0 requests/s");
  await expect(bars.nth(1)).toHaveText("250 requests/s");

  // Switch to Shared design during Zone A failure -> 0/s, API B sits idle, step drops packet
  await page.locator('[data-spof-design="shared"]').click();
  await expect(sim.locator('[data-fs-node="client"]')).toContainText("0/s (Unavailable)");
  await expect(sim.locator('[data-fs-node="apiB"]')).toContainText("Idle (blocked)");
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters .is-drop dd")).toHaveText("1");

  // Switch back to Independent, fail API B too -> both APIs offline -> 0/s in lab & sim
  await page.locator('[data-spof-design="independent"]').click();
  await page.locator("[data-spof-apib]").click();
  await expect(sim.locator('[data-fs-node="client"]')).toContainText("0/s (Unavailable)");
  await expect(bars.nth(1)).toHaveText("0 requests/s");
  await expect(stats.nth(1)).toHaveText("Checkout unavailable");

  // Restore API B -> lab & sim return to 250 requests/s
  await page.locator("[data-spof-apib]").click();
  await expect(bars.nth(1)).toHaveText("250 requests/s");
  await expect(stats.nth(1)).toHaveText("Below 400 requests/s peak");
});

test("skill 12 Reset lab restores the independent design, API B and the lab chart", async ({ page }) => {
  const sim = await openSkill12(page);
  const bars = page.locator("#simulator .lesson-bars li b");
  const stats = page.locator("#simulator .lesson-stats dd");
  const defaults = async () => {
    await expect(page.locator('[data-spof-design="independent"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-spof-design="shared"]')).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("[data-spof-apib]")).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("[data-spof-apib]")).toHaveText("Fail API B (Zone B)");
    await expect(sim.locator('[data-fs-node="client"]')).toContainText("250/s (below 400 peak)");
    await expect(sim.locator('[data-fs-node="apiB"]')).not.toHaveClass(/is-down/);
    await expect(sim.locator('[data-fs-node="dbStandby"]')).toContainText("Promoted (after delay)");
    await expect(page.locator('[data-lesson-lab-form] [name="failure"]')).toHaveValue("zone");
    await expect(bars.nth(0)).toHaveText("0 requests/s");
    await expect(bars.nth(1)).toHaveText("250 requests/s");
    await expect(stats.nth(1)).toHaveText("Below 400 requests/s peak");
  };
  await defaults();

  await page.locator("[data-spof-apib]").click();
  await expect(sim.locator('[data-fs-node="client"]')).toContainText("0/s (Unavailable)");
  await page.locator("[data-lesson-lab-reset]").click();
  await defaults();

  await page.locator('[data-spof-design="shared"]').click();
  await page.locator("[data-spof-apib]").click();
  await page.locator('[data-lesson-lab-form] [name="failure"]').selectOption("none");
  await sim.locator("[data-fs-reset]").click();
  await defaults();
});

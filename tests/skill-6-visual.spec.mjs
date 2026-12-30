import { expect, test } from "@playwright/test";

async function openSkill6(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/6");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

test("skill 6 shows request latency flow chart and throughput/latency curves", async ({ page }) => {
  await openSkill6(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="flow-request-latency"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="flow-request-latency"]')).toContainText("Waiting time");
  await expect(page.locator('#walkthrough [data-skill-diagram="charts-latency-throughput"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="charts-latency-throughput"]')).toContainText("p95 tail");
});

test("skill 6 worker pool presets and lab inputs stay synced with simulation", async ({ page }) => {
  const sim = await openSkill6(page);
  const stats = page.locator("#simulator .lesson-stats dd");
  const status = page.locator("[data-lesson-lab-status]");

  // Default: 3 workers, 12 requests, 100 ms -> 400 ms burst, 400 ms p95, 30 req/s
  await expect(sim.locator('[data-fs-node="done"]')).toContainText("30/s · p95 400 ms");
  await expect(sim.locator('[data-fs-node="queue"]')).toContainText("9 waiting · 4 waves");
  await expect(stats.nth(0)).toHaveText("400 ms");
  await expect(stats.nth(1)).toHaveText("400 ms");
  await expect(stats.nth(2)).toHaveText("30 requests/s");

  // Switch to 6 workers preset -> 200 ms burst, 200 ms p95, 60 req/s
  await page.locator('[data-lt-workers="6"]').click();
  await expect(sim.locator('[data-fs-node="done"]')).toContainText("60/s · p95 200 ms");
  await expect(sim.locator('[data-fs-node="queue"]')).toContainText("6 waiting · 2 waves");
  await expect(sim.locator('[data-fs-node="w6"]')).toBeVisible();
  await expect(stats.nth(0)).toHaveText("200 ms");
  await expect(stats.nth(1)).toHaveText("200 ms");
  await expect(stats.nth(2)).toHaveText("60 requests/s");
  await expect(status).toContainText("200 ms");

  // Step simulation -> wave 1 advances
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters dd").first()).toHaveText("1");
});

test("skill 6 Reset lab and FlowSim Reset redraw the burst simulation from the defaults", async ({ page }) => {
  const sim = await openSkill6(page);
  const stats = page.locator("#simulator .lesson-stats dd");
  const defaults = async () => {
    await expect(sim.locator('[data-fs-node="done"]')).toContainText("30/s · p95 400 ms");
    await expect(sim.locator('[data-fs-node="queue"]')).toContainText("9 waiting · 4 waves");
    await expect(sim.locator('[data-fs-node="w6"]')).toHaveCount(0);
    await expect(sim.locator('[data-fs-node="w3"]')).toBeVisible();
    await expect(page.locator('[data-lt-workers="3"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-lt-workers="6"]')).toHaveAttribute("aria-pressed", "false");
    await expect(stats.nth(0)).toHaveText("400 ms");
    await expect(stats.nth(2)).toHaveText("30 requests/s");
    await expect(page.locator('[data-lesson-lab-form] [name="workers"]')).toHaveValue("3");
  };
  await defaults();

  await page.locator('[data-lt-workers="6"]').click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator('[data-fs-node="done"]')).toContainText("60/s · p95 200 ms");
  await page.locator("[data-lesson-lab-reset]").click();
  await defaults();
  await expect(sim.locator("[data-fs-tick]")).toHaveText("Request 0");

  await page.locator('[data-lesson-lab-form] [name="workers"]').fill("6");
  await page.locator('[data-lesson-lab-form] [name="workers"]').dispatchEvent("input");
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator('[data-fs-node="w6"]')).toBeVisible();
  await sim.locator("[data-fs-reset]").click();
  await defaults();
  await expect(sim.locator("[data-fs-tick]")).toHaveText("Request 0");
});

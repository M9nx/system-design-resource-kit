import { expect, test } from "@playwright/test";

async function openSkill(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/24");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  await sim.locator("[data-fs-reset]").click();
  return sim;
}

const bars = page => page.locator("#simulator .lesson-bars b");
const status = page => page.locator("[data-lesson-lab-status]");
const node = (sim, id) => sim.locator('[data-fs-node="' + id + '"]');

async function click(locator, count) {
  for (let i = 0; i < count; i += 1) await locator.click();
}

test("skill 24 shows the target health state machine and the probe dynamic view", async ({ page }) => {
  await page.goto("/#skills/24");
  const state = page.locator('[data-skill-diagram="health-state"]');
  await expect(state).toBeVisible();
  await expect(state).toContainText("In rotation");
  await expect(state).toContainText("Out of rotation");
  await expect(state).toContainText("failed probes");
  await expect(state).toContainText("HealthyThresholdCount default is 5, not 2");
  await expect(state).toContainText("fails open");
  await expect(state).toContainText("HTTP 503");
  const dynamic = page.locator('[data-skill-diagram="health-dynamic"]');
  await expect(dynamic).toBeVisible();
  await expect(dynamic).toContainText("1. Probe GET /");
  await expect(dynamic).toContainText("2. Probe GET /");
  await expect(dynamic).toContainText("3. New request");
});

test("skill 24 probes run apart from requests and move B out, then back in", async ({ page }) => {
  const sim = await openSkill(page);
  await expect(page.locator("[data-health-round]")).toHaveText("Probe round 0");
  await expect(bars(page)).toHaveText(["6 requests", "6 requests"]);

  await click(sim.locator("[data-fs-step]"), 4);
  await expect(page.locator("[data-health-round]")).toHaveText("Probe round 0");
  await expect(sim.locator(".fs-counters dd")).toHaveText(["4", "2", "2", "0"]);

  await click(sim.locator("[data-fs-probe]"), 2);
  await expect(page.locator("[data-health-round]")).toHaveText("Probe round 2");
  await expect(node(sim, "b")).toHaveClass(/is-down/);
  await expect(node(sim, "b")).toContainText("Out of rotation");
  await expect(bars(page)).toHaveText(["12 requests", "0 requests"]);
  await expect(status(page)).toHaveText("B is out after 2 failures and 0 successes. All 12 new requests go to A.");
  await expect(sim.locator(".fs-counters dd")).toHaveText(["4", "2", "2", "0"]);

  await click(sim.locator("[data-fs-step]"), 4);
  await expect(sim.locator(".fs-counters dd")).toHaveText(["8", "6", "2", "0"]);

  await click(sim.locator("[data-fs-probe]"), 2);
  await expect(page.locator("[data-health-log] li")).toHaveText(["Probe 1: failure", "Probe 2: failure", "Probe 3: failure", "Probe 4: success"]);
  await expect(node(sim, "b")).toHaveClass(/is-down/);
  await expect(status(page)).toHaveText("B is out after 3 failures and 1 success. All 12 new requests go to A.");
  await expect(bars(page)).toHaveText(["12 requests", "0 requests"]);

  await sim.locator("[data-fs-probe]").click();
  await expect(node(sim, "b")).not.toHaveClass(/is-down/);
  await expect(status(page)).toHaveText("B rejoins rotation. The 12 new requests split 6 to A and 6 to B.");
  await expect(bars(page)).toHaveText(["6 requests", "6 requests"]);
  await click(sim.locator("[data-fs-step]"), 4);
  await expect(sim.locator(".fs-counters dd")).toHaveText(["12", "8", "4", "0"]);
});

test("skill 24 fails open when both servers are unhealthy and returns 503 with no registered targets", async ({ page }) => {
  const sim = await openSkill(page);
  await page.locator("[data-health-a]").check();
  await click(sim.locator("[data-fs-probe]"), 2);
  // Fail-open: both servers are unhealthy but still receive traffic, so they are not drawn out of rotation.
  for (const id of ["a", "b"]) {
    await expect(node(sim, id)).toHaveClass(/is-failopen/);
    await expect(node(sim, id)).not.toHaveClass(/is-down/);
    await expect(node(sim, id)).toContainText("Unhealthy, fail-open");
    await expect(node(sim, id)).not.toContainText("Out of rotation");
  }
  await expect(page.locator("#simulator .lesson-stats dd").first()).toHaveText("Yes");
  await expect(status(page)).toContainText("fails open");
  await expect(bars(page)).toHaveText(["6 requests", "6 requests"]);
  await click(sim.locator("[data-fs-step]"), 4);
  await expect(sim.locator(".fs-counters dd")).toHaveText(["4", "2", "2", "0"]);

  await page.locator("[data-health-none]").check();
  await expect(status(page)).toContainText("HTTP 503");
  await expect(node(sim, "a")).toContainText("Not registered");
  await expect(bars(page)).toHaveText(["0 requests", "0 requests"]);
  await click(sim.locator("[data-fs-step]"), 3);
  await expect(sim.locator(".fs-counters dd").last()).toHaveText("3");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator("[data-health-none]")).not.toBeChecked();
  await expect(page.locator("[data-health-round]")).toHaveText("Probe round 0");
  await expect(bars(page)).toHaveText(["6 requests", "6 requests"]);
});

test("skill 24 lab inputs restart the probe script", async ({ page }) => {
  const sim = await openSkill(page);
  await click(sim.locator("[data-fs-probe]"), 2);
  await expect(node(sim, "b")).toHaveClass(/is-down/);
  await page.locator('input[name="failures"]').fill("1");
  await page.locator('input[name="failures"]').dispatchEvent("input");
  await expect(page.locator("[data-health-round]")).toHaveText("Probe round 0");
  await click(sim.locator("[data-fs-probe]"), 3);
  await expect(node(sim, "b")).not.toHaveClass(/is-down/);
  await expect(status(page)).toHaveText("B stays in rotation. The 12 new requests split 6 to A and 6 to B.");
});

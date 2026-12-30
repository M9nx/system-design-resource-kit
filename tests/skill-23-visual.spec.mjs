import { expect, test } from "@playwright/test";

const L4_STATUS = "The connection-level rule sends all 120 requests/s to the orders pool, which leaves 20 over its 100 requests/s cap. The media pool receives 0.";
const L7_STATUS = "The path rule sends 80 requests/s to orders and 40 to media. Both pools are within their caps.";

async function openSkill(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/23");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  await sim.locator("[data-fs-reset]").click();
  return sim;
}

const bars = page => page.locator("#simulator .lesson-bars b");
const unserved = page => page.locator("#simulator .lesson-stats dd").first();
const badge = (sim, id) => sim.locator('[data-fs-node="' + id + '"] .fs-badge text');

async function step(sim, count) {
  for (let i = 0; i < count; i += 1) await sim.locator("[data-fs-step]").click();
}

test("skill 23 shows the layer 4 and layer 7 sequence diagrams side by side", async ({ page }) => {
  await page.goto("/#skills/23");
  const figure = page.locator('[data-skill-diagram="l4-l7-sequence"]');
  await expect(figure).toBeVisible();
  await expect(figure).toContainText("Layer 4: one target per connection");
  await expect(figure).toContainText("Layer 7: one target per request");
  await expect(figure).toContainText("The LB never reads the path.");
  await expect(figure).toContainText("= /images");
  const centers = await figure.locator(".l23-panel").evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().left));
  expect(centers[1]).toBeGreaterThan(centers[0] + 200);
});

test("skill 23 layer 4 sends every request on one connection to the orders pool", async ({ page }) => {
  const sim = await openSkill(page);
  const status = page.locator("[data-lesson-lab-status]");
  await expect(status).toHaveText(L4_STATUS);
  await expect(bars(page)).toHaveText(["120 requests/s", "0 requests/s"]);
  await expect(sim.locator('[data-fs-node="lb"]')).toContainText("Layer 4 LB");

  await step(sim, 6);
  await expect(badge(sim, "orders")).toHaveText("5");
  await expect(badge(sim, "media")).toHaveText("0");
  await expect(sim.locator(".fs-counters dd")).toHaveText(["6", "5", "0", "1"]);
  await expect(unserved(page)).toHaveText("20 requests/s");
});

test("skill 23 layer 7 routes each request by its path", async ({ page }) => {
  const sim = await openSkill(page);
  await page.locator('select[name="layer"]').selectOption("l7");
  const status = page.locator("[data-lesson-lab-status]");
  await expect(status).toHaveText(L7_STATUS);
  await expect(bars(page)).toHaveText(["80 requests/s", "40 requests/s"]);
  await expect(sim.locator('[data-fs-node="lb"]')).toContainText("Reads each path");
  await expect(sim.locator('[data-fs-edge="lb-orders"]')).toHaveCount(1);
  await expect(page.locator("[data-layer-second]")).toBeDisabled();

  await step(sim, 6);
  await expect(badge(sim, "orders")).toHaveText("4");
  await expect(badge(sim, "media")).toHaveText("2");
  await expect(sim.locator(".fs-counters dd")).toHaveText(["6", "4", "2", "0"]);
  await expect(unserved(page)).toHaveText("0 requests/s");
});

test("skill 23 second layer 4 connection lands on the media pool without splitting by path", async ({ page }) => {
  const sim = await openSkill(page);
  await page.locator("[data-layer-second]").check();
  const status = page.locator("[data-lesson-lab-status]");
  await expect(status).toContainText("split the 120 requests/s by connection, not by path");
  await expect(bars(page)).toHaveText(["60 requests/s", "60 requests/s"]);
  await expect(unserved(page)).toHaveText("10 requests/s");
  await expect(sim.locator(".fs-wire-label")).toHaveText(["conn 1", "conn 2"]);

  await step(sim, 12);
  await expect(sim.locator(".fs-counters dd").first()).toHaveText("12");
  const media = Number(await badge(sim, "media").textContent());
  expect(media).toBeGreaterThan(0);

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator("[data-layer-second]")).not.toBeChecked();
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText(L4_STATUS);
  await expect(bars(page)).toHaveText(["120 requests/s", "0 requests/s"]);
});

test("skill 23 lab inputs change the routing shown in the drawing", async ({ page }) => {
  const sim = await openSkill(page);
  await page.locator('select[name="layer"]').selectOption("l7");
  await page.locator('input[name="images"]').fill("70");
  await page.locator('input[name="images"]').dispatchEvent("input");
  await expect(bars(page)).toHaveText(["80 requests/s", "70 requests/s"]);
  await expect(unserved(page)).toHaveText("20 requests/s");
  await expect(sim.locator('[data-fs-node="media"] [data-fs-detail]')).toHaveText("70/s in · cap 50");
  await expect(sim.locator('[data-fs-node="media"]')).toHaveClass(/is-full/);
});

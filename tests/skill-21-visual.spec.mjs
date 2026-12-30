import { expect, test } from "@playwright/test";

test("skill 21 renders the SVG simulation and taking a server out changes routed counts", async ({ page }) => {
  await page.goto("/#skills/21");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  await expect(page.locator("#walkthrough [data-skill-diagram='c4-dynamic'] svg")).toBeVisible();
  await expect(sim.locator('[data-fs-node^="api-"]')).toHaveCount(3);

  await sim.locator("[data-fs-play]").click();
  await expect(sim.locator("[data-fs-play]")).toHaveText("Play");
  const badge = async id => Number(await sim.locator('[data-fs-node="' + id + '"] [data-fs-count-badge] text').textContent());
  const stepTimes = async n => {
    for (let i = 1; i <= n; i += 1) {
      await sim.locator("[data-fs-step]").click();
      await expect(sim.locator("[data-fs-tick]")).toHaveText("Request " + i);
      await expect.poll(() => sim.locator(".fs-packet").count(), { timeout: 8000 }).toBe(0);
    }
  };

  await sim.locator("[data-fs-reset]").click();
  await stepTimes(6);
  expect(await badge("api-0")).toBe(2);
  expect(await badge("api-1")).toBe(2);
  expect(await badge("api-2")).toBe(2);

  await sim.locator("[data-fs-reset]").click();
  await sim.locator('[data-fs-node="api-1"]').click();
  await expect(sim.locator('[data-fs-node="api-1"]')).toHaveClass(/is-down/);
  await stepTimes(6);
  expect(await badge("api-1")).toBe(0);
  const rerouted = (await badge("api-0")) + (await badge("api-2"));
  expect(rerouted).toBeGreaterThan(0);
  expect(rerouted).toBeLessThan(6);
  await expect(sim.locator("[data-fs-count=__dropped]")).not.toHaveText("0");
  expect(await badge("api-0")).toBeGreaterThan(0);
  expect(await badge("api-2")).toBeGreaterThan(0);

  await expect(page.locator("[data-lesson-lab-status]")).toContainText("The API tier serves 240 of 300 API requests/s");
  await sim.locator('[data-fs-node="api-1"]').click();
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("The public group serves all 300 API requests/s. 1 inventory copy finishes 200 of 600 calls/s, so 400 calls/s are unserved.");
  await page.getByRole("spinbutton", { name: "Inventory copies" }).fill("3");
  await expect(sim.locator('[data-fs-node^="inv-"]')).toHaveCount(3);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("The public group serves all 300 API requests/s. 3 inventory copies finish all 600 calls/s.");
});

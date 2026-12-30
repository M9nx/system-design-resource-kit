import { expect, test } from "@playwright/test";

async function openSkill13(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/13");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const bars = page => page.locator("#simulator .lesson-bars b");
const stats = page => page.locator("#simulator .lesson-stats dd");
const status = page => page.locator("#simulator [data-lesson-lab-status]");
const panel = page => page.locator("[data-l13-panel]");
const nodeText = (sim, id) => sim.locator('[data-fs-node="' + id + '"]');

async function setNumber(page, name, value) {
  const input = page.locator('input[name="' + name + '"]');
  await input.fill(String(value));
  await input.dispatchEvent("input");
}

async function observe(page, value) {
  const slider = page.locator("[data-l13-observe]");
  await slider.fill(String(value));
  await slider.dispatchEvent("input");
}

test("skill 13 shows the two sequence alternatives and the decision table", async ({ page }) => {
  await openSkill13(page);
  const sequence = page.locator('[data-skill-diagram="l13-sequence"]');
  await expect(sequence).toBeVisible();
  await expect(sequence).toContainText("No cache: every read goes to the database");
  await expect(sequence).toContainText("Cache-aside: check the cache first");
  await expect(sequence).toContainText("[cache hit]");
  await expect(sequence).toContainText("[cache miss]");
  await expect(sequence).toContainText("6. Fill cache");
  const table = page.locator('[data-skill-diagram="l13-decision"]');
  await expect(table).toContainText("at most 20 s behind a saved change");
  await expect(table).toContainText("Trigger to revisit:");
  await expect(table.locator("tbody tr")).toHaveCount(4);
});

test("skill 13 starts with the lab defaults and steps reads through the cache", async ({ page }) => {
  const sim = await openSkill13(page);
  await expect(bars(page)).toHaveText(["240 reads", "8 reads"]);
  await expect(stats(page)).toHaveText(["232", "15 s", "Fits the target"]);
  await expect(nodeText(sim, "db")).toContainText("8 reads in 2 min");
  await expect(panel(page)).toContainText("Database reads in two minutes: 8 of 240 reads");

  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters dd")).toHaveText(["2", "2", "1", "0"]);
  await expect(page.locator("[data-l13-observe-out]")).toHaveText("0.5 s");
  await expect(status(page)).toHaveText("A change just after the cache fills can leave the old value visible for almost its full remaining lifetime.");

  await setNumber(page, "ttl", 60);
  await expect(bars(page)).toHaveText(["240 reads", "2 reads"]);
  await expect(stats(page)).toHaveText(["238", "60 s", "Exceeds the target"]);
  await expect(nodeText(sim, "db")).toContainText("2 reads in 2 min");

  await setNumber(page, "ttl", 0);
  await expect(bars(page)).toHaveText(["240 reads", "240 reads"]);
  await expect(nodeText(sim, "cache")).toContainText("No cached reuse");
});

test("skill 13 shows a stale price after a change and clears it on invalidation", async ({ page }) => {
  const sim = await openSkill13(page);
  await page.locator("[data-l13-change]").check();
  await setNumber(page, "ttl", 60);
  await observe(page, 50);
  await expect(page.locator("[data-l13-badge]")).toHaveText("Stale for 30 s");
  await expect(nodeText(sim, "cache")).toContainText("Holds 100 (old price)");
  await expect(panel(page)).toContainText("Longest time a read was served the old price: 39.5 s");
  await expect(status(page)).toHaveText("The price changes from 100 to 80 at 20 s. A read was served the old price up to 39.5 s after the change. That is over the 20 s target.");
  await expect(bars(page)).toHaveText(["240 reads", "2 reads"]);

  await page.locator("[data-l13-invalidate]").check();
  await expect(page.locator("[data-l13-badge]")).toHaveCount(0);
  await expect(nodeText(sim, "cache")).toContainText("Holds 80");
  await expect(nodeText(sim, "db")).toContainText("3 reads in 2 min");
  await expect(bars(page)).toHaveText(["240 reads", "3 reads"]);
  await expect(stats(page)).toHaveText(["237", "60 s", "Exceeds the target"]);
  await expect(status(page)).toContainText("The cache is cleared on the update");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator("[data-l13-change]")).not.toBeChecked();
  await expect(page.locator("[data-l13-invalidate]")).not.toBeChecked();
  await expect(bars(page)).toHaveText(["240 reads", "8 reads"]);
  await expect(stats(page)).toHaveText(["232", "15 s", "Fits the target"]);
  await expect(status(page)).toHaveText("A change just after the cache fills can leave the old value visible for almost its full remaining lifetime.");
});

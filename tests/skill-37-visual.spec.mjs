import { expect, test } from "@playwright/test";

async function openSkill37(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/37");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const result = page => page.locator("[data-p37-result]");
const bars = page => page.locator("#simulator .lesson-bars b");
const read = node => node.locator(".fs-node-detail, .fs-detail");

test("skill 37 shows the partition tables and the routing flow chart", async ({ page }) => {
  await openSkill37(page);
  const tables = page.locator('[data-skill-diagram="p37-tables"]');
  await expect(tables).toBeVisible();
  await expect(tables).toContainText("Partitioned by customer: 4 partitions");
  await expect(tables).toContainText("Partitioned by month: 12 partitions");
  await expect(tables).toContainText("orders_dec");
  await expect(tables).toContainText("exclude the upper end");
  await expect(tables).toContainText("A unique key must include every partition-key column.");
  const routing = page.locator('[data-skill-diagram="p37-routing"]');
  await expect(routing).toBeVisible();
  await expect(routing).toContainText("Does the query");
  await expect(routing).toContainText("Prune");
  await expect(routing).toContainText("Scan");
});

test("skill 37 customer key keeps one customer on one partition", async ({ page }) => {
  const sim = await openSkill37(page);
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("Customer 1 names the partition key, so the query reads 1 partition and skips 3.");
  await expect(sim.locator('[data-fs-node="p0"]')).toContainText("Read");
  await expect(sim.locator('[data-fs-node="p1"]')).toContainText("Skipped");
  await expect(bars(page)).toHaveText(["1 partitions", "4 partitions"]);

  await page.locator("[data-p37-customer]").selectOption("3");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("Customer 3 names the partition key");
  await expect(sim.locator('[data-fs-node="p2"]')).toContainText("Read");
  await expect(sim.locator('[data-fs-node="p0"]')).toContainText("Skipped");

  await page.locator("[data-p37-scope]").selectOption("all");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("All customers touch 4 partitions.");
  await expect(sim.locator('[data-fs-node="p3"]')).toContainText("Read");
});

test("skill 37 month key sends one customer's year across every month", async ({ page }) => {
  const sim = await openSkill37(page);
  await page.locator('select[name="strategy"]').selectOption("month");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("One customer's year does not name a month, so it touches 12 month partitions.");
  await expect(sim.locator('[data-fs-node="p11"]')).toContainText("Read");
  await expect(bars(page)).toHaveText(["12 partitions", "12 partitions"]);
});

test("skill 37 hot key stays on one partition even after partitions are added", async ({ page }) => {
  const sim = await openSkill37(page);
  await page.locator('select[name="strategy"]').selectOption("month");
  await expect(page.locator("[data-p37-added]")).toBeDisabled();
  await page.locator("[data-p37-hot]").check();
  await expect(page.locator("[data-p37-added]")).toBeEnabled();
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("all of them land on the Jan partition");
  await expect(sim.locator('[data-fs-node="p0"]')).toContainText("Hot partition");
  await expect(bars(page)).toHaveText(["1 partitions", "1 partitions"]);
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("Hot key: every request names the same key");

  await page.locator("[data-p37-added]").check();
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("Adding partitions does not split one key: the hot key still lands on 1 partition.");
  await expect(sim.locator('[data-fs-node="p12"]')).toBeVisible();
  await expect(sim.locator('[data-fs-node="p0"]')).toContainText("Hot partition");
  await expect(bars(page)).toHaveText(["1 partitions", "1 partitions"]);

  await page.locator("[data-p37-hot]").uncheck();
  await expect(bars(page)).toHaveText(["12 partitions", "12 partitions"]);
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("One customer's year touches 12 month partitions.");
});

test("skill 37 follows the customer count", async ({ page }) => {
  const sim = await openSkill37(page);
  await page.locator('input[name="customers"]').fill("6");
  await page.locator('input[name="customers"]').dispatchEvent("input");
  await page.locator("[data-p37-scope]").selectOption("all");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("All customers touch 6 partitions.");
  await expect(sim.locator('[data-fs-node="p5"]')).toBeVisible();
  await expect(bars(page)).toHaveText(["1 partitions", "6 partitions"]);
});

import { expect, test } from "@playwright/test";

async function openSkill38(page) {
  await page.goto("/#skills/38");
  const sim = page.locator("[data-h38-sim]");
  await expect(sim.locator("svg.h38-svg")).toBeVisible();
  return sim;
}

const result = page => page.locator("[data-h38-result]");
const bars = page => page.locator("#simulator .lesson-bars b");
const tableRow = (page, key) => page.locator("[data-h38-table] tbody tr").filter({ has: page.locator("td", { hasText: new RegExp("^" + key + "$") }) });

test("skill 38 shows the ring before and after the new node, and a virtual-node ring", async ({ page }) => {
  await openSkill38(page);
  const ring = page.locator('[data-skill-diagram="h38-ring"]');
  await expect(ring).toBeVisible();
  await expect(ring).toContainText("Start: nodes at 40 and 80");
  await expect(ring).toContainText("After adding a node at 30");
  await expect(ring).toContainText("1 of 2 keys moved");
  await expect(ring).toContainText("key 90 would belong to 40 before the new node, and to 30 after it");
  const vnodes = page.locator('[data-skill-diagram="h38-vnodes"]');
  await expect(vnodes).toBeVisible();
  await expect(vnodes).toContainText("Node C joins with three positions");
  await expect(vnodes).toContainText("Cassandra 2.x used 256 random tokens per node by default.");
});

test("skill 38 starts with the lab default, node 30 added, and follows the lab checkbox", async ({ page }) => {
  await openSkill38(page);
  await expect(page.locator("[data-h38-add]")).toBeChecked();
  await expect(result(page)).toHaveText("Key 10 moves from Node 40 to Node 30. Key 50 stays at Node 80. 1 of 2 keys moved.");
  await expect(bars(page)).toHaveText(["1 keys", "1 keys"]);

  await page.locator('input[name="addNode"]').uncheck();
  await expect(page.locator("[data-h38-add]")).not.toBeChecked();
  await expect(result(page)).toHaveText("Key 10 stays at Node 40. Key 50 stays at Node 80. 0 of 2 keys moved.");
  await expect(bars(page)).toHaveText(["0 keys", "2 keys"]);

  await page.locator("[data-h38-add]").check();
  await expect(page.locator('input[name="addNode"]')).toBeChecked();
  await expect(bars(page)).toHaveText(["1 keys", "1 keys"]);
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("Key 10 moves from 40 to 30.");
});

test("skill 38 key 90 wraps around to node 40, then to node 30", async ({ page }) => {
  await openSkill38(page);
  await page.locator("[data-h38-add]").uncheck();
  await page.locator("[data-h38-k90]").check();
  await expect(tableRow(page, 90)).toContainText("Node 40");
  await expect(result(page)).toContainText("Key 90 stays at Node 40.");
  await page.locator("[data-h38-add]").check();
  await expect(result(page)).toContainText("Key 90 moves from Node 40 to Node 30.");
  await expect(result(page)).toContainText("2 of 3 keys moved.");
});

test("skill 38 removing node 40 moves its keys to the next node clockwise", async ({ page }) => {
  await openSkill38(page);
  await page.locator("[data-h38-add]").uncheck();
  await page.locator("[data-h38-remove]").check();
  await expect(result(page)).toContainText("Key 10 moves from Node 40 to Node 80. Key 50 stays at Node 80. 1 of 2 keys moved.");
  await expect(page.locator("[data-h38-sim] .h38-node")).toHaveCount(1);
  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator("[data-h38-remove]")).not.toBeChecked();
  await expect(page.locator("[data-h38-add]")).toBeChecked();
});

test("skill 38 virtual nodes give each node three positions", async ({ page }) => {
  await openSkill38(page);
  await page.locator("[data-h38-add]").uncheck();
  await page.locator("[data-h38-vnode]").check();
  await expect(page.locator("[data-h38-sim] .h38-node")).toHaveCount(6);
  await expect(result(page)).toContainText("Key 10 stays at A 15. Key 50 stays at B 65.");
  await page.locator("[data-h38-add]").check();
  await expect(page.locator("[data-h38-sim] .h38-node")).toHaveCount(9);
  await expect(result(page)).toContainText("Key 10 moves from A 15 to C 12.");
});

test("skill 38 lab chart, stats and status follow the drawing when node 40 is removed", async ({ page }) => {
  await openSkill38(page);
  await page.locator("[data-h38-add]").uncheck();
  await page.locator("[data-h38-remove]").check();
  await expect(bars(page)).toHaveText(["1 keys", "1 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["80", "80"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 moves from 40 to 80. Key 50 stays at 80.");
  await expect(result(page)).not.toContainText("counts only keys 10 and 50");

  await page.locator("[data-h38-remove]").uncheck();
  await expect(bars(page)).toHaveText(["0 keys", "2 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["40", "80"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 stays at 40. Key 50 stays at 80.");
});

test("skill 38 lab chart, stats and status follow the drawing in virtual-nodes mode", async ({ page }) => {
  await openSkill38(page);
  await page.locator("[data-h38-vnode]").check();
  await expect(bars(page)).toHaveText(["1 keys", "1 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["C 12", "B 65"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 moves from A 15 to C 12. Key 50 stays at B 65.");

  await page.locator("[data-h38-add]").uncheck();
  await expect(bars(page)).toHaveText(["0 keys", "2 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["A 15", "B 65"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 stays at A 15. Key 50 stays at B 65.");

  await page.locator("[data-h38-vnode]").uncheck();
  await expect(bars(page)).toHaveText(["0 keys", "2 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["40", "80"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 stays at 40. Key 50 stays at 80.");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator("[data-h38-vnode]")).not.toBeChecked();
  await expect(bars(page)).toHaveText(["1 keys", "1 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["30", "80"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 moves from 40 to 30. Key 50 stays at 80.");
});

test("skill 38 chart, stats and status include key 90 when node 40 is removed", async ({ page }) => {
  await openSkill38(page);
  await page.locator("[data-h38-add]").uncheck();
  await page.locator("[data-h38-remove]").check();
  await page.locator("[data-h38-k90]").check();
  await expect(result(page)).toContainText("Key 90 moves from Node 40 to Node 80.");
  await expect(result(page)).toContainText("2 of 3 keys moved.");
  await expect(bars(page)).toHaveText(["2 keys", "1 keys"]);
  await expect(page.locator("#simulator .lesson-chart figcaption")).toHaveText("Keys on this three-key ring");
  await expect(page.locator("#simulator .lesson-stats dt")).toHaveText(["Owner of 10", "Owner of 50", "Owner of 90"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["80", "80", "80"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 moves from 40 to 80. Key 50 stays at 80. Key 90 moves from 40 to 80.");

  await page.locator("[data-h38-remove]").uncheck();
  await expect(bars(page)).toHaveText(["0 keys", "3 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["40", "80", "40"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 stays at 40. Key 50 stays at 80. Key 90 stays at 40.");

  await page.locator("[data-h38-add]").check();
  await expect(bars(page)).toHaveText(["2 keys", "1 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["30", "80", "30"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 moves from 40 to 30. Key 50 stays at 80. Key 90 moves from 40 to 30.");

  await page.locator("[data-h38-k90]").uncheck();
  await expect(bars(page)).toHaveText(["1 keys", "1 keys"]);
  await expect(page.locator("#simulator .lesson-chart figcaption")).toHaveText("Keys on this two-key ring");
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["30", "80"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 moves from 40 to 30. Key 50 stays at 80.");
});

test("skill 38 chart, stats and status include key 90 in virtual-nodes mode", async ({ page }) => {
  await openSkill38(page);
  await page.locator("[data-h38-vnode]").check();
  await page.locator("[data-h38-k90]").check();
  await expect(result(page)).toContainText("Key 90 stays at B 95.");
  await expect(bars(page)).toHaveText(["1 keys", "2 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["C 12", "B 65", "B 95"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 moves from A 15 to C 12. Key 50 stays at B 65. Key 90 stays at B 95.");

  await page.locator("[data-h38-add]").uncheck();
  await page.locator("[data-h38-remove]").check();
  await expect(bars(page)).toHaveText(["1 keys", "2 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["B 30", "B 65", "B 95"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 moves from A 15 to B 30. Key 50 stays at B 65. Key 90 stays at B 95.");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator("[data-h38-k90]")).not.toBeChecked();
  await expect(bars(page)).toHaveText(["1 keys", "1 keys"]);
  await expect(page.locator("#simulator .lesson-stats dd")).toHaveText(["30", "80"]);
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("Key 10 moves from 40 to 30. Key 50 stays at 80.");
});

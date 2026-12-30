import { expect, test } from "@playwright/test";

async function openSkill35(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/35");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const result = page => page.locator("[data-r35-result]");
const bars = page => page.locator("#simulator .lesson-bars b");

test("skill 35 shows the C4 deployment variants and the dynamic write paths", async ({ page }) => {
  await openSkill35(page);
  const deployment = page.locator('[data-skill-diagram="r35-deployment"]');
  await expect(deployment).toBeVisible();
  await expect(deployment).toContainText("Leader-follower");
  await expect(deployment).toContainText("Multi-leader");
  await expect(deployment).toContainText("Leaderless (Dynamo, 2007)");
  await expect(deployment).toContainText("WAL (async by default)");
  await expect(deployment).toContainText("Common (N, R, W) = (3, 2, 2)");
  const dynamic = page.locator('[data-skill-diagram="r35-dynamic"]');
  await expect(dynamic).toBeVisible();
  await expect(dynamic).toContainText("3. WAL record");
  await expect(dynamic).toContainText("4. Ack (2 of 3)");
});

test("skill 35 leader-follower writes only on the primary and ships WAL to the standby", async ({ page }) => {
  const sim = await openSkill35(page);
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("The primary accepted the write");
  await expect(result(page)).toContainText("shipped the WAL record to the standby, which applies it.");
  await expect(sim.locator('[data-fs-node="db-B"] .fs-badge text')).toHaveText("1");
  await expect(bars(page).first()).toHaveText("1");

  await page.locator("[data-r35-target]").selectOption("B");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("Region B is a standby. It refused the write");
  await expect(sim.locator(".fs-counters .is-drop dd")).toHaveText("1");

  await page.locator("[data-r35-read]").click();
  await expect(result(page)).toContainText("hot standby in region B answered a read-only query");
});

test("skill 35 multi-leader accepts writes in both regions and counts one conflict", async ({ page }) => {
  const sim = await openSkill35(page);
  await page.locator('select[name="mode"]').selectOption("multi");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("Leader A accepted the write");
  await expect(sim.locator('[data-fs-node="db-A"]')).toContainText("Profile v1 from A");
  await expect(bars(page).nth(2)).toHaveText("1");

  await page.locator("[data-r35-conflict]").click();
  await expect(result(page)).toContainText("counts 1 conflict");
  await expect(sim.locator('[data-fs-node="db-B"]')).toContainText("Profile v1 from B");
  await expect(bars(page).nth(0)).toHaveText("2");
  await expect(bars(page).nth(2)).toHaveText("1");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("counts 1 conflict");
});

test("skill 35 leaderless write is coordinated by a preference-list node and waits for 2 of 3", async ({ page }) => {
  const sim = await openSkill35(page);
  await page.locator('select[name="mode"]').selectOption("leaderless");
  await expect(page.locator("[data-r35-target-label]")).toBeHidden();
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("coordinator in the key's preference list");
  await expect(result(page)).toContainText("after 2 of 3 replicas had the write, counting itself");
  await expect(sim.locator('[data-fs-node="coord"]')).toContainText("Replica 1");
  await expect(bars(page).nth(1)).toHaveText("2");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("waits for 2 acknowledgements");
});

test("skill 35 follows the region count", async ({ page }) => {
  const sim = await openSkill35(page);
  await page.locator('input[name="regions"]').fill("4");
  await page.locator('input[name="regions"]').dispatchEvent("input");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("the 3 standbys, which apply it.");
  await expect(sim.locator('[data-fs-node="db-D"]')).toBeVisible();
  await expect(sim.locator('[data-fs-node="db-D"] .fs-badge text')).toHaveText("1");
});

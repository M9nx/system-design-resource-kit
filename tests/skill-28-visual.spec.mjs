import { expect, test } from "@playwright/test";

async function openSkill28(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/28");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

test("skill 28 shows both UML sequence diagrams and the scoreboard table", async ({ page }) => {
  await openSkill28(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-invalidation-race"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-invalidation-race"]')).toContainText("Late SET key = 100");
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-invalidation-guard"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-invalidation-guard"]')).toContainText("CAS REJECTED (v1 != gen 2)");
  await expect(page.locator('#walkthrough [data-skill-diagram="invalidation-scoreboard"] table')).toBeVisible();
});

test("skill 28 simulation syncs with guard, delete order and TTL expiry", async ({ page }) => {
  const sim = await openSkill28(page);
  const form = page.locator("[data-lesson-lab-form]");
  const status = page.locator("[data-lesson-lab-status]");
  const storedBar = page.locator("#simulator .lesson-bars li").nth(1).locator("b");
  const board = page.locator("[data-inv-scoreboard]");

  // Default: guard off, v1 vs gen 2 -> stale 100 stored
  await expect(storedBar).toHaveText("100");
  await expect(sim.locator('[data-fs-node="cache"]')).toContainText("100 (STALE refill)");
  await expect(board).toContainText("100 (STALE refill)");

  // Turn guard on -> late v1 refill is rejected
  await form.locator('[name="guard"]').check();
  await expect(storedBar).toHaveText("Rejected");
  await expect(sim.locator('[data-fs-node="cache"]')).toContainText("Empty (v1 rejected)");
  await expect(status).toContainText("refill is rejected");
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters .is-drop dd")).toHaveText("1");

  // Delete after store update -> reader loads v2 (80) and stores 80
  await page.locator('[data-inv-order="after"]').click();
  await expect(storedBar).toHaveText("80");
  await expect(sim.locator('[data-fs-node="cache"]')).toContainText("80 (fresh)");

  // Expire TTL -> key disappears, next step reloads 80
  await page.locator("[data-inv-ttl]").click();
  await expect(sim.locator('[data-fs-node="cache"]')).toContainText("Expired (TTL)");
  await expect(status).toContainText("TTL expired");
  await expect(storedBar).toHaveText("Expired (TTL)");
  await expect(page.locator("#simulator .lesson-stats dd").first()).toHaveText("No (expired by TTL)");
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator('[data-fs-node="cache"]')).toContainText("80 (fresh)");
  await expect(storedBar).toHaveText("80");
  await expect(page.locator("#simulator .lesson-stats dd").first()).toHaveText("Yes (reloaded 80 after TTL)");
});

test("skill 28 reloads 80 after the TTL even when the cache held a stale 100", async ({ page }) => {
  const sim = await openSkill28(page);
  const status = page.locator("[data-lesson-lab-status]");
  const storedBar = page.locator("#simulator .lesson-bars li").nth(1).locator("b");
  const stored = page.locator("#simulator .lesson-stats dd").first();
  const board = page.locator("[data-inv-scoreboard]");

  // Default race leaves a stale 100 in the cache
  await expect(storedBar).toHaveText("100");
  await page.locator("[data-inv-ttl]").click();
  await expect(storedBar).toHaveText("Expired (TTL)");

  // The miss after expiry loads 80 from the store, everywhere, and keeps it
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator('[data-fs-node="cache"]')).toContainText("80 (fresh)");
  await expect(board).toContainText("80 (fresh)");
  await expect(storedBar).toHaveText("80");
  await expect(stored).toHaveText("Yes (reloaded 80 after TTL)");
  await expect(status).toContainText("reloaded 80");
  await sim.locator("[data-fs-step]").click();
  await expect(storedBar).toHaveText("80");
  await expect(sim.locator('[data-fs-node="cache"]')).toContainText("80 (fresh)");
});

test("skill 28 simulation reset while expired restores the lab values", async ({ page }) => {
  const sim = await openSkill28(page);
  const storedBar = page.locator("#simulator .lesson-bars li").nth(1).locator("b");
  await page.locator("[data-inv-ttl]").click();
  await expect(storedBar).toHaveText("Expired (TTL)");
  await sim.locator("[data-fs-reset]").click();
  await expect(sim.locator('[data-fs-node="cache"]')).toContainText("100 (STALE refill)");
  await expect(storedBar).toHaveText("100");
  await expect(page.locator("#simulator .lesson-stats dd").first()).toHaveText("Yes");
  await expect(page.locator("[data-lesson-lab-status]")).not.toContainText("TTL expired");
});

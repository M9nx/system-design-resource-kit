import { expect, test } from "@playwright/test";

async function openSkill9(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/9");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

test("skill 9 shows UML sequence diagram and three-column consistency table", async ({ page }) => {
  await openSkill9(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-consistency-order"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="seq-consistency-order"]')).toContainText("100 ms: Reply arrives first");
  await expect(page.locator('#walkthrough [data-skill-diagram="consistency-columns"] table')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="consistency-columns"]')).toContainText("holds Reply until Post arrives");
});

test("skill 9 simulation syncs with strong, eventual, causal models and 120ms/200ms read times", async ({ page }) => {
  const sim = await openSkill9(page);
  const stats = page.locator("#simulator .lesson-stats dd");

  // Default: causal @ 120 ms -> reply parked on follower, reader sees nothing yet
  await expect(sim.locator('[data-fs-node="follower"]')).toContainText("Reply held for Post");
  await expect(sim.locator('[data-fs-node="reader"]')).toContainText("No messages yet");
  await expect(stats.nth(2)).toHaveText("No messages yet");

  // Switch to eventual @ 120 ms -> reader sees Reply only
  await page.locator('[data-cm-model="eventual"]').click();
  await expect(sim.locator('[data-fs-node="reader"]')).toContainText("Reply");
  await expect(stats.nth(1)).toHaveText("Reply");

  // Switch to strong @ 120 ms -> reader reads leader and sees Original post + Reply
  await page.locator('[data-cm-model="strong"]').click();
  await expect(sim.locator('[data-fs-node="reader"]')).toContainText("Original post + Reply");
  await expect(stats.nth(0)).toHaveText("Original post and Reply");

  // Switch back to causal and jump to 200 ms -> all three show both
  await page.locator('[data-cm-model="causal"]').click();
  await page.locator('[data-cm-time="200"]').click();
  await expect(sim.locator('[data-fs-node="follower"]')).toContainText("Has Post + Reply");
  await expect(sim.locator('[data-fs-node="reader"]')).toContainText("Original post + Reply");
  await expect(stats.nth(2)).toHaveText("Original post and Reply");
});

test("skill 9 Reset lab restores the causal model and the 120 ms read", async ({ page }) => {
  const sim = await openSkill9(page);
  const stats = page.locator("#simulator .lesson-stats dd");
  const defaults = async () => {
    await expect(page.locator('[data-cm-model="causal"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-cm-model="strong"]')).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator('[data-cm-time="120"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-cm-time="200"]')).toHaveAttribute("aria-pressed", "false");
    await expect(sim.locator('[data-fs-node="follower"]')).toContainText("Follower (causal)");
    await expect(sim.locator('[data-fs-node="follower"]')).toContainText("Reply held for Post @ 180 ms");
    await expect(sim.locator('[data-fs-node="reader"]')).toContainText("Reader @ 120 ms");
    await expect(sim.locator('[data-fs-node="reader"]')).toContainText("No messages yet");
    await expect(stats.nth(2)).toHaveText("No messages yet");
    await expect(page.locator('[data-lesson-lab-form] [name="at"]')).toHaveValue("120");
  };
  await defaults();

  await page.locator('[data-cm-model="strong"]').click();
  await page.locator('[data-cm-time="200"]').click();
  await expect(sim.locator('[data-fs-node="reader"]')).toContainText("Reader @ 200 ms");
  await page.locator("[data-lesson-lab-reset]").click();
  await defaults();

  await page.locator('[data-cm-model="eventual"]').click();
  await page.locator('[data-cm-time="200"]').click();
  await sim.locator("[data-fs-reset]").click();
  await defaults();
});

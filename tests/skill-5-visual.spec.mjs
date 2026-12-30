import { expect, test } from "@playwright/test";

test("skill 5 shows C4 Deployment three-snapshot diagram, numbers table and existing Request Flow", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/5");
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-scaling-deployment"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-scaling-deployment"]')).toContainText("Usually needs a stop to resize");
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-scaling-deployment"]')).toContainText("More API copies do NOT scale DB");
  await expect(page.locator('#walkthrough [data-skill-diagram="scaling-numbers-table"] table')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="scaling-numbers-table"]')).toContainText("650 RPS");
  // Existing Request Flow remains intact
  await expect(page.locator("#walkthrough [data-flow-sim] .flow-svg")).toBeVisible();
  await expect(page.locator("#scaling-flows")).toContainText("Scale up");
  await expect(page.locator("#scaling-flows")).toContainText("Scale out");
});

test("skill 5 stateless session overlay syncs with session mode and server failure", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/5");
  const overlay = page.locator("[data-stateless-overlay]");
  await expect(overlay).toBeVisible();
  await expect(overlay.locator("[data-session-tier]")).toHaveText("Stateful (in-memory)");
  await expect(overlay.locator("[data-session-note]")).toContainText("sticks the user to one box");

  // Trigger one API server down via lab checkbox
  await page.locator('#scaling-inputs [name="failure"]').check();
  await expect(overlay.locator("[data-session-fail]")).toHaveText("API A sessions dropped");

  // Switch to shared session store
  await overlay.locator('[data-session-mode="shared"]').click();
  await expect(overlay.locator("[data-session-tier]")).toHaveText("Stateless API tier");
  await expect(overlay.locator("[data-session-fail]")).toHaveText("Surviving copies continue");
  await expect(overlay.locator("[data-session-note]")).toContainText("remaining 2 API copies");
});

test("skill 5 Request Flow Reset returns the session overlay and controls to the default", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/5");
  const flow = page.locator("#walkthrough [data-flow-sim]");
  await expect(flow.locator("[data-session-layer]")).toHaveCount(1);
  const overlay = page.locator("[data-stateless-overlay]");
  await expect(flow.locator("[data-session-overlay-title]")).toHaveText("Sessions: inside each API copy's memory");

  await flow.locator(".flow-scenes button").nth(3).click();
  await overlay.locator('[data-session-mode="shared"]').click();
  await page.locator('#scaling-inputs [name="failure"]').check();
  await expect(flow.locator("[data-session-overlay-title]")).toHaveText("Sessions: in one shared session store");
  await expect(flow.locator("[data-session-store]")).toHaveCount(1);
  await expect(overlay.locator("[data-session-tier]")).toHaveText("Stateless API tier");

  await flow.locator("[data-flow-reset]").click();
  await expect(flow.locator("[data-session-overlay-title]")).toHaveText("Sessions: inside each API copy's memory");
  await expect(flow.locator("[data-session-store]")).toHaveCount(0);
  await expect(flow.locator("[data-session-tag]")).toHaveText(["own sessions"]);
  await expect(overlay.locator('[data-session-mode="memory"]')).toHaveAttribute("aria-pressed", "true");
  await expect(overlay.locator('[data-session-mode="shared"]')).toHaveAttribute("aria-pressed", "false");
  await expect(overlay.locator("[data-session-tier]")).toHaveText("Stateful (in-memory)");
  await expect(flow.locator(".flow-scenes button").first()).toHaveAttribute("aria-pressed", "true");
  // Reset also clears the lab failure so no drawing, lab card or status still shows a down server.
  await expect(page.locator('#scaling-inputs [name="failure"]')).not.toBeChecked();
  await expect(flow.locator("[data-session-lost]")).toHaveCount(0);
  await expect(flow.locator('[data-session-tag="lost"]')).toHaveCount(0);
  await expect(overlay.locator("[data-session-fail]")).toHaveText("At risk if API A stops");
  await expect(page.locator("#scaling-flows .is-down")).toHaveCount(0);
  await expect(page.locator("#scaling-status")).toContainText("At 600 RPS");
});

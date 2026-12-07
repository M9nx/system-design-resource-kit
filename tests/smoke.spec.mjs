import { expect, test } from "@playwright/test";

const sheet = /1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/;

test("homepage loads with the curriculum credit and skill count", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/System Design Resource Kit/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Traffic spikes");
  await expect(page.locator(".hero-badge")).toContainText("99 skills");
  await expect(page.locator("[data-skill-total]")).toHaveText("99 skills");
  await expect(page.locator("[data-curriculum-snapshot]")).toHaveText("links compiled July 2026");
  const credit = page.getByRole("link", { name: "Avinash Singh's System Design Resource KIT" });
  await expect(credit).toBeVisible();
  await expect(credit).toHaveAttribute("href", sheet);
  await page.setViewportSize({ width: 390, height: 844 });
  await credit.scrollIntoViewIfNeeded();
  await expect(credit).toBeVisible();
});

test("request flow simulation renders and switches scenes", async ({ page }) => {
  await page.goto("/#roadmap");
  const hero = page.locator("[data-flow-hero]");
  const note = hero.locator("[data-flow-note]");
  await expect(hero.locator(".flow-node")).toHaveCount(5);
  await expect(hero.locator(".flow-token").first()).toBeAttached();
  await expect(note).toContainText("shared database hits its limit");
  await hero.getByRole("button", { name: "One path" }).click();
  await expect(hero.getByRole("button", { name: "One path" })).toHaveAttribute("aria-pressed", "true");
  await expect(hero.locator(".flow-node")).toHaveCount(3);
  await expect(hero.locator(".flow-token").first()).toBeAttached();
  await expect(note).toHaveText("One API handles every request with capacity to spare.");
  await expect(hero.locator("[data-flow-demand]")).toHaveText("120");
  await expect(hero.locator("[data-flow-served]")).toHaveText("120");
});

test("scalability lab reports a new capacity result", async ({ page }) => {
  await page.goto("/#skills/5");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Scalability");
  const status = page.locator("#scaling-status");
  await expect(status).toHaveText("At 600 RPS: scale up serves 500 RPS; scale out serves 600 RPS.");
  await page.getByRole("button", { name: "Slow database" }).click();
  await expect(status).toHaveText("At 600 RPS: scale up serves 350 RPS; scale out serves 350 RPS.");
  await expect(page.locator("#scaling-results")).toContainText("350");
});

test("in-browser coding check reports a result", async ({ page }) => {
  await page.goto("/#phase-2");
  await expect(page.getByRole("heading", { level: 2, name: "Hand coding" })).toBeVisible();
  const editor = page.getByRole("textbox", { name: "Your code" });
  await editor.fill("function countUnique(ids) {\n  return new Set(ids).size;\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const status = page.locator("[data-code-status]");
  await expect(status).toHaveText("2 of 2 tests passed.");
  await expect(status).toHaveAttribute("data-result", "correct");
  await expect(page.locator(".code-practice-results li").first()).toContainText("Pass");
});

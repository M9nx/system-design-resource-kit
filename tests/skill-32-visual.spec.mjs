import { expect, test } from "@playwright/test";

async function openSkill32(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/32");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const result = page => page.locator("[data-db32-result]");
const lit = (page, store) => page.locator('[data-db32-store="' + store + '"] tr.is-lit');

test("skill 32 shows the ER diagram, the key-value map and the comparison table", async ({ page }) => {
  await openSkill32(page);
  const diagram = page.locator('[data-skill-diagram="db32-model"]');
  await expect(diagram).toBeVisible();
  await expect(diagram).toContainText("customer_id (FK)");
  await expect(diagram).toContainText("NOT NULL");
  await expect(diagram).toContainText("orders.customer_id references customers.id");
  await expect(diagram).toContainText("session:4");
  const table = page.locator('[data-skill-diagram="db32-compare"]');
  await expect(table).toContainText("Relational read");
  await expect(table).toContainText("Key lookup");
});

test("skill 32 relational read lights one customer row and its orders", async ({ page }) => {
  const sim = await openSkill32(page);
  await expect(result(page)).toHaveText("Press Step to send the request.");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toHaveText("Relational read of customer 1 opened 1 customer row + 3 order rows = 4 rows.");
  await expect(lit(page, "tables")).toHaveCount(4);
  await expect(page.locator("#simulator .lesson-bars b").first()).toHaveText("4 records");

  await page.locator('input[name="ordersEach"]').fill("5");
  await page.locator('input[name="ordersEach"]').dispatchEvent("input");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toHaveText("Relational read of customer 1 opened 1 customer row + 5 order rows = 6 rows.");
  await expect(lit(page, "tables")).toHaveCount(6);
  await expect(page.locator("#simulator .lesson-bars b").first()).toHaveText("6 records");

  await page.locator("[data-db32-scope]").selectOption("all");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toHaveText("Relational read of every customer opened 4 customer rows + 20 order rows = 24 rows.");
  await expect(lit(page, "tables")).toHaveCount(24);
});

test("skill 32 foreign key rejects an order for a missing customer", async ({ page }) => {
  await openSkill32(page);
  await page.locator("[data-db32-insert]").click();
  await expect(result(page)).toContainText("Insert rejected: customer_id 5 does not appear in customers.");
  await expect(page.locator("[data-db32-rejected]")).toBeVisible();
  await expect(page.locator("#simulator .fs-counters .is-drop dd")).toHaveText("1");
});

test("skill 32 session lookup lights one key", async ({ page }) => {
  const sim = await openSkill32(page);
  await page.locator('select[name="model"]').selectOption("session");
  await expect(page.locator("[data-db32-insert]")).toBeDisabled();
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toHaveText("Session lookup for customer 1 opened 1 key.");
  await expect(lit(page, "session")).toHaveCount(1);
  await expect(lit(page, "tables")).toHaveCount(0);
  await expect(sim.locator('[data-fs-node="kv"]')).not.toHaveClass(/is-quiet/);
  await expect(page.locator("#simulator .lesson-bars b").first()).toHaveText("1 records");

  await page.locator("[data-db32-scope]").selectOption("all");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toHaveText("Session lookups for every customer opened 4 keys.");
  await expect(lit(page, "session")).toHaveCount(4);
});

import { expect, test } from "@playwright/test";

async function openSkill18(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/18");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const bars = page => page.locator("#simulator .lesson-bars b");
const stats = page => page.locator("#simulator .lesson-stats dd");
const message = page => page.locator("[data-l18-message]");

async function setNumber(page, name, value) {
  const input = page.locator('#simulator input[name="' + name + '"]');
  await input.fill(String(value));
  await input.dispatchEvent("input");
}

test("skill 18 shows the four gRPC call types and the byte table", async ({ page }) => {
  await openSkill18(page);
  const sequence = page.locator('[data-skill-diagram="l18-sequence"]');
  await expect(sequence).toBeVisible();
  for (const text of ["Unary", "Server streaming", "Client streaming", "Bidirectional", "grpc-status"]) {
    await expect(sequence).toContainText(text);
  }
  const table = page.locator('[data-skill-diagram="l18-bytes"]');
  await expect(table.locator("tbody tr")).toHaveCount(4);
  await expect(table).toContainText("10 bytes");
  await expect(table).toContainText("26 bytes");
});

test("skill 18 default reading is 5 Protobuf bytes, 10 with the prefix and 26 as JSON", async ({ page }) => {
  await openSkill18(page);
  await expect(message(page)).toContainText("Field 1: 08 07");
  await expect(message(page)).toContainText("Field 2: 10 80 01");
  await expect(message(page).locator("p").first()).toHaveText("Protobuf body: 5 bytes. With the prefix: 10 bytes. JSON body: 26 bytes.");
  await expect(bars(page)).toHaveText(["26 bytes", "5 bytes", "10 bytes"]);
  await expect(page.locator("[data-l18-rpc]")).toHaveAttribute("data-l18-rpc", "unary");
});

test("skill 18 omits a zero value and follows the RPC type without changing the byte counts", async ({ page }) => {
  const sim = await openSkill18(page);
  await setNumber(page, "reading", 0);
  await expect(message(page)).toContainText("value is 0, so the default is not sent");
  await expect(message(page)).not.toContainText("Field 2: 10");
  await expect(message(page).locator("p").first()).toHaveText("Protobuf body: 2 bytes. With the prefix: 7 bytes. JSON body: 24 bytes.");
  await expect(bars(page)).toHaveText(["24 bytes", "2 bytes", "7 bytes"]);
  await expect(stats(page)).toHaveText(["5 bytes", "Omitted by this schema"]);

  await page.locator("[data-l18-type]").selectOption("bidi");
  await expect(page.locator("[data-l18-rpc]")).toContainText("3 requests, 3 responses");
  await expect(sim.locator(".fs-node-detail")).toContainText(["Sends 3 requests", "Bidirectional streaming", "Sends 3 responses"]);
  await expect(bars(page)).toHaveText(["24 bytes", "2 bytes", "7 bytes"]);
  for (let k = 0; k < 3; k++) await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters dd")).toHaveText(["3", "2", "1", "0"]);

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator("[data-l18-type]")).toHaveValue("unary");
  await expect(message(page).locator("p").first()).toHaveText("Protobuf body: 5 bytes. With the prefix: 10 bytes. JSON body: 26 bytes.");
  await expect(bars(page)).toHaveText(["26 bytes", "5 bytes", "10 bytes"]);
});

test("skill 18 Reset lab restores the RPC type, drawing, counters, bytes and chart to the defaults", async ({ page }) => {
  const sim = await openSkill18(page);
  await setNumber(page, "reading", 0);
  await setNumber(page, "count", 3);
  await page.locator("[data-l18-type]").selectOption("server");
  for (let k = 0; k < 2; k++) await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters dd").first()).toHaveText("2");
  await expect(message(page)).toContainText("value is 0");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator('#simulator input[name="reading"]')).toHaveValue("128");
  await expect(page.locator('#simulator input[name="count"]')).toHaveValue("1");
  await expect(page.locator("[data-l18-type]")).toHaveValue("unary");
  await expect(page.locator("[data-l18-rpc]")).toHaveAttribute("data-l18-rpc", "unary");
  await expect(sim.locator(".fs-counters dd")).toHaveText(["0", "0", "0", "0"]);
  await expect(sim.locator("[data-fs-tick]")).toHaveText("Step 0");
  await expect(sim.locator(".fs-node-detail")).toContainText(["Sends 1 request", "Unary", "Sends 1 response"]);
  await expect(message(page)).toContainText("Field 2: 10 80 01");
  await expect(message(page).locator("p").first()).toHaveText("Protobuf body: 5 bytes. With the prefix: 10 bytes. JSON body: 26 bytes.");
  await expect(bars(page)).toHaveText(["26 bytes", "5 bytes", "10 bytes"]);
});

test("skill 18 diagrams do not widen the page at 390 px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSkill18(page);
  await expect(page.locator('[data-skill-diagram="l18-bytes"] .lb-types-scroll')).toHaveCSS("overflow-x", "auto");
  const widths = await page.evaluate(() => {
    const withDiagrams = document.documentElement.scrollWidth;
    const figures = [...document.querySelectorAll("#walkthrough [data-skill-diagram]")];
    figures.forEach(f => { f.style.display = "none"; });
    const withoutDiagrams = document.documentElement.scrollWidth;
    figures.forEach(f => { f.style.display = ""; });
    return { withDiagrams, withoutDiagrams };
  });
  expect(widths.withDiagrams).toBe(widths.withoutDiagrams);
  expect(widths.withDiagrams).toBeLessThanOrEqual(390);
});

import { expect, test } from "@playwright/test";

async function openSkill16(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/16");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const bars = page => page.locator("#simulator .lesson-bars b");
const stats = page => page.locator("#simulator .lesson-stats dd");
const tcp = page => page.locator('[data-l16-buffer="tcp"]');
const udp = page => page.locator('[data-l16-buffer="udp"]');

async function setNumber(page, name, value) {
  const input = page.locator('input[name="' + name + '"]');
  await input.fill(String(value));
  await input.dispatchEvent("input");
}

test("skill 16 shows the loss sequence and the TCP versus UDP table", async ({ page }) => {
  await openSkill16(page);
  const sequence = page.locator('[data-skill-diagram="l16-sequence"]');
  await expect(sequence).toBeVisible();
  await expect(sequence).toContainText("Piece 2 dropped");
  await expect(sequence).toContainText("At 100 ms: piece 1 only");
  await expect(sequence).toContainText("At 150 ms: pieces 1, 2, 3 in order");
  await expect(sequence).toContainText("Datagrams 1 and 3, no resend");
  const table = page.locator('[data-skill-diagram="l16-compare"]');
  await expect(table.locator("tbody tr")).toHaveCount(3);
  await expect(table).toContainText("Message boundaries");
});

test("skill 16 at 100 ms TCP reads piece 1 while UDP reads datagrams 1 and 3", async ({ page }) => {
  const sim = await openSkill16(page);
  await expect(tcp(page)).toContainText("TCP receiver at 100 ms");
  await expect(tcp(page)).toContainText("held behind gap");
  await expect(tcp(page).locator("p")).toHaveText("TCP app can read: 1");
  await expect(udp(page).locator("p")).toHaveText("UDP app can read: 1, 3");
  await expect(udp(page)).toContainText("Lost, never arrives");
  await expect(bars(page)).toHaveText(["1 pieces", "2 pieces"]);
  await expect(stats(page)).toHaveText(["1", "1, 3"]);

  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters dd")).toHaveText(["2", "1", "1"]);
});

test("skill 16 at 150 ms TCP has recovered piece 2 and reads all three in order", async ({ page }) => {
  await openSkill16(page);
  await setNumber(page, "at", 150);
  await expect(tcp(page)).toContainText("Piece 2read by app");
  await expect(tcp(page).locator("p")).toHaveText("TCP app can read: 1, 2, 3");
  await expect(udp(page).locator("p")).toHaveText("UDP app can read: 1, 3");
  await expect(bars(page)).toHaveText(["3 pieces", "2 pieces"]);
  await expect(stats(page)).toHaveText(["1, 2, 3", "1, 3"]);

  await page.locator('input[name="lost"]').uncheck();
  await setNumber(page, "at", 100);
  await expect(udp(page).locator("p")).toHaveText("UDP app can read: 1, 2, 3");
  await expect(bars(page)).toHaveText(["3 pieces", "3 pieces"]);

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(tcp(page).locator("p")).toHaveText("TCP app can read: 1");
  await expect(udp(page).locator("p")).toHaveText("UDP app can read: 1, 3");
  await expect(bars(page)).toHaveText(["1 pieces", "2 pieces"]);
});

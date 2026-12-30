import { expect, test } from "@playwright/test";

async function openSkill14(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/14");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const stats = page => page.locator("#simulator .lesson-stats dd");
const status = page => page.locator("#simulator [data-lesson-lab-status]");
const result = page => page.locator("[data-l14-result]");
const node = (sim, id) => sim.locator('[data-fs-node="' + id + '"]');

async function setNumber(page, name, value) {
  const input = page.locator('input[name="' + name + '"]');
  await input.fill(String(value));
  await input.dispatchEvent("input");
}

test("skill 14 shows the DNS lookup sequence before the HTTP request", async ({ page }) => {
  await openSkill14(page);
  const sequence = page.locator('[data-skill-diagram="l14-sequence"]');
  await expect(sequence).toBeVisible();
  await expect(sequence).toContainText("Recursive resolver");
  await expect(sequence).toContainText("7. A 192.0.2.10, TTL 60 s");
  await expect(sequence).toContainText("9. TCP connect to 192.0.2.10");
  await expect(sequence).toContainText("10. HTTP GET /books/7");
  await expect(sequence).toContainText("DNS never sees it");
});

test("skill 14 cached lookup at 45 s returns 192.0.2.10 and sends HTTP to the old origin", async ({ page }) => {
  const sim = await openSkill14(page);
  await expect(result(page)).toHaveText("Press Step to look up books.example and then send GET /books/7.");
  await expect(stats(page)).toHaveText(["Cached answer", "192.0.2.10"]);
  await expect(node(sim, "resolver")).toContainText("Cached, 15 s left");

  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("the resolver returns its cached 192.0.2.10, with 15 s of the 60 s TTL left");
  await expect(result(page)).toContainText("The client connects to 192.0.2.10 and sends GET /books/7 there.");
  await expect(node(sim, "client")).toContainText("Got 192.0.2.10");
  await expect(node(sim, "old")).toContainText("Gets /books/7");
  await expect(node(sim, "dns")).toHaveClass(/is-quiet/);
  await expect(sim.locator(".fs-counters dd")).toHaveText(["1", "0", "1", "0", "0"]);
  await expect(status(page)).toHaveText("The authoritative address has changed. This resolver still returns its cached copy.");
});

test("skill 14 lookup at expiry makes a fresh lookup and sends HTTP to the new origin", async ({ page }) => {
  const sim = await openSkill14(page);
  await setNumber(page, "lookup", 60);
  await expect(stats(page)).toHaveText(["Fresh lookup", "192.0.2.20"]);
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("The resolver asks the root, TLD and authoritative servers and gets 192.0.2.20.");
  await expect(node(sim, "new")).toContainText("Gets /books/7");
  await expect(node(sim, "dns")).not.toHaveClass(/is-quiet/);
  await expect(node(sim, "dns")).toContainText("Record 192.0.2.20");
  await expect(sim.locator(".fs-counters dd")).toHaveText(["1", "1", "0", "1", "0"]);

  await setNumber(page, "moved", 90);
  await expect(stats(page)).toHaveText(["Fresh lookup", "192.0.2.10"]);
  await expect(node(sim, "dns")).toContainText("Record 192.0.2.10");
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("gets 192.0.2.10.");
  await expect(node(sim, "old")).toContainText("Gets /books/7");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(result(page)).toHaveText("Press Step to look up books.example and then send GET /books/7.");
  await expect(stats(page)).toHaveText(["Cached answer", "192.0.2.10"]);
  await expect(node(sim, "resolver")).toContainText("Cached, 15 s left");
});

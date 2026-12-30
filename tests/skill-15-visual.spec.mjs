import { expect, test } from "@playwright/test";

async function openSkill15(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/15");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const bars = page => page.locator("#simulator .lesson-bars b");
const stats = page => page.locator("#simulator .lesson-stats dd");
const status = page => page.locator("#simulator [data-lesson-lab-status]");
const result = page => page.locator("[data-l15-result]");
const stages = page => page.locator("[data-l15-stages] li");

async function step(sim, n) {
  for (let i = 0; i < n; i++) await sim.locator("[data-fs-step]").click();
}

test("skill 15 shows the TCP, TLS 1.3 and HTTP sequence with the lesson timings", async ({ page }) => {
  await openSkill15(page);
  const sequence = page.locator('[data-skill-diagram="l15-sequence"]');
  await expect(sequence).toBeVisible();
  for (const text of ["SYN", "SYN-ACK", "ClientHello", "ServerHello", "Certificate", "Finished, then HTTP GET", "First response byte"]) {
    await expect(sequence).toContainText(text);
  }
  await expect(sequence).toContainText("80 + 80 + 80 + 120 = 360 ms");
  await expect(sequence).toContainText("no HTTP status comes back");
});

test("skill 15 steps a new connection to the first response byte at 360 ms", async ({ page }) => {
  const sim = await openSkill15(page);
  await expect(result(page)).toHaveText("Press Step to run the TCP handshake, then TLS 1.3, then HTTP.");
  await expect(stats(page)).toHaveText(["360 ms"]);
  await step(sim, 1);
  await expect(result(page)).toHaveText("TCP handshake done at 80 ms. Next: TLS 1.3 handshake.");
  await step(sim, 2);
  await expect(result(page)).toHaveText("First response byte at 360 ms on the new connection.");
  await expect(stages(page).locator("b")).toHaveText(["80 ms", "160 ms", "360 ms"]);
  await expect(sim.locator('[data-fs-node="client"]')).toContainText("At 360 ms");
  await expect(bars(page)).toHaveText(["80 ms", "80 ms", "200 ms"]);
  await expect(stats(page)).toHaveText(["360 ms"]);
});

test("skill 15 reused connection takes 200 ms and a certificate failure sends no HTTP request", async ({ page }) => {
  const sim = await openSkill15(page);
  await page.locator('select[name="mode"]').selectOption("reuse");
  await expect(stats(page)).toHaveText(["200 ms"]);
  await step(sim, 1);
  await expect(result(page)).toHaveText("First response byte at 200 ms on the reused connection.");
  await expect(stages(page)).toContainText(["Already done"]);
  await expect(sim.locator(".fs-counters dd").first()).toHaveText("1");

  await page.locator('select[name="mode"]').selectOption("invalid");
  await expect(stats(page)).toHaveText(["No response"]);
  await expect(bars(page)).toHaveText(["80 ms", "80 ms", "No HTTP request"]);
  await step(sim, 2);
  await expect(result(page)).toHaveText("Stopped at 160 ms during TLS: the certificate check failed. No HTTP request was sent, so no HTTP status comes back.");
  await expect(stages(page)).toContainText(["Not sent"]);
  await expect(sim.locator('[data-fs-node="server"]')).toContainText("Certificate rejected");
  await expect(status(page)).toHaveText("The modeled attempt stops after 160 ms of network setup. The app receives no HTTP request.");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(result(page)).toHaveText("Press Step to run the TCP handshake, then TLS 1.3, then HTTP.");
  await expect(stats(page)).toHaveText(["360 ms"]);
});

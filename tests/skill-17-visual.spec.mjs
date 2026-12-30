import { expect, test } from "@playwright/test";

async function openSkill17(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/17");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const bars = page => page.locator("#simulator .lesson-bars b");
const stats = page => page.locator("#simulator .lesson-stats dd");
const card = (page, id) => page.locator('[data-l17-card="' + id + '"] p b');
const details = page => page.locator("#simulator .fs-node-detail");

async function setNumber(page, name, value) {
  const input = page.locator('#simulator input[name="' + name + '"]');
  await input.fill(String(value));
  await input.dispatchEvent("input");
}

test("skill 17 shows the three live update sequences and the HTTP exchange table", async ({ page }) => {
  await openSkill17(page);
  const sequence = page.locator('[data-skill-diagram="l17-sequence"]');
  await expect(sequence).toBeVisible();
  for (const text of ["GET (poll 1)", "GET (EventSource)", "GET with Upgrade", "101 Switching Protocols", "frame: chat message"]) {
    await expect(sequence).toContainText(text);
  }
  const table = page.locator('[data-skill-diagram="l17-exchanges"]');
  await expect(table.locator("tbody tr")).toHaveCount(3);
  await expect(table).toContainText("12 + 6 = 18");
  await expect(table).toContainText("1 + 6 = 7");
});

test("skill 17 default session counts 18, 7 and 1 HTTP exchanges in the drawing and the lab", async ({ page }) => {
  await openSkill17(page);
  await expect(card(page, "lp")).toHaveText("18");
  await expect(card(page, "sse")).toHaveText("7");
  await expect(card(page, "ws")).toHaveText("1");
  await expect(page.locator('[data-l17-card="lp"]')).toContainText("12 poll starts, each ended by an event");
  await expect(page.locator(".l17-poll")).toHaveCount(12);
  await expect(details(page)).toContainText(["6 messages to send", "12 poll starts", "1 stream request", "1 handshake", "11 events before 60 s"]);
  await expect(bars(page)).toHaveText(["18 exchanges", "7 exchanges", "1 exchanges"]);
  await expect(stats(page)).toHaveText(["11", "12", "6"]);
});

test("skill 17 follows the lab when polls time out and when the browser sends nothing", async ({ page }) => {
  await openSkill17(page);
  await setNumber(page, "events", 20);
  await setNumber(page, "timeout", 15);
  await setNumber(page, "outgoing", 0);
  await expect(page.locator('[data-l17-card="lp"]')).toContainText("6 poll starts, 3 ended by timeout");
  await expect(page.locator(".l17-poll.is-timeout")).toHaveCount(3);
  await expect(card(page, "lp")).toHaveText("6");
  await expect(card(page, "sse")).toHaveText("1");
  await expect(bars(page)).toHaveText(["6 exchanges", "1 exchanges", "1 exchanges"]);
  await expect(stats(page)).toHaveText(["2", "6", "0"]);

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(card(page, "lp")).toHaveText("18");
  await expect(page.locator(".l17-poll")).toHaveCount(12);
  await expect(bars(page)).toHaveText(["18 exchanges", "7 exchanges", "1 exchanges"]);
});

test("skill 17 Reset lab restores the drawing, counters, timeline and chart to the defaults", async ({ page }) => {
  const sim = await openSkill17(page);
  await setNumber(page, "events", 20);
  await setNumber(page, "timeout", 15);
  await setNumber(page, "outgoing", 0);
  for (let k = 0; k < 4; k++) await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters dd").first()).toHaveText("4");
  await expect(card(page, "lp")).toHaveText("6");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator('#simulator input[name="events"]')).toHaveValue("5");
  await expect(page.locator('#simulator input[name="outgoing"]')).toHaveValue("6");
  await expect(sim.locator(".fs-counters dd")).toHaveText(["0", "0", "0"]);
  await expect(sim.locator("[data-fs-tick]")).toHaveText("Step 0");
  await expect(details(page)).toContainText(["6 messages to send", "12 poll starts", "1 stream request", "1 handshake", "11 events before 60 s"]);
  await expect(page.locator(".l17-poll")).toHaveCount(12);
  await expect(page.locator(".l17-poll.is-timeout")).toHaveCount(0);
  await expect(card(page, "lp")).toHaveText("18");
  await expect(card(page, "sse")).toHaveText("7");
  await expect(card(page, "ws")).toHaveText("1");
  await expect(bars(page)).toHaveText(["18 exchanges", "7 exchanges", "1 exchanges"]);
  await expect(stats(page)).toHaveText(["11", "12", "6"]);
});

test("skill 17 diagrams stay inside their own scroll container at 390 px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSkill17(page);
  const scroll = page.locator('[data-skill-diagram="l17-exchanges"] .lb-types-scroll');
  await expect(scroll).toHaveCSS("overflow-x", "auto");
  // The page can already be wider than 390 px because of the code editor, so compare with the diagrams removed.
  const widths = await page.evaluate(() => {
    const withDiagrams = document.documentElement.scrollWidth;
    const figures = [...document.querySelectorAll("#walkthrough [data-skill-diagram]")];
    figures.forEach(f => { f.style.display = "none"; });
    const withoutDiagrams = document.documentElement.scrollWidth;
    figures.forEach(f => { f.style.display = ""; });
    return { withDiagrams, withoutDiagrams };
  });
  expect(widths.withDiagrams).toBe(widths.withoutDiagrams);
});

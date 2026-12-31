import { expect, test } from "@playwright/test";

// Measure the longest rendered line of each prose block in CSS "ch" units
// (the width of the "0" glyph in that element's font).
async function proseLines(page) {
  return page.evaluate(() => {
    const probe = document.createElement("span");
    probe.textContent = "0".repeat(10);
    probe.style.whiteSpace = "nowrap";
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    const out = [];
    const blocks = document.querySelectorAll(".reader-content p, .reader-content li, .reader-content dd, .reader-header > p:not(.meta)");
    for (const block of blocks) {
      if (block.closest(".source-links") || block.classList.contains("pack-sr")) continue;
      if ([...block.children].some(child => !["SPAN", "STRONG", "EM", "CODE", "A", "B", "I"].includes(child.tagName))) continue;
      const text = block.textContent.trim().replace(/\s+/g, " ");
      if (text.length < 40) continue;
      const rect = block.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      probe.style.fontSize = getComputedStyle(block).fontSize;
      probe.style.fontFamily = getComputedStyle(block).fontFamily;
      block.append(probe);
      const ch = probe.getBoundingClientRect().width / 10;
      probe.remove();
      const range = document.createRange();
      range.selectNodeContents(block);
      const widest = Math.max(...[...range.getClientRects()].filter(r => r.width > 1).map(r => r.width));
      out.push({ ch: widest / ch, text: text.slice(0, 50) });
    }
    return out;
  });
}

test.describe("readable line length", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const row of [5, 13, 21, 50]) {
    test("skill " + row + " prose stays within about 75 characters per line", async ({ page }) => {
      await page.goto("/#skills/" + row);
      await expect(page.locator(".reader-content")).toBeVisible();
      await page.evaluate(() => document.querySelectorAll("details").forEach(d => { d.open = true; }));
      const lines = await proseLines(page);
      expect(lines.length).toBeGreaterThan(0);
      const wide = lines.filter(line => line.ch > 70).map(line => line.ch.toFixed(1) + "ch: " + line.text);
      expect(wide).toEqual([]);
    });
  }

  test("the skill summary in the header is capped too", async ({ page }) => {
    await page.goto("/#skills/50");
    const summary = page.locator(".reader-header > p:not(.meta)").first();
    await expect(summary).toBeVisible();
    const width = await summary.evaluate(element => element.getBoundingClientRect().width);
    expect(width).toBeLessThan(700);
  });
});

test("mobile line length is unchanged at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#skills/21");
  await expect(page.locator(".reader-content")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

import { expect, test } from "@playwright/test";

// At 390px the page itself must be exactly as wide as the screen. Wide content
// (code lines, diagrams) may scroll inside its own container.
const routes = [
  ["home", "/#roadmap"],
  ["skills list", "/#skills"],
  ["phase page", "/#phase-1"],
  ["skill 5 (scalability lesson)", "/#skills/5"],
  ["skill 6 (queue lesson)", "/#skills/6"],
  ["skill 13 (complete lesson)", "/#skills/13"],
  ["skill 17 (complete lesson)", "/#skills/17"],
  ["skill 19 (complete lesson)", "/#skills/19"],
  ["skill 21 (complete lesson)", "/#skills/21"],
  ["skill 24 (complete lesson)", "/#skills/24"],
  ["skill 37 (complete lesson)", "/#skills/37"],
  ["skill 38 (complete lesson)", "/#skills/38"],
  ["skill 50 (stub skill)", "/#skills/50"],
  ["skill 60 (stub skill)", "/#skills/60"]
];

test.describe("mobile width at 390px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const [name, route] of routes) {
    test(name + " is exactly 390px wide", async ({ page }) => {
      await page.goto(route);
      await expect(page.locator("#route")).not.toBeEmpty();
      if (route.includes("/#skills/")) await expect(page.locator(".reader-content")).toBeVisible();
      await page.waitForTimeout(300);
      const size = await page.evaluate(() => ({
        doc: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        client: document.documentElement.clientWidth
      }));
      expect(size.client).toBe(390);
      expect(size.doc).toBeLessThanOrEqual(390);
      expect(size.body).toBeLessThanOrEqual(390);
    });
  }

  test("every skill page fits the 390px viewport", async ({ page }) => {
    test.setTimeout(240_000);
    const wide = [];
    for (let row = 1; row <= 108; row++) {
      await page.goto("/#skills/" + row);
      await expect(page.locator("#route")).not.toBeEmpty();
      await page.waitForTimeout(120);
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      if (width > 390) wide.push(row + ": " + width);
    }
    expect(wide).toEqual([]);
  });

  test("the code editor keeps long lines scrollable inside itself", async ({ page }) => {
    await page.goto("/#skills/21");
    const scroller = page.locator(".cm-scroller").first();
    await expect(scroller).toBeVisible();
    const metrics = await scroller.evaluate(element => {
      element.scrollLeft = 9999;
      return { scrollWidth: element.scrollWidth, clientWidth: element.clientWidth, scrollLeft: element.scrollLeft };
    });
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);
    expect(metrics.scrollLeft).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test("the skill cover stays inside the content column", async ({ page }) => {
    await page.goto("/#skills/21");
    const cover = page.locator("img.skill-cover");
    await expect(cover).toBeVisible();
    const box = await cover.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  });
});

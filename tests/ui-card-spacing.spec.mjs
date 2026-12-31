import { expect, test } from "@playwright/test";

test.describe("catalog meta row on mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const [route, link] of [["/#skills", "Skills Matrix"], ["/#blocks", "Building Blocks"], ["/#cases", "Case Studies"]]) {
    test(route + " keeps the sheet link beside the result count", async ({ page }) => {
      await page.goto(route);
      const meta = page.locator(".catalog-meta");
      await expect(meta).toBeVisible();
      const count = await meta.locator(".result-count").boundingBox();
      const sheet = await meta.getByRole("link", { name: link }).boundingBox();
      const countMiddle = count.y + count.height / 2;
      const sheetMiddle = sheet.y + sheet.height / 2;
      expect(Math.abs(countMiddle - sheetMiddle)).toBeLessThan(6);
      expect(sheet.x).toBeGreaterThan(count.x + count.width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    });
  }

  test("the studied count sits under the result count on the skills list", async ({ page }) => {
    await page.goto("/#skills");
    const count = await page.locator(".result-count").boundingBox();
    const studied = await page.locator("[data-studied-count]").boundingBox();
    expect(studied.y).toBeGreaterThanOrEqual(count.y + count.height - 1);
    expect(Math.abs(studied.x - count.x)).toBeLessThan(2);
  });
});

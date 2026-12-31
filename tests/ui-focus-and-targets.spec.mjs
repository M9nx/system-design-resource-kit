import { expect, test } from "@playwright/test";

async function tabTo(page, locator, limit = 80) {
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press("Tab");
    if (await locator.evaluate(element => element === document.activeElement)) return true;
  }
  return false;
}

async function focusRing(locator) {
  return locator.evaluate(element => {
    const style = getComputedStyle(element);
    return { visible: element.matches(":focus-visible"), style: style.outlineStyle, width: parseFloat(style.outlineWidth), color: style.outlineColor };
  });
}

test.describe("focus visibility and target size", () => {
  test("header nav links show a visible focus ring", async ({ page }) => {
    await page.goto("/#roadmap");
    const link = page.locator(".mast nav a[data-section=skills]");
    expect(await tabTo(page, link)).toBe(true);
    const ring = await focusRing(link);
    expect(ring.visible).toBe(true);
    expect(ring.style).toBe("solid");
    expect(ring.width).toBeGreaterThanOrEqual(3);
  });

  test("breadcrumb links show a visible focus ring", async ({ page }) => {
    await page.goto("/#skills/50");
    const link = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: /^Phase/ });
    expect(await tabTo(page, link)).toBe(true);
    const ring = await focusRing(link);
    expect(ring.visible).toBe(true);
    expect(ring.style).not.toBe("none");
    expect(ring.width).toBeGreaterThanOrEqual(3);
  });

  test("source links and breadcrumb links are at least 24px tall", async ({ page }) => {
    for (const route of ["/#skills/21", "/#skills/50", "/#roadmap"]) {
      await page.goto(route);
      await expect(page.locator("#route")).not.toBeEmpty();
      const heights = await page.locator(".source-links a, .breadcrumbs a").evaluateAll(elements =>
        elements.filter(e => e.getBoundingClientRect().height > 0).map(e => [e.textContent.trim().slice(0, 30), e.getBoundingClientRect().height]));
      expect(heights.length).toBeGreaterThan(0);
      const small = heights.filter(([, h]) => h < 24).map(([t, h]) => t + " " + h.toFixed(1));
      expect(small).toEqual([]);
    }
  });
});

test.describe("mobile nav focus ring", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the focus ring on a mobile nav link is not clipped by the scrolling row", async ({ page }) => {
    await page.goto("/#roadmap");
    const link = page.locator(".mast nav a[data-section=roadmap]");
    expect(await tabTo(page, link)).toBe(true);
    const ring = await focusRing(link);
    expect(ring.visible).toBe(true);
    expect(ring.width).toBeGreaterThanOrEqual(3);
    const room = await link.evaluate(element => {
      const style = getComputedStyle(element);
      const need = parseFloat(style.outlineWidth) + Math.max(0, parseFloat(style.outlineOffset));
      const r = element.getBoundingClientRect();
      const nav = element.parentElement;
      const n = nav.getBoundingClientRect();
      return {
        top: r.top - need >= n.top - 0.5,
        bottom: r.bottom + need <= n.bottom + 0.5,
        left: r.left - need >= n.left - 0.5 || nav.scrollLeft > 0
      };
    });
    expect(room).toEqual({ top: true, bottom: true, left: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

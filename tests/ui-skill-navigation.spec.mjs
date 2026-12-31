import { expect, test } from "@playwright/test";

test.describe("skill breadcrumbs and previous/next links", () => {
  test("a skill page shows a breadcrumb trail ending in the current skill", async ({ page }) => {
    await page.goto("/#skills/21");
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs).toBeVisible();
    await expect(crumbs.getByRole("link", { name: "Skills" })).toHaveAttribute("href", "#skills");
    const phase = crumbs.getByRole("link", { name: /^Phase 1: / });
    await expect(phase).toHaveAttribute("href", "#phase-1");
    await expect(phase).toContainText("Building blocks and databases");
    const current = crumbs.locator("[aria-current=page]");
    await expect(current).toHaveText("Load balancer types and placement");
    await phase.click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Building blocks and databases");
  });

  test("previous and next links point at the neighbouring skills", async ({ page }) => {
    await page.goto("/#skills/21");
    const neighbors = page.getByRole("navigation", { name: "Previous and next skill" });
    const previous = neighbors.getByRole("link", { name: /Previous skill/ });
    const next = neighbors.getByRole("link", { name: /Next skill/ });
    await expect(previous).toHaveAttribute("rel", "prev");
    await expect(next).toHaveAttribute("rel", "next");
    const nextHref = await next.getAttribute("href");
    await next.click();
    await expect(page).toHaveURL(new RegExp(nextHref.replace("#", "#") + "$"));
    await expect(page.getByRole("navigation", { name: "Previous and next skill" }).getByRole("link", { name: /Previous skill/ })).toHaveAttribute("href", "#skills/21");
  });

  test("the first skill has no previous link", async ({ page }) => {
    await page.goto("/#skills/5");
    const neighbors = page.getByRole("navigation", { name: "Previous and next skill" });
    await expect(neighbors.getByRole("link", { name: /Previous skill/ })).toHaveCount(0);
    await expect(neighbors.getByRole("link", { name: /Next skill/ })).toHaveCount(1);
  });

  test("breadcrumb links show a visible keyboard focus ring", async ({ page }) => {
    await page.goto("/#skills/21");
    const link = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Skills" });
    await page.keyboard.press("Tab");
    await link.focus();
    // Move focus with the keyboard so :focus-visible applies.
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    const outline = await link.evaluate(element => {
      const style = getComputedStyle(element);
      return { visible: element.matches(":focus-visible"), style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
    });
    expect(outline.visible).toBe(true);
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThanOrEqual(2);
  });
});

test.describe("mobile navigation row", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the header nav stays on one row and the page stays 390px wide", async ({ page }) => {
    await page.goto("/#roadmap");
    const mast = page.locator(".mast");
    await expect(mast).toBeVisible();
    const height = await mast.evaluate(element => element.getBoundingClientRect().height);
    expect(height).toBeLessThan(120);
    const nav = page.locator(".mast nav");
    const rows = await nav.evaluate(element => new Set([...element.querySelectorAll("a")].map(a => Math.round(a.getBoundingClientRect().top))).size);
    expect(rows).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test("the current section link is scrolled into view", async ({ page }) => {
    await page.goto("/#privacy");
    const current = page.locator(".mast nav [aria-current=page]");
    await expect(current).toHaveAttribute("data-section", "privacy");
    await expect.poll(async () => current.evaluate(element => {
      const link = element.getBoundingClientRect();
      const row = element.parentElement.getBoundingClientRect();
      return link.left >= row.left - 1 && link.right <= row.right + 1;
    })).toBe(true);
  });

  test("breadcrumbs and neighbour links fit the 390px viewport", async ({ page }) => {
    for (const row of [21, 50]) {
      await page.goto("/#skills/" + row);
      await expect(page.locator(".breadcrumbs")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      const boxes = await page.locator(".breadcrumbs a, .skill-neighbors a").evaluateAll(elements => elements.map(e => e.getBoundingClientRect().right));
      for (const right of boxes) expect(right).toBeLessThanOrEqual(390);
    }
  });
});

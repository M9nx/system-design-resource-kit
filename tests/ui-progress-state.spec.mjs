import { expect, test } from "@playwright/test";

const key = "system-design-study-progress-v1";

async function seed(page, studiedSkills) {
  await page.goto("/#skills");
  await page.evaluate(([storageKey, skills]) => {
    localStorage.setItem(storageKey, JSON.stringify({
      format: "system-design-resource-kit-progress", version: 1, completedPhases: [], studiedSkills: skills, lastSkill: null
    }));
  }, [key, studiedSkills]);
}

test.describe("visible progress state", () => {
  test("marking a skill studied shows a Studied chip in its header, and undo removes it", async ({ page }) => {
    await page.goto("/#skills/21");
    const chip = page.locator(".reader-header [data-studied-chip]");
    await expect(chip).toHaveCount(0);
    await page.locator(".complete").click();
    await expect(chip).toHaveText("Studied");
    // Saving goes through Web Locks, so wait for it before reloading.
    await expect.poll(() => page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey))?.studiedSkills ?? [], key)).toContain(21);
    await page.reload();
    await expect(page.locator(".reader-header [data-studied-chip]")).toHaveText("Studied");
    await page.locator(".complete").click();
    await expect(page.locator(".reader-header [data-studied-chip]")).toHaveCount(0);
    await expect.poll(() => page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey))?.studiedSkills ?? [], key)).not.toContain(21);
    const stored = await page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)), key);
    expect(stored.studiedSkills).not.toContain(21);
  });

  test("a stub skill page shows the same studied chip", async ({ page }) => {
    await seed(page, [50]);
    await page.goto("/#skills/50");
    await expect(page.locator(".reader-header [data-studied-chip]")).toHaveText("Studied");
  });

  test("the skills list counts studied skills and highlights their cards", async ({ page }) => {
    await seed(page, [5, 6, 21]);
    await page.reload();
    await expect(page.locator("[data-studied-count]")).toHaveText("3 of 104 marked studied");
    await expect(page.locator(".skill-card.is-studied")).toHaveCount(3);
    const background = await page.locator(".skill-card.is-studied").first().evaluate(element => getComputedStyle(element).backgroundColor);
    const plain = await page.locator(".skill-card:not(.is-studied)").first().evaluate(element => getComputedStyle(element).backgroundColor);
    expect(background).not.toBe(plain);
  });

  test("the skills list shows zero studied when nothing is saved", async ({ page }) => {
    await page.goto("/#skills");
    await expect(page.locator("[data-studied-count]")).toHaveText("0 of 104 marked studied");
  });

  test("progress saved under the existing key still loads", async ({ page }) => {
    await seed(page, [21]);
    await page.goto("/#progress");
    await expect(page.locator("#route")).toContainText("1 of 104");
  });
});

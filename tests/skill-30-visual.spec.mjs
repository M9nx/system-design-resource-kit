import { test, expect } from "@playwright/test";

async function openSkill30(page, { reduced = true } = {}) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/30");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim).toBeVisible();
  return sim;
}

async function assertNodesFit(page) {
  const overflows = await page.evaluate(() => {
    const issues = [];
    for (const node of document.querySelectorAll("#simulator [data-flow-sim] [data-fs-node]")) {
      const box = node.querySelector(".fs-node-box");
      if (!box) continue;
      const b = box.getBBox();
      for (const txt of node.querySelectorAll("text")) {
        const t = txt.getBBox();
        if (t.width === 0 && t.height === 0) continue;
        if (t.x < b.x - 0.5 || t.x + t.width > b.x + b.width + 0.5 || t.y < b.y - 0.5 || t.y + t.height > b.y + b.height + 0.5) {
          issues.push({
            node: node.getAttribute("data-fs-node"),
            text: txt.textContent,
            textBox: { x: t.x, y: t.y, w: t.width, h: t.height },
            nodeBox: { x: b.x, y: b.y, w: b.width, h: b.height }
          });
        }
      }
    }
    return issues;
  });
  expect(overflows).toEqual([]);
}

test("skill 30 renders C4 Dynamic, C4 Container, freshness table, and synced FlowSim", async ({ page }) => {
  const sim = await openSkill30(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-multilevel-dynamic"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-multilevel-containers"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="multilevel-freshness-table"] table')).toBeVisible();

  // Defaults: browser stale, edge fresh, app fresh, private off -> CDN edge HIT (20 ms)
  await expect(page.locator("[data-ml-layer]")).toHaveText("CDN edge");
  await expect(page.locator("[data-ml-ms]")).toHaveText("20 ms");
  await expect(page.locator("[data-ml-cf]")).toHaveText("HIT");
  await expect(sim.locator('[data-fs-node="edge"]')).toContainText("HIT (20 ms)");

  // Browser fresh -> Browser cache (0 ms), nothing leaves
  await page.locator('[data-lesson-lab-form] [name="browserFresh"]').check();
  await expect(page.locator("[data-ml-layer]")).toHaveText("Browser cache");
  await expect(page.locator("[data-ml-ms]")).toHaveText("0 ms");
  await page.locator('[data-lesson-lab-form] [name="browserFresh"]').uncheck();

  // Cache-Control: private on -> edge bypasses, App cache answers (80 ms)
  await page.locator('[data-lesson-lab-form] [name="isPrivate"]').check();
  await expect(page.locator("[data-ml-layer]")).toHaveText("App cache");
  await expect(page.locator("[data-ml-ms]")).toHaveText("80 ms");
  await expect(page.locator("[data-ml-cf]")).toHaveText("BYPASS");
  await expect(page.locator("[data-ml-store]")).toHaveText("No (private)");

  // All miss -> Database (180 ms)
  await page.locator('[data-lesson-lab-form] [name="appFresh"]').uncheck();
  await expect(page.locator("[data-ml-layer]")).toHaveText("Database");
  await expect(page.locator("[data-ml-ms]")).toHaveText("180 ms");
  await expect(sim.locator('[data-fs-node="db"]')).toContainText("Read (180 ms)");
});

test("skill 30 Step animates packets across cache layers", async ({ page }) => {
  const sim = await openSkill30(page, { reduced: false });
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 1");
  await expect(sim.locator(".fs-packet").first()).toBeVisible();
});

test("skill 30 Reset lab and FlowSim Reset restore defaults and counter", async ({ page }) => {
  const sim = await openSkill30(page);
  const expectDefaults = async () => {
    await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
    await expect(page.locator('[data-lesson-lab-form] [name="browserFresh"]')).not.toBeChecked();
    await expect(page.locator('[data-lesson-lab-form] [name="edgeFresh"]')).toBeChecked();
    await expect(page.locator('[data-lesson-lab-form] [name="appFresh"]')).toBeChecked();
    await expect(page.locator('[data-lesson-lab-form] [name="isPrivate"]')).not.toBeChecked();
    await expect(page.locator("[data-ml-layer]")).toHaveText("CDN edge");
    await expect(page.locator("[data-ml-ms]")).toHaveText("20 ms");
    await expect(page.locator("[data-ml-cf]")).toHaveText("HIT");
  };

  await expectDefaults();

  // Mutate, step twice, then Reset lab
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="isPrivate"]').check();
  await page.locator('[data-lesson-lab-form] [name="appFresh"]').uncheck();
  await page.locator("[data-lesson-lab-reset]").click();
  await expectDefaults();

  // Mutate, step twice, then FlowSim Reset
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="browserFresh"]').check();
  await sim.locator("[data-fs-reset]").click();
  await expectDefaults();
});

test("skill 30 node text fits inside boxes at 1280px and 390px across all toggles", async ({ page }) => {
  for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(vp);
    await openSkill30(page);
    for (const browserFresh of [false, true]) {
      if (browserFresh) await page.locator('[data-lesson-lab-form] [name="browserFresh"]').check();
      else await page.locator('[data-lesson-lab-form] [name="browserFresh"]').uncheck();
      for (const edgeFresh of [false, true]) {
        if (edgeFresh) await page.locator('[data-lesson-lab-form] [name="edgeFresh"]').check();
        else await page.locator('[data-lesson-lab-form] [name="edgeFresh"]').uncheck();
        for (const appFresh of [false, true]) {
          if (appFresh) await page.locator('[data-lesson-lab-form] [name="appFresh"]').check();
          else await page.locator('[data-lesson-lab-form] [name="appFresh"]').uncheck();
          for (const isPrivate of [false, true]) {
            if (isPrivate) await page.locator('[data-lesson-lab-form] [name="isPrivate"]').check();
            else await page.locator('[data-lesson-lab-form] [name="isPrivate"]').uncheck();
            await assertNodesFit(page);
          }
        }
      }
    }
  }
});

test("skill 30 distinguishes Cloudflare BYPASS from DYNAMIC for private responses", async ({ page }) => {
  await openSkill30(page);
  const note = "Cloudflare returns BYPASS for Cache-Control: private when the request was otherwise cache-eligible; a non-eligible request shows DYNAMIC.";
  await expect(page.locator("#concept")).toContainText(note);
  await expect(page.locator('[data-skill-diagram="c4-multilevel-dynamic"] figcaption')).toContainText(note);
  await expect(page.locator('#references a[href="https://developers.cloudflare.com/cache/concepts/cache-responses/"]')).toBeVisible();

  const control = name => page.locator('[data-lesson-lab-form] [name="' + name + '"]');
  await control("isPrivate").check();
  for (const appFresh of [true, false]) {
    await control("appFresh").setChecked(appFresh);
    await expect(page.locator("[data-ml-cf]")).toHaveText("BYPASS");
    for (const selector of ["[data-lesson-lab-status]", "[data-ml-status]"]) {
      await expect(page.locator(selector)).toContainText("BYPASS applies because this lab request is otherwise cache-eligible; a non-eligible request shows DYNAMIC.");
    }
  }
  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator("[data-ml-cf]")).toHaveText("HIT");
  await expect(page.locator("[data-lesson-lab-status]")).not.toContainText("DYNAMIC");
});

import { test, expect } from "@playwright/test";

async function openSkill25(page, { reduced = true } = {}) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/25");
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

test("skill 25 renders C4 Deployment, UML sequence, and synced FlowSim", async ({ page }) => {
  const sim = await openSkill25(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-sticky-deployment"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="uml-sticky-sequence"] svg')).toBeVisible();

  // Defaults: sticky, A healthy -> Server A, Preserved, 0 ms
  await expect(page.locator("[data-sticky-host-name]")).toHaveText("Server A");
  await expect(page.locator("[data-sticky-cart]")).toHaveText("Preserved");
  await expect(page.locator("[data-sticky-ms]")).toHaveText("0 ms");
  await expect(sim.locator('[data-fs-node="appA"]')).toContainText("Holds C7 RAM");
  await expect(sim.locator('[data-fs-node="store"]')).toHaveClass(/is-down/);

  // Fail A in sticky mode -> Server B, Lost
  await page.locator('[data-lesson-lab-form] [name="failA"]').check();
  await expect(page.locator("[data-sticky-host-name]")).toHaveText("Server B");
  await expect(page.locator("[data-sticky-cart]")).toHaveText("Lost");
  await expect(sim.locator('[data-fs-node="appA"]')).toHaveClass(/is-down/);
  await expect(sim.locator('[data-fs-node="appB"]')).toContainText("Cart C7 lost!");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("lost");

  // Switch to shared store with A failed -> Server B, Preserved, 5 ms
  await page.locator('[data-lesson-lab-form] [name="mode"]').selectOption("shared");
  await expect(page.locator("[data-sticky-host-name]")).toHaveText("Server B");
  await expect(page.locator("[data-sticky-cart]")).toHaveText("Preserved");
  await expect(page.locator("[data-sticky-ms]")).toHaveText("5 ms");
  await expect(sim.locator('[data-fs-node="appB"]')).toContainText("Reads C7 (5ms)");
  await expect(sim.locator('[data-fs-node="store"]')).not.toHaveClass(/is-down/);
});

test("skill 25 Step animates packets across failover path", async ({ page }) => {
  const sim = await openSkill25(page, { reduced: false });
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 1");
  await expect(sim.locator(".fs-packet").first()).toBeVisible();
});

test("skill 25 Reset lab and FlowSim Reset restore defaults and counter", async ({ page }) => {
  const sim = await openSkill25(page);
  const expectDefaults = async () => {
    await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
    await expect(page.locator('[data-lesson-lab-form] [name="mode"]')).toHaveValue("sticky");
    await expect(page.locator('[data-lesson-lab-form] [name="failA"]')).not.toBeChecked();
    await expect(page.locator("[data-sticky-host-name]")).toHaveText("Server A");
    await expect(page.locator("[data-sticky-cart]")).toHaveText("Preserved");
    await expect(sim.locator('[data-fs-node="appA"]')).not.toHaveClass(/is-down/);
    await expect(sim.locator('[data-fs-node="store"]')).toHaveClass(/is-down/);
  };

  await expectDefaults();

  // Mutate, step twice, then Reset lab
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="mode"]').selectOption("shared");
  await page.locator('[data-lesson-lab-form] [name="failA"]').check();
  await page.locator("[data-lesson-lab-reset]").click();
  await expectDefaults();

  // Mutate, step twice, then FlowSim Reset
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="failA"]').check();
  await sim.locator("[data-fs-reset]").click();
  await expectDefaults();
});

test("skill 25 node text fits inside boxes at 1280px and 390px across all toggles", async ({ page }) => {
  for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(vp);
    await openSkill25(page);
    for (const mode of ["sticky", "shared"]) {
      await page.locator('[data-lesson-lab-form] [name="mode"]').selectOption(mode);
      for (const failA of [false, true]) {
        if (failA) await page.locator('[data-lesson-lab-form] [name="failA"]').check();
        else await page.locator('[data-lesson-lab-form] [name="failA"]').uncheck();
        await assertNodesFit(page);
      }
    }
  }
});

import { test, expect } from "@playwright/test";

async function openSkill11(page, { reduced = true } = {}) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/11");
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

test("skill 11 renders requirements table, UML activity diagram, grader, and animated FlowSim", async ({ page }) => {
  const sim = await openSkill11(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="requirements-table"] table')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="uml-requirements-activity"] svg')).toBeVisible();

  // Default 500 / 490 / 480 -> 98% misses 99%, 96% passes 95%; all 3 components active
  await expect(page.locator("[data-req-avail]")).toHaveText("98% (Missed)");
  await expect(page.locator("[data-req-lat]")).toHaveText("96% (Passed)");
  await expect(page.locator("[data-req-verdict]")).toHaveText("Failed");
  await expect(sim.locator('[data-fs-node="idemp"]')).not.toHaveClass(/is-down/);
  await expect(sim.locator('[data-fs-node="cache"]')).not.toHaveClass(/is-down/);
  await expect(sim.locator('[data-fs-node="replica"]')).not.toHaveClass(/is-down/);
  await expect(page.locator("[data-req-sim-status]")).toContainText("a standby replica");
  await expect(page.locator("[data-req-sim-status]")).toContainText("a read cache");
  await expect(page.locator("[data-req-sim-status]")).toContainText("Verdict: Failed.");

  // Step increments counter
  await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 1");

  // Raise succeeded to 495 (99%) -> all pass; then inject duplicate save -> fails functional check & disables Idempotency Store
  await page.locator('[data-lesson-lab-form] [name="succeeded"]').fill("495");
  await expect(page.locator("[data-req-verdict]")).toHaveText("Passed all checks");
  await expect(page.locator("[data-req-sim-status]")).toContainText("Verdict: Passed all checks.");
  await page.locator("[data-req-dupe]").check();
  await expect(page.locator("[data-req-func]")).toHaveText("Failed (duplicate entry)");
  await expect(page.locator("[data-req-verdict]")).toHaveText("Failed (functional bug)");
  await expect(sim.locator('[data-fs-node="idemp"]')).toHaveClass(/is-down/);
  await expect(page.locator("[data-req-sim-status]")).toContainText("drives a candidate");
  await expect(page.locator("[data-req-sim-status]")).not.toContainText("requires");
  await expect(page.locator("[data-req-sim-status]")).toContainText("Idempotency Store is bypassed");

  // Relax availability & latency targets via sim toggles -> removes Replica & Cache and updates lab form
  await page.locator("[data-req-toggle-func]").click();
  await expect(page.locator("[data-req-dupe]")).not.toBeChecked();
  await page.locator("[data-req-toggle-avail]").click();
  await expect(page.locator('[data-lesson-lab-form] [name="successTarget"]')).toHaveValue("95");
  await expect(sim.locator('[data-fs-node="replica"]')).toHaveClass(/is-down/);
  await expect(page.locator("[data-req-sim-status]")).toContainText("single Primary DB");

  await page.locator("[data-req-toggle-lat]").click();
  await expect(page.locator('[data-lesson-lab-form] [name="fastTarget"]')).toHaveValue("80");
  await expect(sim.locator('[data-fs-node="cache"]')).toHaveClass(/is-down/);
  await expect(page.locator("[data-req-sim-status]")).toContainText("skips Read Cache");
});

test("skill 11 Play animates packets through the requirements architecture", async ({ page }) => {
  const sim = await openSkill11(page, { reduced: false });
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 1");
  await expect(sim.locator(".fs-packet").first()).toBeVisible();
});

test("skill 11 Reset lab and FlowSim Reset restore defaults, counter, and requirement toggles", async ({ page }) => {
  const sim = await openSkill11(page);
  const expectDefaults = async () => {
    await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
    await expect(page.locator("[data-req-dupe]")).not.toBeChecked();
    await expect(page.locator("[data-req-toggle-func]")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-req-toggle-avail]")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-req-toggle-lat]")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-req-func]")).toHaveText("Passed (1 entry)");
    await expect(page.locator("[data-req-avail]")).toHaveText("98% (Missed)");
    await expect(page.locator("[data-req-lat]")).toHaveText("96% (Passed)");
    await expect(page.locator("[data-req-verdict]")).toHaveText("Failed");
    await expect(page.locator('[data-lesson-lab-form] [name="total"]')).toHaveValue("500");
    await expect(page.locator('[data-lesson-lab-form] [name="succeeded"]')).toHaveValue("490");
    await expect(page.locator('[data-lesson-lab-form] [name="fast"]')).toHaveValue("480");
    await expect(page.locator('[data-lesson-lab-form] [name="successTarget"]')).toHaveValue("99");
    await expect(page.locator('[data-lesson-lab-form] [name="fastTarget"]')).toHaveValue("95");
    await expect(sim.locator('[data-fs-node="idemp"]')).not.toHaveClass(/is-down/);
    await expect(sim.locator('[data-fs-node="cache"]')).not.toHaveClass(/is-down/);
    await expect(sim.locator('[data-fs-node="replica"]')).not.toHaveClass(/is-down/);
    await expect(page.locator("[data-req-sim-status]")).toContainText("Verdict: Failed.");
  };

  await expectDefaults();

  // Mutate form, toggles, step twice, then Reset lab
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="succeeded"]').fill("495");
  await page.locator("[data-req-dupe]").check();
  await page.locator("[data-req-toggle-avail]").click();
  await page.locator("[data-req-toggle-lat]").click();
  await page.locator("[data-lesson-lab-reset]").click();
  await expectDefaults();

  // Mutate again, step twice, then FlowSim Reset
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="succeeded"]').fill("495");
  await page.locator("[data-req-dupe]").check();
  await page.locator("[data-req-toggle-avail]").click();
  await page.locator("[data-req-toggle-lat]").click();
  await sim.locator("[data-fs-reset]").click();
  await expectDefaults();
});

test("skill 11 node text fits inside boxes at 1280px and 390px across extreme inputs and toggles", async ({ page }) => {
  const cases = [
    { total: "1", succeeded: "0", fast: "0" },
    { total: "500", succeeded: "490", fast: "480" },
    { total: "100000", succeeded: "99999", fast: "99999" },
    { total: "500", succeeded: "490", fast: "495" } // invalid counts
  ];

  for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(vp);
    await openSkill11(page);
    for (const c of cases) {
      await page.locator('[data-lesson-lab-form] [name="total"]').fill(c.total);
      await page.locator('[data-lesson-lab-form] [name="succeeded"]').fill(c.succeeded);
      await page.locator('[data-lesson-lab-form] [name="fast"]').fill(c.fast);
      for (const avail of ["99", "95"]) {
        await page.locator('[data-lesson-lab-form] [name="successTarget"]').fill(avail);
        for (const lat of ["95", "80"]) {
          await page.locator('[data-lesson-lab-form] [name="fastTarget"]').fill(lat);
          for (const dupe of [false, true]) {
            if (dupe) await page.locator("[data-req-dupe]").check();
            else await page.locator("[data-req-dupe]").uncheck();
            await assertNodesFit(page);
          }
        }
      }
    }
  }
});

test("skill 11 checklist and simulation agree when both targets are 0%", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/11");
  const form = page.locator("[data-lesson-lab-form]").first();
  await form.locator('[name="successTarget"]').fill("0");
  await form.locator('[name="fastTarget"]').fill("0");
  await expect(page.locator("[data-req-sim-status]")).toContainText("Verdict: Passed all checks");
  await expect(page.locator("[data-req-avail]")).toHaveText("98% (Passed)");
  await expect(page.locator("[data-req-verdict]")).toHaveText("Passed all checks");
});

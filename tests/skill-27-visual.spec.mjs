import { test, expect } from "@playwright/test";

async function openSkill27(page, { reduced = true } = {}) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/27");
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

test("skill 27 renders UML state machine, per-policy tables, and synced FlowSim", async ({ page }) => {
  const sim = await openSkill27(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="uml-eviction-state-machine"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="eviction-policy-table"] table').first()).toBeVisible();
  await expect(page.locator("[data-evict-table] table")).toBeVisible();

  // Defaults: LRU on A, A, A, B, C at step 5 -> evicts A, slots B, C
  await expect(page.locator("[data-evict-policy]")).toHaveText("LRU");
  await expect(page.locator("[data-evict-slots]")).toHaveText("B, C");
  await expect(page.locator("[data-evict-victim]")).toHaveText("A");
  await expect(sim.locator('[data-fs-node="evict"]')).toContainText("Out: A");

  // Switch to LFU on A, A, A, B, C -> evicts B, slots A, C
  await page.locator('[data-lesson-lab-form] [name="policy"]').selectOption("lfu");
  await expect(page.locator("[data-evict-policy]")).toHaveText("LFU");
  await expect(page.locator("[data-evict-slots]")).toHaveText("A, C");
  await expect(page.locator("[data-evict-victim]")).toHaveText("B");
  await expect(sim.locator('[data-fs-node="evict"]')).toContainText("Out: B");

  // Skill example A, B, A, C with LRU -> evicts B
  await page.locator('[data-lesson-lab-form] [name="policy"]').selectOption("lru");
  await page.locator('[data-lesson-lab-form] [name="sequence"]').selectOption("abac");
  await expect(page.locator("[data-evict-slots]")).toHaveText("A, C");
  await expect(page.locator("[data-evict-victim]")).toHaveText("B");

  // TTL at 11 s -> expires A even with Slot 2 free
  await page.locator('[data-lesson-lab-form] [name="policy"]').selectOption("ttl");
  await expect(page.locator("[data-evict-victim]")).toHaveText("A (TTL)");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("expired");
});

test("skill 27 Step animates packets across cache slots", async ({ page }) => {
  const sim = await openSkill27(page, { reduced: false });
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 1");
  await expect(sim.locator(".fs-packet").first()).toBeVisible();
});

test("skill 27 Reset lab and FlowSim Reset restore defaults, counter, and table", async ({ page }) => {
  const sim = await openSkill27(page);
  const expectDefaults = async () => {
    await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
    await expect(page.locator('[data-lesson-lab-form] [name="policy"]')).toHaveValue("lru");
    await expect(page.locator('[data-lesson-lab-form] [name="sequence"]')).toHaveValue("aaabc");
    await expect(page.locator('[data-lesson-lab-form] [name="step"]')).toHaveValue("5");
    await expect(page.locator('[data-lesson-lab-form] [name="clock"]')).toHaveValue("11");
    await expect(page.locator("[data-evict-slots]")).toHaveText("B, C");
    await expect(page.locator("[data-evict-victim]")).toHaveText("A");
  };

  await expectDefaults();

  // Mutate, step twice, then Reset lab
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="policy"]').selectOption("ttl");
  await page.locator('[data-lesson-lab-form] [name="clock"]').fill("5");
  await page.locator("[data-lesson-lab-reset]").click();
  await expectDefaults();

  // Mutate, step twice, then FlowSim Reset
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="policy"]').selectOption("lfu");
  await page.locator('[data-lesson-lab-form] [name="step"]').fill("3");
  await sim.locator("[data-fs-reset]").click();
  await expectDefaults();
});

test("skill 27 node text fits inside boxes at 1280px and 390px across extreme inputs", async ({ page }) => {
  for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(vp);
    await openSkill27(page);
    for (const policy of ["lru", "lfu", "ttl"]) {
      await page.locator('[data-lesson-lab-form] [name="policy"]').selectOption(policy);
      for (const sequence of ["aaabc", "abac"]) {
        await page.locator('[data-lesson-lab-form] [name="sequence"]').selectOption(sequence);
        for (const step of ["1", "3", "5"]) {
          await page.locator('[data-lesson-lab-form] [name="step"]').fill(step);
          for (const clock of ["0", "10", "15"]) {
            await page.locator('[data-lesson-lab-form] [name="clock"]').fill(clock);
            await assertNodesFit(page);
          }
        }
      }
    }
  }
});

import { test, expect } from "@playwright/test";

async function openSkill10(page, { reduced = true } = {}) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/10");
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

test("skill 10 renders C4 Container diagram, flow chart, live table, and animated FlowSim", async ({ page }) => {
  const sim = await openSkill10(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-estimation-containers"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="estimation-table"] table')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="estimation-table"]')).toContainText("21.33 Mbps");
  await expect(page.locator('#walkthrough [data-skill-diagram="flow-estimation-chain"] svg')).toBeVisible();

  // Live table, counters, nodes, and status agree on defaults
  const live = page.locator("[data-estimation-live]");
  await expect(live).toContainText("2.67 MB/s");
  await expect(live).toContainText("21.33 Mbps");
  await expect(page.locator("[data-est-avg-qps]")).toHaveText("16.67 req/s");
  await expect(page.locator("[data-est-peak-qps]")).toHaveText("66.67 req/s");
  await expect(page.locator("[data-est-bw]")).toHaveText("2.67 MB/s (21.33 Mbps)");
  await expect(page.locator("[data-est-storage]")).toHaveText("240 MB / 7.2 GB / 87.6 GB");
  await expect(page.locator("[data-est-storage-note]")).toContainText("Storage scales with users only (lesson assumption: 1% of DAU upload one 200 KB object per day)");
  await expect(sim.locator('[data-fs-node="lb"]')).toContainText("Peak 66.7/s");
  await expect(sim.locator('[data-fs-node="api"]')).toContainText("2.67 MB/s (40KB)");
  await expect(sim.locator('[data-fs-node="db"]')).toContainText("7.2 GB / 30d");

  // Step animates/advances the counter
  await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 1");
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");

  // Changing peak updates live table, counters, nodes, and status together
  await page.locator('[data-lesson-lab-form] [name="peak"]').fill("8");
  await expect(live).toContainText("5.33 MB/s");
  await expect(live).toContainText("42.67 Mbps");
  await expect(page.locator("[data-est-peak-qps]")).toHaveText("133.33 req/s");
  await expect(page.locator("[data-est-bw]")).toHaveText("5.33 MB/s (42.67 Mbps)");
  await expect(sim.locator('[data-fs-node="lb"]')).toContainText("Peak 133.3/s");
  await expect(page.locator("[data-est-status]")).toContainText("8x peak");

  // Switching to Average load updates the node view while keeping peak counters accurate
  await page.locator('[data-est-mode="average"]').click();
  await expect(sim.locator('[data-fs-node="lb"]')).toContainText("Avg 16.7/s");
  await expect(sim.locator('[data-fs-node="api"]')).toContainText("0.67 MB/s (40KB)");
});

test("skill 10 Play animates packets across the estimation path", async ({ page }) => {
  const sim = await openSkill10(page, { reduced: false });
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 1");
  await expect(sim.locator(".fs-packet").first()).toBeVisible();
});

test("skill 10 Reset lab and FlowSim Reset restore defaults, counter, and live table", async ({ page }) => {
  const sim = await openSkill10(page);
  const live = page.locator("[data-estimation-live]");
  const stats = page.locator("#simulator .lesson-stats dd");
  const expectDefaults = async () => {
    await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
    await expect(page.locator('[data-lesson-lab-form] [name="users"]')).toHaveValue("120000");
    await expect(page.locator('[data-lesson-lab-form] [name="reads"]')).toHaveValue("12");
    await expect(page.locator('[data-lesson-lab-form] [name="peak"]')).toHaveValue("4");
    await expect(page.locator('[data-lesson-lab-form] [name="size"]')).toHaveValue("40");
    await expect(page.locator('[data-est-mode="peak"]')).toHaveAttribute("aria-pressed", "true");
    await expect(live).toContainText("1,440,000");
    await expect(live).toContainText("2.67 MB/s");
    await expect(live).toContainText("21.33 Mbps");
    await expect(live).toContainText("7.2 GB");
    await expect(stats.nth(0)).toHaveText("1,440,000");
    await expect(page.locator("[data-est-avg-qps]")).toHaveText("16.67 req/s");
    await expect(page.locator("[data-est-peak-qps]")).toHaveText("66.67 req/s");
    await expect(page.locator("[data-est-bw]")).toHaveText("2.67 MB/s (21.33 Mbps)");
    await expect(page.locator("[data-est-storage]")).toHaveText("240 MB / 7.2 GB / 87.6 GB");
    await expect(sim.locator('[data-fs-node="lb"]')).toContainText("Peak 66.7/s");
    await expect(page.locator("[data-est-status]")).toContainText("4x peak");
  };

  await expectDefaults();

  // Mutate inputs, step twice, switch mode, then click Reset lab
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="users"]').fill("240000");
  await page.locator('[data-lesson-lab-form] [name="peak"]').fill("10");
  await page.locator('[data-est-mode="average"]').click();
  await expect(live).toContainText("2,880,000");
  await page.locator("[data-lesson-lab-reset]").click();
  await expectDefaults();

  // Mutate again, step twice, then click FlowSim Reset
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="users"]').fill("500000");
  await page.locator('[data-lesson-lab-form] [name="size"]').fill("120");
  await page.locator('[data-est-mode="average"]').click();
  await sim.locator("[data-fs-reset]").click();
  await expectDefaults();
});

test("skill 10 node text fits inside boxes at 1280px and 390px across extreme inputs", async ({ page }) => {
  const combos = [
    { users: "0", reads: "0", peak: "1", size: "0" },
    { users: "1", reads: "1", peak: "1", size: "1" },
    { users: "120000", reads: "12", peak: "4", size: "40" },
    { users: "120000", reads: "0", peak: "30", size: "50000" },
    { users: "200000000", reads: "500", peak: "1", size: "50000" },
    { users: "200000000", reads: "500", peak: "30", size: "50000" }
  ];

  for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(vp);
    await openSkill10(page);
    for (const c of combos) {
      await page.locator('[data-lesson-lab-form] [name="users"]').fill(c.users);
      await page.locator('[data-lesson-lab-form] [name="reads"]').fill(c.reads);
      await page.locator('[data-lesson-lab-form] [name="peak"]').fill(c.peak);
      await page.locator('[data-lesson-lab-form] [name="size"]').fill(c.size);
      for (const mode of ["peak", "average"]) {
        await page.locator('[data-est-mode="' + mode + '"]').click();
        await assertNodesFit(page);
      }
    }
  }
});

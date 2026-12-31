import { test, expect } from "@playwright/test";

async function openSkill22(page, { reduced = true } = {}) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/22");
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

test("skill 22 renders C4 Deployment, C4 Dynamic, active-connections table, and synced FlowSim", async ({ page }) => {
  const sim = await openSkill22(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-lb-algorithms-deployment"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-lb-algorithms-dynamic"] svg')).toBeVisible();
  await expect(page.locator("[data-lb-alg-table] table")).toBeVisible();

  // Defaults: round robin, A=2, B=0 -> A, B, A, B; end A=4, B=2
  await expect(page.locator("[data-lb-alg-name]")).toHaveText("Round robin");
  await expect(page.locator("[data-lb-alg-seq]")).toHaveText("A, B, A, B");
  await expect(page.locator("[data-lb-alg-active]")).toHaveText("4 / 2");
  await expect(sim.locator('[data-fs-node="srvA"]')).toContainText("2 -> 4 active");
  await expect(sim.locator('[data-fs-node="srvB"]')).toContainText("0 -> 2 active");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("A, B, A, B");

  // Switch to least connections: A=2, B=0 -> B, B, A, B; end A=3, B=3
  await page.locator('[data-lesson-lab-form] [name="algorithm"]').selectOption("lc");
  await expect(page.locator("[data-lb-alg-seq]")).toHaveText("B, B, A, B");
  await expect(page.locator("[data-lb-alg-active]")).toHaveText("3 / 3");
  await expect(sim.locator('[data-fs-node="srvA"]')).toContainText("2 -> 3 active");
  await expect(sim.locator('[data-fs-node="srvB"]')).toContainText("0 -> 3 active");
  await expect(page.locator("[data-lb-alg-table]")).toContainText("Least conn");

  // Switch to weighted round robin with Server C added -> 3 A, 1 B, 1 C
  await page.locator('[data-lesson-lab-form] [name="algorithm"]').selectOption("wrr");
  await page.locator('[data-lesson-lab-form] [name="addC"]').check();
  await expect(page.locator("[data-lb-alg-seq]")).toHaveText("A, A, A, B, C");
  await expect(sim.locator('[data-fs-node="srvC"]')).toContainText("0 -> 1 active");

  // Step advances playback counter
  await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 1");
});

test("skill 22 Step animates packets across the load balancer path", async ({ page }) => {
  const sim = await openSkill22(page, { reduced: false });
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 1");
  await expect(sim.locator(".fs-packet").first()).toBeVisible();
});

test("skill 22 Reset lab and FlowSim Reset restore defaults, counter, and table", async ({ page }) => {
  const sim = await openSkill22(page);
  const expectDefaults = async () => {
    await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
    await expect(page.locator('[data-lesson-lab-form] [name="algorithm"]')).toHaveValue("rr");
    await expect(page.locator('[data-lesson-lab-form] [name="activeA"]')).toHaveValue("2");
    await expect(page.locator('[data-lesson-lab-form] [name="activeB"]')).toHaveValue("0");
    await expect(page.locator('[data-lesson-lab-form] [name="hashKey"]')).toHaveValue("user=7");
    await expect(page.locator('[data-lesson-lab-form] [name="addC"]')).not.toBeChecked();
    await expect(page.locator("[data-lb-alg-seq]")).toHaveText("A, B, A, B");
    await expect(page.locator("[data-lb-alg-active]")).toHaveText("4 / 2");
    await expect(sim.locator('[data-fs-node="srvC"]')).toHaveClass(/is-down/);
    await expect(page.locator("[data-lesson-lab-status]")).toContainText("A, B, A, B");
  };

  await expectDefaults();

  // Mutate, step twice, then Reset lab
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="algorithm"]').selectOption("lc");
  await page.locator('[data-lesson-lab-form] [name="activeA"]').fill("8");
  await page.locator('[data-lesson-lab-form] [name="addC"]').check();
  await page.locator("[data-lesson-lab-reset]").click();
  await expectDefaults();

  // Mutate, step twice, then FlowSim Reset
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="algorithm"]').selectOption("hash");
  await page.locator('[data-lesson-lab-form] [name="hashKey"]').selectOption("user=8");
  await page.locator('[data-lesson-lab-form] [name="addC"]').check();
  await sim.locator("[data-fs-reset]").click();
  await expectDefaults();
});

test("skill 22 node text fits inside boxes at 1280px and 390px across extreme inputs", async ({ page }) => {
  const algos = ["rr", "lc", "hash", "chash", "wrr"];
  const cases = [
    { activeA: "0", activeB: "0", hashKey: "user=7", addC: false },
    { activeA: "2", activeB: "0", hashKey: "user=7", addC: false },
    { activeA: "20", activeB: "20", hashKey: "user=8", addC: true }
  ];

  for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(vp);
    await openSkill22(page);
    for (const algo of algos) {
      await page.locator('[data-lesson-lab-form] [name="algorithm"]').selectOption(algo);
      for (const c of cases) {
        await page.locator('[data-lesson-lab-form] [name="activeA"]').fill(c.activeA);
        await page.locator('[data-lesson-lab-form] [name="activeB"]').fill(c.activeB);
        await page.locator('[data-lesson-lab-form] [name="hashKey"]').selectOption(c.hashKey);
        if (c.addC) await page.locator('[data-lesson-lab-form] [name="addC"]').check();
        else await page.locator('[data-lesson-lab-form] [name="addC"]').uncheck();
        await assertNodesFit(page);
      }
    }
  }
});

test("skill 22 explains HAProxy hash types and NGINX consistent hashing", async ({ page }) => {
  await openSkill22(page);
  await expect(page.locator("main")).toContainText("HAProxy balance source with the default hash-type map-based remaps many keys; with hash-type consistent only about 1/N move.");
  await expect(page.locator("main")).toContainText("NGINX hash $key consistent (ketama)");
  await expect(page.locator('main a[href="https://docs.haproxy.org/3.2/configuration.html"]').first()).toBeVisible();
  await expect(page.locator('main a[href="https://nginx.org/en/docs/http/ngx_http_upstream_module.html"]').first()).toBeVisible();
});

test("skill 22 states the simultaneous-arrival assumption for least connections", async ({ page }) => {
  await openSkill22(page);
  await expect(page.locator("main")).toContainText("The 4 requests arrive together, before any finishes.");
  await expect(page.locator("main")).toContainText("each finishes before the next arrives, all 4 would go to B");
  await page.locator('[data-lesson-lab-form] [name="algorithm"]').selectOption("lc");
  await expect(page.locator("[data-lb-alg-seq]")).toHaveText("B, B, A, B");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("arrive together");
  await expect(page.locator("[data-lb-alg-status]")).toContainText("arrive together");
});

test("skill 22 labels consistent-hash ring positions as teaching values", async ({ page }) => {
  await openSkill22(page);
  await expect(page.locator("main")).toContainText("A=10, B=50 and C=80 are teaching values");
  await page.locator('[data-lesson-lab-form] [name="algorithm"]').selectOption("chash");
  for (const selector of ["[data-lesson-lab-status]", "[data-lb-alg-status]"]) {
    await expect(page.locator(selector)).toContainText("Ring positions: A=10, B=50 (teaching values).");
  }
  await page.locator('[data-lesson-lab-form] [name="addC"]').check();
  for (const selector of ["[data-lesson-lab-status]", "[data-lb-alg-status]"]) {
    await expect(page.locator(selector)).toContainText("Ring positions: A=10, B=50, C=80 (teaching values).");
  }
});

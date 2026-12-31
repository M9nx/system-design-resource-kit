import { test, expect } from "@playwright/test";

async function openSkill29(page, { reduced = true } = {}) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/29");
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

test("skill 29 renders C4 Container, features table, C4 Dynamic ranking, and synced FlowSim", async ({ page }) => {
  const sim = await openSkill29(page);
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-redis-memcached-containers"] svg')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="redis-memcached-features"] table')).toBeVisible();
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-redis-ranking-dynamic"] svg')).toBeVisible();

  // Defaults: page, redis, not restarted, RDB snapshots -> hit, DB idle
  await expect(page.locator("[data-rm-engine]")).toHaveText("Redis");
  await expect(page.locator("[data-rm-db]")).toHaveText("No (idle)");
  await expect(sim.locator('[data-fs-node="db"]')).toContainText("Idle (cache hit)");

  // Ranking on Redis -> ZADD / ZRANGE
  await page.locator('[data-lesson-lab-form] [name="feature"]').selectOption("ranking");
  await expect(page.locator("[data-rm-op]")).toContainText("ZADD");
  await expect(sim.locator('[data-fs-node="redis"]')).toContainText("ZADD / ZRANGE");

  // Ranking on Memcached -> no sorted set, DB / app sort fallback
  await page.locator('[data-lesson-lab-form] [name="store"]').selectOption("memcached");
  await expect(page.locator("[data-rm-engine]")).toHaveText("Memcached");
  await expect(page.locator("[data-rm-db]")).toHaveText("Yes");
  await expect(sim.locator('[data-fs-node="memcached"]')).toContainText("No sorted set");

  // Restart Redis with persistence off -> Empty; switch to AOF -> Reloaded
  await page.locator('[data-lesson-lab-form] [name="store"]').selectOption("redis");
  await page.locator('[data-lesson-lab-form] [name="persistence"]').selectOption("off");
  await page.locator('[data-lesson-lab-form] [name="restarted"]').check();
  await expect(page.locator("[data-rm-restart]")).toHaveText("Empty");
  await page.locator('[data-lesson-lab-form] [name="persistence"]').selectOption("aof");
  await expect(page.locator("[data-rm-restart]")).toHaveText("Reloaded");
});

test("skill 29 Step animates packets across cache and DB paths", async ({ page }) => {
  const sim = await openSkill29(page, { reduced: false });
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 1");
  await expect(sim.locator(".fs-packet").first()).toBeVisible();
});

test("skill 29 Reset lab and FlowSim Reset restore defaults and counter", async ({ page }) => {
  const sim = await openSkill29(page);
  const expectDefaults = async () => {
    await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
    await expect(page.locator('[data-lesson-lab-form] [name="feature"]')).toHaveValue("page");
    await expect(page.locator('[data-lesson-lab-form] [name="store"]')).toHaveValue("redis");
    await expect(page.locator('[data-lesson-lab-form] [name="restarted"]')).not.toBeChecked();
    await expect(page.locator('[data-lesson-lab-form] [name="persistence"]')).toHaveValue("rdb");
    await expect(page.locator("[data-rm-db]")).toHaveText("No (idle)");
  };

  await expectDefaults();

  // Mutate, step twice, then Reset lab
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="feature"]').selectOption("ranking");
  await page.locator('[data-lesson-lab-form] [name="store"]').selectOption("memcached");
  await page.locator('[data-lesson-lab-form] [name="restarted"]').check();
  await page.locator("[data-lesson-lab-reset]").click();
  await expectDefaults();

  // Mutate, step twice, then FlowSim Reset
  await sim.locator("[data-fs-step]").click();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-tick")).toHaveText("Request 2");
  await page.locator('[data-lesson-lab-form] [name="persistence"]').selectOption("rdb");
  await page.locator('[data-lesson-lab-form] [name="restarted"]').check();
  await sim.locator("[data-fs-reset]").click();
  await expectDefaults();
});

test("skill 29 node text fits inside boxes at 1280px and 390px across all toggles", async ({ page }) => {
  for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(vp);
    await openSkill29(page);
    for (const feature of ["page", "ranking"]) {
      await page.locator('[data-lesson-lab-form] [name="feature"]').selectOption(feature);
      for (const store of ["redis", "memcached"]) {
        await page.locator('[data-lesson-lab-form] [name="store"]').selectOption(store);
        for (const restarted of [false, true]) {
          if (restarted) await page.locator('[data-lesson-lab-form] [name="restarted"]').check();
          else await page.locator('[data-lesson-lab-form] [name="restarted"]').uncheck();
          for (const persistence of ["off", "rdb", "aof"]) {
            await page.locator('[data-lesson-lab-form] [name="persistence"]').selectOption(persistence);
            await assertNodesFit(page);
          }
        }
      }
    }
  }
});

test("skill 29 explains Redis 7 and 8 default persistence", async ({ page }) => {
  await openSkill29(page);
  const defaults = 'RDB snapshots are on by default (default save 3600 1 300 100 60 10000), while AOF is off by default (appendonly no). To turn persistence off, set save "" with AOF off.';
  await expect(page.locator("#concept")).toContainText("In Redis 7 and 8, " + defaults);
  const table = page.locator('[data-skill-diagram="redis-memcached-features"]');
  await expect(table).toContainText("RDB on by default in Redis 7 and 8");
  await expect(table).toContainText('save "" and AOF off');
  await expect(page.locator('#walkthrough [data-skill-diagram="c4-redis-memcached-containers"]')).toContainText("Default RDB on · AOF off");
  const persistence = page.locator('[data-lesson-lab-form] [name="persistence"]');
  await expect(persistence).toHaveValue("rdb");
  await expect(persistence.locator('option[value="off"]')).toHaveText('Off (save "", AOF off)');
  await expect(page.locator("main")).not.toContainText("Redis is not durable unless");
});

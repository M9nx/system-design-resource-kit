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
  const estimatedOverflows = await page.evaluate(() => {
    const issues = [];
    for (const node of document.querySelectorAll("#simulator [data-flow-sim] [data-fs-node]")) {
      const box = node.querySelector(".fs-node-box");
      const detail = node.querySelector("[data-fs-detail]");
      if (!box || !detail) continue;
      const width = box.getBBox().width;
      const height = box.getBBox().height;
      const text = detail.textContent || "";
      if (height !== 64 || 12 + text.length * 7.5 > width) issues.push({ text, width, height });
    }
    return issues;
  });
  expect(overflows).toEqual([]);
  expect(estimatedOverflows).toEqual([]);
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

  // Restart Redis with persistence off -> Empty; switch to AOF -> partial restore
  await page.locator('[data-lesson-lab-form] [name="store"]').selectOption("redis");
  await page.locator('[data-lesson-lab-form] [name="persistence"]').selectOption("off");
  await page.locator('[data-lesson-lab-form] [name="restarted"]').check();
  await expect(page.locator("[data-rm-restart]")).toHaveText("Empty");
  await page.locator('[data-lesson-lab-form] [name="persistence"]').selectOption("aof");
  await expect(page.locator("[data-rm-restart]")).toHaveText("1 write lost (3/4 restored)");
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
    const control = name => page.locator('[data-lesson-lab-form] [name="' + name + '"]');
    for (const feature of ["page", "ranking"]) {
      await control("feature").selectOption(feature);
      for (const store of ["redis", "memcached"]) {
        await control("store").selectOption(store);
        for (const restarted of [false, true]) {
          await control("restarted").setChecked(restarted);
          for (const restartType of ["crash", "graceful", "warm"]) {
            await control("restartType").selectOption(restartType);
            for (const persistence of ["off", "rdb", "aof"]) {
              await control("persistence").selectOption(persistence);
              await assertNodesFit(page);
            }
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

async function assertRestartViews(page, expected) {
  const text = expected.survival;
  await expect(page.locator("[data-rm-restart]")).toHaveText(text);
  await expect(page.locator("[data-rm-available]")).toHaveText(expected.current + " / 4");
  await expect(page.locator("[data-rm-lost]")).toHaveText(String(4 - expected.current));
  const lab = page.locator("#simulator [data-lesson-lab-output]");
  const stat = name => lab.locator(".lesson-stats > div").filter({ has: page.locator("dt", { hasText: new RegExp("^" + name + "$") }) }).locator("dd");
  await expect(stat("After restart")).toHaveText(text);
  await expect(stat("Writes available")).toHaveText(expected.current + " / 4");
  await expect(stat("Writes lost")).toHaveText(String(4 - expected.current));
  await expect(lab.locator(".lesson-bars > li").nth(2).locator("b")).toHaveText(String(expected.restored * 2.5));
  const labStatus = await page.locator("[data-lesson-lab-status]").textContent();
  await expect(page.locator("[data-rm-status]")).toHaveText(labStatus);
  if (expected.node) {
    await expect(page.locator('#simulator [data-fs-node="' + (expected.store || "redis") + '"] [data-fs-detail]')).toHaveText(expected.node);
  }
  if (expected.other) await expect(page.locator('#simulator [data-fs-node="' + (expected.store === "memcached" ? "redis" : "memcached") + '"]')).toContainText("Not selected");
}

test("skill 29 RDB crash loses later writes and graceful restart saves everything", async ({ page }) => {
  const sim = await openSkill29(page);
  const control = name => page.locator('[data-lesson-lab-form] [name="' + name + '"]');
  await expect(control("restartType")).toHaveValue("crash");
  await control("restarted").check();
  await control("persistence").selectOption("rdb");
  await assertRestartViews(page, { survival: "2 writes lost (2/4 restored)", current: 2, restored: 2, node: "RDB crash: 2/4 restored" });
  await expect(page.locator("[data-rm-status]")).toContainText("writes after the last snapshot are lost");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("Crash: RDB restores only the last snapshot");

  await control("restartType").selectOption("graceful");
  await assertRestartViews(page, { survival: "All 4 writes restored", current: 4, restored: 4, node: "RDB: 4/4 restored" });
  await expect(page.locator("[data-rm-status]")).toContainText("Graceful restart: Redis runs SAVE before shutting down");

  await control("persistence").selectOption("aof");
  await assertRestartViews(page, { survival: "All 4 writes restored", current: 4, restored: 4, node: "AOF: 4/4 restored" });
  await control("restartType").selectOption("crash");
  await assertRestartViews(page, { survival: "1 write lost (3/4 restored)", current: 3, restored: 3, node: "AOF crash: 3/4 restored" });
  await expect(page.locator("[data-rm-status]")).toContainText("AOF with appendfsync everysec can lose about 1 second of writes");

  await control("persistence").selectOption("off");
  await assertRestartViews(page, { survival: "Empty", current: 0, restored: 0, node: "Empty: persistence off" });
  await expect(page.locator("[data-rm-db]")).toHaveText("Yes");

  const table = page.locator('[data-skill-diagram="redis-memcached-features"]');
  await expect(table.locator("tr").filter({ has: page.getByText("Crash", { exact: true }) })).toContainText("later writes are lost");
  await expect(table.locator("tr").filter({ has: page.getByText("Graceful restart", { exact: true }) })).toContainText("runs SAVE before shutting down");

  for (const reset of [page.locator("[data-lesson-lab-reset]"), sim.locator("[data-fs-reset]")]) {
    await sim.locator("[data-fs-step]").click();
    await control("restarted").check();
    await control("restartType").selectOption("graceful");
    await control("persistence").selectOption("rdb");
    await reset.click();
    await expect(sim.locator(".fs-tick")).toHaveText("Request 0");
    await expect(control("restarted")).not.toBeChecked();
    await expect(control("restartType")).toHaveValue("crash");
    await expect(control("persistence")).toHaveValue("rdb");
    await assertRestartViews(page, { survival: "Not restarted", current: 4, restored: 2, node: "book:7 (RDB)", other: true });
    await expect(page.locator("[data-rm-db]")).toHaveText("No (idle)");
  }
});

test("skill 29 Memcached keeps data only across a graceful warm restart", async ({ page }) => {
  await openSkill29(page);
  await expect(page.locator("#concept")).toContainText("since Memcached 1.5.18, is a warm restart (-e with SIGUSR1), which keeps data across a graceful restart only.");
  await expect(page.locator("main")).not.toContainText("always restarts empty");
  await expect(page.locator('#references a[href="https://docs.memcached.org/features/restart/"]')).toBeVisible();
  await expect(page.locator('[data-skill-diagram="redis-memcached-features"]')).toContainText("No (servers do not talk to each other)");

  const control = name => page.locator('[data-lesson-lab-form] [name="' + name + '"]');
  await control("store").selectOption("memcached");
  await control("restarted").check();
  for (const type of ["crash", "graceful"]) {
    await control("restartType").selectOption(type);
    await assertRestartViews(page, { store: "memcached", survival: "Empty", current: 0, restored: 0, node: "Empty: Memcached" });
    await expect(page.locator("[data-rm-db]")).toHaveText("Yes");
  }
  await control("restartType").selectOption("warm");
  await assertRestartViews(page, { store: "memcached", survival: "All 4 writes restored", current: 4, restored: 4, node: "Warm: 4/4 restored" });
  await expect(page.locator("[data-rm-db]")).toHaveText("No (idle)");
});

import { expect, test } from "@playwright/test";

const DEFAULT_STATUS = "The public group serves all 300 API requests/s. 1 inventory copy finishes 200 of 600 calls/s, so 400 calls/s are unserved.";

async function openSkill(page) {
  await page.goto("/#skills/21");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  await sim.locator("[data-fs-play]").click();
  return sim;
}

const apiCapacity = page => page.locator("#simulator .lesson-stats dd").first();

test("skill 21 lab numbers follow a server taken out of rotation and restored", async ({ page }) => {
  const sim = await openSkill(page);
  const status = page.locator("[data-lesson-lab-status]");
  await expect(status).toHaveText(DEFAULT_STATUS);
  await expect(apiCapacity(page)).toHaveText("360 requests/s");

  await sim.locator('[data-fs-node="api-1"]').click();
  await expect(apiCapacity(page)).toHaveText("240 requests/s");
  await expect(status).toContainText("The API tier serves 240 of 300 API requests/s, so 60 requests/s are unserved.");
  await expect(page.locator("#simulator .lesson-bars li").first().locator("b")).toHaveText("240 requests/s");

  await sim.locator('[data-fs-node="api-1"]').click();
  await expect(apiCapacity(page)).toHaveText("360 requests/s");
  await expect(status).toHaveText(DEFAULT_STATUS);

  await sim.locator('[data-fs-node="inv-0"]').click();
  await expect(page.locator("#simulator .lesson-stats dd").nth(2)).toHaveText("0 calls/s");
  await sim.locator("[data-fs-reset]").click();
  await expect(page.locator("#simulator .lesson-stats dd").nth(2)).toHaveText("200 calls/s");
  await expect(status).toHaveText(DEFAULT_STATUS);
});

test("skill 21 DNS routing pins requests to one API address until the TTL runs out", async ({ page }) => {
  const sim = await openSkill(page);
  await page.locator('[data-placement-mode="dns"]').click();
  await expect(page.locator('[data-placement-mode="dns"]')).toHaveAttribute("aria-pressed", "true");
  await expect(apiCapacity(page)).toHaveText("120 requests/s");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("DNS routing sends every request to API A");
  const dns = sim.locator('[data-fs-node="dns"] [data-fs-detail]');
  await expect(dns).toContainText("API A · TTL");
  await sim.locator("[data-fs-play]").click();
  await sim.locator("[data-fs-reset]").click();
  const before = await dns.textContent();
  await sim.locator("[data-fs-step]").click();
  await expect(dns).not.toHaveText(before);
  for (let i = 0; i < 4; i += 1) await sim.locator("[data-fs-step]").click();
  await expect(dns).toContainText("API B · TTL");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("DNS routing sends every request to API B");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator('[data-placement-mode="http"]')).toHaveAttribute("aria-pressed", "true");
  await expect(apiCapacity(page)).toHaveText("360 requests/s");
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText(DEFAULT_STATUS);
});

test("skill 21 internal LB off sends every inventory call to one inventory copy", async ({ page }) => {
  const sim = await openSkill(page);
  await page.getByRole("spinbutton", { name: "Inventory copies" }).fill("3");
  await expect(page.locator("[data-lesson-lab-status]")).toHaveText("The public group serves all 300 API requests/s. 3 inventory copies finish all 600 calls/s.");
  await page.locator("[data-placement-internal]").uncheck();
  await expect(sim.locator('[data-fs-node="internal-lb"]')).toHaveClass(/is-quiet/);
  await expect(page.locator("#simulator .lesson-stats dd").nth(2)).toHaveText("200 calls/s");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("only Inventory A (internal LB off)");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("400 calls/s are unserved");
  await page.locator("[data-placement-internal]").check();
  await expect(page.locator("#simulator .lesson-stats dd").nth(2)).toHaveText("600 calls/s");
});

test("skill 21 shows the C4 deployment, C4 dynamic and types table, and no health-check sequence", async ({ page }) => {
  await page.goto("/#skills/21");
  await expect(page.locator('[data-skill-diagram="c4-deployment"] svg')).toBeVisible();
  await expect(page.locator('[data-skill-diagram="c4-dynamic"] svg')).toBeVisible();
  await expect(page.locator('[data-skill-diagram="lb-types"] tbody tr')).toHaveCount(4);
  await expect(page.locator('[data-skill-diagram="sequence"]')).toHaveCount(0);
  await expect(page.locator("#walkthrough")).not.toContainText("Which targets are healthy");
});

for (const reducedMotion of ["no-preference", "reduce"]) {
  test("skill 21 DNS requests update counters and badges without crossing nodes (" + reducedMotion + ")", async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/#skills/21");
    const sim = page.locator("#simulator [data-flow-sim]");
    await expect(sim.locator("svg.fs-svg")).toBeVisible();
    await page.locator('[data-placement-mode="dns"]').click();
    if (await sim.locator("[data-fs-play]").textContent() === "Pause") {
      await sim.locator("[data-fs-play]").click();
    }
    await sim.locator("[data-fs-reset]").click();

    const checkRoutes = async () => {
      const crossings = await sim.locator("svg.fs-svg").evaluate(svg => {
        const nodes = [...svg.querySelectorAll("[data-fs-node]")];
        const hits = [];
        for (const wire of svg.querySelectorAll("[data-fs-edge]")) {
          const length = wire.getTotalLength();
          for (let d = 0; d <= length; d += 2) {
            const point = wire.getPointAtLength(d);
            for (const node of nodes) {
              const matrix = node.querySelector(".fs-node-box");
              const transform = node.transform.baseVal.consolidate().matrix;
              const x = point.x - transform.e;
              const y = point.y - transform.f;
              const width = Number(matrix.getAttribute("width"));
              const height = Number(matrix.getAttribute("height"));
              if (x > 2 && x < width - 2 && y > 2 && y < height - 2) {
                hits.push(wire.dataset.fsEdge + " through " + node.dataset.fsNode);
              }
            }
          }
        }
        return [...new Set(hits)];
      });
      expect(crossings).toEqual([]);
    };

    await checkRoutes();
    await sim.locator("[data-fs-step]").click();
    await expect(sim.locator('[data-fs-count="api"]')).toHaveText("1");
    await expect(sim.locator('[data-fs-node="api-0"] [data-fs-count-badge] text')).toHaveText("1");
    await expect.poll(() => sim.locator(".fs-packet").count()).toBe(0);

    for (let i = 0; i < 2; i += 1) {
      await sim.locator("[data-fs-step]").click();
      await expect.poll(() => sim.locator(".fs-packet").count()).toBe(0);
    }
    await expect(sim.locator('[data-fs-count="__sent"]')).toHaveText("3");
    await expect(sim.locator('[data-fs-count="api"]')).toHaveText("2");
    await expect(sim.locator('[data-fs-node="api-0"] [data-fs-count-badge] text')).toHaveText("2");
    await expect(sim.locator('[data-fs-node="api-1"] [data-fs-count-badge] text')).toHaveText("0");
    await expect(sim.locator('[data-fs-count="inv"]')).not.toHaveText("0");

    await page.locator("[data-placement-internal]").uncheck();
    await checkRoutes();
  });
}

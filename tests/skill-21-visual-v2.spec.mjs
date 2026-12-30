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

test("skill 21 DNS routing gives each resolver group its own cached API address", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/21");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  const status = page.locator("[data-lesson-lab-status]");
  const cache = g => sim.locator('[data-resolver-cache="' + g + '"]');

  await page.locator('[data-placement-mode="dns"]').click();
  await expect(page.locator('[data-placement-mode="dns"]')).toHaveAttribute("aria-pressed", "true");
  await expect(apiCapacity(page)).toHaveText("360 requests/s");
  await expect(status).toContainText("DNS spreads requests per resolver, not per request");
  await expect(status).toContainText("The API tier serves all 300 API requests/s.");
  await expect(page.locator("#simulator .lesson-stats dd").nth(1)).toHaveText("600 calls/s");

  for (let g = 0; g < 3; g += 1) {
    const letter = String.fromCharCode(65 + g);
    await expect(sim.locator('[data-fs-node="resolver-' + g + '"]')).toContainText("Resolver group " + (g + 1));
    await expect(sim.locator('[data-fs-node="resolver-' + g + '"]')).toContainText("100/s · API " + letter);
    await expect(cache(g)).toContainText("cached for 3 requests (teaching value)");
  }
  await expect(sim).not.toContainText("TTL");
  await sim.locator("[data-fs-reset]").click();

  // Take API A out before the first request.
  await sim.locator('[data-fs-node="api-0"]').click();
  await expect(apiCapacity(page)).toHaveText("240 requests/s");
  await expect(status).toContainText("resolver group 1 keeps sending it unserved requests until its cache expires");
  await expect(status).toContainText("The API tier serves 200 of 300 API requests/s, so 100 requests/s are unserved.");

  // Resolver group 1 sends on steps 1, 4 and 7 and keeps its cached answer.
  for (let i = 1; i <= 9; i += 1) {
    await sim.locator("[data-fs-step]").click();
    await expect(cache(0)).toContainText("Resolver group 1 → API A");
    if (i === 1) {
      await expect(cache(0)).toContainText("cached for 2 requests (teaching value)");
      await expect(cache(1)).toContainText("cached for 3 requests (teaching value)");
    }
  }
  await expect(sim.locator('[data-fs-node="api-0"] [data-fs-count-badge] text')).toHaveText("0");
  await expect(sim.locator('[data-fs-node="api-1"] [data-fs-count-badge] text')).toHaveText("3");
  await expect(sim.locator('[data-fs-node="api-2"] [data-fs-count-badge] text')).toHaveText("3");

  // Step 10: resolver group 1 re-resolves to a healthy copy.
  await sim.locator("[data-fs-step]").click();
  await expect(cache(0)).toContainText("Resolver group 1 → API B");
  await expect(cache(0)).toContainText("cached for 2 requests (teaching value)");
  await expect(apiCapacity(page)).toHaveText("240 requests/s");
  await expect(status).toContainText("The API tier serves 220 of 300 API requests/s, so 80 requests/s are unserved.");

  await sim.locator("[data-fs-reset]").click();
  await expect(cache(0)).toContainText("Resolver group 1 → API A");
  await expect(apiCapacity(page)).toHaveText("360 requests/s");

  await page.getByRole("spinbutton", { name: "API copies" }).fill("1");
  await expect(apiCapacity(page)).toHaveText("120 requests/s");
  await expect(status).toContainText("The API tier serves 120 of 300 API requests/s, so 180 requests/s are unserved.");
  for (let g = 0; g < 3; g += 1) await expect(cache(g)).toContainText("→ API A");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator('[data-placement-mode="http"]')).toHaveAttribute("aria-pressed", "true");
  await expect(sim.locator('[data-fs-node="clients"]')).toHaveCount(1);
  await expect(sim.locator(".placement-cache")).toBeHidden();
  await expect(apiCapacity(page)).toHaveText("360 requests/s");
  await expect(status).toHaveText(DEFAULT_STATUS);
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
  await expect(page.locator('[data-skill-diagram="lb-types"] tbody tr').filter({ hasText: "Layer 4" })).toContainText("Once per connection (per flow for UDP)");
  await expect(page.locator('[data-skill-diagram="lb-types"] tbody tr').filter({ hasText: "Client-side" })).toContainText("With pick_first, nothing: all RPCs go to one backend. round_robin spreads per RPC.");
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
    await expect(sim.locator('[data-fs-count="api"]')).toHaveText("3");
    for (let i = 0; i < 3; i += 1) {
      await expect(sim.locator('[data-fs-node="api-' + i + '"] [data-fs-count-badge] text')).toHaveText("1");
    }
    await expect(sim.locator('[data-fs-count="inv"]')).not.toHaveText("0");

    await page.locator("[data-placement-internal]").uncheck();
    await checkRoutes();
  });
}

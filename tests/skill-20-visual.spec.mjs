import { expect, test } from "@playwright/test";

async function openSkill20(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#skills/20");
  const sim = page.locator("#simulator [data-flow-sim]");
  await expect(sim.locator("svg.fs-svg")).toBeVisible();
  return sim;
}

const stats = page => page.locator("#simulator .lesson-stats dd");
const result = page => page.locator("[data-l20-result]");
const facts = page => page.locator(".l20-facts dd");
const details = page => page.locator("#simulator .fs-node-detail");

async function setRole(page, role) {
  await page.locator('#simulator select[name="role"]').selectOption(role);
}
async function setPath(page, path) {
  await page.locator('#simulator select[name="path"]').selectOption(path);
}

test("skill 20 shows the three intermediary layouts and the allowed and rejected sequence", async ({ page }) => {
  await openSkill20(page);
  const deployment = page.locator('[data-skill-diagram="l20-deployment"]');
  await expect(deployment).toBeVisible();
  for (const text of ["Forward proxy", "Reverse proxy", "API gateway", "Docs server", "Catalog service", "Image service", "Office network"]) {
    await expect(deployment).toContainText(text);
  }
  const sequence = page.locator('[data-skill-diagram="l20-dynamic"]');
  await expect(sequence).toContainText("Allowed");
  await expect(sequence).toContainText("Stopped at the intermediary");
  await expect(sequence).toContainText("403 from the forward proxy, or 401 from the gateway");
});

test("skill 20 default gateway request reaches the catalog service with 200", async ({ page }) => {
  const sim = await openSkill20(page);
  await expect(details(page)).toContainText(["Asks for /books/7", "Credentials accepted", "/books", "/covers"]);
  await expect(facts(page)).toHaveText(["API gateway", "Catalog service", "200", "95 ms"]);
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("forwarded the request for /books/7 to the catalog service, which returned 200");
  await expect(sim.locator(".fs-counters dd")).toHaveText(["1", "1", "1", "0"]);
  await expect(stats(page)).toHaveText(["Catalog service", "200", "95 ms"]);

  await setPath(page, "covers");
  await expect(facts(page)).toHaveText(["API gateway", "Image service", "200", "95 ms"]);
  await expect(stats(page)).toHaveText(["Image service", "200", "95 ms"]);
});

test("skill 20 gateway without credentials returns 401 and the forward proxy denial returns 403", async ({ page }) => {
  const sim = await openSkill20(page);
  await page.locator('#simulator input[name="allowed"]').uncheck();
  await expect(details(page).nth(1)).toHaveText("Rejected with 401");
  await expect(facts(page)).toHaveText(["API gateway", "No upstream call", "401", "15 ms"]);
  await sim.locator("[data-fs-step]").click();
  await expect(result(page)).toContainText("returned 401. No upstream call was made.");
  await expect(stats(page)).toHaveText(["No upstream call", "401", "15 ms"]);

  await setRole(page, "forward");
  await expect(sim.locator(".fs-node-label")).toContainText(["Office client", "Forward proxy", "Docs server"]);
  await expect(details(page).nth(1)).toHaveText("Rejected with 403");
  await expect(facts(page)).toHaveText(["Forward proxy", "No upstream call", "403", "12 ms"]);
  await expect(stats(page)).toHaveText(["No upstream call", "403", "12 ms"]);

  await setRole(page, "reverse");
  await expect(details(page).nth(1)).toHaveText("Routes by path");
  await expect(facts(page)).toHaveText(["Reverse proxy", "Catalog service", "200", "92 ms"]);
  await expect(result(page)).toContainText("does not change the reverse proxy");
});

test("skill 20 Reset lab restores the gateway drawing, counters, result and chart to the defaults", async ({ page }) => {
  const sim = await openSkill20(page);
  await setRole(page, "forward");
  await page.locator('#simulator input[name="allowed"]').uncheck();
  await sim.locator("[data-fs-step]").click();
  await expect(sim.locator(".fs-counters dd").first()).toHaveText("1");

  await page.locator("[data-lesson-lab-reset]").click();
  await expect(page.locator('#simulator select[name="role"]')).toHaveValue("gateway");
  await expect(page.locator('#simulator select[name="path"]')).toHaveValue("books");
  await expect(page.locator('#simulator input[name="allowed"]')).toBeChecked();
  await expect(sim.locator(".fs-counters dd")).toHaveText(["0", "0", "0", "0"]);
  await expect(sim.locator("[data-fs-tick]")).toHaveText("Request 0");
  await expect(sim.locator(".fs-node-label")).toContainText(["Client", "API gateway", "Catalog service", "Image service"]);
  await expect(details(page)).toContainText(["Asks for /books/7", "Credentials accepted", "/books", "/covers"]);
  await expect(result(page)).toContainText("Press Step to send the request through the API gateway.");
  await expect(facts(page)).toHaveText(["API gateway", "Catalog service", "200", "95 ms"]);
  await expect(stats(page)).toHaveText(["Catalog service", "200", "95 ms"]);
  await expect(page.locator("#simulator [data-lesson-lab-status]")).toHaveText("The request was forwarded to Catalog service.");
});

test("skill 20 diagrams do not widen the page at 390 px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSkill20(page);
  const widths = await page.evaluate(() => {
    const withDiagrams = document.documentElement.scrollWidth;
    const figures = [...document.querySelectorAll("#walkthrough [data-skill-diagram]")];
    figures.forEach(f => { f.style.display = "none"; });
    const withoutDiagrams = document.documentElement.scrollWidth;
    figures.forEach(f => { f.style.display = ""; });
    return { withDiagrams, withoutDiagrams };
  });
  expect(widths.withDiagrams).toBe(widths.withoutDiagrams);
});

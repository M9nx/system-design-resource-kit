import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { fillCode } from "./code-editor.mjs";

const sheet = /1NZwVMIcHsPWlDIgpoXDC3Nzj7cUC5WjZ2fRnJD1PGaY/;
const routes = [
  ["/#roadmap", "Traffic spikes"],
  ["/#phase-0", "Foundations"],
  ["/#phase-1", "Building blocks and databases"],
  ["/#phase-2", "Distributed systems"],
  ["/#phase-3", "System design case studies"],
  ["/#phase-4", "Reliability and operations"],
  ["/#phase-5", "Low-level design and real systems"],
  ["/#phase-6", "Mock interviews and company practice"],
  ["/#skills", "Skills matrix"],
  ["/#skills/5", "Scalability"],
  ["/#blocks", "Building blocks"],
  ["/#cases", "Case studies"],
  ["/#cases/5", "Design a URL shortener"],
  ["/#reading", "Engineering blogs"],
  ["/#sources", "Source library"],
  ["/#progress", "Study progress"],
  ["/#privacy", "Privacy"]
];

let cspViolations = [];

test.beforeEach(async ({ page }) => {
  cspViolations = [];
  page.on("console", message => {
    const text = message.text();
    if (text.includes("Content Security Policy") || text.includes("CSP_VIOLATION")) cspViolations.push(text);
  });
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", event => {
      console.error(`CSP_VIOLATION ${event.violatedDirective} ${event.blockedURI} ${event.sample}`);
    });
  });
});

test.afterEach(() => {
  expect(cspViolations, cspViolations.join("\n")).toEqual([]);
});

test("homepage loads with the curriculum credit and skill count", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/System Design Resource Kit/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Traffic spikes");
  await expect(page.locator(".hero-badge")).toContainText("104 skills");
  await expect(page.locator("[data-skill-total]")).toHaveText("104 skills");
  await expect(page.locator("[data-curriculum-snapshot]")).toHaveText("links compiled July 2026");
  const credit = page.getByRole("link", { name: "Avinash Singh's System Design Resource KIT" });
  await expect(credit).toBeVisible();
  await expect(credit).toHaveAttribute("href", sheet);
  const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
  expect(policy).toContain("https://api.github.com");
  expect(policy).toContain("worker-src 'self' blob:");
  expect(policy).toContain("script-src 'self' 'wasm-unsafe-eval'");
  expect(policy).not.toMatch(/script-src[^;]*unsafe-inline/);
  expect(policy).toContain("style-src 'self' 'unsafe-inline'");
  expect(policy).not.toMatch(/'unsafe-eval'/);
  const app = await page.locator("script[src*='app.']").first().getAttribute("src");
  expect(app).toMatch(/app\.[0-9a-f]{12}\.js$/);
  await page.setViewportSize({ width: 390, height: 844 });
  await credit.scrollIntoViewIfNeeded();
  await expect(credit).toBeVisible();
});

test("hash routes and the request lab keep their addresses", async ({ page }) => {
  test.setTimeout(90_000);
  for (const [url, heading] of routes) {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
  }
  await page.goto("/index.html#skills/5");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Scalability");
  await page.goto("/request-lab.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("From URL to page");
});

test("request flow simulation renders and switches scenes", async ({ page }) => {
  await page.goto("/#roadmap");
  const hero = page.locator("[data-flow-hero]");
  const note = hero.locator("[data-flow-note]");
  await expect(hero.locator(".flow-node")).toHaveCount(5);
  await expect(hero.locator(".flow-token").first()).toBeAttached();
  await expect(note).toContainText("shared database hits its limit");
  await hero.getByRole("button", { name: "One path" }).click();
  await expect(hero.getByRole("button", { name: "One path" })).toHaveAttribute("aria-pressed", "true");
  await expect(hero.locator(".flow-node")).toHaveCount(3);
  await expect(hero.locator(".flow-token").first()).toBeAttached();
  await expect(note).toHaveText("One API handles every request with capacity to spare.");
  await expect(hero.locator("[data-flow-demand]")).toHaveText("120");
  await expect(hero.locator("[data-flow-served]")).toHaveText("120");
});

test("scalability lab reports a new capacity result", async ({ page }) => {
  await page.goto("/#skills/5");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Scalability");
  const status = page.locator("#scaling-status");
  await expect(status).toHaveText("At 600 RPS: scale up serves 500 RPS; scale out serves 600 RPS.");
  await page.getByRole("button", { name: "Slow database" }).click();
  await expect(status).toHaveText("At 600 RPS: scale up serves 350 RPS; scale out serves 350 RPS.");
  await expect(page.locator("#scaling-results")).toContainText("350");
});

test("latency lesson lab and Python check stay on the skill page", async ({ page }) => {
  await page.goto("/#skills/6");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Latency versus throughput");
  const status = page.locator("[data-lesson-lab-status]");
  await expect(status).toHaveText("The first requests finish at 100 ms. The last finish at 400 ms.");
  await page.getByRole("spinbutton", { name: "Workers" }).fill("6");
  await expect(status).toHaveText("The first requests finish at 100 ms. The last finish at 200 ms.");
  await page.waitForFunction(() => [...document.images].some(img => img.src.includes("/skill-pack/") && img.complete && img.naturalWidth > 0));
  const background = await page.locator(".lesson-art").evaluate(element => getComputedStyle(element).backgroundImage);
  expect(background).toMatch(/fundamentals-art\.[0-9a-f]{12}\.webp/);
  await fillCode(page, "def finish_times(jobs, workers, service_ms):\n    return [(job // workers + 1) * service_ms for job in range(jobs)]\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const result = page.locator("[data-code-status]");
  await expect(result).toHaveText("2 of 2 tests passed.");
  await expect(result).toHaveAttribute("data-result", "correct");
});

test("load balancer placement lesson runs its lab, quiz, and coding check", async ({ page }) => {
  await page.goto("/#skills/21");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Load balancer types and placement");
  await expect(page.locator("[data-skill-status='complete']")).toHaveText("complete");
  const status = page.locator("[data-lesson-lab-status]");
  await expect(status).toHaveText("The public group serves all 300 API requests/s. 1 inventory copy finishes 200 of 600 calls/s, so 400 calls/s are unserved.");
  await page.getByRole("spinbutton", { name: "Inventory copies" }).fill("3");
  await expect(status).toHaveText("The public group serves all 300 API requests/s. 3 inventory copies finish all 600 calls/s.");
  const quiz = page.getByRole("group", { name: /300 served API requests each make 2 inventory calls/ });
  await quiz.getByRole("radio", { name: "400", exact: true }).check();
  await expect(quiz.locator(".feedback")).toContainText("Correct");
  await fillCode(page, "function inventoryUnserved(apiRequests, callsEach, copies, perCopy) {\n  const demand = apiRequests * callsEach;\n  const capacity = copies * perCopy;\n  return Math.max(0, demand - capacity);\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const result = page.locator("[data-code-status]");
  await expect(result).toHaveText("3 of 3 tests passed.");
  await expect(result).toHaveAttribute("data-result", "correct");
  await page.goto("/#skills/23");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Layer 4 versus Layer 7 load balancing");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("orders pool");
  await page.goto("/#skills/24");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Health checks and failover");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("All 12 new requests go to A");
});

test("cache stampede lesson runs its lab, quiz, and coding check", async ({ page }) => {
  await page.goto("/#skills/31");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thundering herd and cache stampede");
  await expect(page.locator("[data-skill-status='complete']")).toHaveText("complete");
  const status = page.locator("[data-lesson-lab-status]");
  await expect(status).toHaveText("Each of the 100 requests reads the database.");
  await page.getByRole("checkbox", { name: "One refresh in flight" }).check();
  await expect(status).toHaveText("One request reads the database. The other 99 wait for that result.");
  const quiz = page.getByRole("group", { name: /100 requests miss and nobody is waiting/ });
  await quiz.getByRole("radio", { name: "100", exact: true }).check();
  await expect(quiz.locator(".feedback")).toContainText("Correct");
  await page.getByRole("textbox", { name: "Your code" }).fill("function databaseReads(requests, singleFlight) {\n  if (requests <= 0) return 0;\n  return singleFlight ? 1 : requests;\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const result = page.locator("[data-code-status]");
  await expect(result).toHaveText("3 of 3 tests passed.");
  await expect(result).toHaveAttribute("data-result", "correct");
  await page.goto("/#skills/26");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cache strategies (cache-aside, write-through, write-back)");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("The next read loads 80");
  await fillCode(page, "function lostUpdate(strategy, flushed) {\n  return strategy === \"back\" && flushed === false;\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(result).toHaveText("3 of 3 tests passed.");
  await expect(result).toHaveAttribute("data-result", "correct");
  await page.goto("/#skills/28");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cache invalidation");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("That price is stored again");
  await fillCode(page, "function acceptsRefill(readVersion, currentGeneration) {\n  return readVersion === currentGeneration;\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(result).toHaveText("3 of 3 tests passed.");
  await expect(result).toHaveAttribute("data-result", "correct");
});

test("consistent hashing lesson runs its lab, quiz, and coding check", async ({ page }) => {
  await page.goto("/#skills/38");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Consistent hashing");
  await expect(page.locator("[data-skill-status='complete']")).toHaveText("complete");
  const status = page.locator("[data-lesson-lab-status]");
  await expect(status).toHaveText("Key 10 moves from 40 to 30. Key 50 stays at 80.");
  await page.getByRole("checkbox", { name: "Add a node at 30" }).uncheck();
  await expect(status).toHaveText("Key 10 stays at 40. Key 50 stays at 80.");
  const quiz = page.getByRole("group", { name: /After a node is added at 30/ });
  await quiz.getByRole("radio", { name: "Only key 10" }).check();
  await expect(quiz.locator(".feedback")).toContainText("Correct");
  await page.getByRole("textbox", { name: "Your code" }).fill("function clockwiseOwner(key, first, second) {\n  const low = Math.min(first, second);\n  const high = Math.max(first, second);\n  if (key < low) return low;\n  if (key < high) return high;\n  return low;\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const result = page.locator("[data-code-status]");
  await expect(result).toHaveText("3 of 3 tests passed.");
  await expect(result).toHaveAttribute("data-result", "correct");
  await page.goto("/#skills/32");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("SQL versus NoSQL selection");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("One customer reads 4 rows");
  await page.goto("/#skills/35");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Replication (leader-follower, multi-leader, leaderless)");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("Only 1 region accepts writes");
  await page.goto("/#skills/37");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sharding and partitioning strategies");
  await expect(page.locator("[data-lesson-lab-status]")).toContainText("One customer touches 1 partition");
});

test("phase pages list only that phase's skills", async ({ page }) => {
  await page.goto("/#phase-1");
  await expect(page.getByRole("link", { name: "Bloom filters" })).toBeVisible();
  await expect(page.locator("[data-skill-status='upcoming']", { hasText: "upcoming" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Hand coding" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 2, name: "Study notes" })).toHaveCount(0);
  await page.goto("/#phase-6");
  await expect(page.locator("[data-phase-status='upcoming']")).toHaveText("Upcoming, no skills yet");
  await expect(page.locator(".phase-skills")).toHaveCount(0);
  await page.goto("/phases/2.html");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Distributed systems");
  await expect(page.getByRole("link", { name: "Quorum and Raft consensus" })).toBeVisible();
  await page.goto("/skills/bloom-filters.html");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Bloom filters");
  await expect(page.locator("[data-skill-status='upcoming']")).toContainText("upcoming");
});

test("error budget workshop runs its lab, quiz, and coding check", async ({ page }) => {
  await page.goto("/#phase-4");
  const workshop = page.locator("[data-phase-workshop]");
  await expect(workshop).toHaveText("Error budget calculator");
  await workshop.click();
  await expect(page).toHaveURL(/#workshops\/error-budget-calculator$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Error budget calculator");
  const output = page.locator(".lab-output");
  await expect(output).toContainText("100 failures");
  await page.getByRole("spinbutton", { name: "Eligible requests" }).fill("10000");
  await expect(output).toContainText("10 failures");
  const quiz = page.getByRole("group", { name: /99\.9% success target covers 10,000/ });
  await quiz.getByRole("radio", { name: "10", exact: true }).check();
  await expect(quiz.locator(".feedback")).toContainText("Correct");
  await fillCode(page, "function retryDelay(step) {\n  return Math.min(800, 100 * 2 ** step);\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const status = page.locator("[data-code-status]");
  await expect(status).toHaveText("3 of 3 tests passed.");
  await expect(status).toHaveAttribute("data-result", "correct");
  await page.getByRole("button", { name: "Mark phase complete" }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("system-design-study-progress-v1"))).toContain("\"completedPhases\":[4]");
  await page.goto("/workshops/error-budget-calculator.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Error budget calculator");
});

test("upcoming skills omit an empty worked example", async ({ page }) => {
  await page.goto("/#skills/104");
  await expect(page.getByRole("heading", { level: 3, name: "Worked example" })).toHaveCount(0);
});

test("in-browser coding check reports a result", async ({ page }) => {
  await page.goto("/#skills/8");
  await expect(page.getByRole("heading", { level: 2, name: "Hand coding" })).toBeVisible();
  await fillCode(page, "function coordinatedWrite(split, roundTripMs) {\n  if (split) return null;\n  return 20 + roundTripMs;\n}\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const status = page.locator("[data-code-status]");
  await expect(status).toHaveText("2 of 2 tests passed.");
  await expect(status).toHaveAttribute("data-result", "correct");
  await expect(page.locator(".code-practice-results li").first()).toContainText("Pass");
});

test("request lab traces a request and runs its Python check", async ({ page }) => {
  await page.goto("/request-lab.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("From URL to page");
  await page.getByRole("button", { name: "Next step" }).click();
  await expect(page.locator("#stage-title")).toHaveText("Find the server");
  await fillCode(page, "def get_status(path, pages):\n    if path in pages:\n        return 200\n    return 404\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  const status = page.locator("[data-code-status]");
  await expect(status).toHaveText("3 of 3 tests passed.");
  await expect(status).toHaveAttribute("data-result", "correct");
});

test("a saved study progress blob loads unchanged", async ({ page }) => {
  const saved = {
    format: "system-design-resource-kit-progress",
    version: 1,
    completedPhases: [0, 2],
    studiedSkills: [5, 8],
    lastSkill: 8
  };
  const serialized = JSON.stringify(saved);
  await page.addInitScript(payload => {
    localStorage.setItem("system-design-study-progress-v1", payload.serialized);
    localStorage.setItem("system-design-progress-v1", "[4]");
    localStorage.setItem("system-design-skills-v1", JSON.stringify({ last: 6, done: [6] }));
  }, { serialized });
  await page.goto("/#progress");
  await expect(page.locator("[data-progress-phases]")).toHaveText("2 of 7");
  await expect(page.locator("[data-progress-skills]")).toHaveText("2 of 104");
  await expect(page.locator("[data-progress-resume] a")).toHaveAttribute("href", "#skills/8");
  const stored = await page.evaluate(() => localStorage.getItem("system-design-study-progress-v1"));
  expect(stored).toBe(serialized);
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download progress" }).click();
  const download = await downloadPromise;
  expect(JSON.parse(readFileSync(await download.path(), "utf8"))).toEqual(saved);
});

test("privacy page lists stored newsletter fields without an account prompt", async ({ page }) => {
  await page.goto("/#privacy");
  const article = page.locator("#content");
  await expect(article.getByRole("heading", { level: 1 })).toContainText("Privacy");
  await expect(article).toContainText("There is no sign-up and no account");
  for (const field of [
    "email",
    "consent text version",
    "consent time",
    "purpose (newsletter)",
    "created time",
    "confirm token hash",
    "confirmed time",
    "unsubscribed time"
  ]) {
    await expect(article).toContainText(field);
  }
  await expect(article).toContainText("EU region");
  await expect(article).toContainText("hashed IP");
  await expect(article).toContainText("24 to 48 hours");
  await expect(article).toContainText("Resend");
  await expect(article).toContainText("United States");
  await expect(article).toContainText("localStorage");
  await expect(article).toContainText("do not store an IP address");
  await expect(page.getByRole("button", { name: /sign up|create an account/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Email me my progress" })).toHaveCount(0);
  await expect(page.locator("script[src*='turnstile']")).toHaveCount(0);
});

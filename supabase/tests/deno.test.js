import { runEmailFunctionTests } from "./run-tests.js";

Deno.test("email functions", async () => {
  const failures = [];
  await runEmailFunctionTests(async (name, fn) => {
    try {
      await fn();
    } catch (error) {
      failures.push(`${name}: ${error.message}`);
    }
  });
  if (failures.length) throw new Error(failures.join("\n"));
});

import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const destination = process.argv[2];
if (!destination) {
  console.error("Pass the directory for the Pages build.");
  process.exit(1);
}

const root = fileURLToPath(new URL("..", import.meta.url));
const cli = fileURLToPath(new URL("../node_modules/astro/bin/astro.mjs", import.meta.url));
const result = spawnSync(process.execPath, [cli, "build", "--outDir", resolve(destination)], {
  cwd: root,
  stdio: "inherit"
});
process.exit(result.status ?? 1);

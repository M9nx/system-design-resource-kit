import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const sqlDir = join(root, "site/coding/vendor/sql");
const sqlPackage = join(root, "node_modules/sql.js");
mkdirSync(sqlDir, { recursive: true });
for (const file of ["dist/sql-wasm.js", "dist/sql-wasm.wasm", "LICENSE"]) {
  const name = file.startsWith("dist/") ? file.slice("dist/".length) : "LICENSE.txt";
  copyFileSync(join(sqlPackage, file), join(sqlDir, name));
}
console.log(`Vendored sql.js into ${sqlDir}`);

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
const pyodideDir = join(root, "site/coding/vendor/pyodide");
const pyodidePackage = join(root, "node_modules/pyodide");
mkdirSync(pyodideDir, { recursive: true });
for (const file of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) {
  copyFileSync(join(pyodidePackage, file), join(pyodideDir, file));
}
console.log(`Vendored sql.js into ${sqlDir} and Pyodide into ${pyodideDir}`);

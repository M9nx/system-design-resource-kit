import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const site = new URL("../site/", import.meta.url);
const [destination] = process.argv.slice(2);
if (!destination) throw new Error("Pass the directory for the Pages build.");
const output = resolve(destination);
const files = readdirSync(site);
const assetNames = new Map();
mkdirSync(output, { recursive: true });

for (const name of files) {
  const extension = extname(name);
  if (extension === ".html") continue;
  const contents = readFileSync(new URL(name, site));
  const hash = createHash("sha256").update(contents).digest("hex").slice(0, 12);
  const fingerprinted = name.slice(0, -extension.length) + "." + hash + extension;
  assetNames.set(name, fingerprinted);
  writeFileSync(join(output, fingerprinted), contents);
}

for (const name of files.filter(file => extname(file) === ".html")) {
  const source = readFileSync(new URL(name, site), "utf8");
  const page = source.replace(/((?:src|href)="\.\/)([^"]+)(")/g, (_, prefix, asset, suffix) =>
    prefix + (assetNames.get(asset) || asset) + suffix
  );
  writeFileSync(join(output, name), page);
}

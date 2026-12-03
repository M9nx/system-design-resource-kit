import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const site = new URL("../site/", import.meta.url);
const [destination] = process.argv.slice(2);
if (!destination) throw new Error("Pass the directory for the Pages build.");
const output = resolve(destination);
const files = readdirSync(site, { withFileTypes: true }).filter(entry => entry.isFile()).map(entry => entry.name);
const stableFiles = new Set(["favicon.ico", "llms.txt", "robots.txt", "site.webmanifest", "sitemap.xml"]);
const assetNames = new Map();
mkdirSync(output, { recursive: true });

function writeAsset(name, contents) {
  const extension = extname(name);
  const hash = createHash("sha256").update(contents).digest("hex").slice(0, 12);
  const fingerprinted = name.slice(0, name.length - extension.length) + "." + hash + extension;
  assetNames.set(name, fingerprinted);
  writeFileSync(join(output, fingerprinted), contents);
}

for (const name of files.filter(file => file !== "CNAME" && !/\.(css|html)$/.test(file))) {
  const contents = readFileSync(new URL(name, site));
  if (stableFiles.has(name)) writeFileSync(join(output, name), contents);
  else writeAsset(name, contents);
}

const cname = files.includes("CNAME") ? readFileSync(new URL("CNAME", site), "utf8").trim() : "";
if (cname) writeFileSync(join(output, "CNAME"), `${cname}\n`);

for (const name of files.filter(file => extname(file) === ".css")) {
  const source = readFileSync(new URL(name, site), "utf8");
  const css = source.replace(/url\((["']?)\.\/([^"')]+)\1\)/g, (_, quote, asset) =>
    "url(" + quote + "./" + (assetNames.get(asset) || asset) + quote + ")"
  );
  writeAsset(name, css);
}

for (const name of files.filter(file => extname(file) === ".html")) {
  const source = readFileSync(new URL(name, site), "utf8");
  const page = source.replace(/((?:src|href)="\.\/)([^"]+)(")/g, (_, prefix, asset, suffix) =>
    prefix + (assetNames.get(asset) || asset) + suffix
  );
  writeFileSync(join(output, name), page);
}

cpSync(new URL("skill-pack/", site), join(output, "skill-pack"), { recursive: true });
cpSync(new URL("simulations/", site), join(output, "simulations"), { recursive: true });
cpSync(new URL("coding/", site), join(output, "coding"), { recursive: true });
cpSync(new URL("brand/", site), join(output, "brand"), { recursive: true });

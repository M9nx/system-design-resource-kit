import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { injectContentSecurityPolicy } from "./content-security-policy.mjs";
import { emailConfigSource } from "./email-config.mjs";
import { loadCollections } from "./curriculum-model.mjs";

const ORIGIN = "https://system-design.site/";
const TEXT_EXT = new Set([".html", ".css", ".js", ".mjs", ".json", ".webmanifest", ".txt", ".md", ".xml"]);
const OPAQUE = new Set([
  "gsap.min.js",
  "MotionPathPlugin.min.js"
]);
const STABLE = new Set([
  "index.html",
  "request-lab.html",
  "favicon.ico",
  "llms.txt",
  "robots.txt",
  "site.webmanifest",
  "sitemap.xml",
  "CNAME"
]);
const siteDir = fileURLToPath(new URL("../site/", import.meta.url));

export function boundaryBefore(content, index) {
  if (index === 0) return true;
  if (index >= 2 && content.startsWith("./", index - 2)) return true;
  if (index >= ORIGIN.length && content.startsWith(ORIGIN, index - ORIGIN.length)) return true;
  const prev = content[index - 1];
  return prev === "\"" || prev === "'" || prev === "`" || prev === "(" || prev === "=" || /\s/.test(prev);
}

export function boundaryAfter(content, index) {
  if (index >= content.length) return true;
  return !/[A-Za-z0-9._~-]/.test(content[index]);
}

export function pathIsMentioned(content, key) {
  let cursor = 0;
  while (cursor < content.length) {
    const at = content.indexOf(key, cursor);
    if (at < 0) return false;
    if (boundaryBefore(content, at) && boundaryAfter(content, at + key.length)) return true;
    cursor = at + 1;
  }
  return false;
}

export function rewriteReferences(content, replacements) {
  const keys = [...replacements.keys()].sort((left, right) => right.length - left.length);
  let output = content;
  for (const key of keys) {
    if (!output.includes(key)) continue;
    const replacement = replacements.get(key);
    if (replacement === key) continue;
    let next = "";
    let cursor = 0;
    while (cursor < output.length) {
      const at = output.indexOf(key, cursor);
      if (at < 0) {
        next += output.slice(cursor);
        break;
      }
      if (boundaryBefore(output, at) && boundaryAfter(output, at + key.length)) {
        next += output.slice(cursor, at) + replacement;
        cursor = at + key.length;
      } else {
        next += output.slice(cursor, at + 1);
        cursor = at + 1;
      }
    }
    output = next;
  }
  return output;
}

export function selfTest() {
  const map = new Map([
    ["catalog.js", "catalog.abc123def456.js"],
    ["skill-pack/skills.js", "skill-pack/skills.packhash1111.js"],
    ["skills.js", "skills.roothash222.js"],
    ["skill-pack/assets/covers/skill-001.webp", "skill-pack/assets/covers/skill-001.aaa111bbb222.webp"],
    ["assets/covers/skill-001.webp", "assets/covers/skill-001.aaa111bbb222.webp"],
    ["brand/study-kit.png", "brand/study-kit.ccc333ddd444.png"],
    ["coding/run-python.js", "coding/run-python.eee555fff666.js"],
    ["skulpt.min.js", "skulpt.min.ggg777hhh888.js"]
  ]);
  const sample = [
    '<script defer src="./catalog.js"></script>',
    '<script defer src="./skills.js"></script>',
    '<script defer src="./skill-pack/skills.js"></script>',
    '"src": "assets/covers/skill-001.webp"',
    'href="./skill-pack/assets/covers/skill-001.webp"',
    'content="https://system-design.site/brand/study-kit.png"',
    'new Worker("./coding/run-python.js")',
    'importScripts("./skulpt.min.js");',
    "`assets/covers/skill-001.webp`",
    "https://github.com/example/README.md#catalog.js",
    "skill-pack/skills.js.map"
  ].join("\n");
  const rewritten = rewriteReferences(sample, map);
  assert.match(rewritten, /src="\.\/catalog\.abc123def456\.js"/);
  assert.match(rewritten, /src="\.\/skills\.roothash222\.js"/);
  assert.match(rewritten, /src="\.\/skill-pack\/skills\.packhash1111\.js"/);
  assert.doesNotMatch(rewritten, /skill-pack\/skills\.roothash222\.js/);
  assert.match(rewritten, /"assets\/covers\/skill-001\.aaa111bbb222\.webp"/);
  assert.match(rewritten, /href="\.\/skill-pack\/assets\/covers\/skill-001\.aaa111bbb222\.webp"/);
  assert.match(rewritten, /https:\/\/system-design\.site\/brand\/study-kit\.ccc333ddd444\.png/);
  assert.match(rewritten, /new Worker\("\.\/coding\/run-python\.eee555fff666\.js"\)/);
  assert.match(rewritten, /importScripts\("\.\/skulpt\.min\.ggg777hhh888\.js"\)/);
  assert.match(rewritten, /`assets\/covers\/skill-001\.aaa111bbb222\.webp`/);
  assert.match(rewritten, /https:\/\/github\.com\/example\/README\.md#catalog\.js/);
  assert.match(rewritten, /skill-pack\/skills\.js\.map/);
  assert.equal(pathIsMentioned('importScripts("./skulpt.min.js");', "skulpt.min.js"), true);
  assert.equal(pathIsMentioned("https://github.com/example/README.md#catalog.js", "catalog.js"), false);
}

function digest(contents) {
  return createHash("sha256").update(contents).digest("hex").slice(0, 12);
}

function fingerprintedName(file, hash) {
  const extension = extname(file);
  if (!extension) throw new Error(`Cannot fingerprint ${file} without an extension.`);
  return `${file.slice(0, -extension.length)}.${hash}${extension}`;
}

function walk(dir, root = dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const absolute = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(absolute, root));
    else if (entry.isFile()) files.push(relative(root, absolute).split(sep).join("/"));
  }
  return files;
}

function isVendor(file) {
  return file.startsWith("coding/vendor/");
}

function isText(file) {
  return !isVendor(file) && !OPAQUE.has(file) && TEXT_EXT.has(extname(file).toLowerCase());
}

function isStablePath(file) {
  return STABLE.has(file) || file.endsWith(".html") || isVendor(file);
}

function referencesIn(content, file, files) {
  const found = [];
  for (const other of files) {
    if (other === file) continue;
    const directory = file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : ".";
    const otherDirectory = other.includes("/") ? other.slice(0, other.lastIndexOf("/")) : ".";
    const forms = [other];
    if (other.startsWith("skill-pack/")) {
      const nested = other.slice("skill-pack/".length);
      if (nested.includes("/")) forms.push(nested);
    }
    if (directory === otherDirectory && directory !== ".") {
      const base = other.slice(other.lastIndexOf("/") + 1);
      if (!files.includes(base)) forms.push(base);
    }
    if (forms.some(form => pathIsMentioned(content, form))) found.push(other);
  }
  return found;
}

function replacementMap(finalPath, extras) {
  const map = new Map();
  const add = (from, to) => {
    if (!from || from === to) return;
    const existing = map.get(from);
    if (existing && existing !== to) throw new Error(`Two fingerprint targets for ${from}: ${existing} and ${to}`);
    map.set(from, to);
  };
  for (const [original, final] of finalPath) {
    if (original === final) continue;
    add(original, final);
    if (original.startsWith("skill-pack/") && final.startsWith("skill-pack/")) {
      const nested = original.slice("skill-pack/".length);
      if (nested.includes("/")) add(nested, final.slice("skill-pack/".length));
    }
  }
  for (const [from, to] of extras) add(from, to);
  return map;
}

function siblingExtras(file, files, finalPath) {
  const extras = new Map();
  const directory = file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : ".";
  if (directory === ".") return extras;
  const rootNames = new Set(files.filter(item => !item.includes("/")));
  for (const other of files) {
    const otherDirectory = other.includes("/") ? other.slice(0, other.lastIndexOf("/")) : ".";
    if (otherDirectory !== directory || !finalPath.has(other)) continue;
    const base = other.slice(other.lastIndexOf("/") + 1);
    if (rootNames.has(base)) continue;
    const finalBase = finalPath.get(other).slice(finalPath.get(other).lastIndexOf("/") + 1);
    extras.set(base, finalBase);
  }
  return extras;
}

function copySite(distDir) {
  const files = walk(siteDir);
  for (const file of files) {
    if (file === "index.html" || file === "request-lab.html") continue;
    const target = join(distDir, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, readFileSync(join(siteDir, file)));
  }
}

function assertPublished(distDir, finalPath) {
  for (const page of ["index.html", "request-lab.html"]) {
    const html = readFileSync(join(distDir, page), "utf8");
    assert.match(html, /http-equiv="Content-Security-Policy"/);
    assert.match(html, /https:\/\/api\.github\.com/);
    for (const match of html.matchAll(/\b(?:src|href)="\.\/([^"#?]+)"/g)) {
      const relativePath = match[1];
      if (!existsSync(join(distDir, relativePath))) {
        throw new Error(`${page} references missing ./${relativePath}`);
      }
    }
    for (const match of html.matchAll(/https:\/\/system-design\.site\/([A-Za-z0-9._~/-]+)/g)) {
      const relativePath = match[1];
      if (!relativePath || relativePath.endsWith("/")) continue;
      if (!existsSync(join(distDir, relativePath))) {
        throw new Error(`${page} references missing ${ORIGIN}${relativePath}`);
      }
    }
  }
  const cname = readFileSync(join(distDir, "CNAME"), "utf8").trim();
  assert.equal(cname, "system-design.site");
  for (const removed of ["catalog.js", "app.js", "style.css", "skill-pack/skills.js", "coding/run-python.js", "simulations/request-flow.js"]) {
    assert.equal(existsSync(join(distDir, removed)), false, `${removed} was published without a fingerprint`);
  }
  const manifest = JSON.parse(readFileSync(join(distDir, "site.webmanifest"), "utf8"));
  for (const icon of manifest.icons) {
    const iconPath = String(icon.src).replace(/^\.\//, "");
    assert.equal(existsSync(join(distDir, iconPath)), true, `Manifest icon ${icon.src} is missing`);
    assert.match(iconPath, /\.[0-9a-f]{12}\.png$/);
  }
  const skillsName = finalPath.get("skill-pack/skills.js");
  const skills = readFileSync(join(distDir, skillsName), "utf8");
  const cover = skills.match(/assets\/covers\/skill-001\.[0-9a-f]{12}\.webp/);
  assert.ok(cover, "Skill pack manifest did not point at a fingerprinted cover");
  assert.equal(existsSync(join(distDir, "skill-pack", cover[0])), true);
  const runnerName = finalPath.get("coding/runner.js");
  const runner = readFileSync(join(distDir, runnerName), "utf8");
  const workerMatch = runner.match(/"\.\/(coding\/run-python[^"]+)"/);
  assert.ok(workerMatch, "Python worker URL was not rewritten");
  assert.equal(existsSync(join(distDir, workerMatch[1])), true);
  const worker = readFileSync(join(distDir, workerMatch[1]), "utf8");
  const workerDir = dirname(join(distDir, workerMatch[1]));
  for (const imported of worker.matchAll(/importScripts\("\.\/([^"]+)"\)/g)) {
    assert.equal(existsSync(join(workerDir, imported[1])), true, `Missing ${imported[1]} next to the Python worker`);
  }
  for (const vendor of OPAQUE) {
    const published = readFileSync(join(distDir, finalPath.get(vendor)));
    const source = readFileSync(join(siteDir, vendor));
    assert.equal(published.equals(source), true, `Vendor file ${vendor} changed during fingerprinting`);
  }
}

function externalizeInlineScripts(html, outputDir) {
  let count = 0;
  return html.replace(/<script>([\s\S]*?)<\/script>/g, (full, body) => {
    const name = `astro-inline-${count}.js`;
    count += 1;
    writeFileSync(join(outputDir, name), `${body.trim()}\n`);
    return `<script src="./${name}"></script>`;
  });
}

function writeEntryPages(output) {
  const index = readFileSync(join(output, "index.html"), "utf8");
  const { skills, workshops } = loadCollections();
  const write = (relative, boot) => {
    const html = index.replace("</head>", `<script type="application/json" id="boot">${JSON.stringify(boot)}</script>\n</head>`);
    const target = join(output, relative);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, html);
  };
  for (const skill of skills) write(join("skills", `${skill.slug}.html`), { kind: "skill", row: skill.row, slug: skill.slug });
  for (let phase = 0; phase <= 6; phase += 1) write(join("phases", `${phase}.html`), { kind: "phase", phase });
  for (const workshop of workshops) write(join("workshops", `${workshop.slug}.html`), { kind: "workshop", slug: workshop.slug, phase: workshop.phase });
}

export function publishClassicSite(distDir) {
  selfTest();
  const output = resolve(distDir);
  mkdirSync(output, { recursive: true });
  const indexPath = join(output, "index.html");
  if (existsSync(indexPath)) {
    const html = injectContentSecurityPolicy(externalizeInlineScripts(readFileSync(indexPath, "utf8"), output));
    writeFileSync(indexPath, html);
  }
  writeFileSync(join(output, "request-lab.html"), injectContentSecurityPolicy(readFileSync(join(siteDir, "request-lab.html"), "utf8")));
  copySite(output);
  writeFileSync(join(output, "email-config.js"), emailConfigSource(process.env));
  writeEntryPages(output);
  const files = walk(output).filter(file => !file.startsWith("_astro/")).sort();
  const finalPath = new Map(files.filter(file => isStablePath(file)).map(file => [file, file]));
  const originals = new Map();

  for (const file of files) {
    if (isText(file)) {
      originals.set(file, readFileSync(join(output, file), "utf8"));
      continue;
    }
    if (isStablePath(file)) continue;
    const bytes = readFileSync(join(output, file));
    const finalName = fingerprintedName(file, digest(bytes));
    finalPath.set(file, finalName);
    const target = join(output, finalName);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes);
    rmSync(join(output, file));
  }

  const pending = files.filter(isText);
  const written = new Map();
  while (pending.length) {
    const ready = [];
    const waiting = [];
    for (const file of pending) {
      const deps = referencesIn(originals.get(file), file, files).filter(dep => !finalPath.has(dep));
      if (deps.length === 0) ready.push(file);
      else waiting.push([file, deps]);
    }
    if (!ready.length) {
      const [file, deps] = waiting[0];
      throw new Error(`Fingerprint order stopped at ${file}; waiting on ${deps.join(", ")}`);
    }
    for (const file of ready) {
      const extras = siblingExtras(file, files, finalPath);
      const rewritten = rewriteReferences(originals.get(file), replacementMap(finalPath, extras));
      if (isStablePath(file)) {
        written.set(file, rewritten);
      } else {
        const finalName = fingerprintedName(file, digest(rewritten));
        finalPath.set(file, finalName);
        written.set(finalName, rewritten);
      }
    }
    const done = new Set(ready);
    pending.splice(0, pending.length, ...pending.filter(file => !done.has(file)));
  }

  for (const [name, contents] of written) {
    const target = join(output, name);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, contents);
  }
  for (const file of files) {
    if (!isText(file) || isStablePath(file)) continue;
    const source = join(output, file);
    if (existsSync(source) && finalPath.get(file) !== file) rmSync(source);
  }

  const cname = readFileSync(join(output, "CNAME"), "utf8").trim();
  writeFileSync(join(output, "CNAME"), `${cname}\n`);
  assertPublished(output, finalPath);
  const fingerprinted = [...finalPath.values()].filter((name, index, all) => all.indexOf(name) === index && !isStablePath(name));
  console.log(`Fingerprinted ${fingerprinted.length} study-kit assets into ${output}`);
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly && process.argv.includes("--self-test")) {
  selfTest();
  console.log("Fingerprint self-test passed.");
}

import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { publishClassicSite } from "./fingerprint-site.mjs";

const siteDir = fileURLToPath(new URL("../site/", import.meta.url));
const MIME = {
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".zip": "application/zip"
};

function siteFile(urlPath) {
  let pathname = urlPath.split("?")[0];
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (pathname.includes("\0")) return null;
  let relativePath = pathname.replace(/^\/+/, "");
  if (relativePath === "" || relativePath === "index.html") return null;
  if (relativePath.split("/").includes("..")) return null;
  const root = resolve(siteDir);
  const target = resolve(root, relativePath);
  if (target !== root && !target.startsWith(root + sep)) return null;
  if (!existsSync(target) || !statSync(target).isFile()) return null;
  return target;
}

function classicDevPlugin() {
  return {
    name: "classic-site-dev",
    enforce: "pre",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = siteFile(req.url ?? "/");
        if (!file) return next();
        res.statusCode = 200;
        res.setHeader("Content-Type", MIME[extname(file).toLowerCase()] ?? "application/octet-stream");
        createReadStream(file).pipe(res);
      });
    }
  };
}

export function classicSite() {
  return {
    name: "classic-site",
    hooks: {
      "astro:config:setup"({ updateConfig }) {
        updateConfig({ vite: { plugins: [classicDevPlugin()] } });
      },
      "astro:build:done"({ dir }) {
        publishClassicSite(fileURLToPath(dir));
      }
    }
  };
}

import { build } from "esbuild";

await build({
  entryPoints: ["site/coding/editor-src.mjs"],
  bundle: true,
  format: "iife",
  outfile: "site/coding/editor.js",
  legalComments: "none",
  minify: true,
  banner: {
    js: "/* CodeMirror 6 (MIT), bundled for in-browser coding exercises. */"
  }
});
console.log("Bundled site/coding/editor.js");

/** The public entry has one classic, browser-compatible inline script.
 * Keep source app.js and native packaging unchanged; only transform staged HTML.
 * No runtime dependency/CDN and no dynamic module-tree requests.
 */
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
const stage = resolve(process.argv[2] || "dist-pages");
const marker = '<script type="module" id="westcat-entry" src="./app.js"></script>';
const html = await readFile(resolve(stage, "index.html"), "utf8");
if (html.split(marker).length !== 2) throw new Error("Expected exactly one source entry marker");
const { outputFiles } = await build({
  entryPoints: ["app.js"],
  bundle: true,
  platform: "browser",
  format: "iife",
  target: ["chrome80"],
  minify: true,
  legalComments: "inline",
  write: false,
  banner: {js:'"use strict";'},
  supported: {"inline-script": false},
});
if (outputFiles.length !== 1) throw new Error("Expected one JavaScript output");
const code = outputFiles[0].text;
if (/<\/script/i.test(code)) throw new Error("Unescaped closing script in bundle");
const replacement = '<script id="westcat-entry" data-entry-kind="classic-inline-bundle">\n' + code + '</script>';
const result = html.replace(marker, () => replacement);
if (result.includes(marker)) throw new Error("Module entry survived bundling");
await writeFile(resolve(stage, "index.html"), result);
// The staged shell already contains the game; no blocked external source JS
// should prevent offline installation. Source/native service worker unchanged.
const workerPath = resolve(stage, "sw.js");
const sourceWorker = await readFile(workerPath, "utf8");
const precache = '"./app.js", "./src/engine/browser_compat.js", ';
if (sourceWorker.split(precache).length !== 2) throw new Error("Unexpected source worker pre-cache entries");
await writeFile(workerPath, sourceWorker.replace(precache, ""));
const sum = createHash("sha256").update(code).digest("hex");
await writeFile(resolve(stage, "entry-build.json"), JSON.stringify({entry_kind:"classic-inline-bundle",target:"chrome80",bundler:"esbuild 0.28.2",bundle_bytes:Buffer.byteLength(code),bundle_sha256:sum},null,2)+"\n");
console.log("PUBLIC WEB ENTRY", sum, Buffer.byteLength(code));

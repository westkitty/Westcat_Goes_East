/** A helper used without being imported only shows itself when somebody gets there. This finds it first. */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const files = ["app.js", ...fs.readdirSync(`${root}src`, { recursive: true }).filter((f) => f.endsWith(".js")).map((f) => `src/${f}`)];
const text = Object.fromEntries(files.map((f) => [f, fs.readFileSync(root + f, "utf8")]));
const exported = new Set(Object.values(text).flatMap((s) => [...s.matchAll(/export (?:async )?(?:const|let|function\*?|class) (\w+)/g)].map((m) => m[1])));
const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1").replace(/"(?:[^"\\\n]|\\.)*"/g, '""').replace(/'(?:[^'\\\n]|\\.)*'/g, "''");

/** Shared names a file calls on without importing them or having its own. */
export function missing(source) {
  const s = bare(source);
  return [...exported].filter((n) => new RegExp(`(^|[^.\\w$])${n}\\s*(?:[(\\[]|\\.\\w)`, "m").test(s)
    && !new RegExp(`import[^;]*\\b${n}\\b[^;]*from|(const|let|function|class|var)\\s+\\{?[^=;\\n]*\\b${n}\\b|\\(.*\\b${n}\\b.*\\)\\s*(=>|\\{)|\\b${n}\\s*=>|\\b${n}\\(.*\\)\\s*\\{`).test(s));
}

test("everything a file calls on, it has", () => {
  assert.deepEqual(files.flatMap((f) => missing(text[f]).map((n) => `${f}: ${n}`)), []);
  assert.deepEqual(missing('drawCast(ctx, "smudge");'), ["drawCast"], "and this would notice");
});

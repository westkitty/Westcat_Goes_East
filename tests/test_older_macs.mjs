import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pieces } from "../src/ui/hands.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(path.join(dir, f.name)) : f.name.endsWith(".js") ? [path.join(dir, f.name)] : []));

test("nothing in the game stops it opening on the first macOS 13", () => {
  for (const f of [path.join(root, "app.js"), ...files(path.join(root, "src"))]) {
    const src = fs.readFileSync(f, "utf8");
    assert.doesNotMatch(src, /\(\?<[=!]/, `${f}: a look-behind`);
    assert.doesNotMatch(src, /\bstatic \{/, `${f}: a static block`);
    assert.doesNotMatch(src, /\.(toSorted|toReversed|toSpliced)\(|(Object|Map)\.groupBy|Promise\.withResolvers|Array\.fromAsync/, `${f}: too new`);
  }
});

test("the app is built for the same macOS it says it needs", () => {
  const sh = fs.readFileSync(path.join(root, "tools/mac_app/build.sh"), "utf8");
  assert.match(sh, /^oldest="13\.0"$/m);
  assert.match(sh, /-target "arm64-apple-macos\$\{oldest\}"/);
  assert.match(sh, /<key>LSMinimumSystemVersion<\/key><string>\$\{oldest\}<\/string>/);
});

test("buttons are shown for buttons, and not for things he can do", () => {
  const asked = (t) => pieces(t).filter((p) => p.action).map((p) => p.action);
  assert.deepEqual(asked("Hold Jump to go higher"), ["jump"]);
  assert.deepEqual(asked("Double Jump, then Dash"), ["dash"]);
  assert.deepEqual(asked("Air Dash and The Yowl"), []);
  assert.deepEqual(asked("Yowl (X)"), ["yowl", "yowl"]);
  assert.equal(pieces("Double Jump, then Dash").map((p) => p.text || "").join(""), "Double Jump, then Dash");
});

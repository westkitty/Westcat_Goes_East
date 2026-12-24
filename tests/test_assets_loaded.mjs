/** Every picture named in the code is downloaded, and every picture that isn't named is left on the shelf. */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { NOT_DRAWN } from "../src/engine/asset_groups.js";
import { BED_NAMES, bedFor } from "../src/engine/ambience.js";

const root = new URL("..", import.meta.url).pathname;
const kinds = new Set(["spritesheet", "tileset", "background", "ui", "still"]);
const manifest = JSON.parse(fs.readFileSync(`${root}assets/manifest.json`, "utf8"));
const ids = Object.entries(manifest.assets).filter(([, e]) => kinds.has(e.kind)).map(([id]) => id);
const files = fs.readdirSync(`${root}src`, { recursive: true }).filter((f) => f.endsWith(".js") && !f.endsWith("asset_groups.js"));
const code = ["app.js", ...files.map((f) => `src/${f}`)].map((f) => fs.readFileSync(root + f, "utf8")).join("\n");
// Named in full, or put together from "cast_" and a name.
// Andrew, Bryan and the Bigfoots go by their own names, with "ss_" added when they are drawn.
const named = (id) => (/^ss_(andrew|bryan|bigfoot|squirtle|totodile)_/.test(id) && code.includes(`"${id.slice(3)}"`)) || new RegExp(`\\b${id}\\b`).test(code) || /^cast_(timbit|ember|dexter|fairy)$/.test(id);

test("pictures used by the code are downloaded, and only those", () => {
  assert.deepEqual(ids.filter((id) => named(id) && NOT_DRAWN.has(id)), [], "used but never downloaded");
  assert.deepEqual(ids.filter((id) => !named(id) && !NOT_DRAWN.has(id)), [], "downloaded but never used");
  assert.deepEqual([...NOT_DRAWN].filter((id) => !ids.includes(id)), [], "not a picture we own");
  const asked = [...new Set(code.match(/(?<=")ss_mw_[a-z_]+(?=")/g))];
  assert.deepEqual(asked.filter((id) => !ids.includes(id)), [], "asked for, but not in the list");
});

test("each place has a sound of its own", () => {
  const scenes = ["office", "downtown", "river", "trees", "trestle", "prevost", "bay"];
  assert.equal(new Set(scenes.map(bedFor)).size, 7);
  assert.equal(BED_NAMES.length, 8); // seven places, and the rain
});

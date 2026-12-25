import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { LOOK, inkedWords, named, plate, saidIn } from "../src/game/lettering.js";

const css = fs.readFileSync(new URL("../styles.css", import.meta.url), "utf8");
/** A canvas that writes down what it was asked for. */
function pad() {
  const log = [];
  const ctx = { log, save() {}, restore() {}, measureText: (s) => ({ width: s.length * 11 }), fillRect: (...a) => log.push(["box", ctx.fillStyle, ...a]), strokeRect: (...a) => log.push(["line", ctx.strokeStyle, ...a]), fillText: (...a) => log.push(["words", ctx.fillStyle, ...a]) };
  return ctx;
}

test("boxes on the canvas and boxes on the page are the same colours", () => {
  const root = css.slice(css.indexOf(":root"), css.indexOf("}", css.indexOf(":root")));
  for (const [name, value] of [["--box", LOOK.box], ["--said", LOOK.said], ["--accent", LOOK.line], ["--gold", LOOK.gold], ["--text", LOOK.words]]) assert.ok(root.includes(`${name}: ${value};`), name);
});

test("a said line sits inside its box, with the speaker in gold", () => {
  const ctx = pad();
  saidIn(ctx, "What was that?", 26, { who: "Dexter:" });
  const [, fill, x, y, w, h] = ctx.log.find((l) => l[0] === "box");
  assert.equal(fill, LOOK.said);
  assert.ok(x > 40 && x + w < 600 && y === 26);
  const words = ctx.log.filter((l) => l[0] === "words");
  assert.deepEqual(words.map((l) => l[1]), [LOOK.gold, LOOK.words]);
  for (const [, , text, tx, ty] of words) assert.ok(tx >= x + 6 && tx + text.trim().length * 11 <= x + w - 6 && ty > y && ty < y + h, text);
});

test("words with no box have ink under them, and the colour last", () => {
  const ctx = pad();
  inkedWords(ctx, "SIT HERE", 50, 50, LOOK.gold);
  assert.equal(ctx.log.at(-1)[1], LOOK.gold);
  assert.ok(ctx.log.slice(0, -1).every((l) => l[1] === LOOK.ink) && ctx.log.length >= 5);
});

test("a plate lands on whole pixels", () => {
  const ctx = pad();
  plate(ctx, 10.4, 5.6, 99.5, 26);
  assert.deepEqual(ctx.log[0].slice(2), [10, 6, 100, 26]);
  assert.match(named(18), /24px/);
});

test("words along the top are a box in the middle, never edge to edge, and solid in high contrast", () => {
  assert.match(css, /\.top-words > \.companion-cue,[^{]*\{[^}]*width: max-content; max-width: 86%/);
  assert.match(css, /\.intro-bar\.cutaway-bar \{[^}]*width: fit-content/);
  assert.match(css, /body\.plain \{ --said: var\(--box\); --menu: var\(--box\); \}/);
});

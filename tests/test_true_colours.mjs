import test from "node:test";
import assert from "node:assert/strict";
import { MODEL, dexter, glasses, together, trueColour } from "../src/engine/true_colours.js";

const near = (a, b, by) => a.every((v, i) => Math.abs(v - b[i]) <= by);

test("Smudge is cream and grey with blue eyes, not a brown cat", () => {
  assert.ok(near(trueColour(240, 222, 190), MODEL.cream, 14), "coat");
  const points = trueColour(98, 72, 60);
  assert.ok(Math.max(...points) - Math.min(...points) < 16, `points ${points}`);
  const [r, , b] = trueColour(80, 150, 200);
  assert.ok(b > r + 40, "eyes");
  assert.deepEqual(trueColour(220, 120, 40), [220, 120, 40], "syrup stays syrup");
});

test("Dexter's black is not blue, and his tail is black inside its fringe", () => {
  const n = 64;
  const d = new Uint8ClampedArray(n * n * 4);
  const box = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) d.set([...c, 255], (y * n + x) * 4); };
  box(14, 30, 50, 56, [24, 26, 36]);
  box(6, 14, 18, 30, [24, 26, 36]);
  box(7, 15, 17, 29, [236, 220, 184]);
  dexter(d, n, n, n, n);
  const at = (x, y) => [...d.slice((y * n + x) * 4, (y * n + x) * 4 + 3)];
  assert.ok(at(30, 45)[2] <= at(30, 45)[0], "coat");
  assert.ok(at(12, 22)[0] < 80, "inside of the tail");
  assert.ok(at(8, 22)[0] > 200, "the fringe");
});

test("the fairy's glasses stay on his own row, and Ember is left alone in the credits", () => {
  const d = new Uint8ClampedArray(444 * 248 * 4);
  glasses(d, 444);
  const first = d.findIndex((v) => v);
  assert.ok(first >= 186 * 444 * 4 && d.some((v) => v));
  const c = new Uint8ClampedArray(710 * 216 * 4).fill(255);
  const i = ((144 + 40) * 710 + 142 + 20) * 4;
  c.set([200, 120, 64, 255], i);
  together(c, 710);
  assert.deepEqual([...c.slice(i, i + 3)], [200, 120, 64]);
});

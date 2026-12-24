/** Ember and Dexter in the woods, played with ordinary button presses. */
import test from "node:test";
import assert from "node:assert/strict";
import { createWay, floorAt, inReach, keepWay, lines, ROOMS, shuttleX, stepWay, SWATS } from "../src/interludes/wayfinder.js";
import { wayHands as driver, wayParts as play } from "../tools/play/hands.js";

test("all eleven moments, one after another", () => {
  const d = driver(createWay());
  d.until(() => d.s.phase === "play");
  for (const part of play) part(d);
  assert.equal(d.s.phase, "end");
  const said = d.heard.filter((e) => e.type === "say").map((e) => e.key);
  assert.equal(new Set(said).size, said.length, "nothing is said twice");
});

test("every lantern can be come back to, and finished from", () => {
  for (let room = 1; room < ROOMS.length; room++) {
    const d = driver(createWay(JSON.parse(JSON.stringify({ room, said: [] }))));
    assert.equal(d.s.room, room);
    for (const part of play.slice(room)) part(d);
    assert.equal(d.s.phase, "end", `from room ${room}`);
  }
});

test("the high way in Two ways works as well", () => {
  const d = driver(createWay({ room: 6, said: [] }));
  const { s } = d;
  d.run(3280); d.hop(3320, "l9"); d.run(3346); d.hop(3400, "l10"); d.run(3420); d.swat("drop1");
  assert.equal(s.pile1, 0);
  d.run(3440); d.until(() => lines(s).find((l) => l.id === "mover").x0 < 3492); d.hop(3520, "mover");
  d.until(() => lines(s).find((l) => l.id === "mover").x1 > 3600); d.hop(3640, "l11"); d.run(3654); d.swat("drop2");
  assert.equal(s.pile2, 0);
});

test("falling costs a moment, and Dexter always does as he's told", () => {
  const d = driver(createWay());
  const { s } = d;
  d.until(() => s.phase === "play");
  // He walks up and down until he has been told once to stop and once to go.
  d.until(() => s.d.x > 200); d.step({ call: true }); d.step(); d.step({ call: true });
  assert.equal(s.lesson, 2);
  d.until(() => s.d.x >= 330);
  d.until(() => d.heard.some((e) => e.type === "fall"), { moveX: 1 });
  d.until(() => d.heard.some((e) => e.type === "back"), {}, 1);
  assert.ok(s.e.x < 360 && s.e.x > 250);
  assert.ok(s.d.x < 340, "he waits at the edge by himself");
  const d2 = driver(createWay({ room: 1, said: [] }));
  d2.until(() => d2.s.d.walking); d2.step({ call: true }); d2.step();
  assert.equal(d2.s.d.walking, false);
  const { x } = d2.s.d; for (let i = 0; i < 300; i++) d2.step();
  assert.equal(d2.s.d.x, x);
  d2.step({ call: true }); d2.step(); d2.step();
  assert.ok(d2.s.d.walking);
});

test("the hill only moves while he does", () => {
  const d = driver(createWay({ room: 7, said: [] }));
  const { s } = d;
  d.until(() => s.d.x > 4000);
  d.step({ call: true }); d.step();
  const was = s.hill; for (let i = 0; i < 120; i++) d.step();
  assert.equal(s.hill, was);
  d.step({ call: true }); for (let i = 0; i < 60; i++) d.step();
  assert.ok(s.hill > was);
});

test("nothing she presses can leave them stuck", () => {
  let seed = 11;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let room = 0; room < 10; room++) {
    const d = driver(createWay({ room, said: [] }));
    const { s } = d;
    let mx = 1;
    let held = 0;
    for (let i = 0; i < 60 * 40; i++) {
      if (r() < 0.04) mx = [-1, 0, 1, 1, 1][Math.floor(r() * 5)];
      const jump = r() < 0.04;
      held = jump ? 20 : held - 1;
      d.step({ moveX: mx, jump, jumpHeld: held > 0, dash: r() < 0.01, act: r() < 0.05, call: r() < 0.006 });
      assert.ok(Number.isFinite(s.e.x + s.e.y + s.d.x + s.d.y));
      assert.ok(s.e.y < 900, `through the floor at ${s.e.x},${s.e.y}`);
    }
    // And from wherever that left them, one press of Go and the lantern still finish it.
    const again = driver(createWay(JSON.parse(JSON.stringify(keepWay(s)))));
    for (const part of play.slice(again.s.room)) part(again);
    assert.equal(again.s.phase, "end");
  }
});

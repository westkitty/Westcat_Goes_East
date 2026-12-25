import assert from "node:assert/strict";
import test from "node:test";
import { TELL, stepBrain } from "../src/game/boss_brains.js";
import { OWL_REST, REST, knockOf, owlShape, satCell, settle, shapeFor, weigh, windUp } from "../src/game/boss_weight.js";

test("a wind-up sinks back steadily and is deepest at the moment he goes", () => {
  let last = -1;
  for (let u = 0; u <= 1.0001; u += 0.05) { const w = windUp(u); assert.ok(w >= last - 1e-9); last = w; }
  assert.ok(Math.abs(last - 1) < 1e-9);
  for (const state of Object.keys(TELL).filter((s) => TELL[s])) {
    const s = shapeFor({ phase: "tell", state, t: TELL[state] });
    assert.ok(s.lean < 0 && s.tall < 1 && s.wide > 1, state);
  }
});

test("he goes past where he is going, comes back, and stops", () => {
  const body = { ...REST, tall: 0.7 };
  let most = 0;
  for (let i = 0; i < 90; i++) { settle(body, REST, 1 / 60); most = Math.max(most, body.tall); }
  assert.ok(most > 1.02 && most < 1.2);
  assert.ok(Math.abs(body.tall - 1) < 0.01);
  const calm = { ...REST, tall: 0.7 };
  for (let i = 0; i < 90; i++) { settle(calm, REST, 1 / 60, true); assert.ok(calm.tall <= 1.0001); }
});

test("a slow screen and a fast one agree, and a long gap never throws him about", () => {
  const at = (fps) => { const b = { ...REST, tall: 0.7 }; for (let i = 0; i < fps / 10; i++) settle(b, REST, 1 / fps); return b.tall; };
  assert.ok(Math.abs(at(30) - at(120)) < 0.03);
  const b = { ...REST, tall: 0.7 };
  settle(b, REST, 0.1);
  assert.ok(b.tall > 0.6 && b.tall < 1.3);
});

test("whole fights: always a sensible shape, every hop lands once, and the fight itself is untouched", () => {
  for (const kind of ["otter", "squirrel"]) for (const looked of [false, true]) {
    const make = () => ({ kind, x: 720, y: 256, w: 40, h: 48, active: true, facing: -1, hurtTimer: 0, arenaMinX: 300, arenaMaxX: 900 });
    const [a, b] = [make(), make()];
    const player = { x: 500, y: 273, w: 28, h: 31, hp: 9, invulnTimer: 0, dashTimer: 0, onGround: true };
    const [la, lb] = [{}, {}];
    const [sa, sb] = [[], []];
    let hops = 0, lands = 0, was = "";
    for (let i = 0; i < 60 * 40; i++) {
      stepBrain(a, la, { ...player }, sa, 1 / 60, i / 60, []);
      stepBrain(b, lb, { ...player }, sb, 1 / 60, i / 60, []);
      const now = `${b.state}:${b.phase}`;
      if (was === "hop:act" && now !== was) hops += 1;
      was = now;
      const [body, knock] = weigh(b, 1 / 60, looked);
      if (knock === "land") lands += 1;
      assert.ok(body.tall > 0.6 && body.tall < 1.3 && body.wide > 0.8 && body.wide < 1.35 && Math.abs(body.lean) < 0.45, `${kind} ${now} ${JSON.stringify(body)}`);
      assert.deepEqual([a.x, a.y, a.t, a.state], [b.x, b.y, b.t, b.state]);
    }
    assert.equal(lands, hops);
  }
});

test("only a landing is a landing", () => {
  const was = { state: "run", phase: "tell", slammed: false, climb: false, hurt: 0 };
  assert.equal(knockOf(was, { state: "run", phase: "act" }), null);
  assert.equal(knockOf({ ...was, phase: "act" }, { state: "hop", phase: "tell" }), "stop");
  assert.equal(knockOf(null, { state: "hop" }), null);
});

test("the Owl tips back before a dive, forward in it, and back again to land", () => {
  assert.ok(owlShape({ state: "lock", timer: 0 }).tip < owlShape({ state: "lock", timer: 0.4 }).tip);
  assert.ok(owlShape({ state: "dive" }).tip > 0.2);
  assert.ok(owlShape({ state: "landing" }, { toRest: 10 }).tip < 0);
  assert.deepEqual(owlShape({ state: "away" }), OWL_REST);
  assert.deepEqual([0, 0.3, 0.8, 2].map(satCell), [1, 2, 4, null]);
});

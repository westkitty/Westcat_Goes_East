/** The rules that belong to one or two rooms each. */
import assert from "node:assert/strict";
import test from "node:test";
import { abilitiesBefore, LEVELS } from "../src/levels/index.js";
import { atGoal } from "../src/game/goal.js";
import { solve, start, step } from "./campaign_player.mjs";

const NONE = { moveX: 0, moveY: 0, crouch: false, jumpPressed: false, jumpHeld: false, jumpReleased: false, dashPressed: false };
/** Starts him in a named room, `x` along it with his feet at `feet`. */
function inRoom(li, si, name, x, feet) {
  const section = LEVELS[li].sections[si];
  const room = section.rooms.find((r) => r.name === name);
  const y = feet + (section.headroom || 0) - 30;
  const sim = start(section, abilitiesBefore(li, si), { x: room.x + x, y });
  sim.room = room;
  sim.find = (id) => sim.level.platforms.find((p) => p.id === id);
  sim.run = (seconds, input = {}) => {
    const seen = [];
    for (let i = 0; i < seconds * 60; i++) seen.push(...step(sim, { ...NONE, ...input }).map((e) => e.type));
    return seen;
  };
  return sim;
}

test("the parcel rides the cart and clears the paper", () => {
  const sim = inRoom(0, 0, "Special delivery", 130, 208);
  const seen = sim.run(4.5, { moveX: 1 });
  assert.equal(seen.filter((t) => t === "burst").length, 2);
  assert.equal(sim.misses, 0);
  assert.equal(sim.find("parcel").y + 48, sim.find("cart").y);
});

test("the cup always comes back", () => {
  const sim = inRoom(0, 1, "The tidy person", 90, 256);
  const cup = sim.find("cup");
  const home = cup.x;
  sim.run(1.4, { moveX: 1 });
  assert.equal(cup.push.state, "placed");
  sim.player.x -= 400;
  assert.ok(sim.run(4).includes("tidied"));
  assert.equal(cup.x, home);
  assert.equal(cup.push.state, "rest");
});

test("the wet awning gives one weak bounce, then a proper one", () => {
  const sim = inRoom(1, 4, "Full of rain", 220, 300);
  // The top of each bounce: where he stops rising.
  const tops = [];
  for (let i = 0; i < 60 * 2; i++) {
    const was = sim.player.vy;
    step(sim, NONE);
    if (was < 0 && sim.player.vy >= 0) tops.push(sim.player.y);
  }
  assert.ok(tops[1] < tops[0] - 80, tops.join());
});

test("rain brings the limbs down one at a time, and only while he is there", () => {
  const sim = inRoom(3, 1, "Rain hollow", 390, 304);
  const state = () => ["rain1", "rain2", "rain3"].map((id) => sim.find(id).state);
  sim.run(4.5);
  assert.deepEqual(state().map((s) => s === "lodged"), [true, false, false]);
  sim.run(9);
  assert.deepEqual(state(), ["lodged", "lodged", "lodged"]);
});

test("one end of the swing goes up when he sits on the other", () => {
  const sim = inRoom(3, 2, "Swing pair", 110, 640);
  sim.run(1.5);
  assert.ok(sim.find("swingA").y > sim.find("swingB").y + 100);
});

test("he touches one limb and three come down", () => {
  const sim = inRoom(3, 3, "Knock-on", 110, 836);
  sim.run(5);
  for (const id of ["k1", "k2", "k3"]) assert.equal(sim.find(id).state, "lodged", id);
});

test("thrown feathers stick within a jump of where he stood, and never above the cliff", () => {
  const sim = inRoom(5, 0, "Choose your steps", 120, 304);
  sim.run(5);
  const stuck = sim.level.platforms.filter((p) => p.feather?.aimed && p.feather.stuck);
  assert.ok(stuck.length >= 1);
  for (const f of stuck) assert.ok(304 - f.y <= 64 && f.y >= sim.level.aimFeathers.top);
});

test("the sheet sails with him and comes back without him", () => {
  const sim = inRoom(4, 2, "The loose sheet", 160, 192);
  const sheet = sim.level.platforms.find((p) => p.tarp);
  const home = sheet.x;
  let far = home;
  for (let i = 0; i < 60 * 4; i++) { step(sim, NONE); far = Math.max(far, sheet.x); }
  assert.ok(far > home + 200, `${far - home}`);
  sim.player.x = home - 100;
  sim.player.y = 160;
  sim.run(6);
  assert.ok(sheet.x < home + 20);
});

test("jumping past the way out still counts", () => {
  const goal = { x: 100, y: 200, w: 32, h: 60 };
  assert.equal(atGoal({ goal }, { x: 160, y: 230, w: 28, h: 30, onGround: true }), true);
  assert.equal(atGoal({ goal }, { x: 160, y: 130, w: 28, h: 30, onGround: false }), false);
  assert.equal(atGoal({ goal }, { x: 40, y: 230, w: 28, h: 30, onGround: true }), false);
});

test("he can climb to the roof where the pigeons went", () => {
  const section = LEVELS[1].sections[4];
  const room = section.rooms.find((r) => r.name === "Rooftops");
  const up = section.headroom;
  const at = (x, y) => [room.x + x, y + up];
  const roof = { ...section, goal: { x: room.x + 680, y: up - 52, w: 32, h: 60 }, route: [at(1000, 224), at(1096, 176), at(992, 120), at(888, 64), at(700, 8)] };
  const run = solve(roof, { abilities: abilitiesBefore(1, 4), from: { x: room.x + 1000, y: up + 180 } });
  assert.ok(run.done, JSON.stringify(run.best));
});

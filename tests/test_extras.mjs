import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { LEVELS, cloneLevel } from "../src/levels/index.js";
import { createExtras, EXTRAS, floorAt, FRONT_FANS, joyOf, MEET, PIER_FANS, poseOf, RIVER_FANS, RIVER_PARTY, stepExtras, stepMeeting } from "../src/game/extras.js";
import { groupOf, LAST_GROUP } from "../src/engine/asset_groups.js";
import { PIER } from "../src/game/pier.js";

const assets = JSON.parse(fs.readFileSync(new URL("../assets/manifest.json", import.meta.url), "utf8")).assets;
const rooms = LEVELS.flatMap((l, i) => l.sections.map((s) => ({ s, n: i + 1 })));
const stand = (room, x, y) => ({ level: { ...cloneLevel(room) }, player: { x: x - 14, y: y - 31, w: 28, h: 31 }, elapsed: 1, settings: {} });

test("every extra is in a real room, on a floor that holds, all the way along where they walk", () => {
  for (const [key, list] of Object.entries(EXTRAS)) {
    const room = rooms.find((r) => r.s.key === key);
    assert.ok(room, key);
    assert.equal(createExtras(room.s).length, list.length, `${key}: somebody has nothing to stand on`);
    for (const [who, x, , y, reach = 0] of list) for (let q = x; q <= x + reach; q += 10) assert.ok(floorAt(room.s, q, y), `${who} at ${q} in ${key}`);
  }
});

test("their pictures are here, and arrive no later than they do", () => {
  for (const [key, list] of Object.entries(EXTRAS)) for (const [who] of list) {
    assert.ok(assets[`ss_${who}`], who);
    assert.ok(groupOf(`ss_${who}`) <= rooms.find((r) => r.s.key === key).n, `${who} in ${key}`);
  }
  for (const [id] of RIVER_PARTY) assert.ok(assets[id] && groupOf(id) <= 3, id);
  assert.ok(Object.keys(assets).filter((id) => id.startsWith("ss_bigfoot")).every((id) => groupOf(id) <= LAST_GROUP));
});

test("every Bigfoot delivered is somewhere, and so are both friends in every outfit", () => {
  const src = fs.readFileSync(new URL("../src/game/extras.js", import.meta.url), "utf8");
  for (const id of Object.keys(assets).filter((k) => /^ss_(bigfoot|andrew|bryan|squirtle|totodile)_/.test(k))) assert.ok(src.includes(`"${id.slice(3)}"`), id);
});

test("the two friends are never in the same room before the Bay", () => {
  for (const [key, list] of Object.entries(EXTRAS)) if (key !== "bay") assert.ok(!(list.some(([w]) => w.startsWith("andrew")) && list.some(([w]) => w.startsWith("bryan"))), key);
});

test("a picture is always one of the forty-eight, whatever they do and however long he waits", () => {
  for (const list of Object.values(EXTRAS)) for (const [who, x, does] of list) for (const near of [0, 0.1, 0.6, 2, 4.4, 9]) for (let t = 0; t < 30; t += 0.7) for (const going of [false, true]) {
    const c = poseOf({ who, does, near, going, seed: x * 0.1 }, t);
    assert.ok(Number.isInteger(c) && c >= 0 && c < 48, `${who} ${does}: ${c}`);
  }
});

test("the shy ones leave, and are gone before the floor is", () => {
  for (const [key, list] of Object.entries(EXTRAS)) for (const [who, x, does, y, reach] of list) if (does === "slip") {
    const { s } = rooms.find((r) => r.s.key === key);
    const state = stand(s, x - 40, y);
    for (let i = 0; i < 600; i++) { state.elapsed += 1 / 60; stepExtras(state, 1 / 60); }
    const e = state.extras.find((q) => q.who === who);
    assert.equal(e.gone, 1, who);
    assert.ok(e.x <= x + reach + 2 && floorAt(s, e.x, y), who);
  }
});

test("they find each other at the end of the pier, on the pier", () => {
  const state = { level: { key: "bay" }, player: { x: MEET.from - 200, w: 28 } };
  stepMeeting(state, 1 / 60);
  assert.equal(state.meeting.t, undefined);
  state.player.x = MEET.from;
  for (let i = 0; i < 180; i++) stepMeeting(state, 1 / 60);
  assert.deepEqual([state.meeting.a, state.meeting.b], [MEET.a, MEET.b]);
  assert.ok(MEET.a > PIER.from && MEET.bryan < PIER.to);
});

test("Squirtles turn out for him on the river and the pier, with the Totodiles waiting at the pier", () => {
  const river = rooms.find((r) => r.s.key === "river6").s;
  for (const [list, group] of [[RIVER_FANS, 3], [PIER_FANS, 7], [FRONT_FANS, 7]]) for (const [what, x] of list) {
    const [who, cells] = joyOf(what);
    assert.ok(assets[`ss_${who}`] && groupOf(`ss_${who}`) <= group, who);
    assert.ok(cells.every((c) => Number.isInteger(c) && c >= 0 && c < 48), what);
    assert.ok(group === 3 ? floorAt(river, x) : x > PIER.from && x < PIER.to, `${what} at ${x}`);
  }
  assert.ok(RIVER_FANS.every(([w]) => joyOf(w)[0].startsWith("squirtle")));
  for (const who of ["squirtle", "totodile"]) assert.ok(FRONT_FANS.some(([w]) => joyOf(w)[0].startsWith(who)), who);
});

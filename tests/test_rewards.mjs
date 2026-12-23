/** Everything he earns is kept, and nothing in Extras can touch the journey. */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { normalizeCollection } from "../src/game/collection.js";
import { stepBrain, TELL } from "../src/game/boss_brains.js";
import { addPhoto, ALBUM_MAX, dropPhoto, loadAlbum } from "../src/game/album.js";
import { bringForward, finished, hasPortrait, hasSouvenir, medalFor, MOMENTS, nextSticker, onShow, PLACES, SOUVENIRS, stepMoments, STICKERS, totals, TOYS, watchHim } from "../src/game/rewards.js";
import { ALL_SECRETS, SECRETS, secretsFound, secretsIn } from "../src/game/secrets.js";
import { SHOP, stepShop } from "../src/game/toys.js";
import { LEVELS } from "../src/levels/index.js";
import { REMIX } from "../src/levels/remix.js";
import { createSaveManager, DEFAULT_SAVE, isSkinUnlocked } from "../src/ui/storage.js";
import { solve } from "./campaign_player.mjs";

const store = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const fresh = () => structuredClone(DEFAULT_SAVE);
const sectionOf = (key) => LEVELS.flatMap((l) => l.sections).find((s) => s.key === key);
const floorAt = (s, x, feet) => s.platforms.some((p) => !p.hidden && Math.abs(p.y - feet) < 2 && x >= p.x && x <= p.x + p.w);
const everything = (save) => {
  const c = save.progress.collection;
  c.secrets = ALL_SECRETS.map((s) => s.id);
  c.moments = MOMENTS.map((m) => m.id);
  save.progress.fairies.foundIds = LEVELS.flatMap((l) => l.sections).filter((q) => q.fairy).map((q) => q.fairy.id);
  save.progress.campaign.stingerSeen = true;
  save.progress.campaign.bossesCleared = ["river_6", "trees_5", "owl_finale_1"];
  PLACES.forEach((p, i) => { c.medals[p] = "gold"; save.progress.levels[i + 1] = { cleared: true }; });
};

test("medals: gold in time, silver half as long again, bronze for any whole run, nothing for half of one", () => {
  assert.deepEqual([[100, true], [101, true], [150, true], [151, true], [9999, true], [50, false]].map(([t, w]) => medalFor(t, 100, w)), ["gold", "silver", "silver", "bronze", "bronze", null]);
});

test("every big moment is somewhere real, and he starts on his feet before it begins", () => {
  for (const m of MOMENTS) {
    const s = sectionOf(m.key);
    assert.ok(s, m.id);
    if (m.scene) continue;
    assert.ok(floorAt(s, m.x + 14, m.y + 30), `${m.id} starts in the air`);
    assert.ok(m.at >= m.x - 60 && m.at < s.width, `${m.id} is marked before he gets there`);
  }
  assert.equal(new Set(MOMENTS.map((m) => m.id)).size, MOMENTS.length);
  const save = fresh();
  const state = { level: { key: "bay" }, player: { x: 4950 } };
  assert.equal(stepMoments(state, save).id, "whale");
  assert.equal(stepMoments(state, save), null);
});

test("every moment has a picture, and a film clip if it says so", () => {
  for (const m of MOMENTS) for (const ext of m.film ? ["mp4", "jpg"] : ["jpg"]) assert.ok(fs.existsSync(new URL(`../assets/media/moments/${m.id}.${ext}`, import.meta.url)), `${m.id}.${ext}`);
});

test("thirty stickers, all possible, one at a time, never twice", () => {
  assert.equal(STICKERS.length, 30);
  const save = fresh();
  assert.equal(nextSticker(save), null, "a new save has earned nothing");
  everything(save);
  save.progress.unlockedLevel = 7;
  save.progress.collection.scenes.push("making");
  Object.assign(save.progress.campaign.left, { otter: "passed", squirrel: "passed" });
  Object.assign(save.progress.campaign.deeds, { sat: 1, clean_plate: 1, knocked: 30, rude: 5, duckling: 1, bus: 1, soaked: 1, found_lost: 8, slow: 1, yowled: 100, late: 1 });
  const got = [];
  for (let s; (s = nextSticker(save)); ) got.push(s.id);
  assert.deepEqual(got.sort(), STICKERS.map((s) => s.id).sort());
});

test("everything earned survives closing the game, and then starting again", () => {
  const storage = store();
  const m = createSaveManager(storage);
  const save = m.loadSave();
  everything(save);
  while (nextSticker(save));
  save.progress.collection.toys = ["ball"];
  save.progress.collection.spent = 40;
  assert.ok(m.writeSave(save).ok);
  const back = createSaveManager(storage).loadSave();
  assert.deepEqual(back.progress.collection, normalizeCollection(save.progress.collection));
  // A new journey wipes the campaign and the fairies. The shelf doesn't notice.
  bringForward(back);
  const before = onShow(back);
  back.progress.campaign = { ...structuredClone(DEFAULT_SAVE.progress.campaign), journey: 2 };
  back.progress.fairies = { foundIds: [], legacyIds: [], banked: 0, spentCount: 0 };
  assert.deepEqual(onShow(back), before);
  assert.equal(before.souvenirs.length, SOUVENIRS.length);
  assert.ok(finished(back) && ["otter", "squirrel", "owl"].every((id) => hasPortrait({ id, keys: [] }, back)));
  assert.ok(SOUVENIRS.every((s) => hasSouvenir(s.id, back)));
  assert.equal(totals(back).parts.find(([n]) => n === "Fairies")[1], 6);
  assert.ok(isSkinUnlocked("smores", back.progress));
  assert.ok(!isSkinUnlocked("smores", fresh().progress));
});

test("the second time round every secret has moved, somewhere he can stand, and is counted apart", () => {
  for (const { levelId, sections } of LEVELS) for (const [i, s] of secretsIn(levelId, 2).entries()) {
    const first = SECRETS[levelId][i];
    const room = sections.find((q) => q.key === s.key);
    assert.ok(room && floorAt(room, s.x, s.y), `${s.id} has nothing to stand on`);
    assert.ok(s.key !== first.key || Math.abs(s.x - first.x) > 200, `${s.id} hasn't moved`);
    assert.ok(!sections.flatMap((q) => (q.key === s.key ? q.checkpoints : [])).some((c) => Math.abs(c.x - s.x) < 50), s.id);
  }
  assert.equal(secretsFound("office", { secrets: ["laptop", "cooler", "copier"] }, 2).length, 0);
  assert.equal(secretsFound("office", { secrets: ["laptop_2"] }, 2).length, 1);
});

test("the harder rooms can all be done, and are harder than walking", () => {
  assert.deepEqual(REMIX.map((r) => r.levelId), LEVELS.map((l) => l.levelId));
  for (const { levelId, section } of REMIX) {
    const r = solve(section, { abilities: { airDash: true, doubleJump: true }, budget: 9000 });
    assert.ok(r.done, `${levelId}: ${JSON.stringify(r.best)}`);
    assert.ok(!LEVELS.some((l) => l.sections.includes(section)), "never part of the journey");
  }
});

test("bosses with new tricks give exactly the same warnings", () => {
  for (const kind of ["otter", "squirrel"]) {
    const boss = { kind, active: true, tricky: true, x: 400, y: 200, w: 40, h: 60, hp: 9, arenaMinX: 100, arenaMaxX: 700, hurtTimer: 0 };
    const player = { x: 150, y: 230, w: 28, h: 30, vx: 0, vy: 0, hp: 9, onGround: true, invulnTimer: 0, dashTimer: 0 };
    const seen = new Set();
    let told = 0;
    let was = null;
    for (let t = 0; t < 60 * 60; t++) {
      stepBrain(boss, { platforms: [] }, player, [], 1 / 60, t / 60, []);
      if (boss.phase === "tell" && !boss.walking) told += 1 / 60;
      if (boss.phase === "act" && was === "tell") {
        assert.ok(told >= TELL[boss.state] - 0.035, `${kind} ${boss.state} warned for only ${told.toFixed(2)}s`);
        told = 0;
      }
      if (boss.phase === "act") {
        seen.add(boss.state);
        told = 0;
      }
      was = boss.phase;
    }
    assert.ok(seen.size >= 3 && seen.has("winded"), [...seen].join());
  }
});

test("the shop opens when he stops, once, and only at the Bay", () => {
  const p = { x: SHOP.x - 14, y: 274, h: 30, w: 28, vx: 0, onGround: true };
  const state = { level: { key: "bay", ground: 304 }, player: p };
  assert.ok(floorAt(sectionOf("bay"), SHOP.x, 304));
  let opens = 0;
  for (let i = 0; i < 300; i++) opens += stepShop(state, 1 / 60) ? 1 : 0;
  assert.equal(opens, 1);
  p.x += 200;
  stepShop(state, 1 / 60);
  p.x -= 200;
  for (let i = 0; i < 300; i++) opens += stepShop(state, 1 / 60) ? 1 : 0;
  assert.equal(opens, 2);
  assert.equal(stepShop({ level: { key: "office1", ground: 304 }, player: p }, 5), false);
  assert.ok(TOYS.reduce((n, t) => n + t.price, 0) <= LEVELS.reduce((n, l) => n + l.sections.reduce((m, s) => m + s.coins.length, 0), 0), "there are enough fish in the valley to buy the lot");
});

test("practice deeds never reach the save", () => {
  const save = fresh();
  const state = { practice: true, saveRef: save, feel: { still: 60 }, wet: 2, level: { coins: [] }, player: { onGround: true, standingPlatform: { look: "bus" } } };
  assert.ok(watchHim(state));
  assert.deepEqual(save.progress.campaign.deeds, {});
});

test("the album keeps the newest, survives rubbish, and never touches the save", () => {
  const s = store();
  s.setItem("westcat_goes_east_album_v1", "{not json");
  assert.deepEqual(loadAlbum(s), []);
  for (let i = 1; i <= ALBUM_MAX + 3; i++) assert.ok(addPhoto({ at: i, place: "Office", data: "data:image/jpeg;base64,AAAA" }, s).ok);
  assert.equal(loadAlbum(s).length, ALBUM_MAX);
  assert.equal(loadAlbum(s)[0].at, 4);
  assert.equal(dropPhoto(4, s).length, ALBUM_MAX - 1);
  assert.equal(addPhoto({ at: 9, data: "javascript:alert(1)" }, s).ok, false);
  assert.equal(s.getItem("westcat_goes_east_save_v1"), null);
});

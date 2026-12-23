/** How it sits on the screen and in the hands: sizes, coats, photographs, journeys, button pictures. */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { shift, steps } from "../src/engine/tint.js";
import { named, setPlain, spoken } from "../src/game/lettering.js";
import { closer, createPhoto, FRAMES, look, nextFrame, stepPhoto } from "../src/game/photo.js";
import { afterwards } from "../src/game/title_life.js";
import { fit, skyAt } from "../src/ui/comfort.js";
import { faceOf, getHands, handsFor, pieces, sayButton, setHands } from "../src/ui/hands.js";
import { cleanPlaces } from "../src/ui/storage.js";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");

test("the picture fills what there is, or sits on whole pixels when asked", () => {
  assert.deepEqual(fit(1280, 720), { w: 1280, h: 720, whole: true });
  const big = fit(1512, 945, 2);
  assert.ok(big.w <= 1512 && big.h <= 945 && big.w > 1500 * 0.93);
  assert.equal(fit(1500, 900, 1, true).w, 1280);
  assert.ok(fit(500, 300, 1, true).w <= 500, "smaller than one to one still fits");
  for (const [w, h, d] of [[320, 568, 2], [2560, 1080, 1], [1024, 768, 1.5]]) {
    const b = fit(w, h, d);
    assert.ok(Math.abs(b.w / b.h - 16 / 9) < 0.001 && b.w <= w + 0.01 && b.h <= h + 0.01);
  }
});

test("coats are worked out here, not left to a filter Safari ignores", () => {
  assert.deepEqual(shift([10, 120, 200], steps("hue-rotate(0deg) saturate(1) brightness(1) contrast(1) sepia(0)")), [10, 120, 200]);
  assert.deepEqual(shift([10, 120, 200], steps("brightness(0)")), [0, 0, 0]);
  assert.notDeepEqual(shift([200, 170, 140], steps("hue-rotate(185deg)")), [200, 170, 140]);
  const files = fs.readdirSync(new URL("../src", import.meta.url), { recursive: true }).filter((f) => f.endsWith(".js"));
  for (const f of files) {
    const s = fs.readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");
    assert.doesNotMatch(s, /\b(g|o|ctx)\.filter = "/, `${f} leaves a drawing filter on`);
  }
});

test("its own letters, or plain ones", () => {
  setPlain(false);
  assert.match(named(12), /12px.*Smudge/);
  assert.match(named(20), /24px/);
  setPlain(true);
  assert.doesNotMatch(named(12), /Smudge/);
  assert.match(spoken(13), /13|1[0-9]/);
  setPlain(false);
});

test("a photograph can look round but not leave, and comes back the way it went in", () => {
  const cam = { x: 500, y: 40 };
  const level = { width: 3000 };
  const p = createPhoto(cam);
  const none = { navX: 0, navY: 0 };
  assert.equal(stepPhoto(p, { ...none, confirm: true, confirmPressed: true }, level, 0.016), null, "the press that opened it isn't the shutter");
  assert.equal(stepPhoto(p, none, level, 0.016), null);
  assert.equal(stepPhoto(p, { ...none, confirmPressed: true }, level, 0.016), "take");
  assert.equal(stepPhoto(p, { ...none, enterPressed: true, yowlPressed: true }, level, 0.016), "take", "Enter is also a yowl");
  assert.equal(stepPhoto(p, { ...none, yowlPressed: true }, level, 0.016), "closer");
  assert.equal(stepPhoto(p, { ...none, dashPressed: true }, level, 0.016), "frame");
  assert.equal(stepPhoto(p, { ...none, cancelPressed: true }, level, 0.016), "leave");
  look(p, level, 99999, 99999);
  assert.ok(p.x <= cam.x + 300 && p.y === cam.y, "nothing under the ground");
  closer(p, level);
  look(p, level, 0, 99999);
  assert.ok(p.y > cam.y && p.y <= cam.y + 120);
  look(p, level, -99999, -99999);
  assert.ok(p.x >= -120 && p.y >= cam.y - 160);
  for (let i = 0; i < FRAMES.length; i++) nextFrame(p);
  assert.equal(p.frame, 0);
  assert.deepEqual(cam, { x: 500, y: 40 });
});

test("button pictures follow the hands", () => {
  assert.equal(handsFor("gamepad", true), "playstation");
  assert.equal(handsFor("gamepad", false), "xbox");
  assert.equal(handsFor("touch", false), "touch");
  setHands("playstation");
  assert.equal(getHands(), "playstation");
  assert.equal(sayButton("jump"), "Cross");
  assert.equal(faceOf("jump", "xbox"), "A");
  assert.equal(faceOf("jump", "keys", { jump: "KeyQ" }), "Q");
  assert.equal(setHands("playstation"), false, "nothing changed");
  assert.equal(setHands("keys"), true);
  assert.deepEqual(pieces("Hello there"), [{ text: "Hello there" }]);
  assert.ok(pieces("In mid-air, press Jump").some((q) => q.action === "jump"));
});

test("moved buttons stay on the screen", () => {
  assert.deepEqual(cleanPlaces(null), {});
  assert.deepEqual(cleanPlaces({ jump: { x: "a", y: 2 }, other: { x: 1, y: 1 } }), {});
  const c = cleanPlaces({ jump: { x: 400, y: -20 } });
  if (c.jump) assert.ok(c.jump.x <= 100 && c.jump.y >= 0);
});

test("the sky outside is the right one for the time, all day", () => {
  for (let h = 0; h < 24; h++) assert.ok(fs.existsSync(new URL(`../assets/showstoppers/sky_${skyAt(h)}.png`, import.meta.url)), `${h}:00`);
  assert.equal(afterwards(new Date(2026, 11, 25, 12)), "ss_lookout_snow");
  assert.equal(afterwards(new Date(2026, 6, 1, 23)), "ss_lookout_night");
  assert.equal(afterwards(new Date(2026, 6, 1, 12)), "ss_view_7");
});

test("every screen can be reached by a controller, and left again", () => {
  const screens = [...html.matchAll(/id="(screen-[a-z]+)" class="overlay-screen/g)].map((m) => m[1]);
  assert.ok(screens.length > 15);
  const listed = app.slice(app.indexOf("function showOverlay"), app.indexOf("function showOverlay") + 1600);
  for (const id of screens) {
    const key = new RegExp(`(\\w+): document\\.getElementById\\("${id}"\\)`).exec(app)?.[1];
    assert.ok(key, `${id} is known`);
    assert.match(listed, new RegExp(`els\\.${key}\\b`), `${id} is hidden when another opens`);
  }
  for (const [, id] of html.matchAll(/data-close="(screen-[a-z]+)"/g)) assert.ok(screens.includes(id));
});

test("every button on the page does something", () => {
  const rest = fs.readdirSync(new URL("../src", import.meta.url), { recursive: true }).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8")).join("\n");
  for (const [tag, id] of html.matchAll(/<button id="([a-z-]+)"[^>]*>/g)) {
    if (/data-close/.test(tag)) continue;
    assert.ok(`${app}${rest}`.includes(id) || (id.startsWith("btn-shelf-") && /btn-shelf-/.test(app + rest)), id);
  }
});

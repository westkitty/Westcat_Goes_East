/** Debug-only page: The Throw, the six test rooms and one coworker flash. Never touches the campaign save. */
import { loadAssetBundle } from "../engine/assets.js";
import { createAudioEngine } from "../engine/audio.js";
import { createInputManager } from "../engine/input.js";
import { createGameLoop } from "../engine/loop.js";
import { findLadder } from "../engine/physics.js";
import { createCamera, getCameraOffset, snapCamera, triggerShake, updateCamera } from "../game/camera.js";
import { closeIris, createFeel, drawFeelOverlay, feelJump, feelLand, irisDone, openIris, showCard, stepFeel } from "../game/feel.js";
import { drawFlash, drawHud, drawRoom } from "./draw.js";
import { FLASH_SECONDS, flashAt, flashVariant } from "./flash.js";
import { getRoom, ROOMS } from "./rooms.js";
import { createRoomState, readTrace, stepRoom } from "./sim.js";
import { createEye, drawThrow, stepEye, THROW_END } from "./throw_draw.js";
import { createThrow, stepThrow } from "./throw_sim.js";

const STORE = "wcge_test_rooms_v1"; // separate from the campaign's save
const CARD_COLORS = { push: "#e7a08d", bounce: "#f3c98b", ride: "#a9d3c8", break: "#c3d39a", wind: "#b9c9dd", bait: "#c0c4ea" };
const TRACE_NOTE = {
  high: "They will find the high limb down, as you left it.",
  low: "They will find the low limb down, as you left it.",
  both: "They will find both limbs down, as you left them.",
  none: "They will find both cracked limbs still up, as you left them.",
};

const $ = (id) => document.getElementById(id);
const canvas = $("game-canvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const settings = { volume: 0.65, sfxVolume: 0.6, musicVolume: 0.55, dialogueVolume: 0, muted: false, vibration: true, autoRun: false };
const audio = createAudioEngine(() => settings);
const input = createInputManager({ getSettings: () => settings, onAnyInput: () => audio.unlock(), onInputModeChange: syncTouch });
for (const key of ["left", "right", "up", "down", "jump"]) input.bindTouchButton($(`tc-${key}`), key);

const art = {};
let scene = null; // The Throw
let mode = "menu"; // menu | throw | play | result | flash
let state = null;
let camera = null;
let clock = 0;
let armed = false; // a skip needs a fresh press
let progress = loadProgress();

function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE)) || {};
    return { finished: raw.finished || {}, trace: raw.trace || null };
  } catch {
    return { finished: {}, trace: null };
  }
}
function saveProgress() {
  try {
    localStorage.setItem(STORE, JSON.stringify(progress));
  } catch {
    // Private browsing: rooms still work, they just are not remembered.
  }
}

const playing = () => mode === "play" || mode === "throw";
function syncTouch() {
  $("touch-controls").classList.toggle("hidden", !playing() || input.getInputMode() !== "touch");
}

function setMode(next) {
  mode = next;
  clock = 0;
  armed = false;
  input.clearAll();
  $("lab-menu").classList.toggle("hidden", mode !== "menu");
  $("lab-result").classList.toggle("hidden", mode !== "result");
  $("lab-exit").classList.toggle("hidden", !playing());
  $("lab-hint").classList.add("hidden");
  syncTouch();
}

function hint(text) {
  $("lab-hint").textContent = text;
  $("lab-hint").classList.remove("hidden");
}

function showMenu() {
  $("lab-rooms").replaceChildren(
    ...ROOMS.map((room) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lab-room";
      b.style.background = CARD_COLORS[room.id];
      const name = document.createElement("strong");
      name.textContent = room.name;
      const from = document.createElement("span");
      const best = progress.finished[room.id];
      from.textContent = best ? `${room.from}. Finished in ${best.time.toFixed(1)} s` : room.from;
      b.append(name, from);
      b.addEventListener("click", () => startRoom(room.id));
      return b;
    })
  );
  $("lab-flash").disabled = !progress.trace;
  $("lab-flash-note").textContent = progress.trace
    ? TRACE_NOTE[flashVariant(progress.trace)]
    : "Finish Break first. Then the coworkers get four seconds with whatever you leave behind.";
  audio.setBgmTheme("silence");
  setMode("menu");
  $("lab-throw").focus({ preventScroll: true });
}

function startRoom(id) {
  state = createRoomState(getRoom(id));
  state.bits = [];
  camera = createCamera(640, 360, state.level.width, state.level.height);
  snapCamera(camera, state.player);
  state.feel = createFeel(state.level, { reducedMotion });
  setMode("play");
  hint(state.level.hint);
}

function finishRoom() {
  const id = state.level.id;
  const old = progress.finished[id];
  const time = state.elapsed;
  progress.finished[id] = { time: old ? Math.min(old.time, time) : time };
  if (id === "break") progress.trace = readTrace(state);
  saveProgress(); // before any scene starts
  if (id === "break") setMode("flash");
  else showResult();
}

function showResult() {
  const misses = state.misses + state.restarts;
  $("lab-result-title").textContent = `${state.level.name}: done`;
  $("lab-result-text").textContent = `${state.elapsed.toFixed(1)} seconds, ${misses === 1 ? "1 fall" : `${misses} falls`}, ${state.coins} of ${state.level.coins.length} fish.`;
  const last = ROOMS[ROOMS.length - 1].id === state.level.id;
  $("lab-next").classList.toggle("hidden", last);
  setMode("result");
  (last ? $("lab-back") : $("lab-next")).focus();
}

function endFlash() {
  if (state?.done && state.level.id === "break") showResult();
  else showMenu();
}

$("lab-flash").addEventListener("click", () => {
  state = null;
  setMode("flash");
});
$("lab-throw").addEventListener("click", startThrow);
$("lab-exit").addEventListener("click", showMenu);
$("lab-back").addEventListener("click", showMenu);
$("lab-again").addEventListener("click", () => (state ? startRoom(state.level.id) : startThrow()));
$("lab-next").addEventListener("click", () => startRoom(ROOMS[ROOMS.findIndex((r) => r.id === state.level.id) + 1].id));

let tapped = false;
canvas.addEventListener("pointerdown", () => (tapped = true));

function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const v = 50 + ((i * 37) % 90);
    state.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, life: 0.7, max: 0.7, size: 2 + (i % 3) * 2, color });
  }
}

function react(event) {
  const p = state.player;
  switch (event.type) {
    case "jump":
    case "doubleJump":
      feelJump(state.feel, p, event.type === "doubleJump");
      return audio.sfx.jump(event.type === "doubleJump");
    case "land": return feelLand(state.feel, p, event.force, audio);
    case "spring":
      state.bounced = { t: state.elapsed, p: state.level.platforms.find((q) => q.spring && p.x + p.w > q.x && p.x < q.x + q.w) };
      return audio.sfx.jump(true);
    case "coin": return audio.sfx.coin(state.coins % 6);
    case "checkpoint": return audio.sfx.checkpoint();
    case "hurt": return audio.sfx.hurt();
    case "splash": return audio.sfx.hurt();
    case "restart": return hint("Back to the last flag, all better.");
    case "knock":
    case "tip": return audio.sfx.stomp(1);
    case "placed":
      burst(event.x, event.y, "#fbf6e9", 10);
      return audio.sfx.stomp(2);
    case "crack":
      triggerShake(camera, 3, 0.2, reducedMotion);
      burst(event.x, event.y, "#fbf6e9", 14);
      return audio.sfx.stomp(2);
    case "smash":
    case "enormous": {
      const big = event.type === "enormous";
      triggerShake(camera, big ? 8 : 5, big ? 0.7 : 0.3, reducedMotion);
      for (let i = 0; i < (big ? 6 : 3); i++) burst(event.x + 20 + (i % 3) * 26, event.wall.y + 30 + i * 28, i % 2 ? "#77778f" : "#fbf6e9", 16);
      return audio.sfx.bossPhase();
    }
    default: return undefined;
  }
}

function update(dt) {
  const pad = input.poll();
  clock += dt;
  if (mode === "throw") return updateThrow(pad, dt);
  if (mode === "play") {
    if (pad.pausePressed) return showMenu();
    stepRoom(state, pad, dt);
    state.events.forEach(react);
    stepFeel(state.feel, state.player, state.input || pad, dt, audio);
    for (const b of state.bits) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 360 * dt;
      b.life -= dt;
    }
    state.bits = state.bits.filter((b) => b.life > 0);
    updateCamera(camera, state.player, dt);
    if (clock > 7) $("lab-hint").classList.add("hidden");
    $("tc-up").classList.toggle("is-ready", Boolean(findLadder(state.player, state.level.ladders)));
    if (state.done) finishRoom();
    return;
  }
  if (mode !== "flash") return;
  const pressed = pad.jumpHeld || pad.yowlHeld || pad.pausePressed || pad.confirmPressed || tapped;
  tapped = false;
  if (!pressed) armed = true;
  if ((pressed && armed) || clock >= FLASH_SECONDS) endFlash();
}

/* ---------- The Throw ---------- */

function startThrow() {
  const run = createThrow();
  state = null;
  scene = { state: run, eye: createEye(run), feel: createFeel({ id: 4 }, { reducedMotion }), leaves: [], trail: [], sprung: null, calm: reducedMotion };
  scene.mood = scene.feel.mood;
  audio.setBgmTheme("trees");
  openIris(scene.feel);
  setMode("throw");
  hint("Climb. Then walk out along the last branch.");
}

const LEAF = ["#8fae4c", "#5f7d36", "#c9a23f", "#d97b3a"];
function leafBurst(x, y, count, speed) {
  if (reducedMotion) count = Math.ceil(count / 4);
  for (let i = 0; i < count && scene.leaves.length < 160; i++) {
    const a = (i / count) * Math.PI * 2 + i;
    const v = speed * (0.3 + ((i * 37) % 70) / 100);
    scene.leaves.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: i, turn: 3 + (i % 5), size: 2 + (i % 3), life: 1.6 + (i % 4) * 0.4, color: LEAF[i % 4] });
  }
}

function reactThrow(event) {
  const run = scene.state;
  const p = run.player;
  const x = p.x + p.w / 2;
  const y = p.y + p.h;
  switch (event.type) {
    case "jump":
      feelJump(scene.feel, p, false);
      return audio.sfx.jump(false);
    case "land": return feelLand(scene.feel, p, event.force ?? 0.4, audio);
    case "spring":
      scene.sprung = { p: event.platform, t: run.elapsed };
      leafBurst(x, y, 14, 150);
      return audio.sfx.whoosh(0.7);
    case "bough": return hint("Keep going, right out to the tip.");
    case "creak":
      if (event.amount > 0.8) hint("Hold still, or Jump to let go.");
      leafBurst(x + 20, y, 2, 50);
      return audio.sfx.creak(event.amount);
    case "loose":
      $("lab-hint").classList.add("hidden");
      audio.setBgmTheme("silence");
      return audio.sfx.creak(1);
    case "throw":
      scene.eye.shake = 1;
      leafBurst(x, y, 60, 520);
      navigator.vibrate?.(60);
      audio.sfx.whoosh(1.4);
      return audio.sfx.jump(true);
    case "coin": return audio.sfx.coin(run.coins % 6);
    case "hang": return audio.sfx.whoosh(0.35);
    case "top":
      leafBurst(x, y, 30, 170);
      audio.setBgmTheme("bay");
      showCard(scene.feel, 4, "Top of the Tree", `${run.coins} of ${run.fish.length} fish`);
      return audio.sfx.land(1);
    default: return undefined;
  }
}

function updateThrow(pad, dt) {
  const run = scene.state;
  if (pad.pausePressed) return showMenu();
  stepThrow(run, pad, dt);
  run.events.forEach(reactThrow);
  stepFeel(scene.feel, run.player, pad, dt, run.phase === "climb" || run.phase === "bough" ? audio : null);
  stepEye(scene.eye, run, dt, reducedMotion);

  const fast = run.phase === "fly" && Math.abs(run.player.vy) > 260;
  if (fast && !reducedMotion && scene.trail.length < 60) {
    for (let i = 0; i < 2; i++) {
      const spread = ((run.elapsed * 977 + i * 311) % 640) - 320;
      scene.trail.push({ x: run.player.x + spread, y: run.player.y + (run.player.vy < 0 ? -300 : 260), len: 60 + ((run.elapsed * 713) % 90), life: 0.42, max: 0.42 });
    }
  }
  for (const s of scene.trail) s.life -= dt;
  scene.trail = scene.trail.filter((s) => s.life > 0);
  // Leaves hang when Smudge hangs.
  const slow = run.phase === "fly" && Math.abs(run.player.vy) < 260 ? 0.2 : 1;
  for (const l of scene.leaves) {
    l.x += l.vx * dt * slow;
    l.y += l.vy * dt * slow;
    l.vx *= 1 - 1.6 * dt * slow;
    l.vy += (60 - l.vy) * 1.4 * dt * slow;
    l.spin += l.turn * dt * slow;
    l.life -= dt * slow;
  }
  scene.leaves = scene.leaves.filter((l) => l.life > 0);
  if (run.phase === "climb" && clock > 6) $("lab-hint").classList.add("hidden");
  if (run.phase !== "top") return undefined;
  if (run.clock > THROW_END - 0.6 && scene.feel.iris.dir > 0) closeIris(scene.feel);
  if (scene.feel.iris.dir < 0 && irisDone(scene.feel)) endThrow();
  return undefined;
}

function endThrow() {
  const { coins, fish } = scene.state;
  $("lab-result-title").textContent = "The top of the tree";
  $("lab-result-text").textContent = `${coins} of ${fish.length} fish caught in the air.`;
  $("lab-next").classList.add("hidden");
  setMode("result");
  $("lab-again").focus();
}

function render(alpha) {
  if (mode === "menu" || !art.images) return;
  ctx.imageSmoothingEnabled = false;
  if (mode === "throw" || (mode === "result" && !state)) {
    const p = scene.state.player;
    drawThrow(ctx, art.images, scene, mode === "throw" ? alpha : 1);
    const center = { x: 320 + (p.x + p.w / 2 - scene.eye.x) * scene.eye.zoom, y: 180 + (p.y + p.h / 2 - scene.eye.y) * scene.eye.zoom };
    drawFeelOverlay(ctx, scene.feel, center, 640, 360);
  } else if (mode === "flash") {
    drawFlash(ctx, art, getRoom("break"), flashAt(reducedMotion ? 2 : clock, progress.trace));
  } else {
    const cam = getCameraOffset(camera, mode === "play" ? alpha : 1);
    drawRoom(ctx, art, state, cam, mode === "play" ? alpha : 1);
    drawHud(ctx, state);
    drawFeelOverlay(ctx, state.feel, { x: state.player.x - cam.x + 14, y: state.player.y - cam.y + 15 }, 640, 360);
  }
}

const loop = createGameLoop({
  onUpdate: update,
  onRender: render,
  onPauseChange: (paused) => paused && input.clearAll(),
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) loop.setPaused(false);
});

art.images = (await loadAssetBundle()).images;
showMenu();
loop.start();
window.__LAB__ = { get mode() { return mode; }, get state() { return state; }, get clock() { return clock; }, get scene() { return scene; }, startRoom, startThrow, update, render };

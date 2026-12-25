/**
 * The three bosses, from their own sheets. Rules live in boss_brains.js and gimmicks.js;
 * everything here only looks at them.
 */
import { drawOwlShadow } from "./owl_shadow.js";
import { sincePicture } from "./between.js";
import { turning } from "./sway.js";
import { TELL } from "./boss_brains.js";
import { addFx } from "./effects.js";
import { triggerShake } from "./camera.js";
import { OWL_REST, leaning, owlShape, satCell, settle, weigh } from "./boss_weight.js";
import { clamp01, drawMelted, drip, ease, ooze } from "./syrup.js";
import { drawSheet, loopCell, onceCell, picture } from "./sheets.js";

const INK = "#1c1626";
const M = "ss_otter_moves";
const A = "ss_otter_attacks";
const S = "ss_squirrel_moves";
const T = "ss_squirrel_attacks";
const px = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

/** [sheet, cell, extra] for whatever the otter is up to. */
function otterPose(b, t) {
  if (b.passed) return [A, onceCell(12, 4, 2.4, b.bowed || 0)];
  if (b.walking) return [M, loopCell(4, 4, 10, t)];
  const tell = b.phase === "tell";
  const u = tell ? b.t / TELL[b.state] : 0;
  switch (b.state) {
    case "run": return tell ? [M, 8] : [M, loopCell(4, 4, 13, b.t)];
    case "hop": return tell ? [M, 8] : [M, b.t < 0.38 ? 9 : 10, { flat: true }];
    case "slide": return tell ? [M, u < 0.75 ? 8 : 12, { shiver: true }] : [M, loopCell(13, 2, 9, b.t)];
    case "puff": case "gust": case "twister": return tell ? [A, Math.min(3, Math.floor(u * 4)), { swell: u * 0.08 }] : [A, onceCell(4, 2, 7, b.t)];
    case "breath": return tell ? [A, Math.min(3, Math.floor(u * 5)), { swell: u * 0.42 }] : [A, loopCell(4, 2, 9, b.t), { swell: 0.3 * Math.max(0, 1 - b.t / 1.5), shiver: true }];
    case "hiccup": return tell ? [A, Math.min(3, Math.floor(u * 5)), { swell: u * 0.36 }] : [A, b.t < 0.2 ? 4 : 13, { swell: -0.06 * Math.max(0, 1 - b.t * 3) }];
    case "swing": return tell ? [A, 8, { shiver: u > 0.6 }] : [A, onceCell(9, 3, 9, b.t)];
    case "winded": return [A, b.t < 0.5 ? 12 : b.smug && b.t > 1.6 ? 14 : 13, { pant: true }];
    default: return [M, loopCell(0, 4, 5, t)];
  }
}

function squirrelPose(b, t) {
  if (b.glued) return [T, b.sulk > 2.2 ? 15 : loopCell(13, 2, 5, t), { shiver: !(b.sulk > 2.2) }];
  if (b.passed) return [T, 15];
  if (b.climb) return [S, loopCell(8, 2, 9, t)];
  const tell = b.phase === "tell";
  const u = tell ? b.t / TELL[b.state] : 0;
  switch (b.state) {
    case "throw": return tell ? [T, Math.min(2, Math.floor(u * 3))] : [T, 3];
    case "rush": return tell ? [S, u < 0.5 ? 2 : 11, { shiver: u > 0.5 }] : [S, loopCell(4, 4, 14, b.t)];
    case "slam": return tell ? [S, 11, { shiver: true }] : b.slammed ? [T, onceCell(5, 3, 8, b.t - 0.55)] : [S, 10];
    case "roll": return [T, loopCell(8, 4, tell ? 8 + u * 10 : 18, b.t)];
    case "winded": return [S, onceCell(12, 4, 4, b.t), { pant: true }];
    default: return [S, loopCell(0, 4, 5, t)];
  }
}

export function drawLocalBoss(ctx, state, cam, t) {
  const { boss: b, bossClouds: shots = [], level } = state;
  if (!b?.active) return;
  const calm = state.settings?.reducedMotion;
  drawGoo(ctx, level, cam);
  const done = b.passed;
  if (b.passed) b.bowed = (b.bowed || 0) + sincePicture();
  if (b.glued) b.sulk = (b.sulk || 0) + sincePicture();
  // Out of the fight, or out of breath, he still watches him go by.
  const watching = done || (b.state === "winded" && b.phase === "act");
  const facing = watching && !b.climb ? (state.player.x + 14 < b.x + b.w / 2 ? -1 : 1) : b.facing;
  const [sheet, cell, o = {}] = b.kind === "otter" ? otterPose(b, t) : squirrelPose(b, t);
  const x = b.x + b.w / 2 - cam.x + (o.shiver && !calm ? Math.round(Math.sin(t * 60) * 1.4) : 0);
  const foot = b.y + b.h - cam.y;
  const [body, knock] = weigh(b, sincePicture(), calm);
  touchDown(state, b, knock);
  // The shadow draws in under him while he is up, and spreads when he comes down flat.
  const up = Math.max(0, (b.baseY ?? b.y) - b.y);
  const cast = Math.round(48 * Math.max(0.5, 1 - up / 150) * body.wide);
  if (!b.climb) px(ctx, "rgba(8, 12, 24, 0.35)", x - cast / 2, (b.baseY ?? b.y) + b.h - cam.y - 2, cast, 4);
  const pant = o.pant ? Math.sin(t * 7) * 0.025 : Math.sin(t * 3) * 0.012;
  const swell = 1 + (o.swell || 0);
  const turn = turning(b, facing);
  leaning(ctx, x, foot, body.lean, Math.sign(turn), () => drawSheet(ctx, sheet, cell, x, foot + 1, { flip: turn < 0, scaleX: (swell - pant) * Math.abs(turn) * body.wide, scaleY: (1 + (o.swell || 0) * 0.6 + pant) * body.tall, flash: b.hurtTimer > 0.3 }));

  // No bar over his head. He never goes down. He does get out of breath.
  const tired = !done && b.state === "winded" && b.phase === "act" ? 3 : 0;
  for (let i = 0; i < tired; i++) {
    const u = (t * 1.3 + i / 3) % 1;
    const side = i % 2 ? 1 : -1;
    px(ctx, INK, x + side * (20 + u * 14) - 1, foot - 66 - Math.sin(u * 3) * 12 - 1, 5, 7);
    px(ctx, "#a7e4ff", x + side * (20 + u * 14), foot - 66 - Math.sin(u * 3) * 12, 3, 5);
  }
  // Every wind-up has a picture that says the same thing: what kind, and which way.
  if (!done && b.phase === "tell" && b.t > 0) drawTell(ctx, b, x, foot, t);
  if (b.state === "breath" && !done) drawBreath(ctx, b, x, foot, t);
  for (const s of shots) drawShot(ctx, s, cam, t, state.between ?? 1);
}

/** What the floor makes of it. The big slam already has its own smoke and shake, from feedback.js. */
function touchDown(state, b, knock) {
  if (knock !== "land" && knock !== "stop") return;
  const x = b.x + b.w / 2;
  const y = (b.baseY ?? b.y) + b.h;
  if (knock === "stop") return addFx(state, "roll", x + b.facing * 16, y, { scale: 0.6, flip: b.facing > 0 });
  for (const flip of [false, true]) addFx(state, "roll", x + (flip ? 10 : -10), y, { scale: 0.7, flip });
  if (state.camera) triggerShake(state.camera, 2.5, 0.14, state.settings?.reducedMotion);
}

function drawTell(ctx, b, x, foot, t) {
  const u = Math.min(1, b.t / TELL[b.state]);
  if (["puff", "gust", "twister", "breath", "hiccup"].includes(b.state)) {
    // He breathes in for a good while first, and it is not subtle. High goes in high, low goes in low.
    const at = b.state === "puff" && b.how === "high" ? 58 : b.state === "breath" ? 40 : 16;
    const n = b.state === "breath" ? 12 : 6;
    for (let i = 0; i < n; i++) {
      const k = (u * 1.7 + i / n) % 1;
      const far = (1 - k) * (b.state === "breath" ? 170 : 96) + 26;
      px(ctx, `rgba(214, 246, 255, ${0.25 + k * 0.6})`, x + b.facing * far - 6, foot - at + (i - n / 2) * 8 * (1 - k), 12, 2);
    }
    return;
  }
  if (!["slide", "rush", "roll"].includes(b.state)) return;
  // Along the ground, the way he is about to come.
  for (let i = 0; i < 3; i++) {
    const k = (t * 2.4 + i / 3) % 1;
    const cx = x + b.facing * (44 + k * 46);
    ctx.globalAlpha = (1 - k) * u;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(cx, foot - 19);
    ctx.lineTo(cx + b.facing * 13, foot - 10);
    ctx.lineTo(cx, foot - 1);
    ctx.fill();
    ctx.fillStyle = "#ffd447";
    ctx.beginPath();
    ctx.moveTo(cx + b.facing * 2, foot - 15);
    ctx.lineTo(cx + b.facing * 9, foot - 10);
    ctx.lineTo(cx + b.facing * 2, foot - 5);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBreath(ctx, b, x, foot, t) {
  if (b.phase !== "act") return;
  const go = Math.min(1, b.t * 5) * Math.max(0, 1 - Math.max(0, b.t - 1.2) / 0.3);
  for (let i = 0; i < 7; i++) {
    const k = (t * 1.9 + i / 7) % 1;
    drawSheet(ctx, "ss_otter_props", 1, x + 40 + k * 300, foot - 22 - (i % 3) * 22 + k * 10, { scale: 0.7 + k * 0.7, alpha: go * (1 - k) });
  }
}

function drawShot(ctx, s, cam, t, between = 1) {
  const x = s.x + s.w / 2 - cam.x;
  const y = s.y + s.h - cam.y;
  const old = s.maxLife - s.life;
  const alpha = Math.min(1, s.life * 3);
  if (s.kind === "puff") drawSheet(ctx, "ss_otter_props", 0, x, y + 24 + Math.sin(t * 9) * 2, { flip: s.vx < 0, scale: 0.75 + Math.min(0.25, old), alpha });
  else if (s.kind === "gust") drawSheet(ctx, "ss_otter_props", 1, x, y + 18, { flip: s.vx < 0, alpha });
  else if (s.kind === "twister") drawSheet(ctx, "ss_otter_props", old > 0.7 ? 3 : 2, x + Math.sin(t * 13) * 3, y + 3, { flip: Math.floor(t * 9) % 2 === 0, scale: 0.9, alpha });
  else if (s.kind === "glob") {
    // Drawn where it is at this moment, between one step and the next, with what has come off it strung out behind.
    const late = (1 - between) / 60;
    const gx = x - s.vx * late;
    const gy = y - s.vy * late;
    for (const [back, r] of [[0.16, 2], [0.11, 3], [0.065, 4]]) {
      if (old < back) continue;
      const cx = gx - s.vx * back;
      const cy = gy - 7 - s.vy * back + 0.5 * (s.g || 0) * back * back;
      ctx.fillStyle = "#7c3a06";
      ctx.beginPath();
      ctx.arc(cx, cy, r + 1, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#f0980f";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, 7);
      ctx.fill();
    }
    // Round when it leaves his hand, and long by the time it arrives.
    const pull = Math.min(0.3, Math.hypot(s.vx, s.vy) / 1700) + Math.sin(old * 21) * 0.05;
    drawMelted(ctx, "ss_squirrel_props", 0, 1, ease((old - 0.1) / 0.32), gx, gy + 14, { scaleX: Math.sign(s.vx || 1) * (1 + pull), scaleY: 1 - pull * 0.5, rotation: Math.atan2(s.vy, Math.abs(s.vx)) * 0.6 * Math.sign(s.vx || 1), air: true });
    // A ring where it is going to land.
    const land = s.x + s.w / 2 + s.vx * Math.max(0, 0.75 - old) - cam.x;
    const half = 8 + Math.max(0, 0.75 - old) * 18;
    px(ctx, INK, land - half - 1, s.landY + 5 - cam.y, half * 2 + 2, 4);
    px(ctx, "#ffb63d", land - half, s.landY + 6 - cam.y, half * 2, 2);
  }
}

/** Syrup on the boughs: shiny while it is still a slide, dull once it holds. */
export function drawGoo(ctx, level, cam) {
  for (const g of level.goo || []) {
    const x = g.x + g.w / 2 - cam.x;
    const y = g.y - cam.y;
    // The last of it soaks in over two seconds.
    const left = ease((14 - g.age) / 2);
    // It lands small, spreads fast and then slower, and settles.
    const out = ooze(g.age, 0.55);
    const wobble = Math.sin(g.age * 13) * 0.16 * Math.max(0, 1 - g.age / 0.8);
    drawSheet(ctx, "ss_squirrel_props", 3, x, y + 14, { scaleX: 1.5 * (0.3 + 0.7 * out), scaleY: (0.7 + 0.3 * out + wobble) * (0.6 + 0.4 * left), alpha: left });
    // The splash goes up out of the middle and falls back into it.
    const up = g.age / 0.42;
    if (up < 1) drawSheet(ctx, "ss_squirrel_props", 2, x, y + 14, { scaleX: 0.8 + up * 0.6, scaleY: 0.25 + Math.sin(Math.PI * Math.min(1, up * 0.9 + 0.1)) * 0.95, alpha: 1 - up * up * up });
    // It runs down the bark in the end.
    ctx.save();
    ctx.globalAlpha *= left;
    for (const [dx, long, wait] of [[-18, 18, 0.5], [4, 26, 0.25], [20, 13, 0.8]]) drip(ctx, x + dx, y + 3, 3, long * ooze(g.age - wait, 4.5), null, "#d9820f", null);
    // Shiny for exactly as long as it is still a slide.
    ctx.globalAlpha = clamp01((1.4 - g.age) / 0.35);
    ctx.fillStyle = "#fff3cf";
    if (g.age < 1.4) for (let i = 0; i < 3; i++) ctx.fillRect(x - 2 + (i - 1) * 16 * (0.4 + 0.6 * out) - 3 + Math.sin(g.age * 5 + i) * 1.5, y - 1, 7, 1);
    ctx.restore();
  }
}

/* ---------- The Owl ---------- */

export function drawOwl(ctx, state, cam, t) {
  const o = state.world?.owl;
  const { boss, level, player } = state;
  if (!o || !boss) return;
  const ox = o.x - cam.x;
  const oy = o.y - cam.y;
  const calm = state.settings?.reducedMotion;
  if (o.target && ["aim", "lock", "dive"].includes(o.state)) {
    const locked = o.state !== "aim";
    const tx = o.target.x - cam.x;
    const ty = o.target.y - cam.y;
    // Its shadow lies exactly where it means to land, and closes up as it comes.
    const u = o.state === "aim" ? Math.max(0, 1 - o.timer / (o.zone?.aim || 1.2)) : 1;
    drawOwlShadow(ctx, level, cam, o.target.x, ty + 4, t, { size: 1.15 - u * 0.45, dark: 0.35 + u * 0.5, fps: locked ? 14 : 8 });
    const color = locked ? "#ff4a5e" : "#ffffff";
    for (const [c, w] of [[INK, locked ? 6 : 4], [color, locked ? 3 : 2]]) {
      ctx.save();
      ctx.setLineDash(locked ? [] : [8, 7]);
      ctx.lineDashOffset = -t * 50;
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(tx, ty);
      ctx.lineTo(tx + 168, ty);
      ctx.stroke();
      ctx.restore();
    }
    for (const [c, a, b] of [[INK, 162, 11], [color, 165, 7]]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(tx + a, ty - b);
      ctx.lineTo(tx + a + b * 2, ty);
      ctx.lineTo(tx + a, ty + b);
      ctx.fill();
    }
  }
  if (o.state === "landed") {
    // A ball. One eye. And when he has gone by, a bow.
    const w = boss.walkT || 0;
    const cell = !w ? (Math.sin(t * 0.8) > 0.93 ? 14 : 13) : w < 0.35 ? 14 : w < 0.7 ? 12 : w < 3.4 ? 15 : 13;
    if (w) boss.walkT = w + (boss.passed ? sincePicture() : 0);
    // It comes down with its wings out, takes the weight, stands up, and only then settles.
    o.sat = (o.sat ?? 0) + sincePicture();
    const body = (o.body ??= { ...OWL_REST });
    if (!o.down) {
      o.down = true;
      if (!calm) Object.assign(body, { tip: 0, lean: 0, lift: 0, tall: 0.78, wide: 1.12, speed: {} });
      if (state.camera) triggerShake(state.camera, 3, 0.18, calm);
    }
    settle(body, OWL_REST, sincePicture(), calm, 15);
    const down = w ? null : satCell(o.sat);
    // Still going the way it came until it has its feet; then round to look at him.
    const turn = -turning(o, o.sat < 0.5 && !w ? Math.sign(o.face || 1) : w && player.x > o.x ? 1 : -1);
    px(ctx, "rgba(8, 12, 24, 0.35)", ox - 34, level.ground - cam.y - 2, 68, 4);
    drawSheet(ctx, "ss_owl_ground", down ?? cell, ox, level.ground - cam.y + 1, { scaleX: body.wide * Math.abs(turn), scaleY: body.tall * (1 + Math.sin(t * 1.8) * 0.012), flip: turn < 0 });
    return;
  }
  if (state.crash || o.unseen || (boss.passed && !["dazed", "beaten"].includes(o.state))) return;
  const right = !o.ahead;
  const flash = boss.hurtTimer > 0.3;
  const gusting = level.windZones?.some((z) => z.wings && player.x >= z.from && player.x < z.to);
  const w = state.world.crystals;
  let sheet = "ss_owl_flight";
  let cell = loopCell(0, 8, 10, t);
  const rest = level.owlRest;
  const toRest = o.state === "landing" && rest ? Math.hypot(rest.x - o.x, rest.y - o.y) : Infinity;
  if (o.state === "dive") cell = 13;
  else if (toRest < 110) cell = 11; // feet first, wings as brakes
  else if (o.state === "skim") cell = 15;
  else if (o.state === "lock") cell = 12;
  else if (o.state === "aim") cell = loopCell(10, 2, 5, t);
  else if (o.state === "dazed" || o.state === "beaten") { sheet = "ss_owl_ground"; cell = loopCell(0, 2, 6, t); }
  else if (gusting) cell = state.world.wind.force ? loopCell(9, 3, 11, t) : loopCell(0, 8, 8, t);
  else if (!o.stands && state.screamT > 0) cell = 15;
  else if (!o.stands) cell = loopCell(0, 8, 10, t);
  else if (w?.aim > 0) { sheet = "ss_owl_attacks"; cell = w.aim > 0.4 ? 0 : 1; }
  else if (w?.list.some((c) => !c.back && c.life > 2.2)) { sheet = "ss_owl_attacks"; cell = 2; }
  else if (state.screamT > 0) { sheet = "ss_owl_attacks"; cell = state.screamT > 0.9 ? 8 : 9 + (Math.floor(t * 12) % 2); }
  const dir = right ? 1 : -1;
  const body = (o.body ??= { ...OWL_REST });
  // Pulled up short, on a wall or on nothing at all, it is thrown back on its wings.
  if (o.was && o.was !== o.state && o.state === "dazed" && !calm) Object.assign(body, { tip: -0.42, tall: 0.86, wide: 1.1, speed: {} });
  if (o.threw > 0 && !(w?.aim > 0) && !calm) Object.assign(body, { lean: 0.2, tall: 1.05, speed: {} });
  o.was = o.state;
  o.threw = w?.aim || 0;
  o.face = dir;
  settle(body, owlShape(o, { toRest, aim: (w?.aim || 0) / 0.75 }), sincePicture(), calm, o.state === "dive" ? 26 : 16);
  const rotation = o.stands ? 0 : body.tip * dir;
  // Coming in to land it stops at the grass, and doesn't wade in it.
  const foot = Math.min(oy + 58 - (o.stands ? 0 : body.lift), o.state === "landing" ? (level.ground ?? 304) - cam.y + 1 : Infinity);
  if (o.state === "dive" && !calm) for (let i = 1; i < 4; i++) drawSheet(ctx, sheet, cell, ox - i * 20 * dir, oy + 56 - i * 16, { flip: right, rotation, air: true, alpha: 0.3 - i * 0.08 });
  leaning(ctx, ox, foot, o.stands ? body.lean : 0, dir, () => drawSheet(ctx, sheet, cell, ox, foot, { flip: right, rotation, air: !o.stands, flash, scaleX: body.wide, scaleY: body.tall }));
  if (o.state === "dazed" || o.state === "beaten") for (let i = 0; i < 4; i++) px(ctx, "#ffd447", ox + Math.cos(t * 5 + i * 1.57) * 30, oy - 46 + Math.sin(t * 5 + i * 1.57) * 7, 4, 4);
  if (state.screamT > 0 && state.screamT < 0.9) for (let i = 0; i < 4; i++) {
    const k = (t * 1.6 + i / 4) % 1;
    drawSheet(ctx, "ss_fx_glow", Math.min(5, Math.floor(k * 6)), ox + (right ? 1 : -1) * (40 + k * 130), oy + 27, { air: true, scale: 0.8 + k * 1.4, alpha: 1 - k });
  }
}

/* ---------- Where they live ---------- */
// level.home = { img, from, to, y }: the boss's own place, behind the play, and melting into the rest of it.
export function drawHome(ctx, level, cam, vw, vh, dark = 0) {
  for (const h of [level.home, ...(level.homes || [])]) if (h) drawOneHome(ctx, h, cam, vw, vh, dark);
}
function drawOneHome(ctx, h, cam, vw, vh, dark) {
  const img = picture(h.img);
  if (!img) return;
  const near = Math.min((cam.x + vw - h.from) / 260, (h.to - cam.x) / 260, 1);
  if (near <= 0) return;
  const k = Math.max(vw / 640, vh / 360, vw / img.width);
  const spare = Math.max(0, img.width * k - vw);
  const u = Math.max(0, Math.min(1, (cam.x - h.from) / Math.max(1, h.to - h.from - vw)));
  ctx.save();
  ctx.globalAlpha = near;
  ctx.drawImage(img, Math.round(-spare * u), Math.round(vh - img.height * k), Math.round(img.width * k), Math.round(img.height * k));
  if (h.dim || dark) {
    ctx.globalAlpha = near * (h.dim || dark);
    ctx.fillStyle = "#141a2c";
    ctx.fillRect(0, 0, vw, vh);
  }
  ctx.restore();
}

/** What the fight has done to the place: { sheet, cell, x, y }. They stay till he leaves. */
export function drawScars(ctx, state, cam) {
  for (const s of state.scars || []) drawSheet(ctx, s.sheet, s.cell, s.x - cam.x, s.y - cam.y, s);
}

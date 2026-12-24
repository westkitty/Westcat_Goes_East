/** How the way through looks and sounds. The rules are in wayfinder.js. */
import * as W from "./wayfinder.js";
import { named } from "../game/lettering.js";
import { drawBark, drawBranch } from "../game/bark.js";
import { rockArt } from "../game/rock.js";
import { contactShadow } from "../game/companions.js";
import { box, burst, clamp, curtain, drawBits, drawCast, drawEarth, drawLantern, drawLog, drawSheet, drawTitle, glow, hash, INK, picture, plate, portrait, stepBits, thought, VH, VW } from "./stage.js";

const LOW = 600;
const PLATES = [null, "ss_mw_gully", "ss_mw_roads", "ss_mw_slope"];
const LIGHT = [null, "brightness(0.66) saturate(0.85)", "brightness(0.78) sepia(0.25)", "brightness(0.6) sepia(0.4) saturate(1.1)"];
const LEAF = ["#8fae4c", "#c9a23f", "#d97b3a", "#5f7d36"];
const DUST = ["#c9b08a", "#8a6a48", "#efe0bd"];

export const createView = () => ({ t: 0, cam: { x: 0, y: 330 }, bits: [], part: 1, was: 1, mix: 1, step: 0, dstep: 0, shake: 0, landT: 9, leaves: Array.from({ length: 22 }, (_, i) => ({ x: hash(i) * VW, y: hash(i * 3) * VH, i })) });

export function stepView(v, s, dt, io) {
  const { e, d } = s;
  const { sfx } = io.audio;
  v.t += dt;
  v.landT += dt;
  v.orderT = (v.orderT ?? 9) + dt;
  v.shake = Math.max(0, v.shake - dt * 2.2);
  const view = s.phase === "view" || s.phase === "end";
  // Lean towards him when she's keeping him waiting, so she can see what he needs.
  const lean = s.wall !== null ? 90 : clamp((d.x - e.x) * 0.25, -70, 70) + e.face * 36;
  const tx = clamp((view ? 6010 : e.x + lean) - VW / 2, 0, W.WIDTH - VW);
  const ty = clamp((e.lost > 0 ? e.safe.y : e.y) - 226, -140, LOW - 266);
  const quick = v.t < 0.1 ? 60 : 1;
  v.cam.x += (tx - v.cam.x) * Math.min(1, dt * 4.2 * quick);
  v.cam.y += (ty - v.cam.y) * Math.min(1, dt * 3.4 * quick);
  if (view) v.viewT = (v.viewT || 0) + dt;
  const part = W.ROOMS[s.room].part;
  if (part !== v.part) Object.assign(v, { was: v.part, part, mix: 0 });
  v.mix = Math.min(1, v.mix + dt / 1.4);
  if (e.ground && Math.abs(e.vx) > 30) {
    v.step += dt * Math.abs(e.vx) * 0.05;
    if (Math.floor(v.step) !== v.lastStep) sfx.step(v.lastStep = Math.floor(v.step), e.stand ? "wood" : "moss");
  }
  if (d.walking) v.dstep += dt * (s.wall !== null ? 1 : 0.8);
  if (d.walking && s.room >= 7 && s.room < 9 && s.rolling.some((l) => l.live)) {
    v.rumble = (v.rumble || 0) + dt;
    if (v.rumble > 0.42) {
      v.rumble = 0;
      sfx.drum?.(1, 0.5);
    }
  }
  const near = (id) => W.SWATS[id] || e;
  for (const ev of s.events) {
    if (ev.type === "jump") sfx.jump(false);
    else if (ev.type === "wall") {
      sfx.jump(true);
      burst(v.bits, e.x, e.y - 12, 6, DUST);
    } else if (ev.type === "land") {
      sfx.land(ev.force * 0.6);
      v.landT = 0;
      if (ev.force > 0.5) burst(v.bits, e.x, e.y, 6, DUST, { flat: 0.3 });
    } else if (ev.type === "dash") {
      sfx.dash?.();
      burst(v.bits, e.x, e.y - 12, 8, ["#ffd9a0", "#d97b3a"], { g: 0, speed: 50 });
    } else if (ev.type === "swat") sfx.whoosh(0.2);
    else if (ev.type === "stop" || ev.type === "go") {
      v.orderT = 0;
      v.order = ev.type;
      sfx.voice("ember", 0.7);
      if (ev.type === "stop") sfx.uiTick(), burst(v.bits, d.x + d.face * 14, d.y, 8, DUST, { flat: 0.3 });
      else sfx.uiPick();
    }
    else if (ev.type === "open") {
      sfx.clang?.(0.4);
      sfx.creak(0.6);
      burst(v.bits, near(ev.id).x, near(ev.id).y, 12, ["#ffe08a", "#fff6d8", "#8a6a48"]);
      if (ev.id === "log1") setTimeout(() => sfx.thud(1), 380);
      if (ev.id === "stone") sfx.thud(0.9);
      io.rumble("thud");
    } else if (ev.type === "turn") sfx.creak(0.8);
    else if (ev.type === "chip") {
      sfx.thud(0.4);
      burst(v.bits, near(ev.id).x, near(ev.id).y, 9, ["#6e4b36", "#b98a5e"]);
    } else if (ev.type === "smash") {
      sfx.smash?.(1);
      v.shake = Math.max(v.shake, 0.5);
      burst(v.bits, near(ev.id).x, near(ev.id).y, 34, ["#6e4b36", "#b98a5e", "#3d2a22"], { speed: 170 });
      io.rumble("crash");
    } else if (ev.type === "bump") {
      sfx.thud(0.7);
      sfx.hurt?.();
      burst(v.bits, e.x, e.y - 12, 10, DUST);
    } else if (ev.type === "fall") sfx.whoosh(0.8);
    else if (ev.type === "back") {
      sfx.land(0.4);
      burst(v.bits, e.x, e.y - 10, 12, ["#fff6d8", "#ffd9a0"], { g: -30 });
    } else if (ev.type === "crowfly") sfx.scrabble();
    else if (ev.type === "bark") {
      sfx.voice("dexter", 1);
      sfx.thud(0.5);
      burst(v.bits, s.crow.x, s.crow.y, 14, ["#2a2734", "#4a4658"], { g: 60 });
      sfx.whoosh(1.4);
      v.shake = Math.max(v.shake, 0.6);
      io.rumble("roll");
    } else if (ev.type === "lifted") sfx.checkpoint();
    else if (ev.type === "lantern") {
      sfx.checkpoint();
      burst(v.bits, W.ROOMS[ev.room].x, W.floorAt(W.ROOMS[ev.room].x) - 46, 14, ["#ffe08a", "#fff6d8"], { g: -10 });
    } else if (ev.type === "rush") {
      sfx.boom?.();
      sfx.thunder(0.7);
      v.shake = 1.4;
      io.audio.setBgmTheme("boss", { saveOffset: false });
      io.rumble("roll");
    } else if (ev.type === "cedar") {
      sfx.creak(1);
      io.rumble("swell");
    } else if (ev.type === "crash") {
      sfx.smash?.(1);
      sfx.boom?.();
      v.shake = 1.2;
      burst(v.bits, 5700, 200, 40, [...DUST, ...LEAF], { speed: 190 });
      io.rumble("crash");
    } else if (ev.type === "gone") {
      sfx.thunder(0.4);
      io.audio.setBgmTheme("trestle", { saveOffset: false });
    } else if (ev.type === "view") io.audio.setBgmTheme("bay", { saveOffset: false });
  }
  if (s.wall !== null) {
    v.shake = Math.max(v.shake, 0.5);
    if (Math.floor(v.t * 5) !== Math.floor((v.t - dt) * 5)) {
      burst(v.bits, s.wall + 30, W.floorAt(Math.min(5470, s.wall + 30)) - 10, 6, DUST, { speed: 120 });
      sfx.drum?.(0, 0.8);
    }
  }
  stepBits(v.bits, dt);
}

/** A rolling log, end on. */
function drum(ctx, x, y, r, turn) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(turn);
  for (const [c, q] of [[INK, r + 1], ["#6e4b36", r], ["#d9a066", r - 4], ["#b87c48", r - 7], ["#e2b57c", r - 10]]) if (q > 0) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(0, 0, q, 0, 7);
    ctx.fill();
  }
  box(ctx, "#8a5a3a", 1, -r + 6, 1, r - 8);
  box(ctx, "#8a5a3a", -r + 7, 2, r - 9, 1);
  ctx.restore();
}
const rope = (ctx, x0, y0, x1, y1) => {
  for (const [c, w] of [[INK, 4], ["#c79a5c", 2]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
};

const NEED = {
  log: (ctx, x, y) => drawLog(ctx, 0, x - 15, y - 5, 30),
  gate: (ctx, x, y) => drawSheet(ctx, "ss_mw_machines", 7, x, y + 18, { scale: 0.32 }),
  latch: (ctx, x, y) => drawSheet(ctx, "ss_mw_machines", 0, x, y + 16, { scale: 0.62 }),
  branch: (ctx, x, y) => drawLog(ctx, 1, x - 15, y - 2, 30),
  basket: (ctx, x, y) => drawSheet(ctx, "ss_mw_supports", 1, x, y + 12, { scale: 0.36 }),
  rope: (ctx, x, y) => drawSheet(ctx, "ss_mw_obstacles", 8, x, y + 14, { scale: 0.6 }),
  pile: (ctx, x, y) => drawSheet(ctx, "ss_mw_obstacles", 0, x, y + 13, { scale: 0.5 }),
  her: (ctx, x, y) => drawCast(ctx, "ember", "idle", 0, x, y + 22, { scaleX: 0.7, scaleY: 0.7 }),
  cedar: (ctx, x, y) => drawSheet(ctx, "ss_mw_cedar", 0, x, y + 14, { scale: 0.16 }),
};

/** His own way round the front of the hill: old boards, cut into the bank where it's steep, on legs where there's nothing. */
function boardwalk(ctx, X, Y) {
  const under = (x) => Y(W.roadAt(x)) + 10;
  for (let x = 4300; x < 4480; x += 6) {
    // The bank is dug away behind him, deepest in the middle.
    const tall = 40 + Math.min(12, (x - 4300) / 3, (4480 - x) / 3);
    box(ctx, "#1a1118", X(x), under(x) - tall, 6, tall);
    box(ctx, "rgba(196, 122, 78, 0.16)", X(x), under(x) - tall * 0.45, 6, tall * 0.45);
    box(ctx, INK, X(x), under(x) - tall - 2, 6, 2);
  }
  for (const x of [4300, 4390, 4470, 4540, 4610, 4680, 4750]) {
    const inside = x < 4480;
    const top = inside ? under(x) - 46 : under(x) + 6;
    box(ctx, INK, X(x) - 1, top, 9, inside ? 48 : 420);
    box(ctx, "#4a3329", X(x) + 1, top, 5, inside ? 47 : 420);
  }
  for (let x = 4160; x < 4790; x += 15) {
    const y = under(x) + (hash(x) > 0.7 ? 1 : 0);
    box(ctx, INK, X(x), y - 1, 15, 8);
    box(ctx, hash(x + 3) > 0.5 ? "#64463a" : "#583d33", X(x) + 1, y, 13, 5);
    box(ctx, "#7a5745", X(x) + 1, y, 13, 1);
  }
}

/** Its railing goes in front of him, so nobody takes his road for one of her ledges. */
function railing(ctx, X, Y) {
  const under = (x) => Y(W.roadAt(x)) + 10;
  for (let x = 4164; x < 4790; x += 34) {
    box(ctx, INK, X(x), under(x) - 19, 6, 24);
    box(ctx, "#6e4b3c", X(x) + 1, under(x) - 18, 4, 22);
  }
  for (let x = 4160; x < 4790; x += 10) {
    box(ctx, INK, X(x), under(x) - 21, 10, 6);
    box(ctx, "#7d5847", X(x), under(x) - 20, 10, 3);
  }
}

export function drawView(ctx, bundle, v, s, o) {
  const { images } = bundle;
  const { e, d } = s;
  const shake = o.calm ? 0 : v.shake;
  const cam = { x: Math.round(v.cam.x + Math.sin(v.t * 61) * shake * 3), y: Math.round(v.cam.y + Math.cos(v.t * 53) * shake * 2) };
  const on = (x, w = 0) => x + w > cam.x - 40 && x < cam.x + VW + 40;
  const X = (x) => Math.round(x - cam.x);
  const Y = (y) => Math.round(y - cam.y);

  // The far woods, and then the hill, melting from one to the next.
  const drift = (p) => cam.x * 0.2 + p * 90;
  const viewing = clamp((cam.x + VW - 5900) / 260);
  if (v.mix < 1) plate(ctx, PLATES[v.was], drift(v.was), { bark: images.spark_cedar_bark });
  plate(ctx, PLATES[v.part], drift(v.part), { alpha: v.mix, bark: images.spark_cedar_bark });
  if (viewing > 0) trestle(ctx, v, viewing);
  box(ctx, v.part === 3 ? "rgba(40, 16, 24, 0.2)" : "rgba(24, 24, 20, 0.26)", 0, 0, VW, VH);

  murder(ctx, s, v, false, o.calm);
  // Trunks behind the ledges, going up out of sight.
  const lines = W.lines(s);
  const by = Object.fromEntries(lines.map((l) => [l.id, l]));
  const ledges = lines.filter((l) => /^l\d/.test(l.id));
  for (const l of ledges) {
    const w = 26 + Math.floor(hash(l.x0) * 12);
    const tx = l.x0 + (hash(l.x0 + 1) > 0.5 ? -w + 10 : l.x1 - l.x0 - 12);
    if (!on(tx, w)) continue;
    const foot = Number.isFinite(W.floorAt(tx + w / 2)) ? W.floorAt(tx + w / 2) : l.y0 + 240;
    drawBark(ctx, images, X(tx), w, 0, Math.min(VH, Y(foot) + 4), Y(0), 0.12);
  }
  for (const l of ledges) if (on(l.x0, l.x1 - l.x0)) drawBranch(ctx, images, { x: l.x0, w: l.x1 - l.x0 }, X(l.x0), Y(l.y0), v.t, hash(l.x0 + 1) > 0.5 ? 1 : -1);

  machinesBehind(ctx, s, v, by, X, Y, on);
  const light = LIGHT[v.part];
  for (const f of W.FLOOR) if (on(f[0], f[1] - f[0])) drawEarth(ctx, images.terrain_strips, f[0], f[1], cam, (x) => f[2] + ((x - f[0]) / (f[1] - f[0])) * (f[3] - f[2]), light);
  // A cut face where the hill steps up.
  if (on(4296, 20)) box(ctx, "rgba(12, 8, 16, 0.5)", X(4300), Y(300), 6, 92);
  W.ROOMS.forEach((r, i) => i < 10 && on(r.x - 20, 40) && drawLantern(ctx, X(r.x - 16), Y(W.floorAt(r.x - 16)), s.room >= i, v.t));
  if (on(4830, 60)) for (let i = 0; i < 3; i++) box(ctx, "rgba(20, 12, 14, 0.7)", X(4870 + i * 15), Y(W.floorAt(4870)) + 1 + (i % 2) * 2, 6, 2);
  v.camY = cam.y;
  trail(ctx, s, v, X, on);
  machines(ctx, s, v, by, X, Y, on);

  if (on(4120, 670)) boardwalk(ctx, X, Y);
  // Dexter, on his own road.
  const back = d.x > 3960 && d.x < 4790;
  const dx = X(d.x);
  const dy = Y(d.y) + (back ? 10 : 0);
  if (on(d.x - 40, 80)) {
    contactShadow(ctx, dx, dy, 34);
    const seated = s.phase === "view" && s.phaseT > 1.2 && s.phaseT < 5.4;
    const clip = d.bark > 0 ? "bark" : d.walking ? (s.wall !== null || s.phase === "end" || (s.cedar >= 1 && s.room < 10) ? "run" : "walk") : d.leaning ? "climb" : seated ? "lie_down" : !d.go ? "idle" : "idle";
    drawCast(ctx, "dexter", clip, d.bark > 0 ? 0.8 - d.bark : seated ? 0.3 : v.dstep + (d.walking ? 0 : v.t), dx, dy, { flip: d.face < 0, cell: d.leaning ? 0 : undefined });
    if (s.phase === "play" && s.wall === null && s.room < 10) order(ctx, s, v, dx, dy - 56);
    if (d.go && d.need && d.need !== "her" && !d.walking && !d.inBasket && NEED[d.need]) thought(ctx, dx + 58, dy - 30, (x, y) => NEED[d.need](ctx, x, y));
  }
  if (on(4120, 670)) railing(ctx, X, Y);
  // Ember.
  if (e.lost <= 0) {
    const ex = X(e.x);
    const ey = Y(e.y);
    if (e.ground) contactShadow(ctx, ex, ey, 28);
    const speed = Math.abs(e.vx);
    const calmly = s.phase === "view" && s.phaseT > 1 && s.phaseT < 5.4;
    const clip = e.stun > 0 ? "hurt" : e.swat > 0 ? "pounce" : e.dash > 0 ? "dash" : e.wall && !e.ground ? "climb" : !e.ground ? (e.vy < 40 ? "jump" : "fall") : v.landT < 0.12 && speed < 60 ? "land" : speed > 120 ? "run" : speed > 14 ? "walk" : calmly ? "sleep" : "idle";
    drawCast(ctx, "ember", clip, clip === "pounce" ? 0.26 - e.swat + 0.12 : clip === "land" ? v.landT : clip === "run" ? v.step * 0.62 : v.t, ex, ey, { flip: e.face < 0, cell: calmly ? 0 : clip === "jump" ? (e.vy < -250 ? 1 : 2) : undefined });
  }
  if (s.wall !== null) wall(ctx, s, v, X, Y);
  // What a paw would reach.
  const reach = s.phase === "play" && W.inReach(s);
  if (reach) {
    const p = W.SWATS[reach];
    const r = 17 + Math.sin(v.t * 6) * 2;
    for (const [c, w] of [[INK, 4], ["#fff6d8", 2]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(X(p.x), Y(p.y), r, 0, 7);
      ctx.stroke();
    }
  }
  murder(ctx, s, v, true, o.calm);
  drawBits(ctx, v.bits, cam);
  leaves(ctx, v, cam, o.calm);
  if (!on(d.x - 10, 20) && s.phase === "play") {
    const side = d.x < cam.x + 320 ? -1 : 1;
    portrait(ctx, "dexter", d.walking ? "walk" : "idle", v.t, side, Y(d.y) - 20, !d.go ? "stop" : d.need && !d.walking ? "need" : "go");
  }
  drawTitle(ctx, v.t, "Meanwhile", "a long way behind");
  curtain(ctx, Math.max(1 - v.t / 0.7, o.closing || 0));
}

/**
 * He barks at one crow. It turns out there were several hundred more. They go up out of every tree
 * at once, round, and over the top of everything. `near` ones pass in front.
 */
const CROWS = 260;
function murder(ctx, s, v, near, calm) {
  const t = s.crows;
  if (!t || t > 8) return;
  const n = calm ? 70 : CROWS;
  if (!near) {
    const dark = clamp(t / 1.6) * clamp((8 - t) / 2);
    box(ctx, `rgba(18, 14, 30, ${0.34 * dark})`, 0, 0, VW, VH);
  }
  for (let i = near ? 0 : 1; i < n; i++) {
    const front = i % 9 === 0;
    if (front !== near) continue;
    const u = t - hash(i) * 1.5;
    if (u < 0) continue;
    const size = front ? 0.95 + hash(i * 7) * 0.5 : 0.22 + hash(i * 7) * 0.4;
    // Up out of the trees, once round, and away.
    const turn = u * (0.7 + hash(i * 3) * 0.5) + hash(i * 11) * 6.3;
    const wide = 60 + hash(i * 13) * 190;
    const x = hash(i * 5) * (VW + 160) - 80 + Math.cos(turn) * wide * clamp(u / 2) - Math.max(0, u - 3) ** 2 * 26;
    const y = 330 - u * (70 + hash(i * 17) * 60) + Math.sin(turn) * 46 + Math.max(0, 2.5 - u) * 10;
    if (x < -60 || x > VW + 60 || y < -60 || y > VH + 50) continue;
    drawSheet(ctx, "ss_mw_obstacles", 11, x, y, { scale: size, scaleY: Math.floor(v.t * (9 + size * 3) + i) % 2 ? 1 : 0.66, flip: Math.sin(turn) * wide * clamp(u / 2) + Math.max(0, u - 3) * 52 > 0 });
  }
}

/** Which rooms can't be done without it. There the board is big, and it bounces. */
const MATTERS = new Set([2, 5, 7, 8]);
/**
 * The board over Dexter's head. Always there, always the same two things: the key, and what it will
 * make him do. Red for STOP while he goes, green for GO while he stands.
 */
function order(ctx, s, v, x, y) {
  const big = s.lesson < 2 || MATTERS.has(s.room);
  const stop = s.d.go;
  const pop = v.orderT < 0.3 ? 1 + Math.sin((v.orderT / 0.3) * Math.PI) * 0.3 : 1;
  const k = (big ? 1.5 : 1) * pop;
  const bounce = big ? Math.abs(Math.sin(v.t * 4)) * (s.lesson < 2 ? 5 : 2) : 0;
  ctx.save();
  ctx.translate(Math.round(clamp(x, 64, VW - 64)), Math.round(Math.max(96, y - bounce)));
  ctx.scale(k, k);
  box(ctx, INK, -36, -22, 72, 22);
  box(ctx, INK, -4, 0, 8, 5);
  box(ctx, stop ? "#d8483d" : "#3f9d5c", -35, -21, 70, 20);
  box(ctx, stop ? "#ef7a6b" : "#6fc38a", -35, -21, 70, 2);
  // The key: a cap with an arrow on it.
  const press = Math.sin(v.t * 6) > 0.2 && big ? 2 : 0;
  box(ctx, INK, -32, -19, 18, 17);
  box(ctx, "#b9ae98", -31, -18, 16, 15);
  box(ctx, "#fff8e6", -31, -18 + press, 16, 12);
  box(ctx, INK, -24, -16 + press, 3, 5);
  for (let i = 0; i < 4; i++) box(ctx, INK, -26 + i, -12 + press + i, 7 - i * 2, 1);
  ctx.font = named(12);
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.fillText(stop ? "STOP" : "GO", 12, -5);
  ctx.fillStyle = "#fff";
  ctx.fillText(stop ? "STOP" : "GO", 11, -6);
  ctx.restore();
}
function leaves(ctx, v, cam, calm) {
  for (const l of v.leaves) {
    const x = (((l.x - v.t * (calm ? 6 : 24 + (l.i % 4) * 8) - cam.x * 0.6) % (VW + 20)) + VW + 20) % (VW + 20) - 10;
    const y = (l.y + v.t * (calm ? 5 : 18 + (l.i % 3) * 9)) % (VH + 10);
    box(ctx, LEAF[l.i % 4], x + Math.sin(v.t * 2 + l.i) * 6, y, 3, 2);
  }
}
/** Far across the valley: the trestle, and somebody very small on it. */
function trestle(ctx, v, a) {
  const img = picture("spark_kinsol_mid_v2");
  ctx.save();
  ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, 0, 0, VH);
  g.addColorStop(0, "#f0a35c");
  g.addColorStop(1, "#7a5070");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VW, VH);
  if (img) {
    const w = VW;
    const h = (img.height / img.width) * w;
    ctx.drawImage(img, 0, Math.round(250 - h * 0.72), w, h);
    const foot = Math.round(250 - h * 0.72) + h - 2;
    const deep = ctx.createLinearGradient(0, foot, 0, VH);
    deep.addColorStop(0, "#5a4632");
    deep.addColorStop(1, "#241c1c");
    ctx.fillStyle = deep;
    ctx.fillRect(0, foot, VW, VH);
  }
  const sun = [300 + Math.min(220, (v.viewT || 0) * 13), 146];
  const there = clamp(((v.viewT || 0) - 0.25) / 0.35); // not a moment before she says so
  if (there) glow(ctx, sun[0], sun[1] - 10, 46, "rgba(255, 236, 170, 0.95)", there);
  box(ctx, "rgba(240, 163, 92, 0.18)", 0, 0, VW, VH);
  // There he goes.
  if (there) drawCast(ctx, "smudge", "walk", v.t, sun[0], sun[1], { scaleX: 0.5, scaleY: 0.5, alpha: there });
  ctx.restore();
}

function machinesBehind(ctx, s, v, by, X, Y, on) {
  if (on(4460, 360)) {
    // The cable the log hangs from.
    rope(ctx, X(4470), Y(120), X(4800), Y(120));
    for (const x of [4466, 4800]) {
      box(ctx, INK, X(x) - 5, Y(112), 10, 170);
      box(ctx, "#6e4b36", X(x) - 4, Y(113), 8, 170);
    }
    const l = by.shuttle;
    rope(ctx, X(l.x0 + 8), Y(120), X(l.x0 + 8), Y(262));
    rope(ctx, X(l.x1 - 8), Y(120), X(l.x1 - 8), Y(262));
    drawLog(ctx, 0, X(l.x0) - 4, Y(262), l.x1 - l.x0 + 8);
  }
  if (on(3480, 160)) {
    const l = by.mover;
    rope(ctx, X((l.x0 + l.x1) / 2), 0, X(l.x0 + 4), Y(312));
    rope(ctx, X((l.x0 + l.x1) / 2), 0, X(l.x1 - 4), Y(312));
    drawLog(ctx, 3, X(l.x0) - 3, Y(312), 66);
  }
}

/**
 * What a switch is for: a cable from it to the gate in Dexter's way, and a light on the gate's post.
 * A red square while it's shut; a green arrow, and sparks running down the cable, once she has seen to it.
 */
function signal(ctx, from, gate, open, t) {
  const [x, y] = from;
  const [gx, gy] = gate;
  const top = Math.min(y, gy) - 26;
  const path = [[x, y], [x, top], [gx, top], [gx, gy]];
  for (const [w, c] of [[6, INK], [2, open ? "#7ee08a" : "#d8483d"]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    path.forEach(([px, py], i) => ctx[i ? "lineTo" : "moveTo"](px, py));
    ctx.stroke();
  }
  const legs = path.slice(1).map((p, i) => Math.abs(p[0] - path[i][0]) + Math.abs(p[1] - path[i][1]));
  const all = legs.reduce((a, b) => a + b, 0);
  for (let n = 0; n < 3; n++) {
    let far = open ? ((t * 0.7 + n / 3) % 1) * all : -1;
    for (let i = 0; i < 3 && far >= 0; i++) {
      if (far <= legs[i]) {
        const u = far / Math.max(1, legs[i]);
        box(ctx, "#f4ffe8", Math.round(path[i][0] + (path[i + 1][0] - path[i][0]) * u) - 2, Math.round(path[i][1] + (path[i + 1][1] - path[i][1]) * u) - 2, 5, 5);
        break;
      }
      far -= legs[i];
    }
  }
}
function stoplight(ctx, x, y, open, t) {
  glow(ctx, x, y - (open ? 40 : 55), 26 + Math.sin(t * 4) * 3, open ? "#6ef082" : "#ff5a46", 0.45);
  drawSheet(ctx, "ss_signals", open ? 5 : 4, x, y);
}

/** Smudge has been in the syrup. It's on the ground all the way along, and so is some of what he had with it. */
const CLUES = [[212, 4], [1130, 7], [1720, 4], [2712, 7], [3150, 4], [4080, 7], [5130, 4], [5820, 7]];
function trail(ctx, s, v, X, on) {
  for (let i = 0; i < 74; i++) {
    const x = 70 + i * 82 + hash(i * 3) * 10;
    if (!on(x, 60)) continue;
    for (let n = 0; n < 3; n++) {
      const px = x + n * 17;
      const g = W.floorAt(px);
      if (!Number.isFinite(g)) continue;
      const py = Math.round(g - v.camY) + 5 + (n % 2) * 4;
      for (const [dx, dy, w, h] of [[-3, 0, 7, 3], [-5, -2, 2, 2], [-1, -3, 2, 2], [3, -2, 2, 2]]) box(ctx, "#7a3a12", X(px) + dx, py + dy + 1, w, h), box(ctx, "#f0962e", X(px) + dx, py + dy, w, h);
      if ((i + n) % 4 === Math.floor(v.t * 1.5) % 4) box(ctx, "#fff0b8", X(px) - 1, py, 2, 1);
    }
  }
  for (const [x, cell] of CLUES) if (on(x, 60)) drawSheet(ctx, "ss_mw_leftovers", cell, X(x), Math.round(W.floorAt(x) - v.camY) + 2, { scale: 0.7 });
}

function machines(ctx, s, v, by, X, Y, on) {
  const latch = (id, open) => on(W.SWATS[id].x - 20, 40) && drawSheet(ctx, "ss_mw_machines", open ? 3 : 0, X(W.SWATS[id].x), Y(W.SWATS[id].y + 17), { scale: 0.72 });
  // 1: the log that was up in the tree
  latch("log1", s.on.log1);
  if (on(340, 210)) {
    const f = s.logFall;
    const y = 470 + (LOW - 470) * f * f;
    if (f < 1) {
      rope(ctx, X(404), Y(462), X(440), Y(y + 6));
      ctx.save();
      ctx.translate(X(350), Y(y - 6));
      drawLog(ctx, 0, 0, 0, 184, { turn: -0.12 * (1 - f) });
      ctx.restore();
    } else drawLog(ctx, 0, X(348), Y(LOW), 184);
  }
  // 2: the gate, and the plate he leans on
  if (on(760, 220)) {
    const rock = rockArt(58, LOW - 80 - 120, 3, "river", "face");
    ctx.drawImage(rock.canvas, X(866) - rock.pad, Y(120));
    const cell = 4 + Math.min(3, Math.round(s.gate * 3));
    drawSheet(ctx, "ss_mw_machines", cell, X(895), Y(LOW + 1), { scaleX: 0.86 });
    const leaning = s.d.leaning ? 5 : 0;
    rope(ctx, X(806), Y(LOW - 26 + leaning), X(864), Y(LOW - 92));
    box(ctx, INK, X(796), Y(LOW - 34) + leaning, 12, 34 - leaning);
    box(ctx, "#a98a5e", X(797), Y(LOW - 33) + leaning, 10, 32 - leaning);
    box(ctx, INK, X(948), Y(LOW - 18), 22, 18);
    box(ctx, s.on.wedge ? "#ffe08a" : "#c08a5c", X(949), Y(LOW - (s.on.wedge ? 10 : 17)), 20, s.on.wedge ? 9 : 16);
  }
  // 3: up and down
  if (on(1350, 270)) {
    drawSheet(ctx, "ss_mw_supports", 6, X(W.SAW.x), Y(LOW + 2), { scale: 0.9 });
    const l = by.saw;
    drawLog(ctx, 3, X(l.x0), Y(l.y0), Math.hypot(l.x1 - l.x0, l.y1 - l.y0), { turn: Math.atan2(l.y1 - l.y0, l.x1 - l.x0) });
    signal(ctx, [X(1602), Y(426)], [X(1548), Y(LOW - 62)], s.on.latch3, v.t);
    stoplight(ctx, X(1562), Y(451), s.on.latch3, v.t);
    latch("latch3", s.on.latch3);
    bar(ctx, X(1522), Y(LOW), s.on.latch3);
    stoplight(ctx, X(1548), Y(LOW), s.on.latch3, v.t);
  }
  // 4: one branch
  if (on(1880, 360)) {
    const l = by.branch;
    box(ctx, INK, X(2006), Y(LOW - 96), 12, 200);
    box(ctx, "#7a4a32", X(2007), Y(LOW - 95), 10, 200);
    drawLog(ctx, 1, X(l.x0) - 4, Y(l.y0), l.x1 - l.x0 + 8);
    for (const id of ["branchA", "branchB"]) {
      rope(ctx, X(W.SWATS[id].x), Y(W.SWATS[id].y), X(2012), Y(LOW - 90));
      latch(id, s.branchTo === 1);
    }
    signal(ctx, [X(2216), Y(384)], [X(2248), Y(LOW - 62)], s.on.latch4, v.t);
    stoplight(ctx, X(2198), Y(409), s.on.latch4, v.t);
    latch("latch4", s.on.latch4);
    bar(ctx, X(2222), Y(LOW), s.on.latch4);
    stoplight(ctx, X(2248), Y(LOW), s.on.latch4, v.t);
  }
  // 5: two baskets
  if (on(2330, 300)) {
    const [a, b] = [by.basketA, by.basketB];
    const top = 330;
    rope(ctx, X(2471), Y(top), X(2591), Y(top));
    for (const [l, x] of [[a, 2591], [b, 2471]]) {
      rope(ctx, X(x), Y(top), X(x), Y(l.y0 - 34));
      rope(ctx, X(x), Y(l.y0 - 34), X(l.x0 + 3), Y(l.y0 - 8));
      rope(ctx, X(x), Y(l.y0 - 34), X(l.x1 - 3), Y(l.y0 - 8));
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(X(x), Y(top), 9, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#b9853f";
      ctx.beginPath();
      ctx.arc(X(x), Y(top), 7, 0, 7);
      ctx.fill();
    }
    const stoneY = s.on.stone ? b.y0 + 2 : 398;
    drawSheet(ctx, "ss_mw_supports", 2, X(s.on.stone ? 2456 : 2438), Y(stoneY), { scale: 0.5 });
    if (!s.on.stone) rope(ctx, X(2424), Y(392), X(2438), Y(360));
    latch("stone", s.on.stone);
    for (const l of [a, b]) {
      box(ctx, INK, X(l.x0), Y(l.y0) - 9, l.x1 - l.x0, 21);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) box(ctx, (i + j) % 2 ? "#b98a5e" : "#8a5a3a", X(l.x0) + 2 + i * 10.4, Y(l.y0) - 7 + j * 6, 10, 5);
    }
  }
  // 6: the crow and its rope
  if (on(2860, 330)) {
    const down = Boolean(s.on.crow);
    if (down) drawLog(ctx, 3, X(2938), Y(450), 204);
    else drawLog(ctx, 3, X(2946), Y(446), 190, { turn: -1.28 });
    if (!down) rope(ctx, X(3000), Y(268), X(s.crow.x), Y(s.crow.y));
    box(ctx, INK, X(3010), Y(392), 10, 200);
    box(ctx, "#6e4b36", X(3011), Y(392), 8, 200);
    box(ctx, INK, X(2890), Y(340), 9, 112);
    box(ctx, "#6e4b36", X(2891), Y(341), 7, 111);
    const { crow } = s;
    if (crow.at !== "gone") drawSheet(ctx, "ss_mw_obstacles", crow.fly ? 10 + (Math.floor(v.t * 9) % 2) : 8, X(crow.x), Y(crow.y + 20), { flip: crow.fly ? crow.at === "near" : s.e.x < crow.x });
    else {
      v.crowGone = (v.crowGone || 0) + 0.016;
      if (v.crowGone < 3) drawSheet(ctx, "ss_mw_obstacles", 10 + (Math.floor(v.t * 9) % 2), X(crow.x - v.crowGone * 120), Y(crow.y - v.crowGone * 110), { flip: true });
    }
  }
  // 7: two ways
  for (const [n, cells] of [[1, 0], [2, 4]]) {
    const p = W.SWATS[`pile${n}`];
    if (!on(p.x - 60, 120)) continue;
    const hp = s[`pile${n}`];
    drawSheet(ctx, "ss_mw_obstacles", cells + (hp <= 0 ? 3 : 3 - hp), X(p.x), Y(452), { scale: 1.2 });
    const drop = W.SWATS[`drop${n}`];
    if (hp > 0) {
      rope(ctx, X(drop.x), Y(drop.y), X(p.x + 4), Y(drop.y + 22));
      drawSheet(ctx, "ss_mw_supports", 2, X(p.x + 4), Y(drop.y + 66), { scale: 0.55 });
    }
    latch(`drop${n}`, hp <= 0);
  }
  // 8 and 9: the run, and the gate at the top of it
  for (const l of s.rolling) if (l.live && on(l.x - 20, 40)) drum(ctx, X(l.x), Y(l.y - 17), 17, l.turn);
  if (on(4440, 400)) {
    const g = Y(W.roadAt(4458)) + 10;
    signal(ctx, [X(4812), Y(214)], [X(4484), g - 62], s.on.latch9, v.t);
    stoplight(ctx, X(4838), Y(W.floorAt(4838)) + 1, s.on.latch9, v.t);
    latch("latch9", s.on.latch9);
    bar(ctx, X(4458), g, s.on.latch9);
    stoplight(ctx, X(4484), g, s.on.latch9, v.t);
  }
  // 10: the dead cedar
  if (on(5380, 420)) {
    const c = s.cedar;
    const cell = c >= 1 ? 3 : Math.min(2, Math.floor(c * 3));
    drawSheet(ctx, "ss_mw_cedar", cell, X(c >= 1 ? 5590 : 5528 + c * 40), Y(c >= 1 ? 236 : 208), { scale: c >= 1 ? 1.5 : 1.15 });
  }
}
/** A small gate across his road. */
function bar(ctx, x, y, open) {
  box(ctx, INK, x - 4, y - 56, 8, 56);
  box(ctx, "#8d8778", x - 3, y - 55, 6, 55);
  ctx.save();
  ctx.translate(x, y - 34);
  ctx.rotate(open ? -1.3 : 0);
  box(ctx, INK, 0, -5, 40, 10);
  box(ctx, "#b0573a", 1, -4, 38, 8);
  box(ctx, "#fbf3df", 10, -4, 8, 8);
  box(ctx, "#fbf3df", 26, -4, 8, 8);
  ctx.restore();
}
function wall(ctx, s, v, X, Y) {
  const falling = s.cedar >= 1 && s.wall > 5480 ? s.wall - 5480 : 0;
  for (let i = 0; i < 16; i++) {
    const x = s.wall - 16 - (i % 5) * 25 + hash(i) * 12;
    const ground = W.floorAt(Math.min(5478, x));
    const y = ground - 16 - Math.floor(i / 5) * 25 - Math.abs(Math.sin(v.t * 9 + i)) * 8 + falling * (2 + hash(i) * 2);
    drum(ctx, X(x), Y(y), 14 + hash(i * 3) * 8, v.t * 9 + i);
  }
}

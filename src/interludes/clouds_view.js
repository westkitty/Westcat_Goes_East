/** How the clouds look and sound. The rules are in clouds.js. */
import { named } from "../game/lettering.js";
import { loopCell } from "../game/sheets.js";
import * as K from "./clouds.js";
import { box, burst, cellOf, clamp, curtain, drawBits, drawCast, drawSheet, drawTitle, ease, glow, hash, INK, plate, shaded, stepBits, thought, VH, VW } from "./stage.js";

const ROW = { fish: 0, chair: 1, donkey: 2, teapot: 3, cat: 4, doughnut: 5 };
const FLUFF = ["#ffffff", "#f1e9ff", "#d8cdf0"];
const DARK = "brightness(0.6) saturate(0.8) hue-rotate(-20deg)";

export const createView = () => ({ t: 0, cam: { x: 0, y: 60 }, bits: [], trail: [], shake: 0, face: 1, faceT: 0, wing: 9, part: 1, flash: 0 });

export function stepView(v, s, dt, io) {
  const { p } = s;
  const { sfx } = io.audio;
  v.t += dt;
  v.faceT += dt;
  v.wing += dt;
  v.shake = Math.max(0, v.shake - dt * 2);
  const jump = v.part !== s.part || v.t < 0.1;
  v.part = s.part;
  let tx;
  let ty;
  if (s.part === 4) {
    tx = s.whale.x - 250;
    ty = s.whale.state === "dive" ? v.cam.y : s.whale.y - 236;
  } else if (s.part === 2) {
    tx = K.SKY - 40;
    ty = 78;
  } else {
    const way = s.part === 3 ? -1 : 1;
    // Towards the next cloud worth touching, so nobody has to guess.
    const next = K.things(s).filter((c) => (c.x - p.x) * way > -10 && Math.abs(c.x - p.x) < 420).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    const lookY = s.part === 3 ? (s.cat.y - p.y) * 0.25 : next ? (next.y - p.y) * 0.3 : 0;
    tx = p.x - VW / 2 + way * 84;
    ty = p.y - VH / 2 + clamp(lookY, -46, 46);
    if (s.phase === "end") {
      tx = s.cat.x - 214;
      ty = s.cat.y - 214;
    }
  }
  if (s.part !== 4) tx = clamp(tx, s.part === 3 ? 60 : 0, s.part === 3 ? K.STORM_START : K.SKY + 300);
  ty = clamp(ty, s.part === 4 && s.whale.state === "leap" ? -190 : 0, 250);
  if (jump && v.t > 0.1) v.puff = 1;
  v.puff = Math.max(0, (v.puff || 0) - dt * 1.1);
  // Half way through the storm, one long soft light behind the rain, and what is standing in it.
  if (s.part === 3 && p.x < 2060) v.lit = (v.lit || 0) + dt;
  v.cam.x += (tx - v.cam.x) * (jump ? 1 : Math.min(1, dt * (s.phase === "end" ? 5 : 3.4)));
  v.cam.y += (ty - v.cam.y) * (jump ? 1 : Math.min(1, dt * 3));

  if (Math.hypot(p.vx, p.vy) > 60 || p.boost > 0) v.trail.push({ x: p.x - p.face * 10, y: p.y + 8, life: 0.5 });
  for (const q of v.trail) q.life -= dt;
  v.trail = v.trail.filter((q) => q.life > 0).slice(-40);
  for (const e of s.events) {
    if (e.type === "shape") {
      sfx.coin(ROW[e.kind] ?? 0);
      const c = K.things(s).find((q) => q.id === e.id);
      if (c) burst(v.bits, c.x, c.y, 22, FLUFF, { speed: 90, g: 20, life: 0.9, size: 4 });
    } else if (e.type === "whoosh" || e.type === "throw") {
      sfx.whoosh(0.9);
      burst(v.bits, p.x, p.y, 12, FLUFF, { g: 0 });
      io.rumble("spring");
    } else if (e.type === "whirl") sfx.dash?.();
    else if (e.type === "sit") sfx.spring(0.3);
    else if (e.type === "off") sfx.jump(false);
    else if (e.type === "hook") sfx.clink(3);
    else if (e.type === "ring") {
      sfx.coin(e.i);
      sfx.whoosh(0.6);
      burst(v.bits, e.x, e.y, 26, FLUFF, { speed: 150, g: 0, life: 0.9, size: 5 });
      io.rumble("spring");
    } else if (e.type === "whale") {
      if (e.state === "ride") sfx.whoosh(1), io.audio.real?.("say_whee", { loud: 1.6 });
      else {
        burst(v.bits, s.whale.x + 60, e.state === "leap" ? 380 : 330, 90, FLUFF, { speed: 300, g: 60, life: 1.6, size: 7 });
        sfx.gust();
        sfx.boom?.();
        v.shake = 1.2;
        io.rumble("enormous");
      }
    }
    else if (e.type === "meow") {
      io.audio.real?.("meow_1", { loud: 1.1 });
      v.meow = 1.6;
    } else if (e.type === "rush") {
      sfx.dash?.();
      sfx.whoosh(1.2);
      burst(v.bits, p.x, p.y, 34, FLUFF, { speed: 190, g: 0, life: 1, size: 6 });
      v.shake = 0.5;
      io.rumble("spring");
    } else if (e.type === "nudge") sfx.thud(0.25);
    else if (e.type === "soft") {
      sfx.land(0.2);
      burst(v.bits, p.x, p.y, 10, FLUFF, { g: 30 });
    } else if (e.type === "bump") {
      sfx.thud(0.4);
      burst(v.bits, p.x, p.y, 12, FLUFF);
      io.rumble("tap");
    } else if (e.type === "lantern") {
      sfx.checkpoint();
      sfx.purr?.();
    } else if (e.type === "face") {
      v.faceT = 0;
      if (e.state === "in") sfx.inhale(K.faceTimes.in);
      if (e.state === "hold") sfx.warn?.();
      if (e.state === "blow") {
        sfx.gust();
        v.shake = 0.6;
        io.rumble("swell");
      }
      if (e.state === "sneeze") sfx.inhale(1.3);
    } else if (e.type === "tickle") {
      sfx.peep(1);
      burst(v.bits, K.NOSE.x, K.NOSE.y, 16, ["#ffe08a", "#ffffff", "#ffb0d4"], { g: -20, life: 1 });
    } else if (e.type === "sneezed") {
      v.shake = 1.6;
      v.wing = 0;
      sfx.thunder(1);
      sfx.gust();
      io.rumble("enormous");
      io.audio.setBgmTheme("owl_approach", { saveOffset: false });
      io.audio.setBed("storm");
      io.audio.setRain(0.8);
      sfx.yowl();
    } else if (e.type === "again") {
      sfx.whoosh(0.7);
      v.flash = 1;
    } else if (e.type === "catch") {
      sfx.whoosh(1);
      sfx.bell?.();
    }
  }
  v.flash = Math.max(0, v.flash - dt * 1.6);
  v.meow = Math.max(0, (v.meow || 0) - dt);
  if (s.part === 2 && s.face.state === "sneeze" && s.face.t > 1.35 && s.face.t - dt <= 1.35) {
    sfx.boom?.();
    v.shake = 1.5;
    io.rumble("crash");
  }
  stepBits(v.bits, dt);
}

const walls = new Map();
/** Thick cloud, piled up once out of the small painted ones. */
function wallArt(w, dark) {
  const key = `${w.x}|${w.rx}|${dark}`;
  if (walls.has(key)) return walls.get(key);
  const c = document.createElement("canvas");
  c.width = (w.rx + 44) * 2;
  c.height = (w.ry + 44) * 2;
  const g = c.getContext("2d");
  const sheet = shaded("ss_mw_shapes", dark ? "brightness(0.5) saturate(0.8) hue-rotate(-20deg)" : "brightness(0.93) hue-rotate(6deg)");
  let n = 0;
  for (let y = 40; y < c.height + 6; y += 17) {
    const across = Math.sqrt(Math.max(0, 1 - ((y - c.height / 2) / (w.ry + 24)) ** 2)) * w.rx;
    for (let x = -across + 14 + (n % 2) * 12; x < across; x += 38) {
      n += 1;
      cellOf(g, sheet, "ss_mw_shapes", [0, 6, 9, 15][n % 4], c.width / 2 + x + (hash(n) - 0.5) * 14, y + (hash(n * 3) - 0.5) * 8 + 16, { flip: hash(n * 5) > 0.5, scale: 0.9 + hash(n * 7) * 0.45 });
    }
  }
  if (dark) {
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = "rgba(34, 44, 84, 0.5)";
    g.fillRect(0, 0, c.width, c.height);
  }
  walls.set(key, c);
  return c;
}

function windLines(ctx, s, v, cam, storm, calm) {
  for (const w of K.winds(s)) {
    const x0 = w.x0 - cam.x;
    const x1 = w.x1 - cam.x;
    if (x1 < -20 || x0 > VW + 20) continue;
    const blowing = K.blowing(w, s.t);
    // About to start: it shows a moment before it's felt.
    const soon = w.on && !blowing && (s.t % (w.on + w.off)) > w.on + w.off - 0.5;
    const a = blowing ? 0.85 : soon ? 0.35 : 0.08;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, 0, x1 - x0, VH);
    ctx.clip();
    ctx.globalAlpha = a;
    const n = calm ? 14 : 34;
    const span = x1 - x0;
    for (let i = 0; i < n; i++) {
      if (w.down) {
        const y = (hash(i) * 460 + s.t * (150 + hash(i * 3) * 120)) % 460 + (w.y0 - 20) - cam.y;
        box(ctx, storm ? "#8fa0c0" : "#a99ccc", x0 + hash(i * 5) * span, y, 2, 16 + hash(i * 9) * 16);
      } else {
        const dir = Math.sign(w.vx);
        const u = (hash(i) * span + s.t * (240 + hash(i * 3) * 220)) % (span + 60);
        const x = dir < 0 ? x1 + 30 - u : x0 - 30 + u;
        const y = (hash(i * 7) * 560 - cam.y);
        box(ctx, storm ? "#c6d6ee" : "#ffffff", x, y + Math.sin(u / 34) * 5, 26 + hash(i * 9) * 26, 2);
      }
    }
    if (!w.down && blowing) for (let i = 0; i < 3; i++) {
      const dir = Math.sign(w.vx);
      const u = (i * 210 + s.t * 300) % (span + 120);
      drawSheet(ctx, "ss_mw_breath", 1 + (Math.floor(v.t * 8 + i) % 4), dir < 0 ? x1 + 40 - u : x0 - 40 + u, 130 + i * 90 + 40 - (cam.y - 60), { flip: dir > 0 });
    }
    ctx.restore();
  }
}

function things(ctx, s, v, cam, storm) {
  const sheet = storm ? shaded("ss_mw_shapes", DARK) : null;
  for (const c of K.things(s)) {
    const x = c.x - cam.x;
    const y = c.y - cam.y + Math.sin(v.t * 1.3 + c.x) * 3;
    if (x < -90 || x > VW + 90) continue;
    const made = s.shaped[c.id];
    const age = made ? s.t - made : 0;
    const cell = ROW[c.kind] * 3 + (!made ? 0 : age < 0.28 ? 1 : 2);
    if (c.kind === "teapot" && made) for (let i = 0; i < 5; i++) {
      // Up and up: five curls of it, each a bit behind the last.
      const up = (v.t * 70 + i * 86) % 430;
      if (c.y - up < 60) continue;
      drawSheet(ctx, "ss_mw_rising", (storm ? 6 : 0) + 1 + ((i + Math.floor(v.t * 6)) % 5), x + Math.sin(up / 40) * 5, y - up + 10, { alpha: 0.85 * clamp(up / 40) * clamp((420 - up) / 90) });
    }
    if (s.p.ride?.id === c.id && c.kind === "fish") continue;
    const pop = made && age < 0.4 ? 1 + Math.sin((age / 0.4) * Math.PI) * 0.2 : 1;
    const spin = s.p.ride?.id === c.id && c.kind === "chair" ? Math.cos(s.p.ride.t * 9) : 1;
    if (!made) glow(ctx, x, y, 48, storm ? "rgba(150, 190, 255, 0.28)" : "rgba(255, 236, 180, 0.35)", 0.6 + Math.sin(v.t * 3 + c.x) * 0.3);
    if (c.kind === "cat" && made) glow(ctx, x, y, 66, "rgba(255, 196, 110, 0.6)", 0.8);
    const o = { scale: pop, scaleX: spin, flip: c.kind === "fish" && storm };
    if (sheet) cellOf(ctx, sheet, "ss_mw_shapes", cell, x, y + 30, o);
    else drawSheet(ctx, "ss_mw_shapes", cell, x, y + 30, o);
  }
}

/** The same whale who turns up at the end, in cloud. */
const CLOUDY = "saturate(0) contrast(0.5) brightness(1.62) sepia(0.2) hue-rotate(205deg) saturate(1.5)";
function theWhale(ctx, s, v, cam, calm) {
  const { whale: w } = s;
  K.RINGS.forEach((r, i) => {
    const x = r.x - cam.x;
    if (x < -90 || x > VW + 90) return;
    const been = w.through.includes(i);
    if (!been) glow(ctx, x, r.y - cam.y, 80, "rgba(255, 220, 150, 0.4)", 0.7 + Math.sin(v.t * 3 + i) * 0.2);
    drawSheet(ctx, "ss_mw_shapes", 17, x, r.y - cam.y + 62, { scale: 2.3, alpha: been ? 0.35 : 1 });
  });
  const sheet = shaded("ss_whale_breach", CLOUDY);
  const level = w.state === "ride" || w.state === "form";
  const cell = w.state === "leap" ? (w.t < 0.8 ? 3 : 4) : w.state === "dive" ? 5 : 4;
  const turn = level ? clamp(w.vy / 620, -0.3, 0.3) + (calm ? 0 : Math.sin(v.t * 2.2) * 0.04) + 0.12 : 0;
  const x = w.x - cam.x;
  const y = w.y - cam.y;
  // Bits of her come off as she goes. She is a cloud.
  for (let i = 0; i < 9; i++) {
    const u = (hash(i) + v.t * 0.5) % 1;
    drawSheet(ctx, "ss_mw_shapes", [0, 6, 9, 15][i % 4], x - 130 - u * 230, y + 30 + (hash(i * 3) - 0.5) * 120, { scale: 0.9 - u * 0.5, alpha: 0.7 * (1 - u) });
  }
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(turn);
  if (!drawSheet(ctx, "ss_whale_cloud", w.state === "leap" ? 9 : w.state === "dive" ? 3 : loopCell(0, 4, 4, v.t), 0, 172, { scale: 2.4, air: true })) cellOf(ctx, sheet, "ss_whale_breach", cell, 0, 172, { scale: 2 });
  ctx.restore();
  // Where she goes in, and where she comes out: the cloud gets out of the way.
  const at = w.state === "dive" && w.t > 0.45 ? w.t - 0.45 : w.state === "leap" && w.t < 1.3 ? w.t : -1;
  if (at >= 0) for (let i = 0; i < 26; i++) {
    const u = clamp(at / 1.3);
    const a = (i / 25) * Math.PI;
    const far = (120 + hash(i) * 190) * Math.sqrt(u);
    drawSheet(ctx, "ss_mw_shapes", [0, 6, 9, 15][i % 4], x + 40 - Math.cos(a) * far * 1.3, VH + 40 - Math.sin(a) * far + u * u * 90, { scale: 1.1 + hash(i * 3), alpha: 1 - u * u });
  }
  if (w.state === "form") for (let i = 0; i < 14; i++) {
    const u = clamp(w.t / K.FORM);
    drawSheet(ctx, "ss_mw_shapes", [0, 6, 9, 15][i % 4], x - 230 + i * 36, y + 60 + hash(i) * 60, { scale: 1.6, alpha: 1 - u * u });
  }
}

/** From him to Smudge, along the top. Nothing to read. */
function theWay(ctx, s, v) {
  const { p } = s;
  const far = s.part === 1 ? 0.4 * clamp(p.x / K.SKY) : s.part === 4 ? 0.4 + 0.2 * clamp(s.whale.x / K.RIDE) : s.part === 2 ? 0.6 + 0.05 * s.face.n : 0.75 + 0.25 * clamp((K.STORM_START - p.x) / (K.STORM_START - 560));
  const [x0, x1, y] = [214, 426, 17];
  box(ctx, INK, x0 - 2, y - 2, x1 - x0 + 4, 6);
  box(ctx, "#fbf3df", x0, y, x1 - x0, 2);
  box(ctx, "#ff9fc8", x0, y, (x1 - x0) * far, 2);
  drawCast(ctx, "smudge", "sit", v.t, x1 + 12, y + 13, { flip: true, scaleX: 0.5, scaleY: 0.5 });
  drawCast(ctx, "timbit", "idle", v.t, x0 + (x1 - x0) * far, y + 1, { scaleX: 0.5, scaleY: 0.5 });
}

const FACE_CELL = { asleep: 1, wake: 2, in: 4, hold: 5, blow: 6, rest: 7, tickled: 8, sneeze: 9 };
function theFace(ctx, s, v, cam, calm) {
  const f = s.face;
  const x = K.FACE.x - cam.x;
  const y = K.FACE.y - cam.y;
  const blowing = f.state === "blow";
  const kind = K.WIND_NAMES[f.wind];
  // What's coming, and exactly where, a good while before it does.
  if ((f.state === "in" && f.t > 0.7) || f.state === "hold" || blowing) {
    const a = blowing ? 0.2 : 0.1 + 0.1 * Math.abs(Math.sin(v.t * 6));
    ctx.fillStyle = `rgba(90, 40, 120, ${a.toFixed(2)})`;
    const right = K.MOUTH.x - cam.x - 10;
    if (kind === "straight") ctx.fillRect(0, K.MOUTH.y - 62 - cam.y, right, 124);
    else if (kind === "curl") ctx.fillRect(0, 0, right, 236 - cam.y);
    else for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(right - 60 - i * 90, 130 + ((i * 137) % 250) - cam.y, 20, 0, 7);
      ctx.fill();
    }
  }
  if (f.state === "in" || (f.state === "sneeze" && f.t < 1.35)) for (let i = 0; i < (calm ? 10 : 30); i++) {
    const u = (hash(i) + v.t * 0.7) % 1;
    const sx = 20 + hash(i * 3) * 200 + u * 300;
    const sy = 40 + hash(i * 7) * 280;
    box(ctx, "rgba(255, 255, 255, 0.7)", sx, sy + (K.NOSE.y - cam.y - sy) * u, 18, 2);
  }
  const swell = f.state === "hold" ? 1.05 : f.state === "in" ? 1 + clamp(f.t / 2.4) * 0.05 : 1;
  const cell = f.state === "sneeze" ? (f.t > 1.35 ? 10 : 9) : FACE_CELL[f.state] ?? 0;
  const wob = calm ? 0 : Math.sin(v.t * 1.7) * 4 + (blowing ? Math.sin(v.t * 40) * 2 : 0);
  drawSheet(ctx, "ss_mw_face", cell, x + (blowing && !calm ? Math.sin(v.t * 50) * 2 : 0), y + 107 + wob, { scale: swell });
  if (blowing && kind !== "puffs") {
    const n = calm ? 5 : 12;
    for (let i = 0; i < n; i++) {
      const u = (i * 97 + f.t * 640) % 620;
      if (u > f.t * 620 + 40) continue;
      const bx = K.MOUTH.x - cam.x - u;
      const by = kind === "straight" ? K.MOUTH.y - cam.y - 50 + ((i * 41) % 104) : 40 + ((i * 53) % 130) + Math.max(0, 90 - u) * 0.9;
      drawSheet(ctx, "ss_mw_breath", (kind === "straight" ? 1 : 7) + (i % 4), bx, by + 40, { alpha: 0.9 });
    }
  }
  for (const q of f.puffs) {
    if (q.ring) drawSheet(ctx, "ss_mw_shapes", 17, q.x - cam.x, q.y - cam.y + 30, {});
    else drawSheet(ctx, "ss_mw_shapes", 15, q.x - cam.x, q.y - cam.y + 28, { scale: 0.85 });
  }
  // How many tickles, as feathers.
  for (let i = 0; i < 3; i++) {
    const on = i < f.n;
    const fx = VW / 2 - 22 + i * 22;
    box(ctx, INK, fx - 4, VH - 24, 9, 16);
    box(ctx, on ? "#ffb0d4" : "#6d6f8c", fx - 3, VH - 23, 7, 14);
    box(ctx, on ? "#fff" : "#8d8fa8", fx, VH - 21, 1, 14);
  }
}

export function drawView(ctx, bundle, v, s, o) {
  const { p } = s;
  const shake = o.calm ? 0 : v.shake;
  const cam = { x: Math.round(v.cam.x + Math.sin(v.t * 57) * shake * 3), y: Math.round(v.cam.y + Math.cos(v.t * 49) * shake * 2) };
  const storm = s.part === 3;
  if (s.part === 2) plate(ctx, "ss_mw_deep", 100);
  else if (storm) plate(ctx, "ss_mw_storm", (K.STORM_START - cam.x) * -0.12 + 420);
  else {
    plate(ctx, "ss_mw_bright", cam.x * 0.13);
    const deep = s.part === 4 ? clamp((cam.x - (K.RIDE - 900)) / 600) : 0;
    if (deep) plate(ctx, "ss_mw_deep", 100, { alpha: deep });
  }
  if (!storm && s.part !== 2) for (let i = 0; i < 4; i++) {
    const x = (((i * 310 + v.t * 30 - cam.x * 0.4) % 1240) + 1240) % 1240 - 60;
    drawSheet(ctx, "ss_mw_sky_things", 6 + (Math.floor(v.t * 8 + i) % 6), x, 90 + i * 47 - cam.y * 0.3, { scale: 0.5, alpha: 0.7 });
  }
  if (storm) {
    // The last of the light is where he's going.
    glow(ctx, 70, 250, 240, "rgba(255, 150, 70, 0.2)");
    const lit = Math.sin(clamp((v.lit || 0) / 3.4) * Math.PI);
    if (lit > 0.01) {
      glow(ctx, 250, 170, 420, "rgba(190, 214, 255, 0.85)", lit);
      drawSheet(ctx, "ss_owl_flight", [8, 9, 10, 9][Math.floor(v.lit * 2.4) % 4], 250, 400, { flat: "#101a34", alpha: lit, scale: 3.6 });
      drawSheet(ctx, "ss_owl_flight", [8, 9, 10, 9][Math.floor(v.lit * 2.4) % 4], 250, 400, { alpha: lit * 0.4, scale: 3.6 });
    }
  }
  windLines(ctx, s, v, cam, storm, o.calm);
  for (const w of K.walls(s)) {
    const art = wallArt(w, storm);
    const x = w.x - cam.x - art.width / 2;
    if (x < VW && x + art.width > 0) ctx.drawImage(art, Math.round(x), Math.round(w.y - cam.y - art.height / 2));
  }
  things(ctx, s, v, cam, storm);
  if (s.part === 1) for (const g of s.geese) for (let i = 0; i < g.n; i++) drawSheet(ctx, "ss_mw_sky_things", (Math.floor(v.t * 9) + i * 2) % 6, g.x - cam.x - i * 42, g.y - cam.y + 24 + i * 17, {});
  if (storm) {
    for (const b of s.branches) drawSheet(ctx, "ss_mw_sky_things", 12 + (Math.floor(b.turn * 2) % 6), b.x - cam.x, b.y - cam.y + 22, {});
    for (let i = 0; i < 4; i++) drawSheet(ctx, "ss_mw_sky_things", 24 + ((Math.floor(v.t * 7) + i) % 6), ((i * 211 + v.t * 90 - cam.x) % 900 + 900) % 900 - 100, 70 + i * 80, { alpha: 0.7 });
  }
  if (s.part === 4) theWhale(ctx, s, v, cam, o.calm);
  if (s.part === 2) theFace(ctx, s, v, cam, o.calm);

  // Somebody small.
  if (storm && v.wing < 3) {
    // This is how he came to be falling: the Owl shook him off the mountain.
    const u = clamp(v.wing / 3);
    drawSheet(ctx, "ss_owl_flight", [0, 1, 2, 5][Math.floor(v.wing * 6) % 4], 330 + u * u * 420, 270 - u * u * 190, { scale: 1.9, alpha: clamp((3 - v.wing) * 2) });
    const f = clamp((v.wing - 0.5) / 1.8);
    if (f < 1) drawCast(ctx, "smudge", "fall", v.t, 250 - f * 260, 250 - Math.sin(f * 2.2) * 60 + f * f * 170, { cell: 1 + (Math.floor(v.t * 6) % 3), rotation: o.calm ? 0.2 : -f * 5 });
  } else if (storm && s.cat.seen > 0.02) {
    const { cat } = s;
    const [cx, cy] = [cat.x - cam.x, cat.y - cam.y];
    glow(ctx, cx, cy, 60, "rgba(255, 230, 190, 0.35)", cat.seen);
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.rotate(o.calm ? 0.3 : Math.sin(cat.turn) * 0.7);
    drawCast(ctx, "smudge", "fall", v.t, 0, 32, { cell: 1 + (Math.floor(v.t * 5) % 3), alpha: clamp(cat.seen + 0.1) });
    ctx.restore();
  }
  for (const q of v.trail) box(ctx, `rgba(255, 190, 224, ${(q.life * 1.2).toFixed(2)})`, q.x - cam.x - 2, q.y - cam.y - 2, 4, 4);
  // Him.
  const [px, py] = [p.x - cam.x, p.y - cam.y + (p.ride || p.hook ? 0 : Math.sin(v.t * 3) * 2)];
  if (p.ride?.kind === "fish") {
    if (storm) cellOf(ctx, shaded("ss_mw_shapes", DARK), "ss_mw_shapes", 2, px, py + 52, { flip: true });
    else drawSheet(ctx, "ss_mw_shapes", 2, px, py + 52, { rotation: Math.cos(p.ride.far / 62) * 0.2 });
  }
  const speed = Math.hypot(p.vx, p.vy);
  // He has heard. Rings of it, coming from the way he is about to go.
  if (v.meow) for (let i = 0; i < 3; i++) {
    const u = clamp((1.6 - v.meow) * 1.3 - i * 0.28);
    if (u <= 0 || u >= 1) continue;
    ctx.strokeStyle = `rgba(255, 244, 214, ${(0.8 * (1 - u)).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(VW + 30, py - 10, 60 + u * (VW - px - 60), Math.PI - 0.5, Math.PI + 0.5);
    ctx.stroke();
  }
  if (v.meow) {
    ctx.save();
    ctx.globalAlpha *= clamp((1.6 - v.meow) * 6) * clamp(v.meow * 3);
    ctx.font = named(22);
    ctx.textAlign = "right";
    for (const [dx, dy, c] of [[-2, 0, "#1c1626"], [2, 0, "#1c1626"], [0, -2, "#1c1626"], [0, 2, "#1c1626"], [0, 0, "#fff3cf"]]) {
      ctx.fillStyle = c;
      ctx.fillText("Mrow?", VW - 24 + dx, 52 + dy);
    }
    ctx.restore();
  }
  const clip = p.spin > 0 ? "hurt" : p.hook ? "tail_hang" : p.ride ? "idle" : p.dash > 0 || p.boost > 0.2 ? "dash" : speed > 70 ? "run" : "idle";
  drawCast(ctx, "timbit", clip, v.t, px, py, { flip: p.face < 0, rotation: p.spin > 0 && !o.calm ? p.spin * 11 : p.dash > 0 && !o.calm ? (0.32 - p.dash) * 19 : clamp(p.vy / 900, -0.25, 0.25) * p.face });
  if (storm) glow(ctx, px, py, 46, "rgba(255, 170, 220, 0.3)");
  drawBits(ctx, v.bits, cam);

  if (storm) {
    ctx.strokeStyle = "rgba(200, 220, 246, 0.42)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < (o.calm ? 30 : 110); i++) {
      const x = (((i * 97 + v.t * 330 - cam.x * 1.1) % 700) + 700) % 700 - 20;
      const y = (i * 61 + v.t * (o.calm ? 260 : 640)) % 400 - 20;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 6, y + 17);
    }
    ctx.stroke();
  }
  if (v.flash) box(ctx, `rgba(200, 224, 255, ${(v.flash * 0.4).toFixed(2)})`, 0, 0, VW, VH);
  if (v.puff) box(ctx, `rgba(${storm ? "64, 78, 112" : "241, 236, 255"}, ${ease(clamp(v.puff)).toFixed(2)})`, 0, 0, VW, VH);
  if (s.part === 1 && v.t > 3.6 && v.t < 10) thought(ctx, px + 4, py - 34, (x, y) => drawCast(ctx, "smudge", "sit", v.t, x, y + 14, { scaleX: 0.55, scaleY: 0.55 }));
  if (v.t > 4) theWay(ctx, s, v);
  if (s.part === 1) drawTitle(ctx, v.t, "A few minutes earlier", "somewhere above all this");
  curtain(ctx, Math.max(1 - v.t / 0.9, s.phase === "end" ? ease(clamp((s.phaseT - 0.75) / 0.4)) : 0, o.closing || 0));
}

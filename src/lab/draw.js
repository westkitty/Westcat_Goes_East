/** Plain-shape drawing for the test rooms. Only the characters are finished art. */
import { wallInReach } from "../game/gimmicks.js";
import { drawCast, hasCast } from "../game/cast.js";
import { drawPuffs } from "../game/feel.js";
import { FLASH_CAMERA, FLASH_LINE } from "./flash.js";

const VW = 640;
const VH = 360;
const INK = "#1c1a22";
const PAPER = "#fbf6e9";
const GOLD = "#ffd447";
const DANGER = "#d9304f";

const box = (ctx, color, x, y, w, h) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const line = (ctx, color, width, ...pts) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
const shape = (ctx, color, ...pts) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
};

function drawBackdrop(ctx, level, cam) {
  const { look } = level;
  box(ctx, look.sky, 0, 0, VW, VH);
  const shift = cam.x * 0.35;
  for (let i = -1; i < 9; i++) {
    const n = i + Math.floor(shift / 110);
    const h = 90 + ((n * 53) % 70 + 70) % 70;
    const x = i * 110 - (shift % 110);
    if (level.id === "push") box(ctx, look.far, x + 14, 40, 76, 120);
    else if (level.id === "bounce") box(ctx, look.far, x, VH - 60 - h, 96, h);
    else if (level.id === "break") box(ctx, look.far, x + 30, 0, 34, VH);
    else shape(ctx, look.far, [x - 60, VH - 20], [x + 55, VH - 60 - h], [x + 170, VH - 20]);
  }
  if (level.id === "break") for (const x of level.trunks) box(ctx, "#6b4c37", x - cam.x - 26, -10, 52, VH + 20);
}

function drawWater(ctx, level, cam, t) {
  for (const w of level.water || []) {
    const x = w.x - cam.x;
    const y = w.y - cam.y;
    ctx.globalAlpha = 0.82;
    box(ctx, w.shallow ? "#8cc3c0" : "#3e7f93", x, y, w.w, w.h);
    ctx.globalAlpha = 1;
    for (let i = 0; i < w.w / 46; i++) {
      const wx = (i * 46 + t * 22) % w.w;
      box(ctx, "#d9efe9", x + wx, y + 3 + (i % 3) * 7, 14, 2);
    }
  }
}

function drawLooseItem(ctx, p, x, y, t) {
  const push = p.push;
  const waiting = push.state === undefined || push.state === "rest";
  const wobble = waiting && push.near && !push.stuck ? Math.sin(t * 16) * 0.05 : 0;
  ctx.save();
  ctx.translate(x + p.w / 2, y + p.h);
  if (push.state === "rolling" && p.id !== "pencil") ctx.rotate(Math.sin(t * 14) * 0.35);
  ctx.rotate(wobble);
  ctx.translate(-p.w / 2, -p.h);
  if (p.id === "pencil") {
    box(ctx, GOLD, 0, 1, 18, 6);
    shape(ctx, INK, [18, 1], [24, 4], [18, 7]);
  } else if (p.id === "mug") {
    box(ctx, PAPER, 0, 0, 14, 22);
    box(ctx, PAPER, 14, 5, 5, 3);
    box(ctx, PAPER, 14, 13, 5, 3);
    box(ctx, "#5c3a28", 2, 2, 10, 3);
  } else if (p.id === "jug") {
    box(ctx, "#7fb6d6", 0, 10, 32, 34);
    box(ctx, "#7fb6d6", 11, 0, 10, 10);
    box(ctx, "#bfe0ef", 4, 14, 5, 24);
  } else if (p.id === "plant") {
    box(ctx, "#b5562f", 4, 22, 36, 26);
    for (const [a, b] of [[4, 4], [14, -6], [24, -4], [36, 6]]) shape(ctx, "#4c8a4a", [18, 24], [a, b], [26, 24]);
  } else {
    box(ctx, INK, 0, 0, p.w, p.h);
    box(ctx, "#c4553d", 2, 2, p.w - 4, p.h - 4);
    box(ctx, PAPER, 9, 10, p.w - 18, 14);
    box(ctx, "#8d3626", 14, 32, p.w - 28, 5);
  }
  ctx.restore();
}

function drawAwning(ctx, p, x, y, state) {
  const hit = state.bounced?.p === p ? Math.max(0, 1 - (state.elapsed - state.bounced.t) / 0.3) : 0;
  const sag = Math.sin(hit * Math.PI) * 9;
  for (let i = 0; i < 8; i++) {
    const w = p.w / 8;
    const dip = sag * Math.sin(((i + 0.5) / 8) * Math.PI);
    box(ctx, i % 2 ? PAPER : "#d9415d", x + i * w, y + dip, w + 0.5, 22);
  }
  // Strength reads as bold bands: two for a normal awning, three for a big one
  for (let i = 0; i < p.stripes; i++) box(ctx, INK, x, y + 24 + i * 4, p.w, 2);
  line(ctx, INK, 2, [x + 3, y + 24], [x + 3, 304 - state.camY]);
  line(ctx, INK, 2, [x + p.w - 3, y + 24], [x + p.w - 3, 304 - state.camY]);
}

function drawLog(ctx, p, x, y, t) {
  const shiver = p.sinkTimer > p.sink?.delay * 0.45 ? Math.sin(t * 50) * 1.5 : 0;
  const lx = x + shiver;
  const colors = { rider: ["#d9b07a", "#f0d3a4"], sinker: ["#4e3a30", "#6a5144"], roller: ["#b98552", "#d6a873"] }[p.log];
  box(ctx, colors[0], lx, y, p.w, p.h);
  box(ctx, colors[1], lx, y, p.w, 4);
  if (p.log === "sinker") for (let i = 0; i < 4; i++) box(ctx, "#9fd0d8", lx + 8 + i * 24, y + 5 + (i % 2) * 4, 12, 2);
  if (p.log === "roller") {
    ctx.save();
    ctx.beginPath();
    ctx.rect(lx, y, p.w, p.h);
    ctx.clip();
    const off = (((p.spin || 0) % 32) + 32) % 32;
    for (let i = -1; i < p.w / 32 + 1; i++) {
      const sx = lx + i * 32 + off;
      shape(ctx, PAPER, [sx, y + p.h], [sx + 8, y + p.h], [sx + 22, y], [sx + 14, y]);
    }
    ctx.restore();
    const dir = Math.sign(p.roll || 0);
    const next = dir || Math.sign(p.nextRoll || 0);
    if (next) {
      const mx = x + p.w / 2;
      ctx.globalAlpha = dir ? 1 : Math.floor(t * 8) % 2 ? 1 : 0.2;
      for (const k of [-12, 0, 12]) shape(ctx, INK, [mx + k - 4 * next, y - 12], [mx + k + 4 * next, y - 8], [mx + k - 4 * next, y - 4]);
      ctx.globalAlpha = 1;
    }
  }
}

function drawLimb(ctx, p, x, y, t) {
  const shake = p.state === "cracking" ? Math.sin(t * 60) * 2 : 0;
  const cracked = p.kind === "branch";
  box(ctx, cracked ? "#8a6242" : "#4a3527", x, y + shake, p.w, p.h);
  box(ctx, cracked ? "#c49a6c" : "#6f8f45", x, y + shake, p.w, 4);
  if (cracked && p.state !== "lodged") {
    const gx = x + p.w * 0.35;
    shape(ctx, "#fbe7c2", [gx, y + shake], [gx + 18, y + shake], [gx + 10, y + 14 + shake], [gx + 3, y + 14 + shake]);
    line(ctx, INK, 1.5, [gx + 8, y + shake], [gx + 5, y + 6 + shake], [gx + 10, y + 14 + shake]);
  } else if (cracked) {
    for (const ex of [x, x + p.w]) {
      const d = ex === x ? -1 : 1;
      shape(ctx, "#fbe7c2", [ex, y], [ex + 8 * d, y + 4], [ex + 2 * d, y + 7], [ex + 9 * d, y + 11], [ex, y + 14]);
    }
  } else {
    for (let i = 0; i < p.w / 40; i++) shape(ctx, "#5e7a3c", [x + 10 + i * 40, y + 14], [x + 20 + i * 40, y + 24], [x + 28 + i * 40, y + 14]);
  }
}

function drawWall(ctx, p, x, y, targeted, t) {
  const stone = p.wall === "ridge" || (p.wall === "pair" && !p.pale);
  box(ctx, INK, x, y, p.w, p.h);
  box(ctx, stone ? "#77778f" : "#8a6a4c", x + 2, y + 2, p.w - 4, p.h - 4);
  if (!stone) for (let i = 1; i < p.w / 14; i++) box(ctx, "#6d5038", x + i * 14, y + 4, 3, p.h - 8);
  const cracks = p.finale ? 4 - p.hits : 1;
  for (let i = 0; i < cracks; i++) {
    const cy = y + p.h - 22 - i * 46;
    line(ctx, PAPER, 2, [x + 6, cy], [x + p.w * 0.35, cy - 14], [x + p.w * 0.55, cy - 4], [x + p.w - 8, cy - 22]);
  }
  if (targeted) {
    ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 18);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.strokeRect(x - 1, y - 1, p.w + 2, p.h + 2);
    ctx.globalAlpha = 1;
  }
}

function drawPlatform(ctx, p, state, cam, t, targeted) {
  if (p.hidden && !p.push) return;
  const x = Math.round(p.x - cam.x);
  const y = Math.round(p.y - cam.y);
  if (x > VW + 20 || x + p.w < -20) return;
  const { look } = state.level;
  if (p.push) return drawLooseItem(ctx, p, x, y, t);
  if (p.spring) return drawAwning(ctx, p, x, y, state);
  if (p.log) return drawLog(ctx, p, x, y, t);
  if (p.kind === "branch" || p.limb) return drawLimb(ctx, p, x, y, t);
  if (p.wall) return drawWall(ctx, p, x, y, targeted, t);
  if (p.bench || p.shelf) {
    box(ctx, look.trim, x, y, p.w, 6);
    if (p.bench) {
      box(ctx, INK, x + 4, y + 6, 4, 42);
      box(ctx, INK, x + p.w - 8, y + 6, 4, 42);
    }
    return;
  }
  box(ctx, look.ground, x, y, p.w, p.h);
  box(ctx, look.trim, x, y, p.w, 5);
  if (p.shop) for (let i = 0; i < 4; i++) box(ctx, "#f3d9a0", x + 22 + i * 58, y + 40, 34, 46);
}

function drawLadders(ctx, level, cam) {
  for (const l of level.ladders) {
    const x = l.x - cam.x;
    const y = l.y - cam.y;
    box(ctx, INK, x, y, l.w, 16); // the opening in the deck
    box(ctx, GOLD, x, y - 12, 3, l.h + 12);
    box(ctx, GOLD, x + l.w - 3, y - 12, 3, l.h + 12);
    for (let ry = 4; ry < l.h; ry += 12) box(ctx, "#e0a92e", x, y + ry, l.w, 3);
  }
}

function drawWind(ctx, state, cam, t) {
  const { level, wind } = state;
  if (!level.flags) return;
  for (const fx of level.flags) {
    const zone = level.windZones.find((z) => fx >= z.from && fx < z.to);
    let f = zone.force;
    let warn = false;
    if (zone.cycle) {
      const { blow, calm } = zone.cycle;
      const c = state.elapsed % (2 * (blow + calm));
      f = c < blow ? f : c >= blow + calm && c < 2 * blow + calm ? -f : 0;
      warn = f === 0;
    }
    const x = fx - cam.x;
    const top = 200 - cam.y - 58;
    box(ctx, INK, x, top, 3, 58);
    const d = Math.sign(f);
    const flap = Math.sin(t * 14 + fx) * 3;
    if (d) shape(ctx, "#d8572a", [x + 1, top], [x + 1 + d * 34, top + 5 + flap], [x + 1, top + 18]);
    else shape(ctx, warn && Math.floor(t * 8) % 2 ? GOLD : "#d8572a", [x + 1, top], [x + 9, top + 26], [x + 1, top + 18]);
  }
  if (!wind.force) return;
  const d = Math.sign(wind.force);
  for (let i = 0; i < 26; i++) {
    const wx = ((((i * 97 + d * t * (190 + (i % 5) * 22)) % (VW + 40)) + VW + 40) % (VW + 40)) - 20;
    const wy = 24 + ((i * 41) % 150) + Math.sin(t * 3 + i) * 6 - (cam.y - 0);
    if (i % 3) box(ctx, PAPER, wx, wy, 16, 1.5);
    else {
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(t * 5 + i);
      box(ctx, PAPER, -4, -5, 8, 10);
      ctx.restore();
    }
  }
}

function drawOwl(ctx, state, cam, t) {
  const o = state.owl;
  if (!o) return;
  const ox = o.x - cam.x;
  const oy = o.y - cam.y;
  if (o.target && (o.state === "aim" || o.state === "lock" || o.state === "dive")) {
    const tx = o.target.x - cam.x;
    const ty = o.target.y - cam.y;
    const locked = o.state !== "aim";
    ctx.save();
    ctx.setLineDash(locked ? [] : [7, 7]);
    ctx.lineDashOffset = -t * 40;
    line(ctx, locked ? DANGER : "#51507a", locked ? 3 : 2, [ox, oy], [tx, ty], [tx + 170, ty]);
    ctx.restore();
    shape(ctx, locked ? DANGER : "#51507a", [tx + 170, ty - 7], [tx + 184, ty], [tx + 170, ty + 7]);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 15, locked ? 24 : 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.translate(ox, oy);
  const diving = o.state === "dive" || o.state === "skim";
  if (o.state === "dive") ctx.rotate(0.88);
  if (o.state === "dazed" || o.state === "beaten") ctx.rotate(Math.sin(t * 6) * 0.25);
  const flap = diving ? -4 : Math.sin(t * 9) * 12;
  shape(ctx, "#5aa7d8", [-6, -2], [-34, -8 - flap], [-8, 10]);
  shape(ctx, "#5aa7d8", [6, -2], [34, -8 - flap], [8, 10]);
  shape(ctx, "#8fd0f2", [0, -20], [15, -4], [10, 17], [-10, 17], [-15, -4]);
  shape(ctx, "#e4f6ff", [0, -8], [7, 2], [0, 14], [-7, 2]);
  for (const ex of [-6, 6]) {
    box(ctx, PAPER, ex - 4, -10, 8, 8);
    if (o.state === "dazed" || o.state === "beaten") {
      line(ctx, INK, 1.5, [ex - 3, -9], [ex + 3, -3]);
      line(ctx, INK, 1.5, [ex + 3, -9], [ex - 3, -3]);
    } else box(ctx, INK, ex - 1, -8, 4, 4);
  }
  shape(ctx, GOLD, [-3, -2], [3, -2], [0, 4]);
  ctx.restore();
}

function drawGoal(ctx, level, cam) {
  const x = level.goal.x - cam.x;
  const y = level.goal.y - cam.y;
  box(ctx, INK, x - 4, y - 6, 40, 66);
  box(ctx, "#fff3b8", x, y - 2, 32, 62);
  shape(ctx, INK, [x + 9, y + 18], [x + 24, y + 29], [x + 9, y + 40]);
}

export function drawRoom(ctx, art, state, cam, alpha = 1) {
  const { level, player } = state;
  const t = state.elapsed;
  state.camY = cam.y;
  drawBackdrop(ctx, level, cam);
  if (level.id === "ride") drawWater(ctx, { water: level.water }, cam, t);
  const target = state.owl?.target ? wallInReach(level, state.owl.target) : null;
  drawGoal(ctx, level, cam);
  for (const p of level.platforms) drawPlatform(ctx, p, state, cam, t, p === target);
  if (level.id === "push") drawWater(ctx, level, cam, t);
  drawLadders(ctx, level, cam);
  drawWind(ctx, state, cam, t);
  for (const c of level.coins) {
    if (c.collected) continue;
    const x = c.x - cam.x;
    const y = c.y - cam.y + Math.sin(t * 4 + c.x) * 2;
    ctx.fillStyle = "#f08a5d";
    ctx.beginPath();
    ctx.ellipse(x + 7, y + 8, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    shape(ctx, "#f08a5d", [x + 12, y + 8], [x + 19, y + 3], [x + 19, y + 13]);
    box(ctx, INK, x + 3, y + 6, 2, 2);
  }
  for (const cp of level.checkpoints) {
    const x = cp.x - cam.x;
    const y = cp.y + 30 - cam.y;
    box(ctx, INK, x + 10, y - 34, 3, 34);
    shape(ctx, cp.activated ? "#2fb58f" : "#a9a6a0", [x + 13, y - 34], [x + 28, y - 28], [x + 13, y - 22]);
  }
  drawOwl(ctx, state, cam, t);

  const px = player.prevX + (player.x - player.prevX) * alpha + player.w / 2 - cam.x;
  const py = player.prevY + (player.y - player.prevY) * alpha + player.h - cam.y;
  if (!(player.invulnTimer > 0 && Math.floor(t * 20) % 2)) {
    if (hasCast("smudge") && state.feel) {
      const { clip, t: at, cell } = state.feel.mood;
      const pushing = state.pushing;
      drawCast(ctx, "smudge", pushing ? "push" : clip, pushing ? t : at, px, py, { cell: pushing ? undefined : cell, flip: player.facing < 0, scaleX: player.scaleX, scaleY: player.scaleY });
    }
  }
  if (state.feel) drawPuffs(ctx, state.feel, cam);
  for (const b of state.bits || []) {
    ctx.globalAlpha = Math.max(0, b.life / b.max);
    box(ctx, b.color, b.x - cam.x, b.y - cam.y, b.size, b.size);
  }
  ctx.globalAlpha = 1;
}

export function drawHud(ctx, state) {
  for (let i = 0; i < state.player.maxHp; i++) {
    box(ctx, INK, 10 + i * 12, 10, 10, 10);
    box(ctx, i < state.player.hp ? "#ff5d73" : "#6b6872", 11 + i * 12, 11, 8, 8);
  }
}

/* ---------- The four coworkers ---------- */

const FACES = { presenter: "spark_emp1", junior: "spark_emp2_vest", elder: "spark_emp3_tweed", colleague: "spark_emp4_bob" };

export function drawCoworker(ctx, art, a, t) {
  const img = art.images?.[FACES[a.id]];
  if (!img) return;
  const beat = t * 15 + a.x * 0.02;
  let lift = 0;
  let turn = 0;
  let sx = 1;
  let sy = 1;
  if (a.pose === "walk") {
    lift = Math.abs(Math.sin(beat)) * 4;
    turn = Math.sin(beat) * 0.09;
  } else if (a.pose === "hop") {
    turn = 0.16;
    sy = 1.06;
  } else if (a.pose === "fall") {
    turn = Math.sin(t * 16) * 0.32;
    sy = 1.1;
    sx = 0.94;
  } else if (a.pose === "climb") {
    lift = Math.sin(t * 14) * 2;
    turn = Math.sin(t * 7) * 0.08;
  } else if (a.pose === "cheer") {
    lift = Math.abs(Math.sin(t * 9 + a.x)) * 9;
  } else if (a.pose === "squash") {
    sx = 1.24;
    sy = 0.5;
  } else sy = 1 + Math.sin(t * 4 + a.x) * 0.02;
  ctx.save();
  ctx.translate(Math.round(a.x), Math.round(a.y + 1 - lift));
  ctx.rotate(turn * a.face);
  ctx.scale(sx * a.face, sy);
  ctx.drawImage(img, -32, -63, 64, 64);
  ctx.restore();
}

export function drawFlash(ctx, art, room, frame) {
  const cam = FLASH_CAMERA;
  const { t } = frame;
  const level = {
    ...room,
    platforms: room.platforms.map((p) => (frame.limbs[p.id] ? { ...p, ...frame.limbs[p.id] } : p)),
  };
  const jolt = frame.breaks.some((b) => t >= b && t < b + 0.18) ? Math.sin(t * 90) * 2 : 0;
  ctx.save();
  ctx.translate(0, Math.round(jolt));
  drawBackdrop(ctx, level, cam);
  for (const p of level.platforms) drawPlatform(ctx, p, { level, elapsed: t }, cam, t, false);
  drawLadders(ctx, level, cam);
  for (const a of frame.actors) drawCoworker(ctx, art, { ...a, x: a.x - cam.x, y: a.y - cam.y }, t);
  ctx.restore();
  ctx.font = "bold 14px ui-monospace, Menlo, Consolas, monospace";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const w = Math.ceil(ctx.measureText(FLASH_LINE).width || 300) + 24;
  box(ctx, INK, 16, 318, w + 4, 30);
  box(ctx, PAPER, 18, 320, w, 26);
  ctx.fillStyle = INK;
  ctx.fillText(FLASH_LINE, 30, 334);
}

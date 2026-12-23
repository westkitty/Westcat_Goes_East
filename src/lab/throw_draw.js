/** Paints The Throw from the finished art: forest inside, treetops, gold sky, one enormous owl. */
import { drawCast } from "../game/cast.js";
import { BOUGH, boughU, boughY, FLIGHT, flightPoint, isHanging, landingSpot, TREE } from "./throw_sim.js";

const VW = 640;
const VH = 360;
const INK = "#1c1626";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);
const wrap = (v, m) => ((v % m) + m) % m;
const seeded = (n) => wrap(Math.sin(n * 127.1) * 43758.5453, 1);

/* ---------- Camera: close and still before the throw, far away at the top ---------- */

export function createEye(state) {
  const p = state.player;
  return { x: 330, y: p.y - 40, zoom: 1, shake: 0, clock: 0 };
}

export function stepEye(eye, state, dt, calm) {
  const p = state.player;
  const mid = p.x + p.w / 2;
  eye.clock += dt;
  eye.shake = Math.max(0, eye.shake - dt * 2.2);
  let x = 330 + (mid - 330) * 0.35;
  let y = p.y - 34;
  let zoom = 1;
  let speed = 5;
  if (state.phase === "bough") {
    const u = boughU(mid);
    x = mid + 40;
    y = p.y - 26 * u;
    zoom = 1 + u * 0.3;
    speed = 3;
  } else if (state.phase === "wind") {
    x = mid + 20;
    y = p.y;
    zoom = 1.55;
    speed = 8;
  } else if (state.phase === "fly") {
    const t = state.flight.t;
    x = mid + 40;
    y = p.y + clamp(p.vy, -500, 300) * 0.16;
    zoom = isHanging(state) ? 0.86 : t < 1.4 ? 0.62 : 0.74;
    speed = t < 0.3 ? 16 : 11;
  } else if (state.phase === "top") {
    x = mid - 6;
    y = p.y - 8;
    zoom = state.clock > 1.1 ? 1.75 : 1;
    speed = 2.4;
  }
  if (calm) zoom = 1 + (zoom - 1) * 0.3;
  const k = 1 - Math.exp(-dt * speed);
  eye.x += (x - eye.x) * k;
  eye.y += (y - eye.y) * (state.phase === "fly" ? 1 - Math.exp(-dt * 14) : k);
  eye.zoom += (zoom - eye.zoom) * (1 - Math.exp(-dt * (state.phase === "wind" ? 7 : state.phase === "fly" ? 3.2 : 2)));
  if (state.phase !== "fly") eye.y = Math.min(eye.y, 1030 - VH / 2 / eye.zoom);
}

/* ---------- Baked pieces ---------- */

const bakes = new Map();
function baked(key, w, h, paint) {
  if (!bakes.has(key)) {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    paint(c.getContext("2d"));
    bakes.set(key, c);
  }
  return bakes.get(key);
}

function tinted(img, key, scale, color, amount) {
  return baked(key, img.width * scale, img.height * scale, (g) => {
    g.imageSmoothingEnabled = scale !== 1;
    g.drawImage(img, 0, 0, img.width * scale, img.height * scale);
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = amount;
    g.fillStyle = color;
    g.fillRect(0, 0, 4000, 4000);
  });
}

/** A one-colour cut-out, doubled twice with its corners filled in, so it stays crisp when huge. */
function silhouette(img, key, color) {
  return baked(key, img.width * 4, img.height * 4, (g) => {
    let { width: w, height: h } = img;
    const src = document.createElement("canvas");
    src.width = w;
    src.height = h;
    const sg = src.getContext("2d");
    sg.drawImage(img, 0, 0);
    const px = sg.getImageData(0, 0, w, h).data;
    let on = new Uint8Array(w * h);
    for (let i = 0; i < on.length; i++) on[i] = px[i * 4 + 3] > 127 ? 1 : 0;
    for (let pass = 0; pass < 2; pass++) {
      const next = new Uint8Array(w * h * 4);
      const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : on[y * w + x]);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const c = at(x, y);
          const [up, left, right, down] = [at(x, y - 1), at(x - 1, y), at(x + 1, y), at(x, y + 1)];
          const o = y * 2 * w * 2 + x * 2;
          next[o] = left === up && left !== down && up !== right ? up : c;
          next[o + 1] = up === right && up !== left && right !== down ? right : c;
          next[o + w * 2] = down === left && down !== right && left !== up ? left : c;
          next[o + w * 2 + 1] = right === down && right !== up && down !== left ? down : c;
        }
      }
      on = next;
      w *= 2;
      h *= 2;
    }
    g.fillStyle = color;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!on[y * w + x]) continue;
        let end = x;
        while (end < w && on[y * w + end]) end++;
        g.fillRect(x, y, end - x, 1);
        x = end;
      }
    }
  });
}

function tileX(ctx, img, x, y, left, right) {
  const w = img.width;
  for (let n = Math.floor((left - x) / w); x + n * w < right; n++) {
    ctx.save();
    ctx.translate(Math.round(x + n * w), Math.round(y));
    if (n & 1) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }
}

/** A tall fir seen from above its shoulders: drooping tiers, light on the sunny side. */
const fir = (tones, seed, w = 220, h = 520) =>
  baked(`fir${tones[0]}${seed}${w}`, w, h, (g) => {
    const r = (c, x, y, bw, bh) => {
      g.fillStyle = c;
      g.fillRect(Math.round(x), Math.round(y), Math.round(bw), Math.round(bh));
    };
    r("#4a3024", w / 2 - 4, 40, 8, h);
    let y = 6;
    for (let tier = 0; y < h; tier++) {
      const reach = 7 + (y / h) ** 0.75 * (w / 2 - 12);
      const tall = 18 + tier * 2.2;
      for (let i = 0; i < tall; i += 3) {
        const spread = reach * (i / tall) ** 0.8;
        const ragged = seeded(seed + tier * 31 + i) * 7;
        r(tones[0], w / 2 - spread - ragged, y + i, spread * 2 + ragged * 2, 4);
        r(tones[1], w / 2 - spread * 0.4, y + i, spread * 1.35, 3);
        if (i < tall * 0.72) r(tones[2], w / 2 + spread * 0.2, y + i, spread * 0.62, 2);
      }
      for (let k = 0; k < 7; k++) {
        const s = seeded(seed + tier * 7 + k);
        r(tones[0], w / 2 + (s - 0.5) * 2 * reach, y + tall, 4, 4 + s * 7);
      }
      y += tall * 0.68;
    }
  });

/* ---------- Sky ---------- */

const SUN = { x: 418, y: 128 };

function drawSky(ctx, imgs, eye, state, height, calm) {
  const back = 1 + (eye.zoom - 1) * 0.12;
  const plate = imgs.spark_credits_dist;
  ctx.fillStyle = "#f2a65a";
  ctx.fillRect(0, 0, VW, VH);
  if (plate) {
    const s = 1.32 * back;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(plate, (VW - plate.width * s) / 2 - (eye.x - 700) * 0.018, -92 + height * 74, plate.width * s, plate.height * s);
  }
  const sx = SUN.x - (eye.x - 1100) * 0.02;
  const sy = SUN.y + height * 26;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.globalCompositeOperation = "soft-light";
  ctx.rotate(calm ? 0 : eye.clock * 0.03);
  ctx.fillStyle = "#fff3c4";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(620, -34 - (i % 3) * 16);
    ctx.lineTo(620, 34 + (i % 2) * 20);
    ctx.fill();
  }
  ctx.restore();
  for (const [r, c] of [[86, "#ffd37a"], [70, "#ffe39a"], [56, "#fff4cf"]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return { sx, sy };
}

function drawValley(ctx, imgs, eye, height, t, calm) {
  // Far below: the trestle, small as a comb, standing in the mist.
  const drop = (1 - height) * 210;
  const kinsol = imgs.spark_kinsol_mid;
  const drift = calm ? 0 : t * 5;
  const ridge = imgs.spark_trestle_mid;
  if (ridge) tileX(ctx, tinted(ridge, "ridge", 1, "#c9714c", 0.62), -(eye.x * 0.05), 206 + height * 44 - drop * 0.3, 0, VW);
  if (kinsol) {
    const small = tinted(kinsol, "kinsol", 0.6, "#a9563f", 0.36);
    ctx.drawImage(small, Math.round(210 - (eye.x - 1100) * 0.07), Math.round(238 + height * 34 - drop * 0.35));
  }
  const fog = imgs.spark_trestle_fog;
  if (!fog) return;
  tileX(ctx, tinted(fog, "fogA", 1, "#f7b483", 0.62), -(eye.x * 0.1) - drift, 196 + height * 52 - drop * 0.4, 0, VW);
  tileX(ctx, tinted(fog, "fogB", 1.3, "#ffd9a8", 0.5), -(eye.x * 0.17) - drift * 2, 228 + height * 64 - drop * 0.5, 0, VW);
}

/* ---------- The enormous thing with wings ---------- */

function drawOwl(ctx, imgs, state, sun, calm) {
  if (state.phase !== "fly" || !imgs.boss_owl) return 0;
  const t = state.flight.t;
  const u = (t - 2.16) / 0.84;
  if (u < 0 || u > 1) return 0;
  const owl = silhouette(imgs.boss_owl, "owl", "#2b1c3a");
  const beat = calm ? 0 : Math.sin(u * Math.PI * 5);
  const size = 128 * 4.4;
  const x = VW + size * 0.55 - u * (VW + size * 1.1);
  const y = sun.sy - 18 + Math.sin(u * Math.PI) * -22 + beat * 9;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(-1, 1 + beat * 0.16);
  const cell = beat > 0.2 ? 1 : 0;
  ctx.drawImage(owl, cell * 512, 0, 512, 512, -size / 2, -size / 2, size, size);
  ctx.restore();
  return Math.max(0, 1 - Math.abs(x - VW * 0.45) / 330);
}

/* ---------- The forest ---------- */

const FOREST_TOP = 96; // world height where the trunks end and the leaves begin

function drawInside(ctx, imgs, eye) {
  const toY = (wy) => VH / 2 + (wy - eye.y) * eye.zoom;
  const top = toY(FOREST_TOP);
  if (top > VH) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, Math.max(-20, top), VW, VH + 40);
  ctx.clip();
  ctx.fillStyle = "#1d4a4c";
  ctx.fillRect(0, 0, VW, VH);
  const layers = [["spark_cedar_far", 0.22, 1.5], ["spark_cedar_mid", 0.5, 1.5]];
  for (const [id, depth, scale] of layers) {
    const img = imgs[id];
    if (!img) continue;
    const big = tinted(img, `in${id}`, scale, "#a9d2c0", id === "spark_cedar_far" ? 0.12 : 0.3);
    const y0 = wrap(-(eye.y * depth), big.height);
    const gap = id === "spark_cedar_mid" ? 74 : 0;
    for (let y = y0 - big.height; y < VH; y += big.height) {
      const w = big.width + gap;
      for (let x = wrap(-(eye.x * depth), w) - w; x < VW; x += w) ctx.drawImage(big, Math.round(x), Math.round(y));
    }
  }
  const shafts = imgs.spark_cedar_sunshafts;
  if (shafts) {
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = clamp(1 - (eye.y - 200) / 900, 0.25, 0.85);
    ctx.drawImage(shafts, -40, -20, VW * 1.15, VH * 1.15);
  }
  ctx.restore();
}

const canopy = (img, key, scale, tint, amount) =>
  baked(key, img.width * scale, 320, (g) => {
    g.drawImage(tinted(img, `${key}t`, scale, tint, amount), 0, 0);
    // The undergrowth melts away, leaving only the tops of the trees.
    const fade = g.createLinearGradient(0, 190, 0, 320);
    fade.addColorStop(0, "rgba(0,0,0,0)");
    fade.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = fade;
    g.fillRect(0, 190, img.width * scale, 130);
  });

/** Two hazy rows of treetops behind everything. They fall away below on the way up. */
function drawTreetops(ctx, imgs, eye, row) {
  const img = imgs.spark_river_mid;
  if (!img) return;
  const [depth, lift, haze, scale] = [[0.42, -150, 0.5, 1.2], [0.68, -76, 0.28, 1.5]][row];
  const strip = tinted(img, `tops${row}`, scale, ["#e8925c", "#8a6a4c"][row], haze);
  const z = 1 + (eye.zoom - 1) * depth;
  const y = VH / 2 + (FOREST_TOP + lift - eye.y * depth - (1 - depth) * 60) * z;
  if (y > VH || y + strip.height * z < 0) return;
  ctx.save();
  ctx.translate(VW / 2, 0);
  ctx.scale(z, z);
  tileX(ctx, strip, -eye.x * depth, y / z, -VW / 2 / z, VW / 2 / z);
  ctx.restore();
}

/** The roof of the forest: one row behind the bough, one in front that Smudge bursts through. */
function drawRoof(ctx, imgs, eye, front) {
  const img = imgs.spark_river_mid;
  if (!img) return;
  const strip = front ? canopy(img, "roofF", 1.7, "#12302c", 0.42) : canopy(img, "roofB", 1.4, "#3f6b4a", 0.2);
  const half = VW / 2 / eye.zoom + 40;
  const y = FOREST_TOP - (front ? 40 : 130);
  ctx.save();
  ctx.translate(VW / 2, VH / 2);
  ctx.scale(eye.zoom, eye.zoom);
  ctx.translate(-eye.x, -eye.y);
  tileX(ctx, strip, front ? 230 : 0, y, eye.x - half, eye.x + half);
  ctx.restore();
}

/* ---------- Wood ---------- */

function drawTrunk(ctx, imgs, x, w, y0, y1) {
  const bark = imgs.spark_cedar_bark;
  ctx.fillStyle = "#3b241c";
  ctx.fillRect(x, y0, w, y1 - y0);
  if (bark) {
    for (let y = y0; y < y1; y += bark.height) {
      const h = Math.min(bark.height, y1 - y);
      for (let ox = 0, n = 0; ox < w; ox += bark.width, n++) {
        const bw = Math.min(bark.width, w - ox);
        ctx.drawImage(bark, 0, 0, bw, h, x + ox, y, bw, h);
      }
    }
  }
  const shade = ctx.createLinearGradient(x, 0, x + w, 0);
  shade.addColorStop(0, "rgba(10,6,20,0.62)");
  shade.addColorStop(0.32, "rgba(10,6,20,0.05)");
  shade.addColorStop(0.62, "rgba(255,214,150,0.12)");
  shade.addColorStop(1, "rgba(10,6,20,0.55)");
  ctx.fillStyle = shade;
  ctx.fillRect(x, y0, w, y1 - y0);
  ctx.fillStyle = INK;
  ctx.fillRect(x - 2, y0, 2, y1 - y0);
  ctx.fillRect(x + w, y0, 2, y1 - y0);
}

/** One living branch in 4px steps, thick at the trunk and thin at the tip, mossy on top. */
function drawBranch(ctx, imgs, x0, length, dir, topAt, thick, t, leafy = true) {
  const steps = Math.round(length / 4);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = Math.round(x0 + dir * u * length) - (dir < 0 ? 4 : 0);
      const y = Math.round(topAt(u));
      const h = Math.max(5, Math.round(thick * (1 - u * 0.72)));
      if (pass === 0) {
        ctx.fillStyle = INK;
        ctx.fillRect(x - 1, y - 2, 6, h + 4);
        continue;
      }
      ctx.fillStyle = "#6d4731";
      ctx.fillRect(x, y, 4, h);
      ctx.fillStyle = "#452b20";
      ctx.fillRect(x, y + h - Math.ceil(h * 0.4), 4, Math.ceil(h * 0.4));
      ctx.fillStyle = seeded(i + x0) > 0.24 ? "#8fae4c" : "#b98a5e";
      ctx.fillRect(x, y, 4, 3);
      if (seeded(i * 3 + x0) > 0.7) {
        ctx.fillStyle = "#5f7d36";
        ctx.fillRect(x, y + 3, 4, 2 + Math.round(seeded(i) * 5));
      }
    }
  }
  if (!leafy) return;
  const tuft = imgs.spark_cedar_debris;
  const moss = imgs.spark_cedar_props;
  if (moss && length > 110) ctx.drawImage(moss, Math.round(x0 + dir * length * 0.55) - 9, Math.round(topAt(0.55) + 6), 20, 46);
  if (!tuft) return;
  for (const u of [0.8, 0.98]) {
    const sway = Math.sin(t * 1.8 + x0 + u * 5) * 2;
    ctx.save();
    ctx.translate(Math.round(x0 + dir * u * length), Math.round(topAt(u) + 5 + sway));
    ctx.scale(dir, 1);
    ctx.drawImage(tuft, -24, -8, 48, 30);
    ctx.restore();
  }
}

/* ---------- Everything together ---------- */

function drawFish(ctx, imgs, x, y, t) {
  const img = imgs.spark_treat_sheet;
  if (!img) return;
  const fish = baked("fish", 70, 38, (g) => {
    const edge = tinted(img, "fishInk", 1, INK, 1);
    for (const [dx, dy] of [[1, 0], [5, 0], [1, 4], [5, 4], [3, 0], [3, 4], [1, 2], [5, 2]]) g.drawImage(edge, dx, dy);
    g.drawImage(tinted(img, "fishGold", 1, "#ffcf4a", 0.42), 3, 2);
  });
  const bob = Math.sin(t * 5 + x) * 2;
  ctx.drawImage(fish, Math.round(x - 35), Math.round(y - 19 + bob));
}

export function drawThrow(ctx, images, scene, alpha) {
  const { state, eye, mood, leaves, trail, calm } = scene;
  const { player: p, level } = state;
  const t = state.elapsed;
  const height = clamp((-eye.y - 40) / 1400, 0, 1);
  ctx.save();
  const shake = calm ? 0 : eye.shake * eye.shake * 9;
  if (shake) ctx.translate(Math.round(Math.sin(t * 71) * shake), Math.round(Math.cos(t * 83) * shake));

  let shadow = 0;
  if (eye.y < FOREST_TOP + VH) {
    const sun = drawSky(ctx, images, eye, state, height, calm);
    drawValley(ctx, images, eye, height, t, calm);
    shadow = drawOwl(ctx, images, state, sun, calm);
    drawTreetops(ctx, images, eye, 0);
    drawTreetops(ctx, images, eye, 1);
  }
  drawInside(ctx, images, eye);
  if (Math.abs(eye.y - FOREST_TOP) < 700) drawRoof(ctx, images, eye, false);

  // The world Smudge touches.
  ctx.save();
  ctx.translate(VW / 2, VH / 2);
  ctx.scale(eye.zoom, eye.zoom);
  ctx.translate(-eye.x, -eye.y);
  ctx.imageSmoothingEnabled = Math.abs(eye.zoom - 1) > 0.02 && eye.zoom < 1.2;

  if (eye.y > -500) {
    drawTrunk(ctx, images, 262, 118, FOREST_TOP - 60, 1004);
    ctx.fillStyle = "#22351f";
    ctx.fillRect(-600, 1000, 2400, 200);
    ctx.fillStyle = "#4d7b35";
    ctx.fillRect(-600, 1000, 2400, 6);
    ctx.fillStyle = "#86b04c";
    ctx.fillRect(-600, 1000, 2400, 2);
    const fern = images.spark_river_reeds;
    if (fern) for (const x of [-40, 190, 410, 560, 700]) ctx.drawImage(fern, x, 962, 44, 44);
    for (const q of level.platforms) {
      if (!q.limb) continue;
      const hit = q.spring && scene.sprung?.p === q ? Math.max(0, 1 - (t - scene.sprung.t) / 0.5) : 0;
      const kick = Math.sin(hit * Math.PI * 3) * hit * 14;
      const right = q.x + q.w / 2 > 321;
      const root = right ? q.x - 6 : q.x + q.w + 6;
      const natural = q.spring ? 9 : 0; // the springy ones already droop
      drawBranch(ctx, images, root, q.w + 6, right ? 1 : -1, (u) => q.y + u * u * (natural + kick), q.crown ? 20 : 17, t, !q.crown);
      if (q.spring) {
        ctx.fillStyle = "#ffe08a";
        for (let i = 0; i < 3; i++) {
          const x = q.x + q.w / 2 + (i - 1) * 16;
          const y = q.y - 12 - (Math.floor(t * 4 + i) % 3) * 2;
          ctx.fillRect(x - 3, y + 2, 6, 2);
          ctx.fillRect(x - 1, y, 2, 2);
        }
      }
    }
    drawBranch(ctx, images, BOUGH.x - 4, BOUGH.length, 1, (u) => boughY(u, state.bend), 22, t);
  }

  if (state.flight) {
    const spot = landingSpot(state.flight);
    if (Math.abs(spot.y - eye.y) < 900) {
      for (const [dx, dy, s] of [[-330, 210, 3], [270, 170, 5], [-150, 330, 8], [430, 300, 13]]) ctx.drawImage(fir(["#1d3b34", "#2a5344", "#58793f"], s), spot.x + dx - 110, spot.y + dy);
      ctx.drawImage(fir(["#16302b", "#24503f", "#8fa848"], 1, 260, 700), spot.x + 34 - 130, spot.y - 118);
      drawBranch(ctx, images, spot.x + 40, 96, -1, (u) => spot.y + u * state.topDip * 1.2, 14, t);
    }
    for (const c of state.fish) {
      if (c.got) continue;
      const at = flightPoint({ ...state.flight, steer: c.side }, c.at);
      if (Math.abs(at.y - eye.y) < 420) drawFish(ctx, images, at.x, at.y - 15, t);
    }
  }

  // Wind lines and leaves
  for (const s of trail) {
    ctx.globalAlpha = clamp(s.life / s.max, 0, 1) * 0.8;
    ctx.fillStyle = "#fff6dc";
    ctx.fillRect(s.x, s.y, 2, s.len);
  }
  ctx.globalAlpha = 1;
  for (const l of leaves) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.spin);
    ctx.globalAlpha = clamp(l.life, 0, 1);
    ctx.fillStyle = l.color;
    ctx.fillRect(-l.size, -l.size / 2, l.size * 2, l.size);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Smudge
  const mid = p.prevX + (p.x - p.prevX) * alpha + p.w / 2;
  const feet = p.prevY + (p.y - p.prevY) * alpha + p.h;
  const flying = state.phase === "fly";
  let pose = { clip: mood.clip, t: mood.t, cell: mood.cell, rotation: 0 };
  if (state.phase === "wind") pose = { clip: "crouch", t: 1, cell: 3, rotation: 0.12 };
  if (flying) {
    const up = clamp(-p.vy / 1300, 0, 1);
    const down = clamp((p.vy - 60) / 500, 0, 1);
    pose = isHanging(state)
      ? { clip: "pounce", t: 0, cell: 3, rotation: -0.12 + Math.sin(state.clock * 1.4) * 0.06 }
      : p.vy < 0
        ? { clip: "jump", t: 0, cell: 1, rotation: -0.2 - up * 0.75 }
        : { clip: "fall", t: 0, cell: down > 0.6 ? 3 : 2, rotation: down * 0.25 };
  }
  if (state.phase === "top") {
    const c = state.clock;
    pose = c < 0.3 ? { clip: "land", t: c } : c < 1.5 ? { clip: "idle", t: c } : c < 3.1 ? { clip: "sit", t: c - 1.5 } : { clip: "idle_groom", t: (c - 3.1) % 2.1 };
    pose.rotation = 0;
  }
  const stretch = flying ? clamp(Math.abs(p.vy) / 1300, 0, 1) * 0.22 : 0;
  if (flying && isHanging(state)) {
    // Only Smudge sees who else is up here.
    const e = smooth(clamp((state.flight.t - 2.2) / 0.16, 0, 1)) * smooth(clamp((3.0 - state.flight.t) / 0.14, 0, 1));
    drawCast(ctx, "timbit", "victory", (state.flight.t - 2.2) * 2.4, mid - 58, feet - 26 + Math.sin(state.clock * 2) * 5, { alpha: e });
  }
  drawCast(ctx, "smudge", pose.clip, pose.t, mid, feet, { cell: pose.cell, flip: p.facing < 0, rotation: pose.rotation, scaleX: p.scaleX * (1 - stretch * 0.4), scaleY: p.scaleY * (1 + stretch * 0.4) });
  ctx.restore();

  ctx.imageSmoothingEnabled = false;
  if (flying && state.flight.t < 1.2) drawRoof(ctx, images, eye, true);
  if (shadow > 0) {
    ctx.fillStyle = `rgba(24, 12, 44, ${(shadow * 0.26).toFixed(2)})`;
    ctx.fillRect(0, 0, VW, VH);
  }
  // Bursting out of the leaves into the light
  if (flying && !calm) {
    const burst = clamp(1 - Math.abs(state.flight.t - 0.42) / 0.24, 0, 1);
    if (burst > 0) {
      ctx.fillStyle = `rgba(255, 244, 208, ${(burst * 0.55).toFixed(2)})`;
      ctx.fillRect(0, 0, VW, VH);
    }
  }
  ctx.restore();
}

export const THROW_END = 6.2; // seconds at the top before the menu returns
export { FLIGHT, TREE };

/**
 * One long day. Breakfast in the office, noon in Duncan, the storm on the mountain, night at
 * the Bay. Every place starts in one light and leaves in another; clouds cross the ground, and
 * lamps come on by themselves when it is late enough. Looks only.
 */
import { box, hash } from "./pieces.js";
import { cellSize, drawSheet, picture } from "./sheets.js";
import { sway } from "./sway.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (u) => u * u * (3 - 2 * u);

/** The colour of the air: [colour, how much] at the left of the section, then at the right. */
const AIR = {
  office1: ["#7fb0ee", 0.34, "#cfe0f0", 0.16], office2: ["#fff0cf", 0.1, "#ffe0a0", 0.22], office3: ["#ffe0a0", 0.2, "#ffc873", 0.36],
  duncan1: ["#fff3c0", 0.3, "#ffe7a8", 0.2], duncan2: ["#ffe7a8", 0.18, "#c4ccd6", 0.14], duncan3: ["#c4ccd6", 0.14, "#7f94b8", 0.3], duncan4: ["#7f94b8", 0.3, "#6f7fb0", 0.36],
  duncan5: ["#6f7fb0", 0.36, "#56649a", 0.44], duncan6: ["#56649a", 0.46, "#8fb0a8", 0.34],
  river1: ["#fff6c4", 0.28, "#dff2b8", 0.2], river2: ["#dff2b8", 0.16, "#a8dcc0", 0.22], river3: ["#a8dcc0", 0.22, "#8accc8", 0.28], river4: ["#8accc8", 0.28, "#5fa0b4", 0.36], river5: ["#5fa0b4", 0.36, "#4d84a4", 0.4], river6: ["#4d84a4", 0.42, "#d8c490", 0.3],
  trees1: ["#c8f0a0", 0.3, "#e0f0a0", 0.26], trees2: ["#e0f0a0", 0.26, "#f0e08a", 0.32], trees3: ["#f0e08a", 0.32, "#f0c060", 0.36], trees4: ["#f0b850", 0.38, "#e88c34", 0.48], trees5: ["#e88c34", 0.46, "#d8702c", 0.46],
  trestle1: ["#cfe4ff", 0.22, "#c4d4ee", 0.24], trestle2: ["#c4d4ee", 0.24, "#a8b8e0", 0.3], trestle3: ["#a8b8e0", 0.3, "#a094d0", 0.36], trestle4: ["#a094d0", 0.38, "#9080b8", 0.44], trestle5: ["#e0b0b8", 0.36, "#f0b890", 0.4],
  owl1: ["#fff4b0", 0.3, "#f0a860", 0.4], owl2: ["#8088c0", 0.36, "#4c4c98", 0.46], owl3: ["#ffb050", 0.34, "#f07a5a", 0.46],
};
/** Another sky, over the one that belongs to the place: [picture, how much at the left, at the right, where it starts to turn, where it has]. */
const SKIES = {
  duncan1: ["ss_sky_2", 1, 0.6], duncan2: ["ss_sky_2", 0.5, 0, 0, 0.3], duncan5: ["ss_sky_4", 0, 1], duncan6: ["ss_sky_4", 1, 1],
  owl2: ["ss_sky_5", 0, 1],
};
/** Real clouds of our own: [row of the sheet, how many, how high up they reach]. */
const CLOUDS = { duncan1: null, marsh: [0, 4, 62], tzouhalem: [3, 3, 70], trestle: [6, 4, 92], bluff: [9, 4, 84], estuary: [9, 4, 70], river: [9, 4, 70] };
/** Where a cloud's shadow would show. Not indoors, not under trees, not when it is all cloud. */
const SHADOWS = { station: 0.2, marsh: 0.2, river: 0.16, tzouhalem: 0.22, trestle: 0.12, bluff: 0.14, estuary: 0.12 };

export const airAt = (key, u) => {
  const a = AIR[key];
  if (!a) return null;
  const hex = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  const mix = [0, 1, 2].map((i) => Math.round(hex(a[0], i) + (hex(a[2], i) - hex(a[0], i)) * u));
  return { rgb: mix.join(", "), much: a[1] + (a[3] - a[1]) * u };
};
const along = (level, x) => clamp(x / Math.max(1, level.width));

/** Behind the hills and in front of the sky. Called from the middle of the painted scene. */
export function drawSkies(ctx, level, scene, cam, t, vw, vh, calm) {
  const over = SKIES[level.key];
  const img = over && picture(over[0]);
  if (img) {
    // It turns over in the middle of the section rather than being half of each all the way along.
    const [, , , from = 0.3, to = 0.7] = over;
    const u = smooth(clamp((along(level, cam.x + 320) - from) / (to - from)));
    const k = over[1] + (over[2] - over[1]) * u;
    if (k > 0.01) {
      ctx.save();
      ctx.globalAlpha *= k;
      const w = Math.round(img.width * (vh / img.height));
      const shift = cam.x * 0.06 + (calm ? 0 : t * 3);
      for (let n = Math.floor(shift / w); n * w - shift < vw; n++) {
        ctx.save();
        ctx.translate(Math.round(n * w - shift) + (n % 2 ? w : 0), 0);
        if (n % 2) ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, w, vh);
        ctx.restore();
      }
      ctx.restore();
    }
  }
  const c = CLOUDS[scene];
  if (!c) return;
  const [row, count, reach] = c;
  const span = vw + 320;
  for (let i = 0; i < count; i++) {
    const far = 0.5 + hash(i + 3) * 0.5;
    const x = ((((hash(i) * span + (calm ? 0 : t * 5 * far) - cam.x * 0.09 * far) % span) + span) % span) - 120;
    drawSheet(ctx, "ss_clouds", row + (i % 3), x, 26 + hash(i + 9) * reach - Math.max(0, cam.y) * 0.04 + 10, { flip: i % 2 === 1, alpha: 0.9 });
  }
}

/** The hour, over the painting and behind everybody. */
export function drawAir(ctx, level, cam, vw, vh) {
  const air = airAt(level.key, along(level, cam.x + 320));
  if (!air) return;
  // Down a hole in the road it is dark at any hour.
  if (level.levelId === "downtown") vh = Math.max(0, Math.min(vh, level.ground - cam.y));
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = `rgba(${air.rgb}, ${(air.much * 1.7).toFixed(3)})`;
  ctx.fillRect(0, 0, vw, vh);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = `rgba(${air.rgb}, ${(air.much * 0.26).toFixed(3)})`;
  ctx.fillRect(0, 0, vw, vh);
  ctx.restore();
}

let shade = null;
/** A cloud going over: long, low and slow, across the ground and whoever is on it. */
export function drawCloudShadows(ctx, level, scene, cam, t, vw, vh, calm) {
  const much = SHADOWS[scene];
  if (!much) return;
  if (!shade) {
    shade = document.createElement("canvas");
    shade.width = 420;
    shade.height = 96;
    const g = shade.getContext("2d");
    const f = g.createLinearGradient(0, 0, 420, 0);
    for (const [at, a] of [[0, 0], [0.22, 0.8], [0.42, 1], [0.6, 0.7], [0.76, 0.95], [1, 0]]) f.addColorStop(at, `rgba(26, 36, 66, ${a})`);
    g.fillStyle = f;
    g.fillRect(0, 0, 420, 96);
    // They lie on the land. A shadow on the sky is only a stripe.
    g.globalCompositeOperation = "destination-in";
    const down = g.createLinearGradient(0, 0, 0, 96);
    for (const [at, a] of [[0, 0], [0.42, 0], [0.72, 0.75], [1, 1]]) down.addColorStop(at, `rgba(0, 0, 0, ${a})`);
    g.fillStyle = down;
    g.fillRect(0, 0, 420, 96);
  }
  ctx.save();
  ctx.globalAlpha = much;
  const every = 1150;
  const shift = cam.x - (calm ? 0 : t * 22);
  for (let i = Math.floor(shift / every) - 1; i * every - shift < vw; i++) {
    const w = 360 + hash(i + 50) * 300;
    ctx.drawImage(shade, Math.round(i * every + hash(i) * 500 - shift), 0, w, vh);
  }
  ctx.restore();
}

/* ---------- Lamps ---------- */
/** [first lamp, how far apart, what sort]. They wait until he is nearly there. */
const LAMPS = {
  duncan3: [900, 620, "post"], duncan4: [420, 640, "post"], duncan5: [300, 640, "post"], duncan6: [180, 420, "post"],
  trestle3: [420, 640, "lantern"], trestle4: [300, 560, "lantern"], trestle5: [160, 420, "lantern"], bay: [330, 640, "post"],
};
export function lampsOf(level) {
  const l = LAMPS[level.key];
  if (!l) return [];
  const out = [];
  for (let x = l[0]; x < level.width - 80; x += l[1]) {
    const tops = level.platforms.filter((p) => !p.kind && !p.push && !p.glide && !p.brittle && !p.spring && p.w > 150 && x > p.x + 30 && x < p.x + p.w - 30 && !["bench", "canopy", "awning"].includes(p.look));
    if (!tops.length) continue;
    // On the trestle they hang along the deck; in the street they stand on the ground.
    const y = l[2] === "lantern" ? Math.min(...tops.map((p) => p.y)) : Math.max(...tops.map((p) => p.y));
    if (level.signs?.some((s) => Math.abs(s.x - x) < 30) || level.checkpoints?.some((c) => Math.abs(c.x - x) < 40)) continue;
    out.push({ x, y, sort: l[2], on: 0 });
  }
  return out;
}
export function stepLamps(state, dt, sfx) {
  const lamps = (state.lamps ??= lampsOf(state.level));
  for (const l of lamps) {
    const was = l.on;
    if (!l.lit && state.player.x > l.x - 190 && Math.abs(state.player.y - l.y) < 260) l.lit = true, l.on = 0.01, sfx.clink?.(3);
    if (l.lit) l.on = Math.min(1, l.on + dt * 1.6);
    if (was < 1 && l.on === 1) l.warm = true;
  }
}
const glows = new Map();
export function glow(ctx, x, y, r, rgb, much) {
  const key = `${r}|${rgb}`;
  if (!glows.has(key)) {
    const c = document.createElement("canvas");
    c.width = c.height = r * 2;
    const g = c.getContext("2d");
    const f = g.createRadialGradient(r, r, 0, r, r, r);
    f.addColorStop(0, `rgba(${rgb}, 1)`);
    f.addColorStop(0.35, `rgba(${rgb}, 0.42)`);
    f.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = f;
    g.fillRect(0, 0, r * 2, r * 2);
    glows.set(key, c);
  }
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = clamp(much);
  ctx.drawImage(glows.get(key), Math.round(x - r), Math.round(y - r));
  ctx.restore();
}
export function drawStreetLamps(ctx, state, cam, vw) {
  for (const l of state.lamps || []) {
    const x = l.x - cam.x;
    if (x < -130 || x > vw + 130) continue;
    const y = l.y - cam.y;
    const on = smooth(l.on);
    if (l.sort === "lantern") {
      const swing = sway(l.x * 0.006) * 0.12;
      box(ctx, "#1c1626", x - 2, y - 46, 4, 46);
      box(ctx, "#7a5a3e", x - 1, y - 45, 2, 45);
      box(ctx, "#1c1626", x - 2, y - 48, 16, 4);
      drawSheet(ctx, "ss_details_town_office", 28, x + 12, y - 45 + cellSize("ss_details_town_office").h, { rotation: 0, scaleX: 1 });
      if (on) glow(ctx, x + 12 + swing * 12, y - 30, 56, "255, 120, 70", 0.42 * on);
      continue;
    }
    box(ctx, "#17141d", x - 3, y - 96, 6, 96);
    box(ctx, "#3d5a5a", x - 1, y - 95, 2, 95);
    box(ctx, "#17141d", x - 6, y - 8, 12, 8);
    box(ctx, "#2c4444", x - 5, y - 7, 10, 6);
    box(ctx, "#17141d", x - 8, y - 114, 16, 19);
    box(ctx, on ? "#fff0b4" : "#5a6a72", x - 6, y - 111, 12, 13);
    box(ctx, on > 0.5 ? "#ffd65a" : "#48565e", x - 6, y - 103, 12, 5);
    box(ctx, "#17141d", x - 1, y - 112, 2, 16);
    box(ctx, "#17141d", x - 10, y - 116, 20, 4);
    if (on) {
      glow(ctx, x, y - 104, 90, "255, 206, 110", 0.42 * on);
      glow(ctx, x, y - 6, 56, "255, 190, 90", 0.16 * on);
    }
  }
}

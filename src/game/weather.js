/**
 * Weather that has been coming for a while. Duncan starts dry and ends soaked; the storm over
 * the Owl rolls in from the end of the first mountain. Looks and sounds only: nothing here
 * pushes, wets or hides anything that matters.
 */
import { roomAt } from "./score.js";

/** rain and dark at the left edge of a section, then at the right. */
const SKY = {
  duncan2: [0, 0.14, 0, 0.1], duncan3: [0.12, 0.3, 0.1, 0.2], duncan4: [0.3, 0.48, 0.2, 0.3], duncan5: [0.45, 0.72, 0.28, 0.4], duncan6: [0.75, 1, 0.42, 0.5],
  owl1: [0, 0.18, 0, 0.5], owl2: [0.35, 1, 0.35, 0.6],
};
const INDOORS = new Set(["Through the café", "The bookshop"]);
const mix = (a, b, u) => a + (b - a) * u;

export function weatherAt(level, x) {
  const sky = SKY[level.key];
  if (!sky) return { rain: 0, dark: 0 };
  const u = Math.max(0, Math.min(1, x / level.width));
  // The first mountain is fair until most of the way along it.
  const late = level.key === "owl1" ? Math.max(0, (u - 0.6) / 0.4) : u;
  const inside = INDOORS.has(roomAt(level, x));
  return { rain: inside ? 0 : mix(sky[0], sky[1], late), dark: mix(sky[2], sky[3], late), inside };
}

/** Thunder: one slow brightening of the sky, never a flicker, then the noise a moment later. */
export function stepWeather(state, dt, audio) {
  const w = (state.weather ??= { rain: 0, dark: 0, next: 7, flash: 0, n: 0 });
  const want = weatherAt(state.level, state.player.x + 14);
  if (!w.started) Object.assign(w, want, { started: true });
  w.rain += (want.rain - w.rain) * Math.min(1, dt * 1.6);
  w.dark += (want.dark - w.dark) * Math.min(1, dt * 0.8);
  audio.setRain?.(w.rain);
  w.flash = Math.max(0, w.flash - dt / 1.1);
  if (!state.level.key?.startsWith("owl") || w.dark < 0.3) return;
  w.next -= dt;
  if (w.next > 0) return;
  w.n += 1;
  w.next = 9 + ((w.n * 37) % 8);
  w.flash = 1;
  w.near = Math.min(1, w.dark * 1.3);
  w.rumble = 0.5 + (1 - w.near) * 1.6;
  audio.sfx.thunder(w.near, w.rumble);
}

/** Behind the cast: the sky going over. */
export function drawGloom(ctx, w, vw, vh, calm) {
  if (!w) return;
  if (w.dark > 0.02) {
    ctx.fillStyle = `rgba(38, 48, 78, ${(w.dark * 0.42).toFixed(3)})`;
    ctx.fillRect(0, 0, vw, vh);
  }
  if (w.flash > 0 && !calm) {
    const up = Math.sin(Math.min(1, (1 - w.flash) * 1.4) * Math.PI);
    if (up > 0) {
      ctx.fillStyle = `rgba(206, 222, 255, ${(up * 0.17 * w.near).toFixed(3)})`;
      ctx.fillRect(0, 0, vw, vh);
    }
  }
}

const wrap = (v, m) => ((v % m) + m) % m;
/** In front: three depths of drops, and the small crowns where they land. */
export function drawRain(ctx, w, level, cam, t, vw, vh, { calm = false, low = false } = {}) {
  if (!w || w.rain < 0.03) return;
  const n = Math.round(w.rain * (low ? 40 : calm ? 60 : 210));
  for (let depth = 0; depth < 3; depth++) {
    const [speed, long, alpha, par] = [[430, 8, 0.32, 0.5], [600, 14, 0.5, 0.8], [820, 24, 0.46, 1.25]][depth];
    ctx.strokeStyle = `rgba(214, 230, 246, ${alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const slant = 2 + w.rain * 5;
    for (let i = depth; i < n; i += 3) {
      const x = wrap(i * 97.3 - t * speed * (slant / 14) - cam.x * par, vw + 40) - 20;
      const y = wrap(i * 61.7 + t * (calm ? speed * 0.4 : speed) - cam.y * par, vh + 30) - 20;
      ctx.moveTo(x, y);
      ctx.lineTo(x - (slant * long) / 14, y + long);
    }
    ctx.stroke();
  }
  if (low || calm) return;
  ctx.fillStyle = "rgba(226, 240, 252, 0.7)";
  for (const p of level.platforms) {
    if (p.hidden || p.x - cam.x > vw || p.x + p.w < cam.x || p.y < cam.y || p.y - cam.y > vh) continue;
    const hits = Math.min(16, Math.ceil((p.w / 44) * w.rain));
    for (let i = 0; i < hits; i++) {
      const beat = t * 2.3 + i * 0.37 + p.x * 0.01;
      const u = beat % 1;
      if (u > 0.3) continue;
      const at = wrap(Math.floor(beat) * 71 + i * 53, p.w - 4);
      const x = Math.round(p.x + at - cam.x);
      const y = Math.round(p.y - cam.y);
      const out = Math.round(u * 12);
      ctx.fillRect(x - out, y - 2 - Math.round(Math.sin(u * 10) * 2), 1, 1);
      ctx.fillRect(x + out, y - 2 - Math.round(Math.sin(u * 10) * 2), 1, 1);
      if (u < 0.12) ctx.fillRect(x - 1, y - 1, 3, 1);
    }
  }
}

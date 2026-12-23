/**
 * The top of Mount Prevost. The storm goes dark, our own Owl comes over the ridge, and one beat of
 * its wings takes Smudge off the mountain. The film of Timbit catching him follows on from the dark.
 * Nothing here can be failed.
 */
import { drawCast } from "./cast.js";
import { drawSheet } from "./sheets.js";

export const GUST_SECONDS = 3.3;
const BEAT = 1.35; // when the wings come down
const INK = "#0b1020";
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (u) => u * u * (3 - 2 * u);

export const createGust = () => ({ t: 0 });

export function stepGust(g, dt, audio, rumble) {
  const before = g.t;
  g.t += dt;
  const at = (s) => before < s && g.t >= s;
  if (at(0.05)) audio.sfx.thunder(0.5);
  if (at(0.7)) audio.sfx.whoosh(0.6);
  if (at(BEAT)) {
    audio.sfx.gust();
    audio.sfx.thunder(1);
    rumble("enormous");
  }
  if (at(BEAT + 0.25)) audio.sfx.yowl();
  return g.t >= GUST_SECONDS;
}

/** Where Smudge is on the screen, `x, y` being his feet when it began. */
function thrown(g, x, y) {
  const u = Math.max(0, g.t - BEAT - 0.08);
  const way = x > 300 ? -1 : 1; // across the picture, never straight out of it
  return { x: x + way * (u * 255 + u * u * 40), y: y - u * 250 + u * u * 96, turn: way * u * 4.6, up: u > 0, big: 1 + u * 0.55, way };
}

export function drawGust(ctx, g, cat, calm) {
  const { t } = g;
  const dark = smooth(clamp(t / 1.1)) * 0.62;
  ctx.fillStyle = `rgba(11, 16, 32, ${dark.toFixed(3)})`;
  ctx.fillRect(0, 0, 640, 360);
  // It comes up from behind the ridge, wings wide, and stops there.
  const rise = smooth(clamp((t - 0.35) / 0.8));
  const way = cat.x > 300 ? -1 : 1;
  const ox = 320 - way * 125 + (calm ? 0 : Math.sin(t * 2) * 6);
  const oy = 420 - rise * 175;
  const cell = t < BEAT - 0.18 ? 11 : t < BEAT ? 0 : t < BEAT + 0.12 ? 2 : t < BEAT + 0.34 ? 4 : 11;
  drawSheet(ctx, "ss_owl_flight", cell, ox, oy, { scale: 1.9, air: true, flip: way > 0 });
  // The wind it makes.
  if (t > BEAT) {
    const u = t - BEAT;
    for (let i = 0; i < (calm ? 14 : 46); i++) {
      const y = 40 + ((i * 53) % 270);
      const along = (i * 97 + u * (900 + (i % 5) * 140)) % 900;
      const x = way > 0 ? along - 130 : 770 - along;
      ctx.fillStyle = `rgba(224, 244, 255, ${(0.55 * clamp(1.6 - u)).toFixed(2)})`;
      ctx.fillRect(Math.round(x), y, 50 + (i % 4) * 26, 1 + (i % 3 === 0));
    }
  }
  const at = thrown(g, cat.x, cat.y);
  drawCast(ctx, "smudge", at.up ? "fall" : t > 0.8 ? "look_up" : "stare", at.up ? 0 : t, at.x, at.y, { cell: at.up ? 0 : undefined, rotation: calm ? 0 : at.turn, flip: at.way < 0, scaleX: at.up ? at.big : 1, scaleY: at.up ? at.big : 1, skin: cat.skin });
  const out = smooth(clamp((t - GUST_SECONDS + 0.75) / 0.7));
  if (out > 0) {
    ctx.fillStyle = INK;
    ctx.globalAlpha = out;
    ctx.fillRect(0, 0, 640, 360);
    ctx.globalAlpha = 1;
  }
}

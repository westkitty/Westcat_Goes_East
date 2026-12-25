/**
 * His heated yarn bed. One ball from every place, a throne out of one of his own dreams, and it is
 * warm all the way through. It stands past the whale and waits. Hold still in it and he is gone.
 */
import { addFx } from "./effects.js";
import { drawSheet, picture } from "./sheets.js";
import { BED_X, YARNS } from "./yarn.js";

const BED = { w: 202, h: 143, seat: 46 };
const GROW = 0.7;
const label = (n) => (n ? `HEATED YARN BED. For Smudge. ${n} of ${YARNS} balls of yarn so far.` : `HEATED YARN BED. For Smudge. Needs ${YARNS} balls of yarn.`);

export function createBed(level, yarns) {
  if (level.key !== "bay") return null;
  const bed = { x: BED_X, y: level.ground, yarns, t: null, warm: 0, puff: 0 };
  if (yarns >= YARNS) make(level, bed, 9);
  else level.signs.push((bed.sign = { x: BED_X, y: level.ground - 16, text: label(yarns) }));
  return bed;
}

function make(level, bed, t) {
  bed.t = t;
  if (bed.sign) level.signs = level.signs.filter((s) => s !== bed.sign);
  level.platforms.push((bed.seat = { id: "yarn_bed", x: bed.x - 40, y: bed.y - BED.seat, w: 80, h: 8, oneWay: true, look: "yarnbed" }));
}

export const inBed = (state) => Boolean(state.bed?.seat && state.player.onGround && state.player.standingPlatform === state.bed.seat);

export function stepBed(state, dt, { sfx, rumble, say, yarns }) {
  const b = state.bed;
  if (!b) return;
  if (b.t === null) {
    if (yarns === b.yarns) return;
    b.yarns = yarns;
    b.sign.text = label(yarns);
    if (yarns < YARNS) return;
    // That was the last of it.
    make(state.level, b, 0);
    for (let i = 0; i < 7; i++) addFx(state, "star", b.x + (i - 3) * 24, b.y - 40 - (i % 3) * 22, { wait: i * 0.07 });
    for (const s of [-1, 1]) addFx(state, "roll", b.x + s * 60, b.y, { flip: s < 0 });
    sfx.powerup();
    rumble("spring");
    state.popups.push({ text: "HIS HEATED YARN BED!", x: b.x, y: b.y - 152, vy: -8, life: 3.4, maxLife: 3.4, color: "#ffd447" });
  }
  b.t += dt;
  const on = inBed(state);
  b.warm += ((on ? 1 : 0) - b.warm) * Math.min(1, dt * 1.6);
  if ((b.puff -= dt) <= 0) {
    // It is on. It is always on.
    b.puff = 0.9;
    b.n = (b.n || 0) + 1;
    addFx(state, "steam", b.x + [-40, 30, -16, 46][b.n % 4], b.y - [66, 72, 80, 62][b.n % 4], { vy: -14, alpha: 0.6, scale: 0.7 });
  }
  b.lying = on && Math.abs(state.player.vx) < 8 ? (b.lying || 0) + dt : 0;
  if (!on) return;
  // Nobody has ever lasted long in it.
  if (state.feel.still > 0.4) state.feel.still += dt * 2.5;
  const p = state.player;
  if (state.feel.still > 7 && p.hp < p.maxHp) p.hp = p.maxHp;
  if (!b.told && !(state.companionCueTimer > 0)) {
    b.told = true;
    state.companionCueTimer = 5;
    say({ who: "smudge", speaker: "Smudge, thinking", line: "(It's HEATED. It's heated all the way through. I live here now.)" });
  }
}

/**
 * What he does in it: kneads, turns round once, lies down, curls up, and in the end rolls over.
 * Nothing if he is up to something else, or wearing something, which was only painted on his own coat.
 */
export function bedPose(state) {
  const b = state.bed;
  if (!(b?.lying > 0.35) || state.feel?.card) return null;
  const skin = state.settings?.skin;
  if ((skin && skin !== "classic") || Number.isFinite(state.antics?.hat) || state.carrying) return null;
  let t = b.lying - 0.35;
  if (state.settings?.reducedMotion) return t < 2 ? 13 : 16;
  if (t < 4.8) return Math.floor(t / 0.3) % 8;
  if ((t -= 4.8) < 1.2) return 8 + Math.floor(t / 0.3);
  if ((t -= 1.2) < 2) return 12 + Math.floor(t / 0.5);
  if ((t -= 2) < 14) return 16 + [0, 1, 2, 3, 2, 1][Math.floor(t / 0.55) % 6];
  if ((t -= 14) < 1) return 20 + Math.floor(t / 0.5);
  return 22 + (Math.floor(t / 1.1) % 2);
}

/** Warmth, on the boards and on him: a soft light that breathes. */
function glow(ctx, x, y, r, much) {
  const g = ctx.createRadialGradient(x, y, 6, x, y, r);
  g.addColorStop(0, `rgba(255, 176, 84, ${much})`);
  g.addColorStop(1, "rgba(255, 140, 60, 0)");
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function paint(ctx, id, b, cam) {
  const img = picture(id);
  if (!img) return;
  const u = Math.min(1, b.t / GROW);
  const k = u < 1 ? 1 + Math.sin(u * Math.PI * 1.5) * 0.16 - (1 - u) * 0.7 : 1; // up, a little too far, and settled
  const w = Math.round(BED.w * k);
  const h = Math.round(BED.h * k);
  ctx.drawImage(img, Math.round(b.x - cam.x - w / 2), Math.round(b.y - cam.y + 2 - h), w, h);
}

const seen = (b, cam) => b.x - cam.x > -200 && b.x - cam.x < 1100;
/** Is he up on it, or only going by in front? */
const above = (state) => {
  const { player: p, bed: b } = state;
  return Boolean(b.seat) && p.y + p.h <= b.seat.y + 3 && Math.abs(p.x + p.w / 2 - b.x) < 62;
};

export function drawBed(ctx, state, cam, t) {
  const b = state.bed;
  if (!b || !seen(b, cam)) return;
  if (b.t === null) {
    // What there is of it so far.
    for (let i = 0; i < b.yarns; i++) drawSheet(ctx, "ss_yarn", i % 4, b.x - cam.x + 34 + (i % 4) * 21 + (i > 3 ? 10 : 0), b.y - cam.y + 1 - (i > 3 ? 17 : 0), {});
    return;
  }
  const breathe = state.settings?.reducedMotion ? 0.5 : 0.5 + Math.sin(t * 1.4) * 0.5;
  glow(ctx, b.x - cam.x, b.y - cam.y - 54, 150, 0.2 + breathe * 0.08 + b.warm * 0.14);
  paint(ctx, "ss_yarn_bed", b, cam);
  if (!above(state)) paint(ctx, "ss_yarn_bed_front", b, cam);
}

/** The near side of it comes up over his paws. */
export function drawBedFront(ctx, state, cam) {
  const b = state.bed;
  if (!b || b.t === null || !seen(b, cam) || !above(state)) return;
  paint(ctx, "ss_yarn_bed_front", b, cam);
  glow(ctx, b.x - cam.x, b.y - cam.y - 50, 60, b.warm * 0.16);
}

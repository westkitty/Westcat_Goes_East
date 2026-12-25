/**
 * How the first round with the Owl ends. It goes through the last rock, and everybody ends up on
 * the ground. A breath. The Owl gets up first, walks over, takes him by the scruff, and goes.
 * Nobody is steering: it runs by itself, and the same way every time.
 */
import { contactShadow } from "./companions.js";
import { drawCast } from "./cast.js";
import { drawSheet, loopCell } from "./sheets.js";

export const CRASH = { land: 0.6, up: 2.1, walk: 3.0, reach: 4.1, lift: 4.7, end: 6.2 };
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (u) => u * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;

export function startCrash(state) {
  const { level, player, world } = state;
  const cx = player.x + player.w / 2;
  // Whatever is under him. The mountain goes up as it goes along, so it isn't the bottom of the level.
  const under = level.platforms.filter((q) => !q.wall && !q.hidden && cx > q.x && cx < q.x + q.w && q.y >= player.y + player.h - 6).map((q) => q.y);
  const g = under.length ? Math.min(...under) : level.ground ?? 304;
  // It stops short of the edge of the room, a little way in front of him.
  const to = Math.min(level.width - 90, Math.max(cx + 120, world.owl.x - 20));
  state.crash = { t: 0, ground: g, from: { x: world.owl.x, y: world.owl.y }, to, cat: { x: cx, y: player.y + player.h, to: Math.max(60, cx - 34) } };
  state.hideCat = true;
  state.wayOut = 0;
  world.owl.unseen = true;
}

/** Tells the sounds when to happen. True once they have both gone. */
export function stepCrash(state, dt, tell = () => {}) {
  const c = state.crash;
  const was = c.t;
  c.t += dt;
  for (const [name, at] of Object.entries(CRASH)) if (was < at && c.t >= at) tell(name);
  state.player.vx = state.player.vy = 0;
  return c.t >= CRASH.end;
}

/** Where they are and what they're doing at this moment. Only sums, so it can be tested. */
export function crashAt(c) {
  const { t } = c;
  const fall = clamp(t / CRASH.land);
  const beside = c.cat.to + 40; // it stands here to reach him
  const walked = smooth(clamp((t - CRASH.walk) / (CRASH.reach - CRASH.walk)));
  const gone = clamp((t - CRASH.lift) / (CRASH.end - CRASH.lift));
  const rise = gone * gone;
  const owl = {
    down: t >= CRASH.land && t < CRASH.up,
    x: t < CRASH.walk ? mix(c.from.x, c.to, fall) : mix(c.to, beside, walked) + rise * 330,
    y: t < CRASH.land ? mix(c.from.y, c.ground, fall * fall) - Math.sin(fall * Math.PI) * 26 : c.ground - rise * 330,
    flying: t >= CRASH.lift,
  };
  const cat = {
    down: t >= CRASH.land && t < CRASH.lift,
    held: t >= CRASH.lift,
    x: mix(c.cat.x, c.cat.to, fall),
    y: t < CRASH.land ? mix(c.cat.y, c.ground, fall) - Math.sin(fall * Math.PI) * 44 : c.ground,
  };
  return { owl, cat };
}

export function drawCrash(ctx, state, cam, t) {
  const c = state.crash;
  const calm = state.settings?.reducedMotion;
  const { owl, cat } = crashAt(c);
  const u = c.t;
  const g = c.ground - cam.y;
  const [ox, oy, cx, cy] = [owl.x - cam.x, owl.y - cam.y, cat.x - cam.x, cat.y - cam.y];
  const skin = state.settings?.skin;

  if (!owl.flying) contactShadow(ctx, ox, g, u < CRASH.land ? 44 : 70);
  if (!cat.held) contactShadow(ctx, cx, g, 34);

  if (cat.held) {
    // By the scruff, under the claws, the same as all the way over the valley.
    const sway = calm ? 0 : Math.sin(t * 5) * 0.08;
    const [hx, hy] = [ox - 40, oy - 54];
    ctx.save();
    ctx.translate(Math.round(hx), Math.round(hy));
    ctx.rotate(sway);
    if (skin && skin !== "classic") drawCast(ctx, "smudge", "wall_cling", 0, 3, 63, { skin });
    else drawSheet(ctx, "ss_smudge_carried", u - CRASH.lift < 0.5 ? 4 : 0, 0, 58, {});
    ctx.restore();
    drawSheet(ctx, "ss_owl_carry", loopCell(0, 4, 9, t), hx + 14, hy + 8, { flip: true });
    return;
  }
  // Him: over he goes, and then he stays where he is and thinks about it.
  if (u < CRASH.land) drawCast(ctx, "smudge", "fall", u, cx, cy, { cell: 3, rotation: calm ? 0 : -(u / CRASH.land) * 5.8, skin });
  else drawCast(ctx, "smudge", u < CRASH.walk + 0.5 ? "flop" : "sit", u < CRASH.walk + 0.5 ? 9 : t, cx, cy, { skin });

  // It: on its side, then on its feet, then coming over.
  if (u < CRASH.land) drawSheet(ctx, "ss_owl_ground", 0, ox, oy, { rotation: calm ? 0 : (u / CRASH.land) * 1.4, air: true });
  else if (owl.down) {
    const breath = Math.sin(t * 2.2) * 0.015;
    drawSheet(ctx, "ss_owl_ground", Math.sin(t * 5) > 0.6 ? 14 : 13, ox, oy + 5, { rotation: 1.35, air: true, scaleY: 1 + breath });
  } else if (u < CRASH.up + 0.3) drawSheet(ctx, "ss_owl_ground", 13, ox, oy + 1);
  else if (u < CRASH.up + 0.6) drawSheet(ctx, "ss_owl_ground", 15, ox, oy + 1);
  else if (u < CRASH.walk) drawSheet(ctx, "ss_owl_ground", 6, ox, oy + 1);
  else if (u < CRASH.reach) drawSheet(ctx, "ss_owl_ground", 8 + (Math.floor(u * 8) % 4), ox, oy + 1);
  else drawSheet(ctx, "ss_owl_ground", u < CRASH.reach + 0.25 ? 7 : u < CRASH.reach + 0.45 ? 1 : 0, ox, oy + 1);

  // Stars over the pair of them while nobody is moving.
  if (u > CRASH.land && u < CRASH.walk) for (const [x, y, w] of [[cx, g - 40, 18], ...(owl.down ? [[ox, g - 74, 30]] : [])]) for (let i = 0; i < 4; i++) {
    const a = (calm ? 0 : t * 4) + i * 1.57;
    ctx.fillStyle = "#1c1626";
    ctx.fillRect(Math.round(x + Math.cos(a) * w) - 1, Math.round(y + Math.sin(a) * 6) - 1, 5, 5);
    ctx.fillStyle = "#ffd447";
    ctx.fillRect(Math.round(x + Math.cos(a) * w), Math.round(y + Math.sin(a) * 6), 3, 3);
  }
}

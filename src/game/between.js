/**
 * The game thinks sixty times a second; the screen may ask for a picture at any moment in between.
 * Everything that moves is drawn where it would be at that moment, together with him and the
 * picture itself, so nothing shivers against anything else.
 */
const LEAP = 48; // further than this in one step is being put somewhere, not moving there

/** Everything with a place that moves by itself. Him, the picture and the platforms are drawn between steps already. */
function* movers(s) {
  yield* s.enemies || [];
  if (s.boss) yield s.boss;
  if (s.world?.owl) yield s.world.owl;
  if (s.yarn) yield s.yarn;
  if (s.antics?.duck) yield s.antics.duck;
  if (s.wild?.rare) yield s.wild.rare;
  for (const list of [s.yowls, s.bossProjectiles, s.bossClouds, s.particles, s.popups, s.feel?.puffs, s.effects?.pieces, s.antics?.loose, s.street?.people, s.world?.crystals?.list]) if (Array.isArray(list)) yield* list;
}

/** At the start of every step, whether or not anything then moves: a world that is holding its breath stays exactly still. */
export function remember(state) {
  for (const o of movers(state)) {
    o.wasX = o.x;
    o.wasY = o.y;
  }
  for (const p of state.level?.platforms || []) if (p.dx || p.dy) {
    p.prevX = p.x;
    p.prevY = p.y;
  }
  const { camera, player } = state;
  for (const o of [camera, player]) if (o) {
    o.prevX = o.x;
    o.prevY = o.y;
  }
  state.wasElapsed = state.elapsed;
}

const moved = []; // object, x, y, over and over: kept, so drawing makes nothing new
/** Paints with everything where it is at this moment, and puts it all back. */
export function paintBetween(state, alpha, paint) {
  moved.length = 0;
  const now = state.elapsed;
  if (alpha < 1) {
    for (const o of movers(state)) {
      if (o.wasX === undefined || typeof o.x !== "number" || typeof o.y !== "number") continue;
      const dx = o.x - o.wasX;
      const dy = o.y - o.wasY;
      if ((!dx && !dy) || Math.abs(dx) > LEAP || Math.abs(dy) > LEAP) continue;
      moved.push(o, o.x, o.y);
      o.x = o.wasX + dx * alpha;
      o.y = o.wasY + dy * alpha;
    }
    if (state.wasElapsed !== undefined) state.elapsed = state.wasElapsed + (now - state.wasElapsed) * alpha;
  }
  try {
    return paint();
  } finally {
    for (let i = 0; i < moved.length; i += 3) {
      moved[i].x = moved[i + 1];
      moved[i].y = moved[i + 2];
    }
    moved.length = 0;
    state.elapsed = now;
  }
}

let last = 0;
let since = 1 / 60;
/** Told once a picture what time it is. Anything that eases while it is drawn asks how long it has been, so a faster screen is not a faster game. */
export function newPicture(now = performance.now()) {
  since = last ? Math.min(0.1, Math.max(0, (now - last) / 1000)) : 1 / 60;
  last = now;
}
export const sincePicture = () => since;

/**
 * Being helped over a lip or round a corner moves him several pixels at once. The rules want that
 * at once; the eye doesn't. What he was given is handed over in about a tenth of a second.
 */
export function softenHelp(player, dt) {
  const h = (player.help ??= { x: 0, y: 0, wasX: 0, wasY: 0 });
  h.wasX = h.x;
  h.wasY = h.y;
  const up = player.prevY - player.y + Math.min(0, player.standingPlatform?.dy || 0);
  const across = player.x - player.prevX - player.vx * dt - (player.standingPlatform?.dx || 0);
  if (up > 3 && up < 18 && player.vy >= 0) h.y = Math.min(16, h.y + up);
  if (!player.onGround && !player.climbing && player.vy < 0 && Math.abs(across) > 2.5 && Math.abs(across) < 8) h.x = -across;
  if (h.x === h.wasX) h.x *= Math.max(0, 1 - dt * 20);
  if (h.y === h.wasY) h.y *= Math.max(0, 1 - dt * 20);
  if (Math.abs(h.x) < 0.3) h.x = 0;
  if (h.y < 0.3) h.y = 0;
}
export const helpAt = (player, alpha) => {
  const h = player.help;
  return h ? { x: h.wasX + (h.x - h.wasX) * alpha, y: h.wasY + (h.y - h.wasY) * alpha } : { x: 0, y: 0 };
};

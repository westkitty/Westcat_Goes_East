/**
 * The rules behind the ten showstoppers. None of them can be failed: a mistake costs a second
 * and usually makes a better picture. No drawing and no DOM, so the scripted players meet
 * exactly what he does. Each one is a plain list entry on its level: { kind, from, to, ... }.
 */
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const byId = (level, id) => level.platforms.find((p) => p.id === id);
const inside = (s, player) => player.x + player.w / 2 > s.from && player.x + player.w / 2 < s.to;

/* ---------- The Domino Floor: { top, floor, first, gap, count } ---------- */
export const DOMINO = { slow: 150, behind: 74, fall: 0.62 };
function domino(level, s, player, dt, events) {
  s.walls ??= level.platforms.filter((p) => p.domino !== undefined).map((p) => p.id);
  const walls = s.walls.map((id) => byId(level, id));
  if (s.front === undefined) {
    if (player.onGround && walls.includes(player.standingPlatform)) {
      s.lean = (s.lean || 0) + dt;
      if (s.lean > 0.5) {
        s.front = walls[0].x;
        events.push({ type: "dominoGo", x: walls[0].x + 20, y: s.top });
      }
    }
    return;
  }
  const last = walls[walls.length - 1];
  // Always just behind him. Stop to look and it gets there first, and he rides one down.
  if (s.front < last.x + 60) s.front = Math.max(s.front + DOMINO.slow * dt, Math.min(player.x - DOMINO.behind, last.x + 60));
  for (const p of walls) {
    if (p.fall === undefined && s.front >= p.x) {
      p.fall = 0;
      events.push({ type: "dominoHit", x: p.x + p.w / 2, y: s.top, n: p.domino });
    }
    if (p.fall === undefined || p.fall >= 1) continue;
    const was = p.y;
    p.fall = Math.min(1, p.fall + dt / DOMINO.fall);
    p.y = s.top + (s.floor - 14 - s.top) * p.fall * p.fall;
    p.dy = p.y - was;
    if (p.fall === 1) events.push({ type: "dominoDown", x: p.x + p.w / 2, y: s.floor, n: p.domino, last: p === last });
  }
}

/* ---------- Things that carry him: the caboose, the slab of bark ---------- */
/** In the air above it, he keeps up with it. */
function keepUp(level, p, player) {
  const over = player.x + player.w > p.x - 30 && player.x < p.x + p.w + 30 && player.y + player.h < p.y + 60;
  if (player.onGround || !over) return;
  const dx = p.dx || 0;
  if (!level.platforms.some((q) => !q.oneWay && !q.hidden && overlap({ ...player, x: player.x + dx, y: player.y - 2 }, q))) player.x += dx;
}

/* { ride, signs: [{ x, y, w, h }] } */
function caboose(level, s, player, dt, events) {
  const p = byId(level, s.ride);
  const g = p.glide;
  const away = g.leg > 0 && g.leg < g.path.length;
  if (!away) return;
  if (!s.gone) s.gone = true, events.push({ type: "cabooseGo", x: p.x + p.w / 2, y: p.y });
  keepUp(level, p, player);
  // Left behind in the street? It drags its brakes till he catches up, and the back step throws him on again.
  const behind = player.onGround && player.standingPlatform !== p && player.y + player.h > p.y + 40;
  if (behind) g.pace = Math.max(70, (g.pace || g.speed) - 420 * dt);
  s.braking = behind;
  if (behind && player.x + player.w > p.x - 6 && player.x < p.x + p.w) {
    Object.assign(player, { vy: -520, vx: 150, onGround: false, standingPlatform: null, springing: true });
    events.push({ type: "backOn", x: player.x + 14, y: player.y + 30 });
  }
  for (const b of s.signs) {
    if (b.t !== undefined) b.t += dt;
    const box = player.low ? { x: player.x, y: player.y + 14, w: player.w, h: player.h - 14 } : player;
    if (b.hit || !overlap(box, b)) continue;
    Object.assign(b, { hit: true, t: 0 });
    Object.assign(player, { vx: -170, vy: -150, onGround: false, standingPlatform: null });
    events.push({ type: "bonk", x: b.x + b.w / 2, y: b.y + b.h });
  }
}

/* { ride } */
function flood(level, s, player, dt, events) {
  const p = byId(level, s.ride);
  const g = p.glide;
  // The sign says not to touch it. So he gives it a good few pats, and it gives way.
  if (!s.turned && player.onGround && Math.abs(player.x + player.w / 2 - s.from - 84) < 12 && Math.abs(player.y + player.h - level.platforms.find((q) => q.id === s.ride).y) < 30) {
    s.paw = (s.paw || 0) + dt;
    Object.assign(player, { vx: 0, facing: 1 });
    if (s.paw > 0.32 && !s.hit) s.hit = true, events.push({ type: "tapHit", x: s.from + 118, y: player.y + 6 });
    if (s.paw > 0.95) s.turned = true, events.push({ type: "tapTurn", x: s.from + 122, y: player.y + 12 });
    return;
  }
  if (s.done && !s.clapped && player.onGround && player.standingPlatform !== p) s.clapped = true, events.push({ type: "floodLand", x: player.x + 14, y: player.y });
  if (!(g.leg > 0)) return;
  if (!s.gone) s.gone = true, events.push({ type: "floodGo", x: p.x, y: p.y });
  if (g.leg >= g.path.length) {
    if (!s.done) s.done = true, events.push({ type: "floodEnd", x: p.x + p.w / 2, y: p.y });
    return;
  }
  if (s.leg !== g.leg) s.leg = g.leg, events.push({ type: "floodTurn", x: p.x + p.w / 2, y: p.y, leg: g.leg });
  keepUp(level, p, player);
  // The wave has him. It isn't going to let go halfway.
  const off = player.standingPlatform !== p && (player.y + player.h > p.y + 34 || Math.abs(player.x + 14 - p.x - p.w / 2) > p.w);
  if (!off) return;
  Object.assign(player, { x: p.x + p.w / 2 - player.w / 2, y: p.y - player.h, vx: 0, vy: 0, onGround: true, standingPlatform: p });
  player.prevX = player.x;
  player.prevY = player.y;
  events.push({ type: "scooped", x: player.x + 14, y: p.y });
}

/* ---------- The Salmon Run: { steps: [[x, y], ...] } ---------- */
export const SALMON = { hop: 385, high: 455 };
/** Where the water is, here. It climbs a step at a time. */
export const laneAt = (s, x) => s.steps.reduce((y, [sx, sy]) => (x >= sx ? sy : y), s.steps[0][1]);
function salmon(level, s, player, input, dt, events) {
  if (!inside(s, player) || player.vy <= 0 || player.onGround) return;
  const y = laneAt(s, player.x + player.w / 2);
  if (player.y + player.h < y - 10) return;
  // There is always one. There are hundreds.
  player.vy = -(input.jumpHeld ? SALMON.high : SALMON.hop);
  player.y = Math.min(player.y, y - player.h - 6);
  player.springing = true;
  s.hops = (s.hops || 0) + 1;
  events.push({ type: "salmon", x: player.x + 14, y, n: s.hops });
}

/* ---------- The Fog Train: { at } ---------- */
export const TRAIN = { speed: 210, start: 760, long: 1500 };
function fogtrain(level, s, player, dt, events) {
  if (s.t === undefined) {
    if (player.x < s.at || !player.onGround) return;
    s.t = 0;
    s.x = player.x + TRAIN.start;
    s.rail = player.y + player.h;
    events.push({ type: "trainFar", x: s.x, y: s.rail });
    return;
  }
  if (s.gone) return;
  s.t += dt;
  s.x -= TRAIN.speed * dt;
  const mid = player.x + player.w / 2;
  const through = mid > s.x && mid < s.x + TRAIN.long;
  if (through && !s.through) events.push({ type: "trainHere", x: mid, y: player.y });
  if (!through && s.through) events.push({ type: "trainPast", x: mid, y: player.y });
  s.through = through;
  if (s.x + TRAIN.long < mid - 760) s.gone = true;
}

/* ---------- The Eclipse: { from, to } ---------- */
function eclipse(level, s, player, dt, events, world) {
  const on = inside(s, player);
  const was = s.dark || 0;
  s.dark = Math.max(0, Math.min(1, was + (on ? 0.7 : -0.9) * dt));
  if (on && !s.seen) s.seen = true, events.push({ type: "eclipse", x: player.x, y: player.y });
  if (world.owl) world.owl.unseen = s.dark > 0.35;
}

/* ---------- The Dive: ledges marked `dive`, broken in order ---------- */
export const DIVE = { slow: 150, behind: 118 };
function dive(level, s, player, dt, events, world) {
  s.ids ??= level.platforms.filter((p) => p.dive !== undefined).map((p) => p.id);
  if (s.over) return;
  if (s.front === undefined) {
    if (player.x < s.from || player.x > s.to || !player.onGround || player.y > s.high + 120) return;
    s.front = s.from - 240;
    s.wait = 0.55;
    events.push({ type: "diveGo", x: player.x, y: player.y });
  }
  if (world.owl) world.owl.unseen = true;
  if ((s.wait -= dt) > 0) return;
  s.front = Math.max(s.front + DIVE.slow * dt, player.x - DIVE.behind);
  if (s.front >= player.x - 4 && !s.passed && player.x < s.to - 160) {
    // Too slow. It goes over the top of him, and the wind of it throws him down the hill.
    s.passed = true;
    Object.assign(player, { vx: 320, vy: -190, onGround: false, standingPlatform: null });
    events.push({ type: "swoop", x: player.x, y: player.y });
  }
  for (const id of s.ids) {
    const p = byId(level, id);
    if (p.hidden || s.front < p.x + p.w - 20) continue;
    p.hidden = true;
    events.push({ type: "ledgeGone", x: p.x + p.w / 2, y: p.y, n: p.dive });
  }
  if (s.front > s.to) {
    s.over = true;
    if (world.owl) world.owl.unseen = false;
    events.push({ type: "diveOver", x: s.to, y: player.y });
  }
}

/* ---------- The Whale: { at } ---------- */
/** The sea lights up, all of it; then up, over, and down; then everything comes down again; then the tail. */
export const WHALE = { up: 2.6, down: 5.3, wet: 5.6, tail: 10, end: 13.6, hold: 210 };
function whale(level, s, player, dt, events) {
  if (s.t === undefined) {
    if (player.x < s.at) return;
    s.t = 0;
    events.push({ type: "whaleNear", x: player.x + 40, y: player.y });
    return;
  }
  const was = s.t;
  if (was > WHALE.end) return;
  s.t += dt;
  // He would like to see this. He would never say so.
  if (s.t < WHALE.down + 2.4 && player.x > s.at + WHALE.hold) Object.assign(player, { x: s.at + WHALE.hold, vx: Math.min(0, player.vx) });
  // The one with the camera is waiting for the last of it too.
  else if (s.t < WHALE.tail + 1 && player.x > s.at + 350) Object.assign(player, { x: s.at + 350, vx: Math.min(0, player.vx) });
  const passes = (at) => was < at && s.t >= at;
  if (passes(1.1)) events.push({ type: "whaleClose", x: s.at + 230, y: 250 });
  if (passes(WHALE.up)) events.push({ type: "whaleUp", x: s.at + 230, y: 200 });
  if (passes(WHALE.down)) events.push({ type: "whaleDown", x: s.at + 230, y: 250 });
  if (passes(WHALE.wet)) events.push({ type: "whaleRain", x: player.x, y: player.y });
  for (let i = 0; i < 8; i++) if (passes(WHALE.down + 0.45 + i * 0.32)) events.push({ type: "whaleSpout", x: s.at + 230 + (i % 2 ? 1 : -1) * (120 + i * 52), y: 300, i });
  if (passes(WHALE.tail)) events.push({ type: "whaleTail", x: s.at + 380, y: 250 });
}

const RULES = { domino, caboose, flood, fogtrain, whale, eclipse, dive };

/** After the platforms have moved, before he does. */
export function stepShows(level, world, player, input, dt, events) {
  for (const s of level.shows || []) {
    if (s.kind === "salmon") salmon(level, s, player, input, dt, events);
    else RULES[s.kind]?.(level, s, player, dt, events, world);
  }
}

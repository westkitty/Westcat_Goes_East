/**
 * Everything Smudge does that nobody asked him to: hats, dreams, opinions, sitting on things,
 * being stroked, getting wet and sticky and leaving prints, and the duckling who thinks he is
 * its mother. Looks and sounds only. Nothing here changes a jump or a rule.
 */
import { drawCast, headOf } from "./cast.js";
import { addFx, breakUp } from "./effects.js";
import { isNapping } from "./feel.js";
import { box, hash } from "./pieces.js";
import { drawSheet, loopCell } from "./sheets.js";

const INK = "#1c1626";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (u) => 1 - (1 - u) ** 3;

/* ---------- Hats ---------- */
/** One silly hat for each place, somewhere he can reach. [section, which hat] */
export const HATS = {
  office1: 3, office2: 17, office3: 5, duncan1: 8, duncan2: 4, duncan3: 23, duncan4: 18, duncan5: 10,
  river1: 6, river2: 0, river3: 22, river4: 19, river5: 12, trees1: 9, trees2: 15, trees3: 13, trees4: 16,
  trestle1: 1, trestle2: 7, trestle3: 21, trestle4: 11, owl1: 20, owl2: 2,
};
export const HAT_NAMES = {
  0: "Captain, apparently", 1: "Safety first", 2: "His Majesty", 3: "Paper boat, worn wrong", 4: "Do not eat this", 5: "It's somebody's birthday",
  6: "Gone to seed", 7: "Knitted by an aunt", 8: "Mind the gap", 9: "Out standing in his field", 10: "Très", 11: "Not a licence to fly", 12: "Don't ask",
  13: "Half an acorn", 15: "Do not lick this", 16: "Short and stout", 17: "Life of the party", 18: "Very important cat", 19: "Pillage, then nap", 20: "He came, he sat",
  21: "Ready for bed", 22: "Full of nothing", 23: "Road works",
};
/** Beside a fish, because the fish have all been reached before. */
export function hatSpot(level) {
  if (HATS[level.key] === undefined || !level.coins?.length) return null;
  const by = [...level.coins].sort((a, b) => a.y - b.y || a.x - b.x);
  const c = by[Math.floor(by.length * 0.12)];
  return { x: c.x + 8, y: c.y - 14, i: HATS[level.key] };
}

/* ---------- Pictures in his head: cells of the thoughts sheet ---------- */
const T = { fish: 0, box: 1, sun: 2, cushion: 3, donut: 4, toast: 5, rude: 6, acorn: 7, owl: 8, feather: 9, rain: 10, snail: 11, open: 12, door: 13, clock: 14, paper: 15, tie: 16, work: 17, broken: 18, heart: 19, what: 20, storm: 21, moon: 22, crown: 23 };
const IDLE_THOUGHTS = {
  office: ["door", "cushion", "clock", "tie", "sun"], downtown: ["donut", "fish", "box", "crown"], river: ["fish", "rude", "sun", "what"], trees: ["acorn", "toast", "cushion", "feather"],
  trestle: ["what", "donut", "paper", "moon"], owl_finale: ["owl", "box", "crown", "cushion"], epilogue: ["donut", "heart", "moon", "fish"],
};
/** Each place has its own dream. */
const DREAMS = { office: 2, downtown: 1, river: 3, trees: 4, trestle: 7, owl_finale: 6, epilogue: 5 };
const DREAM_ALT = [0, 8];

/** How he turns up. `from` slides the picture of him in; the cat himself is already there. */
const ENTRIES = {
  office: { clip: "idle_groom", seconds: 1.3 }, downtown: { clip: "walk", seconds: 1, from: -74 }, river: { clip: "shake_off", seconds: 0.9, wet: true },
  trees: { clip: "look_up", seconds: 1.5 }, trestle: { clip: "look_down", seconds: 1.4 }, owl_finale: { clip: "wind_blown", seconds: 1.4 }, epilogue: { clip: "idle_stretch", seconds: 1.5 },
};
/** Every coat has a habit of its own: its prints, where it starts its waiting, and its voice. */
export const TOUCHES = {
  classic: { print: "paw", waits: 0, voice: 1 }, moonlight: { print: "moon", waits: 1, voice: 0.82 },
  sunset: { print: "sun", waits: 2, voice: 1.16 }, astral: { print: "star", waits: 1, voice: 0.7 },
  smores: { print: "paw", waits: 2, voice: 0.88 },
};

export function createAntics(level, { hat = null, found = [], duck = false, first = false } = {}) {
  const spot = hatSpot(level);
  const e = first ? ENTRIES[level.levelId] : null;
  return {
    coat: { wet: 0, dusty: 0, sticky: 0, papery: 0 }, prints: [], steps: 0,
    hat, lag: 0, lagV: 0, loose: null, spot: spot && !found.includes(spot.i) ? spot : null,
    flow: 0, trail: [], near: null, nearRest: 0,
    thought: null, thoughtRest: 2.5, dream: null, naps: 0,
    pet: 0, petT: 0, petDir: 0, bites: 0, sit: null,
    pride: 0, tired: 0, entry: e ? { ...e, t: 0 } : null,
    duck: level.levelId === "river" ? { met: duck || level.key !== "river1", x: null, y: 0, path: [], t: 0, clip: 4, gone: false } : level.key === "bay" ? { bay: true } : null,
    springs: new Map(), room: null, hurts: 0,
  };
}

/* ---------- One step ---------- */
export function stepAntics(state, input, dt, events, { audio, rumble, stroke = 0 }) {
  const a = state.antics;
  const { player: p, level, feel, world } = state;
  if (!a) return;
  const { sfx } = audio;
  const calm = Boolean(state.settings.reducedMotion);
  const has = (...kinds) => events.some((e) => kinds.includes(e.type));
  const mid = p.x + p.w / 2;
  const feet = p.y + p.h;
  const speed = Math.abs(p.vx);

  // --- What he is covered in
  const { coat } = a;
  coat.wet = clamp((state.wet || 0) / 1.4, coat.wet - dt * 0.2, 1);
  if (has("ledgeGone", "dominoDown", "crumble", "smash", "wallDown") || (p.onGround && !a.wasDown && a.fellAt > 430 && /office|downtown|tzouhalem|prevost/.test(feel.scene))) coat.dusty = 1;
  if (has("floodEnd", "floodTurn", "splat") || state.struck?.why === "syrup" || p.standingPlatform?.look === "syrup" || p.standingPlatform?.look === "amber") coat.sticky = 1;
  if (state.struck?.why === "paper" || (world?.wind?.force && level.levelId === "trestle" && Math.random() < dt * 0.12)) coat.papery = 1;
  const rub = feel.mood.shakeOff > 0 ? 1.6 : speed > 60 ? 0.17 : 0.03;
  for (const k of ["dusty", "sticky", "papery"]) coat[k] = Math.max(0, coat[k] - rub * dt);
  a.wasDown = p.onGround;
  a.fellAt = p.onGround ? 0 : Math.max(p.vy, 0);
  // Enough dust, and he has to do something about it.
  if (coat.dusty > 0.5 && feel.still > 0.5 && !(feel.mood.shakeOff > 0)) {
    feel.mood.shakeOff = 0.6;
    addFx(state, "smoke", mid, feet - 10, { scale: 0.8, alpha: 0.6 });
  }
  if (feel.stepCount !== a.steps) {
    a.steps = feel.stepCount;
    const kind = coat.sticky > 0.1 ? "sticky" : coat.wet > 0.05 ? "wet" : coat.dusty > 0.1 ? "dusty" : null;
    if (kind && p.onGround && !drags(p.standingPlatform)) {
      a.prints.push({ x: mid - p.facing * 6 + (a.steps % 2) * 5, y: feet, kind, t: 0, flip: p.facing < 0 });
      if (a.prints.length > 70) a.prints.shift();
    }
  }
  for (const f of a.prints) f.t += dt;
  a.prints = a.prints.filter((f) => f.t < 9);

  // --- His hat, a beat behind his head
  const pull = clamp(-p.vy * 0.012 + (p.onGround ? 0 : -1), -6, 5);
  a.lagV += ((pull - a.lag) * 190 - a.lagV * 15) * dt;
  a.lag = clamp(a.lag + a.lagV * dt, -9, 5);
  if (a.spot && Math.abs(a.spot.x - mid) < 26 && Math.abs(a.spot.y - p.y - 8) < 30) wear(state, a, a.spot.i, audio, rumble, true);
  if (a.loose) {
    const l = a.loose;
    l.t += dt;
    if (!l.down) {
      l.vy += 620 * dt;
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.turn += l.vx * 0.05 * dt;
      const floor = l.vy > 0 && level.platforms.find((q) => !q.hidden && l.x > q.x && l.x < q.x + q.w && l.y >= q.y && l.y - l.vy * dt <= q.y + 6);
      if (floor) {
        l.y = floor.y;
        if (l.vy > 120) l.vy *= -0.4, l.vx *= 0.5, sfx.land(0.1);
        else l.down = true, l.turn = 0;
      }
    }
    if (l.y > level.height + 60) a.loose = null;
    else if (l.t > 0.8 && Math.abs(l.x - mid) < 24 && Math.abs(l.y - feet) < 36) wear(state, a, l.i, audio, rumble, false);
  }
  if (p.invulnTimer > 0.9 && a.hat !== null) {
    a.loose = { i: a.hat, x: mid, y: p.y - 4, vx: -p.facing * 70, vy: -230, turn: 0, t: 0 };
    a.hat = null;
    state.onHat?.(null);
  }

  // --- Moving well, and the whole place joins in
  const hurt = p.invulnTimer > 0.9 || has("splash");
  if (hurt) a.flow = 0, a.hurts += 1;
  const going = speed > 115 || (!p.onGround && speed > 60) || p.climbing || p.wallDir !== 0;
  a.flow = clamp(a.flow + (going && !hurt ? dt / 8 : -dt * 0.8), 0, 1);
  a.trail.unshift([mid, p.y + 16]);
  if (a.trail.length > 26) a.trail.pop();
  if (a.flow > 0.7 && !calm && Math.random() < dt * 5) addFx(state, /trees|river|canopy|marsh/.test(feel.scene) ? "leaves" : "flower", mid - p.facing * 40, p.y + 6, { scale: 0.35, alpha: 0.7, vx: p.vx * 0.5, back: true });

  // --- A whisker away counts
  a.nearRest = Math.max(0, a.nearRest - dt);
  const close = !hurt && p.invulnTimer <= 0 && speed > 40 && !a.nearRest ? brush(state, p) : null;
  if (close) a.near = { ...close, t: 0 };
  else if (a.near && (a.near.t += dt) > 0.12) {
    if (!hurt && p.invulnTimer <= 0) {
      sfx.whoosh(0.9);
      sfx.coin(4);
      rumble("tap");
      if (!calm) state.slowmo = Math.max(state.slowmo || 0, 0.16);
      state.coins += 1;
      feel.flyers.push({ x: mid - state.camera.x, y: p.y - state.camera.y, t: 0 });
      state.popups.push({ text: "WHISKER!", x: mid, y: p.y - 12, vy: -30, life: 0.8, maxLife: 0.8, color: "#bff4ea" });
    }
    a.near = null;
    a.nearRest = 1.6;
  }
  if (hurt) a.near = null;

  // --- After a room: tired from a hard one, pleased with himself after a clean one
  const room = level.rooms?.find((r) => mid >= r.x && mid < r.x + r.w)?.name;
  if (room !== a.room) {
    if (a.room && a.hurts === 0) a.pride = 2.6;
    if (a.room && a.hurts > 1) a.tired = 25;
    if (a.room) a.hurts = 0;
    a.room = room;
  }
  a.pride = Math.max(0, a.pride - dt);
  a.tired = Math.max(0, a.tired - dt);
  feel.mood.proud = a.pride > 0;
  feel.mood.tired = a.tired > 0;

  // --- Turning up
  const busy = Math.abs(input.moveX) > 0.1 || input.jumpPressed || input.crouch || input.dashPressed || input.yowlPressed;
  feel.mood.show = null;
  const patting = level.shows?.some((w) => w.paw > 0 && !w.turned);
  if (a.entry) {
    a.entry.t += dt * (busy ? 5 : 1);
    if (a.entry.t >= a.entry.seconds) a.entry = null;
    else if (!busy && p.onGround) feel.mood.show = a.entry.clip;
    if (a.entry?.wet && !calm && Math.random() < 0.5) feel.puffs.push({ x: mid, y: p.y + 6, vx: (Math.random() - 0.5) * 260, vy: -110, size: 2, life: 0.4, max: 0.4, color: "#bfeaff" });
  }
  // Down the last of the mountain the quick way.
  if (state.leaving && level.key === "owl3" && p.onGround) feel.mood.show = "slide", (feel.puffs.length < 60) && feel.puffs.push({ x: mid - 14, y: feet - 2, vx: -60, vy: -30, size: 5, life: 0.4, max: 0.4 });

  stepPetting(state, a, stroke, dt, { sfx, rumble, busy });
  stepSit(state, a, dt, { sfx, rumble, busy });
  if (patting) feel.mood.show = "swat";
  if (state.lookedUp && !state.leaving) feel.mood.show = "look_up";
  stepThoughts(state, a, dt, events, busy);
  if (a.duck?.met !== undefined) stepDuck(state, a.duck, dt, sfx, hurt);
  stepSprings(state, a, dt);
}

const drags = (q) => Boolean(q && (q.dx || q.dy || q.roll || q.glide || q.sink || q.kind === "drifting" || q.kind === "moving"));

function wear(state, a, i, audio, rumble, fresh) {
  a.hat = i;
  a.loose = null;
  a.lagV = -160;
  if (fresh) a.spot = null;
  addFx(state, "star", state.player.x + 14, state.player.y - 6, { scale: 0.7 });
  audio.sfx.powerup();
  rumble("spring");
  state.popups.push({ text: HAT_NAMES[i], x: state.player.x + 14, y: state.player.y - 26, vy: -14, life: 2.2, maxLife: 2.2, color: "#ffd447" });
  state.onHat?.(i, fresh);
}

/** Anything sharp within ten pixels of him that he isn't touching. */
function brush(state, p) {
  const by = (q, m) => p.x < q.x + q.w + m && p.x + p.w > q.x - m && p.y < q.y + q.h + m && p.y + p.h > q.y - m;
  const all = [...state.enemies.filter((e) => e.alive && !["beetle", "snail"].includes(e.kind)), ...state.bossClouds, ...(state.boss && !state.boss.passed && ["slide", "rush", "roll"].includes(state.boss.state) ? [state.boss] : [])];
  return all.find((q) => Number.isFinite(q.w) && by(q, 11) && !by(q, 0)) || null;
}

/* ---------- Being stroked ---------- */
function stepPetting(state, a, stroke, dt, { sfx, rumble, busy }) {
  const { feel, player: p } = state;
  if (a.bite > 0) {
    a.bite -= dt;
    feel.mood.show = "paw_bat";
    return;
  }
  a.petT = Math.max(0, a.petT - dt);
  if (busy || feel.still < 0.6 || !p.onGround) return void (a.pet = 0);
  const dir = Math.sign(stroke);
  if (dir && dir !== a.petDir) {
    a.petDir = dir;
    a.pet += 1;
    a.petT = 0.9;
    if (a.pet % 3 === 1) sfx.purr(), rumble("purr");
    if (a.pet % 2) state.popups.push({ text: "♥", x: p.x + 14 + (hash(a.pet) - 0.5) * 30, y: p.y - 16, vy: -26, life: 0.9, maxLife: 0.9, color: "#ff7aa2" });
  }
  if (a.petT > 0 && a.pet > 1) feel.mood.show = "slow_blink", feel.still = Math.min(feel.still, 5);
  // There was a limit. He didn't mention it.
  if (a.pet > 13) {
    a.pet = 0;
    a.petT = 0;
    a.bite = 0.55;
    sfx.yowl();
    rumble("slap");
    addFx(state, "star", p.x + 14 + p.facing * 20, p.y + 4, { scale: 0.8 });
    think(a, "crown", 2);
  }
}

/* ---------- If it fits ---------- */
const SEATS = { crate: "box", parcel: "box", desk: "desk", table: "desk", counter: "desk", bus: "warm", caboose: "warm", lift: "warm", vent: "warm", reports: "paper", papers: "paper", paper: "paper", mailcart: "paper", chair: "box", awning: "warm", crystal: "warm" };
function stepSit(state, a, dt, { sfx, rumble, busy }) {
  const { feel, player: p } = state;
  const q = p.standingPlatform;
  const what = q && SEATS[q.look];
  if (!what || busy || feel.still < 2.6 || a.petT > 0 || a.sat?.has(q)) {
    if (a.sit && busy) a.sit = null;
    return;
  }
  const s = (a.sit ??= { what, t: 0, q });
  const was = s.t;
  s.t += dt;
  const at = (n) => was < n && s.t >= n;
  const mid = p.x + p.w / 2;
  if (what === "desk") {
    // Something was on this desk. He is looking right at you.
    if (s.t < 2.1) feel.mood.show = s.t < 0.9 ? "stare" : s.t < 1.5 ? "paw_bat" : "stare";
    if (at(1.1)) breakUp(state, "office", mid + p.facing * 22, p.y + 12, 1, { vx: p.facing * 80, force: 30 });
    if (at(1.7)) sfx.clink(1), sfx.smash(), rumble("tap");
  } else {
    if (s.t < 3) feel.mood.show = "loaf";
    if (at(0.2)) think(a, { box: "crown", warm: "heart", paper: "work" }[what], 2.6), sfx.purr(), rumble("purr");
    if (at(0.8) && what === "paper") breakUp(state, "office", mid, p.y + 24, 3, { up: 90, force: 120 }), sfx.paper();
    if (at(0.8) && what === "warm") addFx(state, "steam", mid, p.y - 8, { scale: 0.5, alpha: 0.6 });
  }
  if (s.t > 3) {
    (a.sat ??= new Set()).add(q);
    a.sit = null;
  }
}

/* ---------- Thoughts and dreams ---------- */
const think = (a, what, seconds = 2.2) => { a.thought = { cell: T[what], t: 0, seconds }; a.thoughtRest = 7; };
function stepThoughts(state, a, dt, events, busy) {
  const { feel, player: p, level, boss } = state;
  if (a.thought && (a.thought.t += dt * (busy ? 4 : 1)) > a.thought.seconds) a.thought = null;
  a.thoughtRest -= dt;
  if (events.some((e) => e.type === "splash")) return think(a, "storm", 1.6);
  const reading = (level.signs || []).some((s) => Math.abs(p.x - s.x) < 75);
  if (!a.thought && !reading && a.thoughtRest <= 0 && feel.still > 1.5 && feel.still < 6) {
    const seen = feel.lookWant && feel.mood.look;
    const pool = IDLE_THOUGHTS[level.levelId] || IDLE_THOUGHTS.office;
    const near = (level.coins || []).some((c) => !c.collected && Math.hypot(c.x - p.x, c.y - p.y) < 90);
    const friend = (level.companions || []).some((c) => c.triggered && c.who !== "timbit" && Math.abs(c.x - p.x) < 100);
    a.said = (a.said || 0) + 1;
    think(a, p.hp <= 2 ? "broken" : boss?.kind === "owl" && !boss.passed && seen ? "owl" : friend ? "heart" : near ? "fish" : state.wet > 0 ? "rain" : level.goal && Math.abs(level.goal.x - p.x) < 200 ? "open" : pool[(a.said + (p.x >> 7)) % pool.length]);
  }
  // Long enough asleep, and it starts.
  const deep = isNapping(feel) && feel.still > 10;
  if (deep && !a.dream) a.dream = { cell: a.naps % 3 === 2 ? DREAM_ALT[(a.naps >> 1) % 2] : DREAMS[level.levelId] ?? 0, t: 0 }, a.naps += 1;
  if (a.dream) {
    a.dream.t += dt;
    if (!deep && !a.dream.pop) a.dream.pop = 0.001;
    if (a.dream.pop && (a.dream.pop += dt) > 0.3) a.dream = null;
  }
}

/* ---------- The duckling ---------- */
const LATE = 0.85;
function stepDuck(state, d, dt, sfx, hurt) {
  const { player: p, level, feel, boss } = state;
  d.t += dt;
  const mid = p.x + p.w / 2;
  if (d.x === null) {
    const c = d.met ? { x: p.x - 24, y: p.y + p.h } : { x: 430, y: 304 };
    if (!d.met) c.y = level.platforms.filter((q) => !q.hidden && c.x > q.x && c.x < q.x + q.w && q.y > 200).reduce((y, q) => Math.min(y, q.y), 9999);
    Object.assign(d, c, { px: c.x });
  }
  if (!d.met) {
    d.clip = Math.abs(mid - d.x) < 150 ? 6 : 4;
    d.flip = mid < d.x;
    if (Math.abs(mid - d.x) < 60 && p.onGround) {
      // It has looked at him. That's that settled.
      d.met = true;
      d.glad = 1.1;
      d.path = [];
      sfx.peep(3);
      state.onDuck?.();
    }
    return;
  }
  const q = p.onGround ? p.standingPlatform : null;
  // It goes exactly where he went, a moment later, on whatever he was standing on.
  d.path.push({ at: d.t + LATE, x: q ? mid - q.x : mid, y: q ? p.y + p.h - q.y : p.y + p.h, q, up: !p.onGround, face: p.facing });
  while (d.path.length > 1 && d.path[1].at <= d.t) d.path.shift();
  const w = d.path[0];
  if (d.glad > 0) d.glad -= dt;
  if (state.leaving) d.gone = true;
  const wx = w.q ? w.q.x + w.x : w.x;
  const wy = w.q ? w.q.y + w.y : w.y;
  const beside = Math.abs(wx - mid) < 26 && Math.abs(p.vx) < 20 && p.onGround ? mid - p.facing * 34 : wx;
  const far = Math.hypot(beside - d.x, wy - d.y) > 260;
  const k = far ? 1 : Math.min(1, dt * 14);
  const was = d.x;
  d.x += (beside - d.x) * k;
  d.y += (wy - d.y) * k;
  const moving = Math.abs(d.x - was) / Math.max(dt, 0.001);
  if (moving > 8) d.flip = d.x < was;
  if (hurt) d.fright = 0.9;
  d.fright = Math.max(0, (d.fright || 0) - dt);
  d.clip = d.glad > 0 ? 11 : d.fright > 0 ? 14 : w.up ? loopCell(9, 1, 1, 0) : moving > 26 ? loopCell(0, 4, 13, d.t)
    : boss?.active && !boss.passed && Math.abs(boss.x - d.x) < 420 ? 15 : isNapping(feel) ? 7 : feel.still > 3 ? 6 : 4 + (Math.floor(d.t * 0.7) % 2);
  if (moving > 26 && d.t - (d.said || 0) > 3.4) d.said = d.t, sfx.peep(1);
}

/* ---------- Things that move give a little when they start, and rock when they stop ---------- */
function stepSprings(state, a, dt) {
  const { level, player } = state;
  for (const p of level.platforms) {
    if (p.dx === undefined || p.recycled || p.kind === "drifting" || Math.abs(p.x - player.x) > 560) continue;
    let s = a.springs.get(p);
    const v = p.dx / dt;
    if (!s) {
      if (!v) continue;
      a.springs.set(p, (s = { v: 0, x: 0, s: 0 }));
    }
    s.s += -(v - s.v) * 0.42 - (s.x * 240 + s.s * 11) * dt;
    s.v = v;
    s.x = clamp(s.x + s.s * dt, -4, 4);
  }
}
export const giveOf = (state, p) => (state.settings?.reducedMotion ? 0 : Math.round(state.antics?.springs?.get(p)?.x || 0));

/* ---------- Drawing ---------- */
const PRINT = { wet: ["#1d3b52", 0.4], sticky: ["#c9720c", 0.85], dusty: ["#efe6d2", 0.6] };
const SHAPES = {
  paw: [[0, 0, 4, 2], [-1, -2, 1, 1], [1, -3, 1, 1], [3, -3, 1, 1], [5, -2, 1, 1]], moon: [[0, -2, 2, 1], [-1, -1, 2, 1], [-1, 0, 2, 1], [0, 1, 3, 1]],
  sun: [[1, -3, 2, 1], [0, -1, 4, 2], [-2, -1, 1, 1], [5, -1, 1, 1]], star: [[1, -3, 1, 1], [0, -2, 3, 1], [-1, -1, 5, 1], [0, 0, 1, 1], [2, 0, 1, 1]],
};
/** Under his feet: prints, and the thing he should be wearing. */
export function drawUnder(ctx, state, cam, t) {
  const a = state.antics;
  if (!a) return;
  const shape = SHAPES[TOUCHES[state.settings.skin]?.print] || SHAPES.paw;
  ctx.save();
  for (const f of a.prints) {
    const [c, much] = PRINT[f.kind];
    ctx.globalAlpha = much * Math.min(1, (9 - f.t) / 3);
    for (const [x, y, w, h] of shape) box(ctx, c, f.x - cam.x + (f.flip ? -x : x), f.y - cam.y + y + 1, w, h);
  }
  ctx.restore();
  if (a.spot) {
    const y = a.spot.y - cam.y + Math.sin(t * 2.4) * 3;
    const x = a.spot.x - cam.x;
    box(ctx, "rgba(255, 244, 190, 0.35)", x - 13, y + 4, 26, 2);
    drawSheet(ctx, "ss_hats", a.spot.i, x, y + 1, { rotation: Math.sin(t * 1.7) * 0.08 });
  }
  if (a.loose) drawSheet(ctx, "ss_hats", a.loose.i, a.loose.x - cam.x, a.loose.y - cam.y + 1, { rotation: a.loose.turn, air: true });
}

/** A ribbon of light behind him, only when he has earned it. */
export function drawFlow(ctx, state, cam) {
  const a = state.antics;
  if (!a || a.flow < 0.45 || state.settings.reducedMotion || state.lowQuality) return;
  const k = (a.flow - 0.45) / 0.55;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  a.trail.forEach(([x, y], i) => {
    if (!i) return;
    const u = 1 - i / a.trail.length;
    const h = Math.round(2 + u * 9);
    ctx.fillStyle = `rgba(${i % 2 ? "255, 214, 120" : "120, 236, 220"}, ${0.22 * u * k})`;
    ctx.fillRect(Math.round(x - cam.x - 5), Math.round(y - cam.y - h / 2 + Math.sin(i * 0.7) * 3), 10, h);
  });
  ctx.restore();
}

/** Which way, and how far, the picture of him is still from the cat. */
export const entryShift = (state) => {
  const e = state.antics?.entry;
  return e?.from ? Math.round(e.from * (1 - ease(Math.min(1, e.t / e.seconds)))) : 0;
};

const COATS = { wet: 0.55, dusty: 0.6, sticky: 0.85 };
/** Everything that is on him. `o` is exactly how he was just drawn. */
export function drawWorn(ctx, state, clip, t, x, y, o) {
  const a = state.antics;
  if (!a) return;
  for (const k in COATS) {
    const much = clamp(a.coat[k] * 1.4, 0, 1) * COATS[k];
    if (much < 0.05) continue;
    ctx.save();
    if (k === "sticky") {
      ctx.beginPath();
      ctx.rect(x - 40, y - 15, 80, 20);
      ctx.clip();
    }
    drawCast(ctx, "smudge", clip, t, x, y, { ...o, skin: `coat_${k}`, alpha: much });
    ctx.restore();
  }
  const face = o.flip ? -1 : 1;
  if (a.coat.sticky > 0.2) for (const d of [-9, 4, 11]) {
    const long = 3 + Math.abs(Math.sin(t * 3 + d)) * 5 * a.coat.sticky;
    box(ctx, "#e8890c", x + d, y - 4, 2, long);
  }
  if (a.coat.papery > 0.05) {
    ctx.save();
    ctx.translate(x - face * 6, y - 18);
    ctx.rotate(face * (0.3 + Math.sin(t * 9) * 0.06));
    box(ctx, INK, -6, -6, 12, 13);
    box(ctx, "#fbf3df", -5, -5, 10, 11);
    for (const d of [-3, 0, 3]) box(ctx, "#8b867b", -3, d, 6, 1);
    ctx.restore();
  }
  // Fur, going the way the wind is; or all of it, going outwards.
  const wind = state.world?.wind?.sheltered ? 0 : state.world?.wind?.force || 0;
  if (wind && !state.settings.reducedMotion) for (let i = 0; i < 6; i++) {
    const long = 3 + Math.abs(Math.sin(t * 19 + i * 1.7)) * 4;
    const dir = Math.sign(wind);
    box(ctx, i % 2 ? "#f4e6cf" : "#d8bd9b", x + dir * (4 + i * 2) - (dir < 0 ? long : 0), y - 27 + i * 4, long, 1);
  }
  if (a.hat !== null) {
    const h = headOf(clip, t, o.cell);
    if (h) drawSheet(ctx, "ss_hats", a.hat, x + h.x * face * (o.scaleX || 1), y + h.y * (o.scaleY || 1) + 4 + Math.min(0, a.lag), { flip: o.flip, rotation: face * h.turn + (o.rotation || 0) - a.lagV * 0.0006 });
  }
}

/** Above everybody: what is going on in there. */
export function drawHead(ctx, state, x, top, t) {
  const a = state.antics;
  if (!a || state.photo) return; // nobody else can see them, so neither can the camera
  const calm = state.settings.reducedMotion;
  if (a.dream) {
    const u = a.dream.pop ? 1 + a.dream.pop : ease(Math.min(1, a.dream.t / 0.8));
    const alpha = a.dream.pop ? 1 - a.dream.pop / 0.3 : u;
    const y = Math.max(74, top - 24) + (calm ? 0 : Math.round(Math.sin(t * 1.2) * 3));
    ctx.save();
    ctx.globalAlpha = alpha;
    for (const [dx, dy, s] of [[8, -4, 3], [13, -13, 5]]) box(ctx, INK, x + dx - 1, top + dy - 1, s + 2, s + 2), box(ctx, "#fbf6e9", x + dx, top + dy, s, s);
    ctx.restore();
    drawSheet(ctx, "ss_dreams", a.dream.cell, clamp(x + 34, 56, 584), y, { alpha, scale: a.dream.pop ? u : 0.6 + u * 0.4 });
    return;
  }
  if (!a.thought) return;
  const { t: s, seconds, cell } = a.thought;
  const k = calm ? 1 : clamp(s / 0.16, 0, 1) * clamp((seconds - s) / 0.14, 0, 1);
  if (k <= 0.05) return;
  const by = Math.max(34, top - 22);
  const bx = clamp(x + 24, 22, 618);
  ctx.save();
  ctx.translate(Math.round(bx), Math.round(by));
  ctx.scale(k, k);
  box(ctx, INK, -17, -13, 34, 26);
  box(ctx, INK, -15, -15, 30, 30);
  box(ctx, "#fbf6e9", -15, -11, 30, 22);
  box(ctx, "#fbf6e9", -13, -13, 26, 26);
  drawSheet(ctx, "ss_thoughts", cell, 0, 8, {});
  ctx.restore();
  for (const [dx, dy, r] of [[-13, 18, 5], [-18, 25, 3]]) box(ctx, INK, bx + dx - 1, by + dy - 1, r + 2, r + 2), box(ctx, "#fbf6e9", bx + dx, by + dy, r, r);
}

export function drawDuck(ctx, state, cam, t) {
  const d = state.antics?.duck;
  if (!d) return;
  if (d.bay) {
    // Grown a bit. It has found the donuts. It still has the walk.
    const x = 560 + Math.sin(t * 0.4) * 60;
    drawSheet(ctx, "ss_duckling", Math.abs(state.player.x - x) < 90 ? 11 : loopCell(0, 4, 9, t), x - cam.x, 304 - cam.y, { flip: Math.cos(t * 0.4) < 0 });
    return;
  }
  if (d.x === null || d.gone && state.level.key !== "river6") return;
  box(ctx, "rgba(8, 12, 24, 0.35)", d.x - cam.x - 7, d.y - cam.y - 1, 14, 2);
  // At the last bank it stops, and waves him off.
  drawSheet(ctx, "ss_duckling", d.gone ? 11 : d.clip, d.x - cam.x, d.y - cam.y, { flip: d.flip });
}

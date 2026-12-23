/**
 * How the otter and the squirrel think. Each fight is three parts, each part a short list of
 * moves, and every move is a tell (always the same length) and then the thing itself.
 * No drawing, no sound, no DOM: the scripted players fight exactly these two.
 *
 *   boss.plan   what is left of this round        boss.state   the move he is on
 *   boss.phase  "tell" or "act"                   boss.part    1, 2 or 3 (the music follows it)
 *   shots       everything he has thrown          level.goo    syrup on the boughs
 */
import { aabbOverlap } from "../engine/physics.js";

/** Fair warning, in seconds. The same every single time. */
export const TELL = {
  run: 0.3, hop: 0.35, puff: 0.6, gust: 0.6, slide: 0.7, swing: 0.7, twister: 0.8, breath: 1.3,
  throw: 0.6, rush: 0.8, slam: 0.7, roll: 0.8, winded: 0, hiccup: 0.9, taste: 0.7,
};
/** Being near him is not a mistake. Being in the way of these is. */
const BITES = new Set(["slide", "rush", "roll"]);
export const biting = (boss) => BITES.has(boss.state) && boss.phase === "act";

const ROUNDS = {
  otter: [
    ["run", "hop", "puff:low", "slide", "winded"],
    ["puff:high", "puff:low", "puff:high", "swing", "twister", "winded"],
    ["gust", "run", "slide", "puff:high", "twister", "winded"],
  ],
  squirrel: [["throw", "rush", "winded"], ["throw", "slam", "slam", "winded"], ["throw", "throw", "roll", "winded"]],
};
/** For anybody who wants another go. New order, same fair warnings. */
const TRICKS = {
  otter: [
    ["hop", "puff:low", "puff:high", "slide", "slide", "winded"],
    ["twister", "puff:high", "swing", "puff:low", "twister", "winded"],
    ["gust", "slide", "gust", "hop", "twister", "slide", "winded"],
  ],
  squirrel: [["throw", "throw", "rush", "throw", "rush", "winded"], ["slam", "throw", "slam", "slam", "winded"], ["throw", "throw", "roll", "rush", "roll", "winded"]],
};
const WINDED = { otter: 2.3, squirrel: 1.8 };
const feet = (b) => b.y + b.h;
const mid = (b) => b.x + b.w / 2;
const towards = (boss, player) => (mid(player) < mid(boss) ? -1 : 1);

const shoot = (shots, shot) => shots.push({ vx: 0, vy: 0, ...shot, maxLife: shot.life });
/** A place that hurts for a moment and is never drawn: the end of an eggplant, a tail coming down. */
const sting = (shots, x, y, w, h) => shoot(shots, { kind: "sting", x, y, w, h, life: 0.12 });

function stick(level, x, y, now) {
  const goo = (level.goo ||= []);
  goo.push({ x: x - 30, y, w: 60, age: 0, born: now });
  if (goo.length > 5) goo.shift();
}

/* What each move does: `start` once, when the tell is over; `run` every step after, true when finished. */
const MOVES = {
  run: {
    aim: (b) => { b.goalX = mid(b) > (b.arenaMinX + b.arenaMaxX) / 2 ? b.arenaMinX + 60 : b.arenaMaxX - 100; b.facing = b.goalX < b.x ? -1 : 1; },
    run: (b, c) => { b.x += b.facing * 190 * c.dt; return (b.goalX - b.x) * b.facing <= 0; },
  },
  hop: {
    start: (b) => { b.fromX = b.x; b.goalX = Math.max(b.arenaMinX, Math.min(b.arenaMaxX - b.w, b.x + b.facing * 110)); },
    run: (b) => { const u = Math.min(1, b.t / 0.55); b.x = b.fromX + (b.goalX - b.fromX) * u; b.y = b.baseY - Math.sin(u * Math.PI) * 58; return u >= 1; },
  },
  puff: {
    face: true,
    start: (b, c) => { const low = b.how === "low"; shoot(c.shots, { kind: "puff", x: mid(b) + b.facing * 24 - 13, y: feet(b) - (low ? 24 : 68), w: 26, h: 20, vx: b.facing * 175, life: 3.4 }); c.say("puff", { how: b.how }); },
    lasts: 0.4,
  },
  gust: {
    face: true,
    start: (b, c) => { shoot(c.shots, { kind: "gust", x: mid(b) + b.facing * 34 - 26, y: feet(b) - 22, w: 52, h: 20, vx: b.facing * 225, life: 2.6 }); c.say("puff", { how: "gust" }); },
    lasts: 0.5,
  },
  slide: {
    face: true,
    start: (b, c) => c.say("belly"),
    run: (b, c) => { b.x += b.facing * 300 * c.dt; return b.facing < 0 ? b.x <= b.arenaMinX : b.x >= b.arenaMaxX - b.w; },
  },
  swing: {
    face: true,
    walk: 74, // he comes to you first
    start: (b, c) => { sting(c.shots, b.facing > 0 ? mid(b) + 12 : mid(b) - 74, feet(b) - 44, 62, 38); c.say("swing"); },
    lasts: 0.45,
  },
  twister: {
    face: true,
    start: (b, c) => { shoot(c.shots, { kind: "twister", x: mid(b) + b.facing * 34 - 14, y: feet(b) - 46, w: 28, h: 44, vx: b.facing * 60, life: 4.6 }); c.say("puff", { how: "twister" }); },
    lasts: 0.5,
  },
  /** The big one. Whoever is on the raft goes home. */
  breath: {
    aim: (b) => { b.facing = 1; },
    start: (b, c) => c.say("breath"),
    run: (b, c) => {
      // Standing in it only helps.
      const p = c.player;
      if (p.onGround && p.x > b.x + b.w - 6 && p.x < b.arenaMaxX + 30) p.x += 90 * c.dt;
      return b.t > 1.5;
    },
  },
  throw: {
    face: true,
    start: (b, c) => {
      const long = 0.75;
      const x = mid(b) + b.facing * 26;
      const y = feet(b) - 40;
      const to = Math.max(b.arenaMinX + 14, Math.min(b.arenaMaxX - 14, mid(c.player)));
      const landY = feet(b) - 8;
      const g = 900;
      shoot(c.shots, { kind: "glob", x: x - 7, y, w: 14, h: 12, vx: (to - x) / long, vy: (landY - y - (g * long * long) / 2) / long, g, landY, stays: b.part > 1, life: 2 });
      c.say("fling");
    },
    lasts: 0.5,
  },
  rush: {
    face: true,
    start: (b, c) => c.say("rush"),
    run: (b, c) => { b.x += b.facing * 235 * c.dt; return b.facing < 0 ? b.x <= b.arenaMinX : b.x >= b.arenaMaxX - b.w; },
  },
  slam: {
    face: true,
    start: (b, c) => { b.fromX = b.x; b.goalX = Math.max(b.arenaMinX, Math.min(b.arenaMaxX - b.w, mid(c.player) - b.w / 2)); b.slammed = false; c.say("rush"); },
    run: (b, c) => {
      const u = Math.min(1, b.t / 0.55);
      b.x = b.fromX + (b.goalX - b.fromX) * u;
      b.y = b.baseY - Math.sin(u * Math.PI) * 74;
      if (u >= 1 && !b.slammed) {
        b.slammed = true;
        sting(c.shots, mid(b) - 54, feet(b) - 18, 108, 16);
        stick(c.level, mid(b), feet(b), c.elapsed);
        c.say("slam");
      }
      return b.t > 0.95;
    },
  },
  roll: {
    face: true,
    start: (b, c) => c.say("rush"),
    run: (b, c) => {
      b.x += b.facing * 285 * c.dt;
      const patch = (c.level.goo || []).find((g) => g.age > 0.8 && Math.abs(g.y - feet(b)) < 6 && mid(b) > g.x + 8 && mid(b) < g.x + g.w - 8);
      if (patch) { b.glued = true; b.stuck = true; b.x = patch.x + patch.w / 2 - b.w / 2; c.say("glued"); return true; }
      return b.facing < 0 ? b.x <= b.arenaMinX : b.x >= b.arenaMaxX - b.w;
    },
  },
  /** Once each, near the end: all that build-up, and then not that. */
  hiccup: { aim: (b) => { b.facing = 1; }, start: (b, c) => c.say("hiccup"), lasts: 0.8 },
  taste: { face: true, start: (b, c) => c.say("taste"), lasts: 0.8 },
  winded: { start: (b, c) => c.say("winded"), run: (b) => b.t > (b.short || WINDED[b.kind]) },
};

function begin(boss, player) {
  const rounds = boss.tricky ? TRICKS : ROUNDS;
  boss.facing ??= towards(boss, player);
  if (!boss.plan?.length) {
    if (boss.kind === "otter") {
      boss.part = Math.min(3, (boss.round ||= 0) + 1);
      boss.plan = boss.round >= 3 ? ["breath", "winded"] : [...rounds.otter[boss.round]];
      boss.short = boss.round >= 3 ? 1.1 : 0;
    } else {
      boss.part = Math.min(3, (boss.tier || 0) + 1);
      boss.plan = [...rounds.squirrel[boss.part - 1]];
      boss.short = 0;
    }
    if (boss.part === 3 && !boss.surprised) {
      boss.surprised = true;
      boss.plan.unshift(boss.kind === "otter" ? "hiccup" : "taste");
    }
  }
  const [state, how] = boss.plan[0].split(":");
  Object.assign(boss, { state, how, phase: "tell", t: 0 });
  if (MOVES[state].face) boss.facing = towards(boss, player);
  MOVES[state].aim?.(boss);
}

/** Being stood on ends the round there and then. */
export function stagger(boss) {
  boss.y = boss.baseY;
  boss.plan = ["winded"];
  boss.short = 0.8;
  boss.round = (boss.round || 0) + 1;
  Object.assign(boss, { state: "winded", how: undefined, phase: "act", t: 0 });
}

export function stepBrain(boss, level, player, shots, dt, elapsed, events = []) {
  if (!boss?.active || boss.defeated || boss.passed || !(boss.kind in ROUNDS)) return;
  boss.baseY ??= boss.y;
  boss.animTime = (boss.animTime || 0) + dt;
  if (boss.hurtTimer > 0) boss.hurtTimer = Math.max(0, boss.hurtTimer - dt);
  stepShots(boss, level, player, shots, dt, elapsed, events);
  if (boss.climb || boss.glued) return;

  // The same thing three times over: he gets smug about it, and a touch slower. Nobody mentions this.
  if (player.hp < (boss.sawHp ?? player.hp)) {
    const m = (boss.misses ||= {});
    m[boss.state] = (m[boss.state] || 0) + 1;
    if (m[boss.state] >= 3) boss.smug = true;
  }
  boss.sawHp = player.hp;
  const step = dt * (boss.smug ? 0.82 : 1);

  if (!boss.phase) begin(boss, player);
  const move = MOVES[boss.state];
  boss.t += step;
  const say = (what, more) => events.push({ type: "boss", what, who: boss.kind, x: mid(boss), y: feet(boss) - 24, facing: boss.facing, ...more });
  const c = { level, player, shots, dt: step, elapsed, say };
  if (boss.phase === "tell") {
    // Swinging something needs somebody to swing it at.
    if (move.walk && Math.abs(mid(player) - mid(boss)) > move.walk && (boss.walked = (boss.walked || 0) + step) < 1.6) {
      boss.facing = towards(boss, player);
      boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX - boss.w, boss.x + boss.facing * 130 * step));
      boss.walking = true;
      boss.t = 0;
      return;
    }
    if (boss.t === step) say("tell", { move: boss.state });
    boss.walking = false;
    if (boss.t < TELL[boss.state]) return;
    boss.phase = "act";
    boss.t = 0;
    boss.walked = 0;
    move.start?.(boss, c);
    return;
  }
  if (!(move.run ? move.run(boss, c) : boss.t > move.lasts)) return;
  boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX - boss.w, boss.x));
  if (!boss.climb) boss.y = boss.baseY;
  if (boss.state === "winded" && !boss.staggered) {
    if (boss.kind === "otter" && boss.round < 3) boss.round += 1;
  }
  boss.plan.shift();
  boss.phase = null;
  if (!boss.glued) begin(boss, player);
}

function stepShots(boss, level, player, shots, dt, elapsed, events) {
  for (const g of level.goo || []) g.age += dt;
  if (level.goo) level.goo = level.goo.filter((g) => g.age < 14);
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    if (s.g) s.vy += s.g * dt;
    if (s.kind === "twister") {
      // It wants to know where he is going. It is not quick about it.
      const want = Math.sign(mid(player) - mid(s)) * 84;
      s.vx += Math.max(-150 * dt, Math.min(150 * dt, want - s.vx));
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (s.kind === "glob" && s.y >= s.landY) {
      if (s.stays) stick(level, mid(s), boss.baseY + boss.h, elapsed);
      events.push({ type: "boss", what: "splat", who: boss.kind, x: mid(s), y: s.landY + 8 });
      s.life = 0;
    }
    if (s.life <= 0) shots.splice(i, 1);
  }
}

/** Fresh syrup is a slide. Old syrup is a mistake. Runs before he moves. */
export function stepGoo(level, player, events = []) {
  player.gooey = null;
  if (!level.goo?.length || !player.onGround) return;
  const at = level.goo.find((g) => Math.abs(player.y + player.h - g.y) < 4 && mid(player) > g.x && mid(player) < g.x + g.w);
  if (!at) return;
  if (at.age < 1.4) {
    player.gooey = "fresh";
    if (Math.abs(player.vx) > 60 && player.slideTimer <= 0) {
      player.slideTimer = 0.3;
      player.vx = Math.sign(player.vx) * 270;
      events.push({ type: "boss", what: "slip", x: mid(player), y: player.y + player.h });
    }
  } else {
    player.gooey = "old";
    player.vx = Math.max(-72, Math.min(72, player.vx));
  }
}

export const shotHits = (player, shots) => player.invulnTimer <= 0 && player.dashTimer <= 0 && shots.some((s) => aabbOverlap(player, s));

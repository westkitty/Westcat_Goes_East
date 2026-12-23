/**
 * Rules that belong to one or two rooms each: a parcel that rides a cart, a hand that tidies,
 * rain that loosens limbs, a tarp that sails. No drawing and no DOM.
 */
import { aabbOverlap } from "../engine/physics.js";
import { windAt } from "./gimmicks.js";

const byId = (level, id) => level.platforms.find((p) => p.id === id);
const riding = (player, p) => player.onGround && player.standingPlatform === p;
const slide = (now, to, step) => (now < to ? Math.min(to, now + step) : Math.max(to, now - step));

/** Moves a thing and tells whoever stands on it how far it went. */
function moveTo(p, x, y) {
  p.dx = x - p.x;
  p.dy = y - p.y;
  p.x = x;
  p.y = y;
}

/** The hand from off-screen. It puts small things back. It has never once looked up. */
export const TIDY = { wait: 0.8, carry: 1.2 };
function tidyUp(p, player, dt, events) {
  p.tidy.home ??= { x: p.x, y: p.y };
  if (p.push.state !== "placed") return;
  p.tidy.t = (p.tidy.t || 0) + dt;
  const u = (p.tidy.t - TIDY.wait) / TIDY.carry;
  if (u < 0) return;
  const { home } = p.tidy;
  const { to } = p.push;
  p.hidden = true;
  const k = Math.min(1, u);
  p.x = to.x + (home.x - to.x) * k;
  p.y = to.y + (home.y - to.y) * k - Math.sin(k * Math.PI) * 46;
  if (u < 1 || aabbOverlap(player, { x: home.x - 4, y: home.y - 4, w: p.w + 8, h: p.h + 8 })) return;
  p.tidy.times = (p.tidy.times || 0) + 1;
  p.tidy.t = 0;
  p.hidden = false;
  Object.assign(p.push, { state: "rest", moved: 0, fallTime: 0, from: undefined });
  events.push({ type: "tidied", x: p.x + p.w / 2, y: p.y + p.h });
}

/** Up and down the corridor for ever. It waits at each end, and it never runs anybody over. */
function trundle(p, player, dt, events) {
  const m = p.mail;
  m.dir ??= 1;
  m.rest ??= m.wait;
  m.bump = Math.max(0, (m.bump || 0) - dt);
  if (m.rest > 0) {
    m.rest -= dt;
    p.vx = 0;
    moveTo(p, p.x, p.y);
    return;
  }
  const end = m.dir > 0 ? m.to : m.from;
  // It gathers pace and it slows down in good time. There is a teapot on it.
  const pace = Math.min(m.speed, 24 + Math.abs(end - p.x) * 1.6, (m.pace = Math.min(m.speed, (m.pace || 0) + 120 * dt)) + 12);
  p.vx = m.dir * pace;
  moveTo(p, slide(p.x, end, pace * dt), p.y);
  if (p.x === end) {
    Object.assign(m, { dir: -m.dir, rest: m.wait, pace: 0 });
    events.push({ type: "mailstop", x: p.x + p.w / 2, y: p.y });
  }
  const front = { x: m.dir > 0 ? p.x + p.w - 8 : p.x - 6, y: p.y + 8, w: 14, h: 32 };
  if (m.bump > 0 || !player.onGround || riding(player, p) || !aabbOverlap(player, front)) return;
  m.bump = 0.9;
  Object.assign(player, { vx: m.dir * 170, vy: -230, onGround: false, standingPlatform: null });
  events.push({ type: "bumped", x: front.x + 7, y: front.y });
}

/** The bookshop keeper: an arm, a cuff, and a great deal of patience. */
export const SHELVE = { start: 0.4, each: 1.05 };
function stepShop(level, player, dt, events) {
  const shop = level.shop;
  const books = level.loose.filter((it) => it.kind === "book");
  const off = books.filter((it) => it.state);
  if (shop.won) return;
  if (off.length >= shop.need) {
    Object.assign(shop, { won: true, hand: null });
    const treat = (level.pickups || []).find((k) => k.shop);
    if (treat) treat.hidden = false;
    events.push({ type: "open", x: treat?.x + 10, y: treat?.y + 10 });
    return;
  }
  if (shop.hand) {
    const { it } = shop.hand;
    shop.hand.t += dt;
    if (shop.hand.t < SHELVE.each) return;
    // Not on top of a cat. He'll wait.
    if (aabbOverlap(player, { x: it.homeX - 6, y: it.homeY - 20, w: 24, h: 22 })) return;
    Object.assign(it, { state: undefined, x: it.homeX, y: it.homeY, angle: 0, vx: 0, vy: 0, reshelved: true });
    events.push({ type: "tidied", x: it.x + 6, y: it.y });
    shop.hand = null;
    return;
  }
  const next = off.find((it) => it.state === "gone" || it.life < 1.5);
  shop.wait = next ? (shop.wait || 0) + dt : 0;
  if (next && shop.wait > (shop.begun ? 0.15 : SHELVE.start)) Object.assign(shop, { hand: { it: next, t: 0 }, begun: true, wait: 0 });
}

/** Blown across, left there a moment, then carried slowly back. The same every time. */
function blownX({ from, to, wait, out, hold, back }, elapsed) {
  const go = (to - from) / out;
  const come = (to - from) / back;
  let t = elapsed % (wait + go + hold + come);
  if (t < wait) return from;
  if ((t -= wait) < go) return from + t * out;
  if ((t -= go) < hold) return to;
  return to - (t - hold) * back;
}
export const breathSoon = (b, elapsed) => {
  const t = elapsed % (b.wait + (b.to - b.from) / b.out + b.hold + (b.to - b.from) / b.back);
  return t < b.wait && b.wait - t < 0.8 ? 1 - (b.wait - t) / 0.8 : t >= b.wait && t < b.wait + (b.to - b.from) / b.out ? 2 : 0;
};

export function stepRoomsBefore(level, world, player, dt, elapsed, events) {
  for (const p of level.platforms) {
    if (p.carriedBy && p.push.state === "placed") {
      const cart = byId(level, p.carriedBy);
      p.seat ??= p.x - cart.x;
      moveTo(p, cart.x + p.seat, cart.y - p.h);
      if (Math.abs(p.dx) > 20) p.dx = 0;
    }
    if (p.brittle && !p.hidden) {
      const by = byId(level, p.brittle);
      if (by && !by.hidden && aabbOverlap(p, { x: by.x - 2, y: by.y - 2, w: by.w + 26, h: by.h + 8 })) {
        p.hidden = true;
        events.push({ type: "burst", x: p.x + p.w / 2, y: p.y + p.h / 2, look: p.look });
      }
    }
    if (p.partOf) {
      const whole = byId(level, p.partOf);
      p.hidden = Boolean(whole.push.state && whole.push.state !== "rest");
      if (!p.hidden) moveTo(p, whole.x + whole.w, p.y);
    }
    if (p.tidy) tidyUp(p, player, dt, events);
    if (p.mail) trundle(p, player, dt, events);
    if (p.blown) {
      const was = breathSoon(p.blown, elapsed - dt);
      if (was < 2 && breathSoon(p.blown, elapsed) === 2) events.push({ type: "breath", x: p.x, y: p.y - 40 });
      moveTo(p, blownX(p.blown, elapsed), p.y);
    }
    if (p.tarp) {
      const { force } = windAt(level, { x: p.x + p.w / 2, y: p.y - 40 }, elapsed);
      const on = riding(player, p);
      p.sailing = slide(p.sailing || 0, on ? force * p.tarp.pull || -20 : -150, 420 * dt);
      moveTo(p, Math.max(p.tarp.from, Math.min(p.tarp.to, p.x + p.sailing * dt)), p.y);
      p.full = Boolean(force) && on;
    }
    if (p.pair) {
      const other = byId(level, p.pair.with);
      const { top, bottom, rate } = p.pair;
      const middle = (top + bottom) / 2;
      const want = riding(player, p) ? bottom : riding(player, other) ? top : middle;
      moveTo(p, p.x, slide(p.y, want, rate * dt));
    }
    if (p.nervy) {
      // A log with two on it. Fuss makes it spin faster; sitting still calms everybody down.
      const fuss = riding(player, p) && Math.abs(player.vx) > 70;
      p.nerve = Math.max(0, Math.min(1, (p.nerve || 0) + (fuss ? 1.1 : -0.8) * dt));
      p.roll *= 1 + p.nerve * 2;
    }
  }
}

/* ---------- Rain: a slow clock. Each downpour brings down the next loose limb. ---------- */
function stepRain(level, world, player, dt, events) {
  const r = level.rain;
  world.rain ??= { t: 0, heavy: false, falls: 0 };
  const w = world.rain;
  if (player.x > r.from && player.x < r.to) w.t += dt;
  const was = w.heavy;
  w.heavy = w.t > 0 && w.t % (r.calm + r.pour) > r.calm;
  if (w.heavy && !was) w.falls += 1;
  const into = (w.t % (r.calm + r.pour)) - r.calm;
  for (const p of level.platforms) {
    if (p.loosened !== w.falls || p.state !== "cracked" || !w.heavy || into < 0.5) continue;
    Object.assign(p, { state: "cracking", timer: 0.7 });
    events.push({ type: "crack", x: p.x + p.w / 2, y: p.y });
  }
}

/* ---------- Feathers that stick just above wherever he was standing ---------- */
const STEP = 46;
function stepAimedFeathers(level, world, player, dt, events) {
  const zone = level.aimFeathers;
  const pool = level.platforms.filter((p) => p.feather?.aimed);
  const flying = pool.find((p) => p.feather.t !== undefined && !p.feather.stuck);
  if (flying) {
    flying.feather.t += dt;
    if (flying.feather.t >= 1) {
      flying.feather.stuck = true;
      flying.hidden = false;
      world.aimRest = 0.3;
      events.push({ type: "feather", x: flying.x + flying.w / 2, y: flying.y });
    }
    return;
  }
  world.aimRest = (world.aimRest ?? 0.5) - dt;
  if (world.aimRest > 0 || !player.onGround || player.x < zone.from || player.x > zone.to) return;
  const x = Math.round(Math.max(zone.from, Math.min(zone.to - 56, player.x + player.w / 2 + player.facing * 42 - 28)));
  const y = Math.round(player.y + player.h - STEP);
  if (y < zone.top || pool.some((p) => p.feather.stuck && Math.abs(p.x - x) < 40 && Math.abs(p.y - y) < 20)) return;
  const next = pool.find((p) => !p.feather.stuck) || [...pool].sort((a, b) => a.feather.age - b.feather.age).find((p) => p !== player.standingPlatform);
  world.aimCount = (world.aimCount || 0) + 1;
  Object.assign(next, { x, y, prevX: x, prevY: y, hidden: true });
  Object.assign(next.feather, { t: 0, stuck: false, age: world.aimCount });
  events.push({ type: "featherWarn", x, y });
}

export function stepRoomsAfter(level, world, player, dt, events) {
  if (level.rain) stepRain(level, world, player, dt, events);
  if (level.shop) stepShop(level, player, dt, events);
  if (level.aimFeathers) stepAimedFeathers(level, world, player, dt, events);
  for (const p of level.platforms) {
    // One limb lands on the next, which lands on the next.
    if (p.knocks && p.kind === "branch" && p.state === "lodged" && !p.knocked) {
      p.knocked = true;
      const next = byId(level, p.knocks);
      if (next.state === "cracked") Object.assign(next, { state: "cracking", timer: 0.3 });
      events.push({ type: "knock", x: p.x + p.w, y: p.y });
    }
  }
}

/** Jars, dominoes: one goes and tells its neighbours. */
export function tellNeighbours(all, it, dt, events) {
  if (it.kind !== "jar" || it.told) return;
  it.tell = (it.tell || 0) + dt;
  if (it.tell < 0.045) return;
  it.told = true;
  for (const n of all) {
    if (n.kind !== "jar" || n.state || Math.abs(n.x - it.homeX) > 26 || Math.abs(n.y - it.homeY) > 50) continue;
    const dir = Math.sign(n.x - it.homeX) || 1;
    Object.assign(n, { state: "fly", homeX: n.x, homeY: n.y, vx: dir * (30 + (n.x % 40)), vy: -60 - ((n.x * 7) % 70), spin: dir * (4 + (n.x % 5)), angle: 0, life: 1.8 + (n.x % 7) * 0.1 });
    if (n.x % 3 < 1) events.push({ type: "loose", x: n.x, y: n.y, kind: "jar" });
  }
}

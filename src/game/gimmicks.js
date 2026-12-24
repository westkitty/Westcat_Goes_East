/**
 * One rule set per level gimmick: push, sink, roll, wind, bait.
 * (Springs, drifting logs and breaking branches live in engine/physics.js.)
 * No drawing and no DOM here, so tests can play the same simulation as the browser.
 */
import { aabbOverlap } from "../engine/physics.js";

const FALL_GRAVITY = 900;

/* ---------- Push: a loose object slides, falls, and lands in a set spot ---------- */
// platform.push = { dir, speed, edge, to: {x,y}, nudge, rollSpeed, stopX, knocks, stuck }

function release(item) {
  item.push.state = "rolling";
  item.hidden = true; // loose things never block or crush the cat
}

function stepLooseItem(level, item, dt, events) {
  const push = item.push;
  if (push.state === "rolling") {
    item.x += push.dir * push.rollSpeed * dt;
    if ((push.stopX - item.x) * push.dir <= 0) {
      item.x = push.stopX;
      if (push.to) push.state = "falling";
      else push.state = "done";
      const next = push.knocks && level.platforms.find((p) => p.id === push.knocks);
      if (next) release(next);
      events.push({ type: "knock", x: item.x + item.w, y: item.y });
    }
  } else if (push.state === "falling") {
    push.from ||= { x: item.x, y: item.y };
    push.fallTime = (push.fallTime || 0) + dt;
    const drop = push.to.y - push.from.y;
    const t = Math.min(1, (0.5 * FALL_GRAVITY * push.fallTime ** 2) / drop);
    item.y = push.from.y + drop * t;
    item.x = push.from.x + (push.to.x - push.from.x) * Math.sqrt(t);
    if (t >= 1) {
      push.state = "placed";
      item.hidden = false;
      events.push({ type: push.small ? "clink" : "placed", x: item.x + item.w / 2, y: item.y + item.h });
      return true;
    }
  }
  return false;
}

export function stepPushables(level, player, input, dt, events = []) {
  let pushing = null;
  for (const item of level.platforms) {
    const push = item.push;
    if (!push) continue;
    push.state ||= "rest";
    if (stepLooseItem(level, item, dt, events) && aabbOverlap(player, item)) {
      player.y = item.y - player.h; // it landed under him: he is a cat, he is on top
      player.vy = 0;
    }
    if (push.state !== "rest") continue;

    const front = push.dir > 0 ? item.x - (player.x + player.w) : player.x - (item.x + item.w);
    const touching =
      player.onGround &&
      input.moveX * push.dir > 0.3 &&
      Math.abs(front) <= 2 &&
      player.y < item.y + item.h &&
      player.y + player.h > item.y;
    push.near = Math.abs(front) < 60 && Math.abs(player.y + player.h - item.y - item.h) < 40;
    if (!touching || push.stuck) continue;
    pushing = item;
    item.x += push.dir * push.speed * dt;
    player.vx = push.dir * push.speed;
    push.moved = (push.moved || 0) + push.speed * dt;
    if (push.nudge && push.moved >= push.nudge) release(item);
    else if (push.edge !== undefined && (item.x - push.edge) * push.dir >= 0) {
      push.state = "falling";
      item.hidden = true;
      events.push({ type: "tip", x: item.x, y: item.y });
    }
  }
  return pushing;
}

/* ---------- Ride: sinking and rolling logs ---------- */
// platform.sink = { delay, speed, depth }   platform.rollCycle = { speed, hold, rest }

export function stepLogs(level, player, dt, elapsed) {
  for (const p of level.platforms) {
    if (p.sink) {
      if (p.frogged > 0) p.frogged -= dt;
      const ridden = p.frogged > 0 || (player.onGround && player.standingPlatform === p);
      p.baseY ??= p.y;
      p.sinkTimer = ridden ? (p.sinkTimer || 0) + dt : 0;
      const before = p.y;
      if (p.sinkTimer > p.sink.delay) p.y = Math.min(p.baseY + p.sink.depth, p.y + p.sink.speed * dt);
      else if (!ridden) p.y = Math.max(p.baseY, p.y - p.sink.speed * 0.7 * dt);
      p.dy = p.y - before;
    }
    if (p.rollCycle) {
      const { speed, hold, rest } = p.rollCycle;
      const t = elapsed % (2 * (hold + rest));
      p.roll = t < hold ? speed : t >= hold + rest && t < 2 * hold + rest ? -speed : 0;
      p.nextRoll = t < hold + rest ? -speed : speed;
    }
    if (p.roll) p.spin = (p.spin || 0) + p.roll * dt;
  }
}

/* ---------- Wind ---------- */
// zone = { from, to, force } or { from, to, force, cycle: { blow, calm } }

export function windAt(level, player, elapsed) {
  const zone = (level.windZones || []).find((z) => player.x >= z.from && player.x < z.to);
  if (!zone) return { force: 0, next: 0, sheltered: false, steady: true };
  let force = zone.force;
  let next = zone.force;
  if (zone.cycle) {
    const { blow, calm } = zone.cycle;
    const t = elapsed % (zone.oneWay ? blow + calm : 2 * (blow + calm));
    force = t < blow ? zone.force : t >= blow + calm && t < 2 * blow + calm ? -zone.force : 0;
    next = t < blow + calm && !zone.oneWay ? -zone.force : zone.force;
  }
  const sheltered = player.y > (zone.below ?? level.shelterBelowY ?? Infinity);
  return { force, next, sheltered, steady: !zone.cycle };
}

/* ---------- Bait: the Owl dives where you stood ---------- */

const OWL = { hoverX: 170, hoverY: 205, radius: 13, skim: 170, rest: 1.1, lock: 0.4, feet: 57 };

export function createOwl() {
  return { state: "away", timer: 0, x: -80, y: 40, target: null, dives: 0, misses: 0 };
}

export function wallInReach(level, target) {
  return (level.platforms || []).find(
    (w) =>
      w.wall &&
      !w.hidden &&
      w.x + w.w > target.x &&
      w.x <= target.x + OWL.skim &&
      target.y > w.y &&
      target.y < w.y + w.h
  );
}

export function stepOwl(level, owl, player, dt, events = []) {
  const zone = (level.owlZones || []).find(
    (z) => player.x >= z.from && player.x < z.to && (!z.wall || level.platforms.some((w) => w.wall === z.wall && !w.hidden))
  );
  const hover = { x: player.x + player.w / 2 - OWL.hoverX, y: Math.max(24, player.y + 15 - OWL.hoverY) };
  // Somewhere he can be answered back, it comes round in front and down to eye level.
  owl.ahead = Boolean(level.crystals && player.x > level.crystals.from - 160 && player.x < level.crystals.to);
  if (owl.ahead) {
    // It stands to throw, and flaps back a bit further on when he gets near.
    if (owl.perch === undefined || owl.perch - player.x < 130 || owl.perch - player.x > 380) owl.perch = player.x + 250;
    const off = Math.abs(owl.perch - owl.x);
    Object.assign(hover, { x: owl.perch, y: (level.ground ?? 304) - OWL.feet - Math.min(70, off * 0.5) });
  } else owl.perch = undefined;
  owl.stands = owl.ahead && Math.abs(hover.x - owl.x) < 5 && Math.abs(hover.y - owl.y) < 4;
  const ease = (k) => {
    owl.x += (hover.x - owl.x) * Math.min(1, dt * k);
    owl.y += (hover.y - owl.y) * Math.min(1, dt * k);
  };
  owl.timer -= dt;

  if (["beaten", "landing", "landed"].includes(owl.state)) return;
  if (owl.state === "away") {
    ease(3);
    if (zone && owl.timer <= 0) {
      owl.state = "aim";
      owl.zone = zone;
      owl.timer = zone.aim;
    }
  } else if (owl.state === "aim") {
    ease(5);
    if (!zone) {
      owl.state = "away";
      owl.target = null;
      return;
    }
    // The line follows the cat's feet, and only a cat on solid ground gives it a height.
    const midY = player.onGround ? player.y + 15 : owl.target?.y ?? player.y + 15;
    owl.target = { x: player.x + player.w / 2, y: midY };
    if (owl.timer <= 0 && player.onGround) {
      owl.state = "lock";
      owl.timer = OWL.lock;
      owl.x = owl.target.x - OWL.hoverX;
      owl.y = owl.target.y - OWL.hoverY;
      owl.wall = wallInReach(level, owl.target) || null;
      events.push({ type: "lock", x: owl.target.x, y: owl.target.y });
    }
  } else if (owl.state === "lock") {
    if (owl.timer <= 0) {
      owl.state = "dive";
      owl.dives += 1;
    }
  } else if (owl.state === "dive") {
    const dx = owl.target.x - owl.x;
    const dy = owl.target.y - owl.y;
    const dist = Math.hypot(dx, dy);
    const step = owl.zone.speed * dt;
    if (step >= dist) {
      owl.x = owl.target.x;
      owl.y = owl.target.y;
      owl.state = "skim";
    } else {
      owl.x += (dx / dist) * step;
      owl.y += (dy / dist) * step;
    }
  } else if (owl.state === "skim") {
    owl.x += owl.zone.speed * dt;
    const wall = level.platforms.find(
      (w) => w.wall && !w.hidden && owl.x + OWL.radius > w.x && owl.x < w.x + w.w && owl.y > w.y && owl.y < w.y + w.h
    );
    if (wall) {
      wall.hits = (wall.hits || 1) - 1;
      const last = wall.hits <= 0;
      if (last) wall.hidden = true;
      events.push({ type: last ? (wall.finale ? "enormous" : "smash") : "crack", x: wall.x, y: owl.y, wall });
      owl.state = last && wall.finale ? "beaten" : "dazed";
      owl.timer = 1.2;
      owl.target = null;
    } else if (owl.x > owl.target.x + OWL.skim) {
      owl.misses += 1;
      owl.state = "dazed";
      owl.timer = 0.4;
      owl.target = null;
    }
  } else if (owl.state === "dazed" && owl.timer <= 0) {
    owl.state = "away";
    // A trick it has picked up since: every other miss, it comes straight back round.
    owl.timer = owl.tricky && owl.misses % 2 === 1 ? 0.1 : OWL.rest;
  }

  if ((owl.state === "dive" || owl.state === "skim") && player.invulnTimer <= 0) {
    const r = OWL.radius;
    if (aabbOverlap(player, { x: owl.x - r, y: owl.y - r, w: r * 2, h: r * 2 })) {
      player.hp = Math.max(0, player.hp - 1);
      player.invulnTimer = 1.1;
      player.vx = 160;
      player.vy = -200;
      player.onGround = false;
      events.push({ type: "hurt", x: player.x, y: player.y });
      // Catching him ends the dive: only a dodge lets it hit the wall.
      owl.state = "dazed";
      owl.timer = 0.4;
      owl.target = null;
    }
  }
}

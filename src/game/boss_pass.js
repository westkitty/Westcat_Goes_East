/**
 * Bosses can be beaten or got past. Getting past uses the level's own gimmick, and the
 * boss's own attack opens the way. Hits still work: enough of them end it too.
 *   boss.passed   the gimmick did it       boss.defeated   hits did it
 */
import { aabbOverlap } from "../engine/physics.js";

const find = (level, id) => level.platforms.find((p) => p.id === id);

function pass(boss, events, how) {
  if (boss.passed) return;
  boss.passed = true;
  boss.how = how;
  events.push({ type: "passed", how });
}

/** The otter's breath fills a root-sail and blows the cat over the river. */
function otter(level, boss, player, clouds, events) {
  const sail = find(level, boss.sail);
  if (!sail) return;
  const riding = player.onGround && player.standingPlatform === sail;
  if (!sail.glide.freed && riding) {
    const catcher = { x: sail.x, y: sail.y - 64, w: sail.w, h: 66 };
    if (boss.defeated || clouds.some((c) => aabbOverlap(catcher, c))) {
      sail.glide.freed = true;
      sail.glide.rest = 9;
      events.push({ type: "sail", x: sail.x + sail.w / 2, y: sail.y });
    }
  }
  // Home side of the far bank: he is winded, still holding the eggplant.
  if (!boss.defeated && player.onGround && player.x > boss.passX) {
    pass(boss, events, "blown");
    clouds.length = 0;
    boss.state = "recovery";
    boss.pose = "recovery";
  }
}

/** The squirrel's own rushes bend, break and bind the way up. */
function squirrel(level, boss, player, dt, events) {
  const tier = boss.tiers[boss.tier ??= 0];
  const open = (t) => {
    const p = t && find(level, t.limb);
    if (!p || t.done) return;
    t.done = true;
    if (p.kind === "branch" && p.state === "cracked") {
      p.state = "cracking";
      p.timer = 0.12;
    }
    events.push({ type: "limb", x: p.x + p.w / 2, y: p.y, how: t.how });
  };
  if (boss.defeated) return boss.tiers.forEach(open);
  if (boss.climb) {
    boss.climb.t += dt / 0.7;
    const t = Math.min(1, boss.climb.t);
    boss.x = boss.climb.x + (boss.climb.to.x - boss.climb.x) * t;
    boss.y = boss.climb.y + (boss.climb.to.y - boss.climb.y) * t - Math.sin(t * Math.PI) * 30;
    boss.pose = "peel";
    boss.state = "peel";
    boss.stateTimer = 0.9;
    if (t >= 1) boss.climb = null;
    return;
  }
  if (tier && boss.state === "rush") {
    const mid = boss.x + boss.w / 2;
    if (mid > tier.mark[0] && mid < tier.mark[1]) {
      open(tier);
      boss.tier += 1;
      const next = boss.tiers[boss.tier];
      if (next) {
        boss.climb = { t: 0, x: boss.x, y: boss.y, to: { x: next.start, y: next.y - boss.h } };
        boss.arenaMinX = next.range[0];
        boss.arenaMaxX = next.range[1];
        boss.baseY = next.y - boss.h;
      } else {
        boss.stuck = true;
        pass(boss, events, "glued");
      }
    }
  }
  if (player.onGround && player.y + player.h < boss.passY) pass(boss, events, "climbed");
}

/** The Owl's dives open the trail. It wears itself out missing. */
function owl(level, world, boss, player, dt, events) {
  const o = world.owl;
  if (!o) return;
  const tired = level.owlRest && (o.dives >= level.owlRest.afterDives || player.x > level.owlRest.x - 160);
  if (tired && !boss.landed && ["away", "dazed", "aim"].includes(o.state)) {
    o.state = "landing";
    o.target = null;
  }
  if (o.state === "landing") {
    // Straight down to its spot, however far ahead the cat has gone.
    const { x, y } = level.owlRest;
    const far = Math.hypot(x - o.x, y - o.y);
    const stride = Math.max(190, far * 1.6) * dt;
    if (far <= stride) {
      boss.landed = true;
      o.x = x;
      o.y = y;
      events.push({ type: "owlLanded", x, y });
    } else {
      o.x += ((x - o.x) / far) * stride;
      o.y += ((y - o.y) / far) * stride;
    }
  }
  if (boss.landed) {
    o.state = "landed";
    o.target = null;
    if (!boss.walkT && player.x > level.owlRest.x + 90) boss.walkT = 0.001;
    if (boss.walkT) {
      boss.walkT += dt;
      if (boss.walkT > 1.2) pass(boss, events, "walked");
    }
  }
  if (boss.passX && player.onGround && player.x > boss.passX) pass(boss, events, "weathered");
  if (events.some((e) => e.type === "enormous")) pass(boss, events, "missed");
  if (boss.defeated && o.state !== "beaten" && o.state !== "landed") {
    o.state = "beaten";
    o.target = null;
    for (const w of level.platforms) if (w.wall && !w.hidden) {
      w.hidden = true;
      events.push({ type: "smash", x: w.x, y: w.y + w.h / 2, wall: w });
    }
  }
  boss.x = o.x - boss.w / 2;
  boss.y = o.y - boss.h / 2;
}

export function stepBossPass(level, world, boss, player, clouds, dt, events) {
  if (!boss?.active) return;
  if (boss.kind === "otter") otter(level, boss, player, clouds, events);
  else if (boss.kind === "squirrel") squirrel(level, boss, player, dt, events);
  else owl(level, world, boss, player, dt, events);
}

/** A stomp or yowl lands. Returns true when that was the last one. */
export function hitBoss(boss, world, damage = 1) {
  // One opening, one hit: no bouncing on the same boss until it is over.
  if (boss.defeated || boss.passed || boss.landed || boss.hurtTimer > 0) return false;
  boss.hp -= damage;
  boss.hurtTimer = 0.5;
  const o = world.owl;
  if (o && o.state !== "beaten") {
    o.state = "away"; // it has had enough of being stood on and climbs out of reach
    o.timer = 1.4;
    o.target = null;
  } else if (boss.kind === "otter" && boss.state === "inhale") {
    boss.state = "recovery";
    boss.stateTimer = 1.2;
  }
  return boss.hp <= 0;
}

/** Is it possible to be hurt by touching the boss right now? */
export function bossBites(boss, world) {
  if (boss.passed || boss.defeated || boss.climb || boss.landed) return false;
  if (world.owl) return false; // its dives do their own hurting
  return boss.state !== "recovery";
}

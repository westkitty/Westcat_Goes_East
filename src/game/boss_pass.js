/**
 * Bosses are got past, never beaten: they have all the health in the world. Getting past uses the
 * level's own gimmick, and the boss's own attack opens the way. A hit only knocks him off his stride.
 *   boss.passed   the gimmick did it
 */
import { biting, stagger } from "./boss_brains.js";

const find = (level, id) => level.platforms.find((p) => p.id === id);

function pass(boss, events, how) {
  if (boss.passed) return;
  boss.passed = true;
  boss.how = how;
  events.push({ type: "passed", how });
}

/** The otter's big breath fills a sail and blows the cat over the river. */
function otter(level, boss, player, events) {
  const sail = find(level, boss.sail);
  if (!sail) return;
  const g = sail.glide;
  const away = g.leg > 0;
  // The raft comes in when he has had enough of showing off.
  const wanted = (boss.round || 0) >= 3;
  if (wanted && sail.hidden) {
    sail.hidden = false;
    events.push({ type: "raftIn", x: sail.x + sail.w / 2, y: sail.y });
  }
  const riding = player.onGround && player.standingPlatform === sail;
  if (!g.freed && riding && boss.state === "breath" && boss.phase === "act") {
    g.freed = true;
    g.rest = 9;
    events.push({ type: "sail", x: sail.x + sail.w / 2, y: sail.y });
  }
  // Fall off on the way and it is under him again before he is wet.
  if (away && g.leg < g.path.length && player.y + player.h > 316 && player.x > g.path[0][0] - 40 && player.x < boss.passX) {
    player.x = player.prevX = sail.x + sail.w / 2 - player.w / 2;
    player.y = player.prevY = sail.y - player.h;
    player.vy = 0;
    player.vx = 0;
    player.onGround = true;
    player.standingPlatform = sail;
    events.push({ type: "scooped", x: player.x + 14, y: sail.y });
  }
  if (player.onGround && player.x > boss.passX) pass(boss, events, "blown");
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
  if (boss.climb) {
    boss.climb.t += dt / 0.7;
    const t = Math.min(1, boss.climb.t);
    boss.x = boss.climb.x + (boss.climb.to.x - boss.climb.x) * t;
    boss.y = boss.climb.y + (boss.climb.to.y - boss.climb.y) * t - Math.sin(t * Math.PI) * 30;
    boss.state = "climb";
    if (t >= 1) boss.climb = null;
    return;
  }
  // Each tier is opened by a different move of his: a rush, a slam, and finally his own syrup.
  const mid = boss.x + boss.w / 2;
  const opens = tier && (tier.by === "roll" ? boss.glued : boss.state === tier.by && boss.phase === "act" && (tier.by !== "slam" || boss.slammed) && mid > tier.mark[0] && mid < tier.mark[1]);
  if (tier && opens) {
    {
      open(tier);
      boss.tier += 1;
      const next = boss.tiers[boss.tier];
      if (next) {
        boss.climb = { t: 0, x: boss.x, y: boss.y, to: { x: next.start, y: next.y - boss.h } };
        boss.plan = null;
        boss.phase = null;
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
  const tired = level.owlRest && (o.dives >= level.owlRest.afterDives || player.x > level.owlRest.x - 240);
  if (tired && !boss.landed && ["away", "dazed", "aim"].includes(o.state)) {
    o.state = "landing";
    o.target = null;
  }
  if (o.state === "landing") {
    // Straight down to its spot, however far ahead the cat has gone.
    const { x, y } = level.owlRest;
    const far = Math.hypot(x - o.x, y - o.y);
    const stride = Math.max(300, far * 2.6) * dt;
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
    // It has to have been right beside him, or it hasn't got its feather back.
    if (Math.abs(player.x + player.w / 2 - level.owlRest.x) <= 74) boss.met = true;
    if (!boss.walkT && boss.met && player.x > level.owlRest.x + 90) boss.walkT = 0.001;
    if (boss.walkT) {
      boss.walkT += dt;
      if (boss.walkT > 1.2) pass(boss, events, "walked");
    }
  }
  if (boss.passX && player.onGround && player.x > boss.passX) pass(boss, events, "weathered");
  if (events.some((e) => e.type === "enormous")) pass(boss, events, "missed");
  boss.x = o.x - boss.w / 2;
  boss.y = o.y - boss.h / 2;
}

export function stepBossPass(level, world, boss, player, dt, events) {
  if (!boss?.active) return;
  if (boss.kind === "otter") otter(level, boss, player, events);
  else if (boss.kind === "squirrel") squirrel(level, boss, player, dt, events);
  else owl(level, world, boss, player, dt, events);
}

/** Landing on the otter or the squirrel winds him; a yowl only annoys him. True when it counted. */
export const stompWorth = (boss) => (boss.kind === "owl" ? 1 : 2);
export function hitBoss(boss, world, damage = 1) {
  // One opening, one hit: no bouncing on the same boss until it is over.
  if (boss.passed || boss.landed || boss.climb || boss.glued || boss.hurtTimer > 0) return false;
  boss.hurtTimer = 0.5;
  const o = world.owl;
  if (o && o.state !== "beaten") {
    o.state = "away"; // it has had enough of being stood on and climbs out of reach
    o.timer = 1.4;
    o.target = null;
  } else if (!o && damage > 1) stagger(boss);
  return true;
}

/** Is it possible to be hurt by touching the boss right now? */
export function bossBites(boss, world) {
  if (boss.passed || boss.climb || boss.landed) return false;
  if (world.owl) return false; // its dives do their own hurting
  return biting(boss);
}

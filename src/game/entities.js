/**
 * Game Entities (640x360 pixel-art scale):
 * - Player state, squash/stretch, & 8x4 atlas frame resolver
 * - Teal Yowl-Wave sonic projectile + expanding sonic rings
 * - Enemies (Snail, Bat, Frog)
 * - 3-Phase Crystalline Owl Boss
 */

import { aabbOverlap, PHYSICS } from "../engine/physics.js";

export function createPlayer(spawn, abilities = {}) {
  return {
    x: spawn.x,
    y: spawn.y,
    prevX: spawn.x,
    prevY: spawn.y,
    w: 28,
    h: 30,
    vx: 0,
    vy: 0,
    facing: 1,
    scaleX: 1,
    scaleY: 1,
    onGround: false,
    wallDir: 0,
    standingPlatform: null,
    climbing: false,
    coyoteTimer: 0,
    jumpBuffer: 0,
    airJumpsLeft: abilities.doubleJump ? 1 : 0,
    slideTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    yowlCooldown: 0,
    pounceTimer: 0,
    invulnTimer: 0,
    zoomiesTimer: 0,
    shieldTimer: 0,
    hp: 9,
    maxHp: 9,
    stompCombo: 0,
    animTime: 0,
    stepDustTimer: 0,
    abilities: {
      airDash: Boolean(abilities.airDash),
      doubleJump: Boolean(abilities.doubleJump),
    },
  };
}

export function resolvePlayerAnimation(player, input) {
  if (player.invulnTimer > 0.75) return { anim: "hurt", frame: 11 };
  if (player.dashTimer > 0) return { anim: "dash", frame: Math.floor(player.animTime * 14) % 2 === 0 ? 1 : 6 };
  if (player.pounceTimer > 0) return { anim: "pounce", frame: 14 };
  if (player.climbing || player.wallDir !== 0) return { anim: "climb", frame: 13 };
  if (!player.onGround) {
    return { anim: player.vy < 0 ? "jump" : "fall", frame: player.vy < 0 ? 10 : 11 };
  }
  if (player.slideTimer > 0 || input.crouch) return { anim: "crouch", frame: 12 };
  if (Math.abs(player.vx) > 18) {
    const f = Math.floor(player.animTime * 14) % 8;
    return { anim: "run", frame: f };
  }
  const f = Math.floor(player.animTime * 3) % 2;
  return { anim: "idle", frame: 8 + f };
}

export function spawnParticles(particles, x, y, color, count = 8, speed = 110) {
  if (particles.length >= 120) return;
  for (let i = 0; i < count && particles.length < 120; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const spd = speed * (0.45 + Math.random() * 0.75);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 28,
      life: 0.3 + Math.random() * 0.25,
      maxLife: 0.55,
      size: 2 + Math.floor(Math.random() * 3),
      color,
    });
  }
}

export function spawnFloatingText(popups, x, y, text, color = "#ffe047") {
  popups.push({ x, y, text, color, life: 1.05, maxLife: 1.05 });
}

/** What the weather does to a paper bat. */
function windOver(world, x, elapsed) {
  const z = (world.windZones || []).find((w) => x >= w.from && x < w.to);
  if (!z) return 0;
  if (!z.cycle) return z.force;
  return (elapsed + (z.cycle.phase || 0)) % (z.cycle.blow + z.cycle.calm) < z.cycle.blow ? z.force : 0;
}

/** A frog who takes the logs to work: rides one, hops to the next, and his landing dips it. */
function stepCommuter(e, world, dt) {
  const log = (i) => world.platforms.find((p) => p.id === e.rides[i % e.rides.length]);
  const seat = (p) => ({ x: p.x + p.w * (e.seat ?? 0.7) - e.w / 2, y: p.y - e.h });
  e.at ??= 0;
  if (e.hop === undefined) {
    const p = log(e.at);
    Object.assign(e, seat(p), { onGround: true, vy: 0 });
    e.jumpTimer = (e.jumpTimer ?? 1.2) - dt;
    const next = log(e.at + 1);
    // Only when the next one is close enough to make it.
    if (e.jumpTimer <= 0 && Math.abs(next.x + next.w / 2 - e.x) < 260) {
      e.hop = 0;
      e.fromX = e.x;
      e.fromY = e.y;
      e.facing = next.x > e.x ? 1 : -1;
    }
    return;
  }
  e.hop += dt / 0.62;
  const to = log(e.at + 1);
  const s = seat(to);
  const t = Math.min(1, e.hop);
  e.onGround = false;
  e.vy = t < 0.5 ? -200 : 200;
  e.x = e.fromX + (s.x - e.fromX) * t;
  e.y = e.fromY + (s.y - e.fromY) * t - Math.sin(t * Math.PI) * 62;
  if (t < 1) return;
  e.at += 1;
  e.hop = undefined;
  e.jumpTimer = 1.5;
  to.frogged = 1.1;
}

/** Which way a knock sends him: away from whatever it was. Anything too wide to be on one side of him sends him back the way he came. */
export function awayFrom(player, from) {
  const gap = from && (from.w || 0) < 90 ? player.x + player.w / 2 - (from.x + (from.w || 0) / 2) : 0;
  return Math.abs(gap) > 2 ? Math.sign(gap) : -player.facing;
}
/** What touching one means: "stomp", "spring" (he ducks and comes back), "hurt" or nothing. */
export function touchEnemy(player, e) {
  if (e.tucked > 0) return null;
  const above = player.vy > 0 && player.prevY + player.h <= e.y + 12;
  if (e.kind === "beetle") {
    if (!above) return null;
    e.tucked = 1.6;
    return "spring";
  }
  if (above) return "stomp";
  return e.gentle ? null : "hurt";
}

export function updateEnemies(enemies, world, dt, elapsed) {
  for (const e of enemies) {
    if (!e.alive) continue;
    e.animTime = (e.animTime || 0) + dt;
    if (e.hurtTimer > 0) e.hurtTimer = Math.max(0, e.hurtTimer - dt);

    if (e.startled > 0) {
      e.startled -= dt;
      if (e.kind === "snail") continue; // in the shell until it is over
      if (e.kind === "frog" && !e.rides && e.onGround) e.jumpTimer = 0;
    }

    if (e.kind === "beetle") {
      if ((e.tucked = Math.max(0, (e.tucked || 0) - dt)) > 0) continue;
      e.dir ??= 1;
      e.x += e.dir * 15 * dt;
      if (e.x <= e.minX || e.x + e.w >= e.maxX) {
        e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x));
        e.dir = -e.dir;
      }
      e.facing = e.dir;
    } else if (e.kind === "snail") {
      e.x += (e.vx || -38) * dt;
      if (e.x <= e.minX) {
        e.x = e.minX;
        e.vx = Math.abs(e.vx || 38);
      } else if (e.x + e.w >= e.maxX) {
        e.x = e.maxX - e.w;
        e.vx = -Math.abs(e.vx || 38);
      }
      e.facing = e.vx >= 0 ? 1 : -1;
    } else if (e.kind === "bat") {
      e.x += ((e.vx || -64) + (e.blown ? windOver(world, e.x, elapsed) * 0.5 : 0)) * dt;
      if (e.x <= e.minX) {
        e.x = e.minX;
        e.vx = Math.abs(e.vx || 64);
      } else if (e.x + e.w >= e.maxX) {
        e.x = e.maxX - e.w;
        e.vx = -Math.abs(e.vx || 64);
      }
      e.y = (e.baseY ?? e.y) + Math.sin(elapsed * 3.4 + (e.phase || 0)) * (e.ampY || 16);
      e.facing = e.vx >= 0 ? 1 : -1;
    } else if (e.rides) {
      stepCommuter(e, world, dt);
    } else if (e.kind === "frog") {
      e.jumpTimer = (e.jumpTimer ?? 1.2) - dt;
      if (e.onGround && e.jumpTimer <= 0) {
        e.vy = -280;
        e.vx = (e.dir || -1) * 85;
        e.onGround = false;
        e.jumpTimer = 1.45;
      }
      e.vy = Math.min(PHYSICS.MAX_FALL, (e.vy || 0) + PHYSICS.GRAVITY * 0.85 * dt);
      e.x += (e.vx || 0) * dt;
      if (e.x <= e.minX) {
        e.x = e.minX;
        e.dir = 1;
        e.vx = Math.abs(e.vx || 0);
      } else if (e.x + e.w >= e.maxX) {
        e.x = e.maxX - e.w;
        e.dir = -1;
        e.vx = -Math.abs(e.vx || 0);
      }
      e.y += e.vy * dt;
      e.onGround = false;
      for (const p of world.platforms) {
        if (p.oneWay) continue;
        if (e.vy >= 0 && aabbOverlap(e, p)) {
          e.y = p.y - e.h;
          e.vy = 0;
          e.vx = 0;
          e.onGround = true;
        }
      }
      e.facing = (e.dir || -1) >= 0 ? 1 : -1;
    }
  }
}

export function updateBoss(boss, player, bossProjectiles, dt, elapsed, callbacks = {}) {
  if (!boss || !boss.active || boss.defeated) return;
  boss.animTime += dt;
  if (boss.hurtTimer > 0) boss.hurtTimer = Math.max(0, boss.hurtTimer - dt);

  const hpRatio = boss.hp / boss.maxHp;
  const nextPhase = hpRatio > 0.66 ? 1 : hpRatio > 0.33 ? 2 : 3;
  if (nextPhase !== boss.phase) {
    boss.phase = nextPhase;
    boss.state = "telegraph";
    boss.stateTimer = 0.85;
    if (callbacks.onPhaseChange) callbacks.onPhaseChange(nextPhase);
  }

  boss.stateTimer -= dt;

  if (boss.state === "stunned") {
    boss.pose = "stunned";
    boss.y += Math.sin(elapsed * 14) * 0.4;
    if (boss.stateTimer <= 0) {
      boss.state = "hover";
      boss.stateTimer = boss.phase === 3 ? 0.9 : 1.3;
    }
    return;
  }

  if (boss.state === "hover") {
    boss.pose = "idle";
    const targetX =
      boss.arenaMinX +
      (boss.arenaMaxX - boss.arenaMinX) * (0.5 + 0.36 * Math.sin(elapsed * (boss.phase === 3 ? 1.9 : 1.2)));
    const targetY = boss.baseY + Math.sin(elapsed * 2.6) * 14;
    boss.x += (targetX - boss.x) * Math.min(1, dt * 3.5);
    boss.y += (targetY - boss.y) * Math.min(1, dt * 3.5);
    boss.facing = player.x < boss.x ? -1 : 1;

    if (boss.stateTimer <= 0) {
      boss.state = "telegraph";
      boss.stateTimer = boss.phase === 3 ? 0.55 : 0.75;
      boss.nextAction =
        boss.phase === 1 ? "swoop" : boss.phase === 2 ? "volley" : boss.cycle % 2 === 0 ? "dash" : "volley";
      boss.cycle += 1;
    }
  } else if (boss.state === "telegraph") {
    boss.pose = boss.nextAction === "volley" ? "volley" : "swoop";
    boss.y += Math.sin(elapsed * 26) * 0.8;
    if (boss.stateTimer <= 0) {
      boss.state = boss.nextAction;
      if (boss.state === "swoop") {
        boss.stateTimer = 1.1;
        boss.swoopStartX = boss.x;
        boss.swoopTargetX = Math.max(boss.arenaMinX + 24, Math.min(boss.arenaMaxX - boss.w - 24, player.x));
      } else if (boss.state === "volley") {
        boss.stateTimer = 0.85;
        const count = boss.phase === 3 ? 5 : 3;
        for (let i = 0; i < count; i++) {
          const spread = (i - (count - 1) / 2) * 0.28;
          const dx = player.x + player.w * 0.5 - (boss.x + boss.w * 0.5);
          const dy = player.y + player.h * 0.5 - (boss.y + boss.h * 0.5);
          const baseAngle = Math.atan2(dy, dx) + spread;
          bossProjectiles.push({
            x: boss.x + boss.w * 0.5 - 6,
            y: boss.y + boss.h * 0.5 - 6,
            w: 12,
            h: 12,
            vx: Math.cos(baseAngle) * (boss.phase === 3 ? 190 : 155),
            vy: Math.sin(baseAngle) * (boss.phase === 3 ? 190 : 155),
            life: 3.5,
          });
        }
        // Telegraphed Feather Lance ground strikes (from Duncan Reclamation)
        if (boss.phase >= 2 && callbacks.onSpawnLance) {
          callbacks.onSpawnLance(player.x + player.w * 0.5);
          if (boss.phase === 3) {
            callbacks.onSpawnLance(player.x + 88);
          }
        }
      } else if (boss.state === "dash") {
        boss.stateTimer = 0.85;
        const dir = player.x < boss.x ? -1 : 1;
        boss.dashVx = dir * 290;
      }
    }
  } else if (boss.state === "swoop") {
    boss.pose = "swoop";
    const t = 1 - Math.max(0, boss.stateTimer / 1.1);
    boss.x = boss.swoopStartX + (boss.swoopTargetX - boss.swoopStartX) * t;
    boss.y = boss.baseY + Math.sin(t * Math.PI) * 95;
    if (boss.stateTimer <= 0) {
      boss.state = "hover";
      boss.stateTimer = 1.1;
    }
  } else if (boss.state === "volley") {
    boss.pose = "volley";
    if (boss.stateTimer <= 0) {
      boss.state = "hover";
      boss.stateTimer = boss.phase === 3 ? 0.95 : 1.35;
    }
  } else if (boss.state === "dash") {
    boss.pose = "swoop";
    boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX - boss.w, boss.x + boss.dashVx * dt));
    boss.y += (boss.baseY + 80 - boss.y) * Math.min(1, dt * 6);
    if (boss.stateTimer <= 0) {
      boss.state = "stunned";
      boss.stateTimer = 1.35;
    }
  }
}

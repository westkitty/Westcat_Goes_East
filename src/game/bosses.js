/**
 * v6 Local Boss Controllers:
 * - River Miniboss: Cloud-Blowing Otter (red briefs, held purple eggplant, separate cloud puffs).
 * - Trees Boss: Maple Syrup Squirrel (peeling sticky paws, syrup drip hazard, rush, recovery).
 * Both run in simulation time, freeze on pause, clear projectiles on defeat/reset,
 * and remain completely independent of the Crystalline Owl.
 */

import { aabbOverlap } from "../engine/physics.js";

export function updateOtterBoss(boss, player, clouds, dt, elapsed, callbacks = {}) {
  if (!boss || boss.kind !== "otter" || !boss.active || boss.defeated) return;
  boss.animTime = (boss.animTime || 0) + dt;
  if (boss.hurtTimer > 0) boss.hurtTimer = Math.max(0, boss.hurtTimer - dt);

  boss.facing = player.x < boss.x ? -1 : 1;
  boss.stateTimer = (boss.stateTimer ?? 1.2) - dt;

  if (boss.state === "idle") {
    boss.pose = "idle";
    if (boss.stateTimer <= 0) {
      boss.state = "inhale";
      boss.stateTimer = 0.85;
    }
  } else if (boss.state === "inhale") {
    boss.pose = "inhale";
    if (boss.stateTimer <= 0) {
      boss.state = "blow";
      boss.stateTimer = 0.9;
      // Emit 2 readable cloud puffs along a marked horizontal lane, leaving an upper escape lane
      const dir = boss.facing;
      for (let i = 0; i < 2; i++) {
        clouds.push({
          x: boss.x + (dir > 0 ? boss.w - 4 : -20),
          y: boss.y + 8 - i * 26,
          w: 24,
          h: 18,
          vx: dir * (115 + i * 25),
          vy: -6 * i,
          life: 2.6,
          maxLife: 2.6,
        });
      }
      if (callbacks.onCloudEmit) callbacks.onCloudEmit();
    }
  } else if (boss.state === "blow") {
    boss.pose = "blow";
    if (boss.stateTimer <= 0) {
      boss.state = "recovery";
      boss.stateTimer = 1.65; // Safe recovery window
    }
  } else if (boss.state === "recovery") {
    boss.pose = "idle";
    if (boss.stateTimer <= 0) {
      boss.state = "idle";
      boss.stateTimer = 0.75;
    }
  }

  // Update drifting clouds in simulation time
  for (let i = clouds.length - 1; i >= 0; i--) {
    const c = clouds[i];
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.life -= dt;
    if (c.life <= 0) {
      clouds.splice(i, 1);
    }
  }
}

export function updateSquirrelBoss(boss, player, syrupDrips, dt, elapsed, callbacks = {}) {
  if (!boss || boss.kind !== "squirrel" || !boss.active || boss.defeated) return;
  boss.animTime = (boss.animTime || 0) + dt;
  if (boss.hurtTimer > 0) boss.hurtTimer = Math.max(0, boss.hurtTimer - dt);

  boss.stateTimer = (boss.stateTimer ?? 1.1) - dt;

  if (boss.state === "sticky") {
    boss.pose = "sticky";
    boss.facing = player.x < boss.x ? -1 : 1;
    if (boss.stateTimer <= 0) {
      boss.state = "peel";
      boss.stateTimer = 0.8;
      // Drop a readable amber syrup drip onto the branch below
      syrupDrips.push({
        x: boss.x + boss.w * 0.5 - 6,
        y: boss.y + boss.h - 4,
        w: 12,
        h: 12,
        vy: 140,
        life: 2.2,
      });
    }
  } else if (boss.state === "peel") {
    boss.pose = "peel";
    if (boss.stateTimer <= 0) {
      boss.state = "rush";
      boss.stateTimer = 0.95;
      boss.rushDir = player.x < boss.x ? -1 : 1;
      boss.facing = boss.rushDir;
    }
  } else if (boss.state === "rush") {
    boss.pose = "rush";
    boss.x += (boss.rushDir || -1) * 165 * dt;
    if (boss.x <= boss.arenaMinX) {
      boss.x = boss.arenaMinX;
      boss.rushDir = 1;
    } else if (boss.x + boss.w >= boss.arenaMaxX) {
      boss.x = boss.arenaMaxX - boss.w;
      boss.rushDir = -1;
    }
    if (boss.stateTimer <= 0) {
      boss.state = "recovery";
      boss.stateTimer = 1.8; // Stuck-on-branch opening
    }
  } else if (boss.state === "recovery") {
    boss.pose = "recovery";
    if (boss.stateTimer <= 0) {
      boss.state = "sticky";
      boss.stateTimer = 0.9;
    }
  }

  for (let i = syrupDrips.length - 1; i >= 0; i--) {
    const d = syrupDrips[i];
    d.y += d.vy * dt;
    d.life -= dt;
    if (d.life <= 0 || d.y > (boss.baseY || 280) + 90) {
      syrupDrips.splice(i, 1);
    }
  }
}

export function drawLocalBoss(ctx, bundle, boss, clouds, syrupDrips, camX, camY, elapsed) {
  if (!boss || !boss.active || boss.defeated) return;
  const sx = Math.round(boss.x - camX);
  const sy = Math.round(boss.y - camY);

  if (boss.kind === "otter") {
    const frameMap = { idle: 0, inhale: 1, blow: 2 };
    const frame = frameMap[boss.pose] ?? 0;
    if (bundle?.images?.otter_boss) {
      bundle.drawAtlasFrame(ctx, "otter_boss", frame, sx - 12, sy - 16, 64, 64, {
        flipX: boss.facing < 0,
        flash: boss.hurtTimer > 0,
      });
    } else {
      ctx.fillStyle = "#9a5328";
      ctx.fillRect(sx, sy, boss.w, boss.h);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(sx + 6, sy + boss.h - 14, boss.w - 12, 8);
    }
    // Telegraph cheek-inflation badge
    if (boss.state === "inhale") {
      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText("INHALE!", sx + boss.w * 0.5, sy - 12);
    }
    // Draw separate opaque cloud puffs
    for (const c of clouds) {
      const cx = Math.round(c.x - camX);
      const cy = Math.round(c.y - camY);
      if (bundle?.images?.otter_boss) {
        bundle.drawAtlasFrame(ctx, "otter_boss", 3, cx - 18, cy - 18, 56, 56, {});
      } else {
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(cx, cy, c.w, c.h);
      }
    }
  } else if (boss.kind === "squirrel") {
    const frameMap = { sticky: 0, peel: 1, rush: 2, recovery: 3 };
    const frame = frameMap[boss.pose] ?? 0;
    if (bundle?.images?.squirrel_boss) {
      bundle.drawAtlasFrame(ctx, "squirrel_boss", frame, sx - 12, sy - 14, 64, 64, {
        flipX: boss.facing < 0,
        flash: boss.hurtTimer > 0,
      });
    } else {
      ctx.fillStyle = "#b44a22";
      ctx.fillRect(sx, sy, boss.w, boss.h);
    }
    if (boss.state === "recovery") {
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText("STUCK!", sx + boss.w * 0.5, sy - 10);
    }
    for (const d of syrupDrips) {
      const dx = Math.round(d.x - camX);
      const dy = Math.round(d.y - camY);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(dx, dy, d.w, d.h);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(dx + 3, dy + 2, 3, 4);
    }
  }
}

export function checkPlayerHitByLocalHazards(player, clouds, syrupDrips) {
  if (player.invulnTimer > 0 || player.dashTimer > 0) return false;
  for (const c of clouds) {
    if (aabbOverlap(player, c)) return true;
  }
  for (const d of syrupDrips) {
    if (aabbOverlap(player, d)) return true;
  }
  return false;
}

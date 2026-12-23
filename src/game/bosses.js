/**
 * v6 Local Boss Controllers:
 * - River Miniboss: Cloud-Blowing Otter (red briefs, held purple eggplant, separate cloud puffs).
 * - Trees Boss: Maple Syrup Squirrel (peeling sticky paws, syrup drip hazard, rush, recovery).
 * Both run in simulation time, freeze on pause, clear projectiles on defeat/reset,
 * and remain completely independent of the Crystalline Owl.
 */

import { trim } from "./pieces.js";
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

// The finished paintings, one per pose. Each is a 128px picture (the squirrel's rush is 256 wide).
const POSES = {
  otter: { idle: "spark_otter_anim", inhale: "spark_otter_cheek", blow: "spark_otter_cheek", recovery: "spark_otter_recovery" },
  squirrel: { sticky: "spark_squirrel_sticky", peel: "spark_squirrel_tail", rush: "spark_squirrel_anim", recovery: "spark_squirrel_sticky" },
};
// How tall the animal itself is in each picture, so it never grows or shrinks between poses.
const HEIGHT = { otter: { any: 70 }, squirrel: { any: 70, peel: 58, rush: 62 } };

export function drawAnimal(ctx, img, x, feetY, height, o) {
  const cut = trim(img);
  const k = height / cut.h;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.translate(Math.round(x), Math.round(feetY));
  if (o.rotation) ctx.rotate(o.rotation);
  ctx.scale((o.flip ? -1 : 1) * o.sx, o.sy);
  if (o.flash) ctx.filter = "brightness(2.2)";
  ctx.drawImage(img, cut.x, cut.y, cut.w, cut.h, (-cut.w * k) / 2, -height, cut.w * k, height);
  ctx.restore();
}

function drawPainting(ctx, img, x, feetY, height, { flip, sx = 1, sy = 1, rotation = 0, flash = false }) {
  const h = height;
  const w = Math.round((img.width / img.height) * h);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.translate(Math.round(x), Math.round(feetY));
  if (rotation) ctx.rotate(rotation);
  ctx.scale((flip ? -1 : 1) * sx, sy);
  if (flash) ctx.filter = "brightness(2.2)";
  ctx.drawImage(img, -w / 2, -h, w, h);
  ctx.restore();
}

export function drawLocalBoss(ctx, bundle, boss, clouds, syrupDrips, camX, camY, elapsed) {
  if (!boss?.active) return;
  const done = boss.defeated || boss.passed;
  const imgs = bundle?.images || {};
  const cx = boss.x + boss.w * 0.5 - camX;
  const feet = boss.y + boss.h - camY;
  const pose = done || boss.state === "recovery" ? "recovery" : boss.pose;
  const img = imgs[POSES[boss.kind]?.[pose]] || imgs[POSES[boss.kind]?.idle];
  // Squash and stretch do the acting the single paintings can't.
  const breathe = Math.sin(elapsed * 3) * 0.02;
  let sx = 1 - breathe;
  let sy = 1 + breathe;
  let rotation = 0;
  let lift = 0;
  if (pose === "inhale") {
    const fill = Math.min(1, 1 - boss.stateTimer / 0.85);
    sx = 1 + fill * 0.16 + Math.sin(elapsed * 40) * 0.012 * fill;
    sy = 1 + fill * 0.08;
  } else if (pose === "blow") {
    const kick = Math.max(0, boss.stateTimer / 0.9);
    sx = 1 - kick * 0.12;
    sy = 1 + kick * 0.06;
    rotation = boss.facing * kick * 0.1;
  } else if (pose === "peel") {
    sx = 1 + Math.sin(elapsed * 34) * 0.05;
    sy = 1 - Math.sin(elapsed * 34) * 0.05;
  } else if (pose === "rush") {
    lift = Math.abs(Math.sin(elapsed * 14)) * 9;
    rotation = boss.facing * Math.sin(elapsed * 14) * 0.08;
  } else if (pose === "recovery") {
    sy = 0.95 + Math.sin(elapsed * 7) * 0.03;
    rotation = Math.sin(elapsed * 3.5) * 0.05;
  }
  // The otter pictures face left with the eggplant forward; the squirrel pictures face right.
  const facesRight = boss.kind === "squirrel" || pose !== "idle";
  ctx.fillStyle = "rgba(8, 12, 24, 0.35)";
  ctx.fillRect(Math.round(cx - boss.w * 0.5), Math.round(feet - 2), boss.w, 4);
  if (img) {
    drawAnimal(ctx, img, cx, feet + 2 - lift, HEIGHT[boss.kind][pose] || HEIGHT[boss.kind].any, { flip: facesRight ? boss.facing < 0 : boss.facing > 0, sx, sy, rotation, flash: boss.hurtTimer > 0 });
  }

  // No bar over his head. He just looks more and more tired.
  const tired = done ? 0 : Math.min(4, (boss.maxHp || 0) - boss.hp);
  for (let i = 0; i < tired; i++) {
    const u = (elapsed * 1.3 + i / 4) % 1;
    const side = i % 2 ? 1 : -1;
    ctx.fillStyle = "#1c1626";
    ctx.fillRect(Math.round(cx + side * (20 + u * 14) - 1), Math.round(feet - 66 - Math.sin(u * 3) * 12 - 1), 5, 7);
    ctx.fillStyle = "#a7e4ff";
    ctx.fillRect(Math.round(cx + side * (20 + u * 14)), Math.round(feet - 66 - Math.sin(u * 3) * 12), 3, 5);
  }

  const cloud = imgs.spark_otter_cloud_proj;
  for (const c of clouds) {
    const grow = 0.6 + Math.min(1, (c.maxLife - c.life) * 3) * 0.4;
    const last = c.life < 0.4;
    const art = last && imgs.spark_otter_cloud_diss ? imgs.spark_otter_cloud_diss : cloud;
    if (art) drawPainting(ctx, art, c.x + c.w / 2 - camX, c.y + c.h + 16 - camY, 52 * grow, { flip: c.vx < 0, sy: 1 + Math.sin(elapsed * 9 + c.y) * 0.05 });
  }

  // He breathes in for a good while first, and it is not subtle.
  if (boss.kind === "otter" && boss.state === "inhale" && !done) {
    const u = 1 - boss.stateTimer / 0.85;
    const dir = boss.facing;
    for (let i = 0; i < 7; i++) {
      const k = (u * 1.6 + i / 7) % 1;
      const far = (1 - k) * 110 + 26;
      const lx = cx + dir * far;
      const ly = feet - 46 + (i - 3) * 11 * (1 - k);
      ctx.fillStyle = `rgba(214, 246, 255, ${0.25 + k * 0.6})`;
      ctx.fillRect(Math.round(lx), Math.round(ly), 12, 2);
    }
  }

  for (const d of syrupDrips) {
    // A ring where it is going to land.
    if (d.landsAt < 1e5 && d.y < d.landsAt) {
      const near = Math.max(0, Math.min(1, 1 - (d.landsAt - d.y) / 160));
      const half = 16 - near * 8;
      ctx.fillStyle = "#1c1626";
      ctx.fillRect(Math.round(d.x + d.w / 2 - half - 1 - camX), Math.round(d.landsAt - camY) - 4, Math.round(half * 2 + 2), 4);
      ctx.fillStyle = "#ffb63d";
      ctx.fillRect(Math.round(d.x + d.w / 2 - half - camX), Math.round(d.landsAt - camY) - 3, Math.round(half * 2), 2);
    }
    const x = Math.round(d.x - camX);
    const y = Math.round(d.y - camY);
    ctx.fillStyle = "#7c3a06";
    ctx.fillRect(x + 1, y - 8, d.w - 2, d.h + 9);
    ctx.fillStyle = "#e8890c";
    ctx.fillRect(x + 3, y - 7, d.w - 6, d.h + 6);
    ctx.fillRect(x + 2, y + 2, d.w - 4, d.h - 3);
    ctx.fillStyle = "#ffe08a";
    ctx.fillRect(x + 4, y + 2, 2, 4);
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

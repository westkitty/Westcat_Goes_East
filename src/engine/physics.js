/**
 * Deterministic 2D Platformer Physics:
 * - AABB collision with corner-nudging forgiveness
 * - One-way, moving (rider carry), collapsing, and disappearing platforms
 * - Coyote time, jump buffer, variable jump cut, crouch/slide, ladder climb
 * - Air Dash and Double Jump permanent ability hooks
 */

export const PHYSICS = {
  GRAVITY: 1580,
  MAX_FALL: 780,
  RUN_ACCEL: 2400,
  RUN_DECEL: 2100,
  AIR_ACCEL: 1700,
  AIR_DECEL: 700,
  MAX_RUN_SPEED: 295,
  ZOOMIES_MULT: 1.38,
  JUMP_VEL: -575,
  DOUBLE_JUMP_VEL: -520,
  JUMP_CUT_MULT: 0.48,
  COYOTE_TIME: 0.11,
  JUMP_BUFFER: 0.12,
  SLIDE_SPEED: 430,
  SLIDE_DURATION: 0.36,
  DASH_SPEED: 560,
  DASH_DURATION: 0.18,
  DASH_COOLDOWN: 0.55,
  CLIMB_SPEED: 185,
  BOUNCE_VEL: -470,
};

export function aabbOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function updatePlatformStates(platforms, dt, elapsed) {
  for (const p of platforms) {
    p.prevX = p.x;
    p.prevY = p.y;
    p.dx = 0;
    p.dy = 0;

    if (p.kind === "moving") {
      const phase = (elapsed * (p.speed || 1.4)) + (p.phase || 0);
      const nx = (p.originX ?? p.x) + Math.sin(phase) * (p.rangeX || 0);
      const ny = (p.originY ?? p.y) + Math.cos(phase) * (p.rangeY || 0);
      p.dx = nx - p.x;
      p.dy = ny - p.y;
      p.x = nx;
      p.y = ny;
    } else if (p.kind === "collapsing") {
      if (p.state === "shaking") {
        p.timer -= dt;
        if (p.timer <= 0) {
          p.state = "fallen";
          p.timer = p.respawnTime || 2.8;
        }
      } else if (p.state === "fallen") {
        p.timer -= dt;
        if (p.timer <= 0) {
          p.state = "solid";
          p.timer = 0;
        }
      }
    } else if (p.kind === "disappearing") {
      const period = p.period || 3.4;
      const duty = p.duty || 0.58;
      const t = ((elapsed + (p.phase || 0)) % period) / period;
      p.solidNow = t < duty;
      p.warningNow = t >= duty - 0.14 && t < duty;
    }
  }
}

export function isPlatformSolid(p) {
  if (p.kind === "collapsing") return p.state !== "fallen";
  if (p.kind === "disappearing") return p.solidNow !== false;
  return true;
}

export function stepPlayerPhysics(player, input, world, dt, events = {}) {
  player.prevX = player.x;
  player.prevY = player.y;

  // Timers
  if (player.coyoteTimer > 0) player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  if (player.jumpBuffer > 0) player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
  if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  if (player.yowlCooldown > 0) player.yowlCooldown = Math.max(0, player.yowlCooldown - dt);
  if (player.dashCooldown > 0) player.dashCooldown = Math.max(0, player.dashCooldown - dt);
  if (player.zoomiesTimer > 0) player.zoomiesTimer = Math.max(0, player.zoomiesTimer - dt);
  if (player.shieldTimer > 0) player.shieldTimer = Math.max(0, player.shieldTimer - dt);

  if (input.jumpPressed) {
    player.jumpBuffer = PHYSICS.JUMP_BUFFER;
  }

  // Carry by moving platform when standing on it
  if (player.onGround && player.standingPlatform) {
    player.x += player.standingPlatform.dx || 0;
    player.y += player.standingPlatform.dy || 0;
  }
  player.standingPlatform = null;

  // Check ladder overlap
  const center = { x: player.x + player.w * 0.5, y: player.y + player.h * 0.5 };
  let overlappingLadder = null;
  for (const lad of world.ladders || []) {
    if (
      center.x >= lad.x &&
      center.x <= lad.x + lad.w &&
      player.y + player.h >= lad.y &&
      player.y <= lad.y + lad.h
    ) {
      overlappingLadder = lad;
      break;
    }
  }

  if (overlappingLadder && Math.abs(input.moveY) > 0.35 && player.dashTimer <= 0) {
    player.climbing = true;
    player.vx = 0;
    player.vy = input.moveY * PHYSICS.CLIMB_SPEED;
    player.onGround = false;
    player.airJumpsLeft = player.abilities.doubleJump ? 1 : 0;
  } else if (!overlappingLadder) {
    player.climbing = false;
  }

  // Air Dash trigger
  if (
    player.abilities.airDash &&
    input.dashPressed &&
    player.dashCooldown <= 0 &&
    player.dashTimer <= 0
  ) {
    player.dashTimer = PHYSICS.DASH_DURATION;
    player.dashCooldown = PHYSICS.DASH_COOLDOWN;
    player.climbing = false;
    player.vx = player.facing * PHYSICS.DASH_SPEED;
    player.vy = 0;
    if (events.onDash) events.onDash();
  }

  if (player.dashTimer > 0) {
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    player.vy = 0;
  } else if (player.climbing) {
    player.vx = input.moveX * 110;
    player.vy = Math.abs(input.moveY) > 0.2 ? input.moveY * PHYSICS.CLIMB_SPEED : 0;
    if (input.jumpPressed) {
      player.climbing = false;
      player.vy = PHYSICS.JUMP_VEL * 0.9;
      if (events.onJump) events.onJump(false);
    }
  } else {
    // Crouch & Slide
    const wantsCrouch = input.crouch && player.onGround;
    if (wantsCrouch && Math.abs(player.vx) > 130 && player.slideTimer <= 0) {
      player.slideTimer = PHYSICS.SLIDE_DURATION;
      player.vx = Math.sign(player.vx) * PHYSICS.SLIDE_SPEED;
    }
    if (player.slideTimer > 0) {
      player.slideTimer = Math.max(0, player.slideTimer - dt);
      player.vx *= Math.pow(0.25, dt);
    } else {
      const speedMult = player.zoomiesTimer > 0 ? PHYSICS.ZOOMIES_MULT : 1;
      const targetVx = (wantsCrouch ? 0 : input.moveX) * PHYSICS.MAX_RUN_SPEED * speedMult;
      const accel = player.onGround
        ? Math.abs(targetVx) > 1
          ? PHYSICS.RUN_ACCEL
          : PHYSICS.RUN_DECEL
        : Math.abs(targetVx) > 1
          ? PHYSICS.AIR_ACCEL
          : PHYSICS.AIR_DECEL;
      if (player.vx < targetVx) player.vx = Math.min(targetVx, player.vx + accel * dt);
      else if (player.vx > targetVx) player.vx = Math.max(targetVx, player.vx - accel * dt);
    }

    if (Math.abs(input.moveX) > 0.1) {
      player.facing = input.moveX > 0 ? 1 : -1;
    }

    // Jump & Double Jump
    if (player.jumpBuffer > 0) {
      if (player.coyoteTimer > 0 || player.onGround) {
        player.vy = PHYSICS.JUMP_VEL;
        player.onGround = false;
        player.coyoteTimer = 0;
        player.jumpBuffer = 0;
        player.slideTimer = 0;
        if (events.onJump) events.onJump(false);
      } else if (player.airJumpsLeft > 0) {
        player.vy = PHYSICS.DOUBLE_JUMP_VEL;
        player.airJumpsLeft -= 1;
        player.jumpBuffer = 0;
        if (events.onJump) events.onJump(true);
      }
    }

    // Variable jump height cut
    if (input.jumpReleased && player.vy < -120) {
      player.vy *= PHYSICS.JUMP_CUT_MULT;
    }

    // Gravity
    player.vy = Math.min(PHYSICS.MAX_FALL, player.vy + PHYSICS.GRAVITY * dt);
  }

  // Horizontal integration + solid AABB
  player.x += player.vx * dt;
  player.x = Math.max(0, Math.min(world.width - player.w, player.x));

  for (const p of world.platforms) {
    if (!isPlatformSolid(p) || p.oneWay) continue;
    if (aabbOverlap(player, p)) {
      if (player.vx > 0) player.x = p.x - player.w;
      else if (player.vx < 0) player.x = p.x + p.w;
      player.vx = 0;
    }
  }

  // Vertical integration + solid/one-way/collapsing AABB
  const prevBottom = player.y + player.h;
  player.y += player.vy * dt;
  player.onGround = false;

  for (const p of world.platforms) {
    if (!isPlatformSolid(p)) continue;
    if (p.oneWay) {
      const dropThrough = input.crouch && input.jumpPressed;
      if (
        !dropThrough &&
        player.vy >= 0 &&
        prevBottom <= p.y + 8 &&
        aabbOverlap(player, p)
      ) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.standingPlatform = p;
      }
      continue;
    }

    if (aabbOverlap(player, p)) {
      if (player.vy > 0) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.standingPlatform = p;
        if (p.kind === "collapsing" && p.state === "solid") {
          p.state = "shaking";
          p.timer = p.collapseDelay || 0.55;
        }
      } else if (player.vy < 0) {
        // Forgiving corner nudge if hitting near edge
        const leftOverlap = player.x + player.w - p.x;
        const rightOverlap = p.x + p.w - player.x;
        if (leftOverlap > 0 && leftOverlap <= 8) {
          player.x = p.x - player.w;
        } else if (rightOverlap > 0 && rightOverlap <= 8) {
          player.x = p.x + p.w;
        } else {
          player.y = p.y + p.h;
          player.vy = 0;
        }
      }
    }
  }

  if (player.onGround) {
    player.coyoteTimer = PHYSICS.COYOTE_TIME;
    player.airJumpsLeft = player.abilities.doubleJump ? 1 : 0;
  }
}

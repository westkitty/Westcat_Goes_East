/**
 * Deterministic 2D Platformer Physics (tuned for 640x360 native pixel-art scale):
 * - 16px tile scale, crisp AABB with 6px corner-nudging forgiveness
 * - One-way, moving (rider carry), collapsing, and disappearing platforms
 * - Coyote time, jump buffer, variable jump cut, crouch/slide, ladder climb
 * - Air Dash and Double Jump permanent ability hooks + squash/stretch spring events
 * - Air wind (events.airWind), drop-through, two-way ladders, drifting platforms,
 *   breaking branches that lodge, springs, rolling surfaces, slick walls
 */

export const PHYSICS = {
  RIDE_KEEP: 0.25,
  GRAVITY: 1080,
  MAX_FALL: 490,
  RUN_ACCEL: 1650,
  RUN_DECEL: 1500,
  AIR_ACCEL: 1200,
  AIR_DECEL: 500,
  MAX_RUN_SPEED: 185,
  ZOOMIES_MULT: 1.38,
  RUN_MULT: 1.3, // while Run is held. It raises the speed he is heading for, never the speed he has
  JUMP_VEL: -380,
  DOUBLE_JUMP_VEL: -345,
  JUMP_CUT_MULT: 0.48,
  COYOTE_TIME: 0.11,
  JUMP_BUFFER: 0.12,
  SLIDE_SPEED: 280,
  SLIDE_DURATION: 0.34,
  DASH_SPEED: 375,
  DASH_DURATION: 0.18,
  DASH_COOLDOWN: 0.55,
  CLIMB_SPEED: 125,
  BOUNCE_VEL: -320,
  WALL_SLIDE_SPEED: 110,
  WALL_JUMP_VX: 240,
  WALL_JUMP_VY: -370,
  DROP_THROUGH_TIME: 0.16,
  STEP_UP: 14,
  APEX_SPEED: 42, // below this, holding jump floats a little
  APEX_GRAVITY: 0.55,
  LEDGE_CATCH: 8, // feet this far under a lip still make it
  LEDGE_CATCH_DASH: 14,
  BRANCH_GRAVITY: 620,
};

export function aabbOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function updatePlatformStates(platforms, dt, elapsed) {
  for (const p of platforms) {
    // An awning on a crank: wound in is a small bounce, wound out a big one.
    if (p.crank) {
      const c = ((elapsed + (p.crank.phase || 0)) % p.crank.period) / p.crank.period;
      p.open = Math.max(0, Math.min(1, 0.5 - Math.cos(c * Math.PI * 2) * 0.9));
      p.spring = p.open > 0.6 ? p.crank.out : p.crank.in;
    }
    p.prevX = p.x;
    p.prevY = p.y;
    p.dx = 0;
    p.dy = 0;

    if (p.kind === "moving") {
      const phase = elapsed * (p.speed || 1.4) + (p.phase || 0);
      const nx = (p.originX ?? p.x) + Math.sin(phase) * (p.rangeX || 0);
      const ny = (p.originY ?? p.y) + Math.cos(phase) * (p.rangeY || 0);
      p.dx = nx - p.x;
      p.dy = ny - p.y;
      p.x = nx;
      p.y = ny;
    } else if (p.kind === "drifting") {
      // One-way travel at constant speed; recycles out of sight between minX and maxX.
      p.recycled = false;
      const span = p.maxX - p.minX;
      let nx = p.x + p.vx * dt;
      if (nx > p.maxX) {
        nx -= span;
        p.recycled = true;
      } else if (nx < p.minX) {
        nx += span;
        p.recycled = true;
      }
      p.dx = p.recycled ? 0 : nx - p.x;
      p.x = nx;
    } else if (p.kind === "branch") {
      stepBranch(p, dt);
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

/**
 * Branch: "cracked" -> "cracking" (weight on it) -> "falling" -> "lodged".
 * A lodged branch stays where it fell. p.lodge is { x, y }.
 */
function stepBranch(p, dt) {
  if (p.state === "cracking") {
    p.timer -= dt;
    if (p.timer <= 0) {
      p.state = "falling";
      p.fallVy = 0;
      p.fromX = p.x;
      p.fromY = p.y;
    }
  } else if (p.state === "falling") {
    p.fallVy = Math.min(PHYSICS.MAX_FALL, p.fallVy + PHYSICS.BRANCH_GRAVITY * dt);
    const ny = Math.min(p.lodge.y, p.y + p.fallVy * dt);
    const t = (ny - p.fromY) / Math.max(1, p.lodge.y - p.fromY);
    const nx = p.fromX + (p.lodge.x - p.fromX) * t;
    p.dx = nx - p.x;
    p.dy = ny - p.y;
    p.x = nx;
    p.y = ny;
    if (ny >= p.lodge.y) p.state = "lodged";
  }
}

/** Weight has just come down on p. Some limbs fall differently depending on which end he picked. */
function pressPlatform(p, player) {
  if (p.kind === "branch" && p.state === "cracked" && p.brokenBy) return; // only the Owl can break this one
  if (p.kind === "branch" && p.state === "cracked" && p.lodges) {
    const side = player.x + player.w * 0.5 < p.x + p.w * 0.5 ? "left" : "right";
    p.lodge = p.lodges[side];
    p.lodgedAs = side;
  }
  if (p.kind === "collapsing" && (p.state || "solid") === "solid") {
    p.state = "shaking";
    p.timer = p.collapseDelay || 0.55;
  } else if (p.kind === "branch" && p.state === "cracked") {
    p.state = "cracking";
    p.timer = p.crackDelay || 0.45;
  }
}

/** The ladder the player could climb right now, or null. */
export function findLadder(player, ladders) {
  const mid = player.x + player.w * 0.5;
  return (
    (ladders || []).find(
      (lad) =>
        mid >= lad.x - (lad.look === "vine" ? 8 : 0) && mid <= lad.x + lad.w + (lad.look === "vine" ? 8 : 0) && player.y + player.h >= lad.y && player.y <= lad.y + lad.h
    ) || null
  );
}

/** True when a ladder runs through p, so a climber may pass. */
function ladderPasses(lad, p) {
  const mid = lad.x + lad.w * 0.5;
  return mid > p.x && mid < p.x + p.w && lad.y <= p.y + 1 && lad.y + lad.h > p.y + p.h;
}

export function isPlatformSolid(p) {
  if (p.hidden) return false;
  if (p.requiresReveal && !p.revealed) return false;
  if (p.kind === "collapsing") return p.state !== "fallen";
  if (p.kind === "disappearing") return p.solidNow !== false;
  return true;
}

/** Would standing on this carry him off? */
const drags = (p) => Boolean(p && (p.dx || p.dy || p.vx || p.roll || p.sink || p.glide || p.kind === "drifting" || p.kind === "moving"));

/** Clipping the lip of a ledge pops the player up onto it instead of bonking. */
function catchesLedge(player, p, world, wasOnGround) {
  if (wasOnGround || p.slick || player.climbing || (player.vy < -60 && player.dashTimer <= 0)) return false;
  const under = player.y + player.h - p.y;
  if (under <= 0 || under > (player.dashTimer > 0 ? PHYSICS.LEDGE_CATCH_DASH : PHYSICS.LEDGE_CATCH)) return false;
  const raised = { x: player.x, y: p.y - player.h, w: player.w, h: player.h };
  return !world.platforms.some((q) => q !== p && !q.oneWay && isPlatformSolid(q) && aabbOverlap(raised, q));
}

const besideWall = (p) => Boolean(p.wallKeep) && !p.onGround && Math.abs(p.x - p.wallKeep.x) <= 3;

export function stepPlayerPhysics(player, input, world, dt, events = {}) {
  player.prevX = player.x;
  player.prevY = player.y;
  const wasOnGround = player.onGround;

  // Recover squash & stretch smoothly toward (1, 1)
  player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 14);
  player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 14);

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
  if (player.dropTimer > 0) player.dropTimer = Math.max(0, player.dropTimer - dt);
  if (player.rideTimer > 0) player.rideTimer = Math.max(0, player.rideTimer - dt);
  player.low = false;
  if (player.vy >= 0) player.springing = false;

  // Carry by moving, drifting, falling, or rolling platform
  const ride = player.onGround ? player.standingPlatform : null;
  if (ride) {
    player.rideVx = (ride.dx || 0) / dt;
    const carryX = (ride.dx || 0) + (ride.roll || 0) * dt;
    player.x += carryX;
    player.y += ride.dy || 0;
    for (const p of world.platforms) {
      if (p === ride || p.oneWay || !isPlatformSolid(p) || !aabbOverlap(player, p)) continue;
      const step = player.y + player.h - p.y;
      if (step <= PHYSICS.STEP_UP) player.y = p.y - player.h;
      else if (carryX > 0) player.x = p.x - player.w;
      else if (carryX < 0) player.x = p.x + p.w;
    }
  }
  else if (player.onGround) player.rideVx = 0;
  player.standingPlatform = null;

  // Down + Jump drops through a one-way platform instead of jumping
  if (ride?.oneWay && input.crouch && input.jumpPressed) {
    player.dropTimer = PHYSICS.DROP_THROUGH_TIME;
    player.jumpBuffer = 0;
    player.coyoteTimer = 0;
    player.onGround = false;
  }

  // Ladder check
  const overlappingLadder = findLadder(player, world.ladders);

  const feet = player.y + player.h;
  const canClimb =
    overlappingLadder &&
    (input.moveY < 0
      ? feet > overlappingLadder.y + 2
      : feet < overlappingLadder.y + overlappingLadder.h - 2 || !player.onGround);
  // A cat falling past a vine gets hold of it. Down, or having only just let go, says he'd rather not.
  player.vineRest = Math.max(0, (player.vineRest || 0) - dt);
  const snags = canClimb && overlappingLadder.look === "vine" && !player.climbing && !player.onGround && player.vy > 0 && !player.vineRest && input.moveY < 0.35 && player.dashTimer <= 0 && player.invulnTimer <= 0;
  if (snags) {
    Object.assign(player, { climbing: true, vx: 0, vy: 0, airJumpsLeft: player.abilities.doubleJump ? 1 : 0 });
  } else if (canClimb && Math.abs(input.moveY) > 0.35 && player.dashTimer <= 0) {
    player.climbing = true;
    // Up is also a jump key: on a ladder, Up means climb.
    if (input.moveY < 0) player.jumpBuffer = 0;
    player.vx = 0;
    player.vy = input.moveY * PHYSICS.CLIMB_SPEED;
    player.onGround = false;
    player.airJumpsLeft = player.abilities.doubleJump ? 1 : 0;
  } else if (!overlappingLadder) {
    player.climbing = false;
  }
  const passesLadder = (p) =>
    player.climbing && overlappingLadder && ladderPasses(overlappingLadder, p);

  // Air Dash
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
    player.scaleX = 1.3;
    player.scaleY = 0.78;
    if (events.onDash) events.onDash();
  }

  if (player.dashTimer > 0) {
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    player.vy = 0;
  } else if (player.climbing) {
    player.vx = input.moveX * 80;
    player.vy = Math.abs(input.moveY) > 0.2 ? input.moveY * PHYSICS.CLIMB_SPEED : 0;
    // Inside a deck opening, stay on the rungs until clear of it.
    if (world.platforms.some((p) => isPlatformSolid(p) && passesLadder(p) && aabbOverlap(player, p))) {
      player.vx = 0;
      player.x = overlappingLadder.x + (overlappingLadder.w - player.w) * 0.5;
    }
    const nearTop = input.moveY <= 0 && feet - overlappingLadder.y <= 8;
    if (nearTop || (input.moveY < 0 && feet + player.vy * dt <= overlappingLadder.y)) {
      // Over the top: stand on the ladder's head.
      player.y = overlappingLadder.y - player.h;
      player.vy = 0;
      player.climbing = false;
    }
    if (input.jumpPressed && input.moveY >= -0.35) {
      player.climbing = false;
      player.jumpBuffer = 0;
      player.vineRest = 0.32;
      player.vy = PHYSICS.JUMP_VEL * 0.9;
      player.scaleX = 0.84;
      player.scaleY = 1.18;
      if (events.onJump) events.onJump(false);
    }
  } else {
    const wantsCrouch = input.crouch && player.onGround;
    if (wantsCrouch && Math.abs(player.vx) > 90 && player.slideTimer <= 0) {
      player.slideTimer = PHYSICS.SLIDE_DURATION;
      player.vx = Math.sign(player.vx) * PHYSICS.SLIDE_SPEED;
      player.scaleX = 1.24;
      player.scaleY = 0.78;
    }
    player.low = wantsCrouch || player.slideTimer > 0;
    if (player.slideTimer > 0) {
      player.slideTimer = Math.max(0, player.slideTimer - dt);
      player.vx *= Math.pow(0.22, dt);
    } else {
      const speedMult = player.zoomiesTimer > 0 ? PHYSICS.ZOOMIES_MULT : input.runHeld ? PHYSICS.RUN_MULT : 1;
      const targetVx = (wantsCrouch ? 0 : input.moveX) * PHYSICS.MAX_RUN_SPEED * speedMult +
        (player.onGround ? 0 : events.airWind || 0) +
        (player.rideTimer > 0 ? player.rideVx : 0);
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

    if (player.jumpBuffer > 0) {
      if (player.coyoteTimer > 0 || player.onGround) {
        player.vy = PHYSICS.JUMP_VEL;
        // Jump the way the ride is going and its speed comes with him. It never holds him back.
        // A slide hands its speed to the jump, the same way a moving ride does.
        const spare = Math.abs(player.vx) - PHYSICS.MAX_RUN_SPEED;
        if (player.slideTimer > 0 && spare > 0) player.rideVx = Math.sign(player.vx) * spare;
        if (player.rideVx && player.rideVx * input.moveX >= 0) {
          player.rideTimer = PHYSICS.RIDE_KEEP;
          player.vx += player.rideVx;
        }
        player.onGround = false;
        player.coyoteTimer = 0;
        player.jumpBuffer = 0;
        player.slideTimer = 0;
        player.scaleX = 0.82;
        player.scaleY = 1.22;
        if (events.onJump) events.onJump(false);
      } else if (player.wallDir !== 0 || besideWall(player)) {
        const wall = player.wallDir || player.wallKeep.dir;
        player.vy = PHYSICS.WALL_JUMP_VY;
        player.vx = -wall * PHYSICS.WALL_JUMP_VX;
        player.facing = -wall;
        player.wallKeep = null;
        player.wallDir = 0;
        player.jumpBuffer = 0;
        player.scaleX = 0.82;
        player.scaleY = 1.22;
        if (events.onJump) events.onJump(false);
      } else if (player.airJumpsLeft > 0) {
        player.vy = PHYSICS.DOUBLE_JUMP_VEL;
        player.airJumpsLeft -= 1;
        player.jumpBuffer = 0;
        player.scaleX = 0.82;
        player.scaleY = 1.22;
        if (events.onJump) events.onJump(true);
      }
    }

    if (input.jumpReleased && player.vy < -90 && !player.springing) {
      player.vy *= PHYSICS.JUMP_CUT_MULT;
    }

    const floating = input.jumpHeld && !player.onGround && !player.springing && Math.abs(player.vy) < PHYSICS.APEX_SPEED;
    player.vy = Math.min(PHYSICS.MAX_FALL, player.vy + PHYSICS.GRAVITY * (floating ? PHYSICS.APEX_GRAVITY : 1) * dt);
  }

  // Horizontal integration + solid AABB + wall-slide detection
  player.x += player.vx * dt;
  player.x = Math.max(0, Math.min(world.width - player.w, player.x));
  player.wallDir = 0;

  for (const p of world.platforms) {
    if (!isPlatformSolid(p) || p.oneWay || passesLadder(p)) continue;
    if (aabbOverlap(player, p)) {
      if (catchesLedge(player, p, world, wasOnGround)) {
        player.y = p.y - player.h;
        player.vy = Math.max(0, player.vy);
        if (events.onLedge) events.onLedge();
        continue;
      }
      if (player.vx > 0) {
        player.x = p.x - player.w;
        if (!player.onGround && !p.slick && input.moveX > 0.1) player.wallDir = 1;
      } else if (player.vx < 0) {
        player.x = p.x + p.w;
        if (!player.onGround && !p.slick && input.moveX < -0.1) player.wallDir = -1;
      }
      player.vx = 0;
    }
  }

  // Let go of a wall a moment early and he can still kick off it, while he is within three pixels.
  if (player.wallDir !== 0) player.wallKeep = { dir: player.wallDir, x: player.x };
  else if (player.onGround) player.wallKeep = null;

  if (player.wallDir !== 0 && player.vy > PHYSICS.WALL_SLIDE_SPEED) {
    player.vy = PHYSICS.WALL_SLIDE_SPEED;
  }

  // Vertical integration
  const prevBottom = player.y + player.h;
  const impact = player.vy;
  player.y += player.vy * dt;
  player.onGround = false;

  for (const p of world.platforms) {
    if (!isPlatformSolid(p) || passesLadder(p)) continue;
    if (p.oneWay) {
      // A dash that clips the end of a plank lands on it, the same as it does on anything solid.
      const lip = player.dashTimer > 0 && !wasOnGround && !p.spring && !(player.dropTimer > 0) && prevBottom > p.y + 6 && prevBottom <= p.y + PHYSICS.LEDGE_CATCH_DASH &&
        !(player.prevX < p.x + p.w && player.prevX + player.w > p.x) && aabbOverlap(player, p) && catchesLedge(player, p, world, wasOnGround);
      if (lip) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.standingPlatform = p;
        pressPlatform(p, player);
        if (events.onLedge) events.onLedge();
        continue;
      }
      if (!(player.dropTimer > 0) && player.vy >= 0 && prevBottom <= p.y + 6 && aabbOverlap(player, p)) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.standingPlatform = p;
        pressPlatform(p, player);
      }
      continue;
    }

    if (aabbOverlap(player, p)) {
      if (player.vy > 0) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.standingPlatform = p;
        pressPlatform(p, player);
      } else if (player.vy < 0) {
        const leftOverlap = player.x + player.w - p.x;
        const rightOverlap = p.x + p.w - player.x;
        if (leftOverlap > 0 && leftOverlap <= 6) {
          player.x = p.x - player.w;
        } else if (rightOverlap > 0 && rightOverlap <= 6) {
          player.x = p.x + p.w;
        } else {
          player.y = p.y + p.h;
          player.vy = 0;
        }
      }
    }
  }

  // Something is sliding past level with the bank he is on: the bank has him, not the log.
  if (player.onGround && drags(player.standingPlatform)) {
    const mid = player.x + player.w * 0.5;
    const still = world.platforms.find((q) => q !== player.standingPlatform && !drags(q) && isPlatformSolid(q) && !passesLadder(q) && Math.abs(q.y - player.standingPlatform.y) <= 1 && mid > q.x && mid < q.x + q.w);
    if (still) player.standingPlatform = still;
  }

  if (player.onGround && player.standingPlatform?.spring) {
    const spring = player.standingPlatform;
    // A bough bends further towards its tip, and throws harder from there.
    const out = spring.bow ? Math.max(0, Math.min(1, ((player.x + player.w * 0.5 - spring.x) / spring.w - (spring.bow.dir > 0 ? 0 : 1)) * spring.bow.dir)) : 0;
    // A sagging awning: the first bounce only tips the water out.
    if (spring.holds) {
      spring.spring = spring.dumped ? spring.holds.dry : spring.holds.wet;
      spring.dumped = true;
    }
    player.vy = -(spring.bow ? spring.bow.near + (spring.bow.far - spring.bow.near) * out : spring.spring);
    const along = (spring.dx || 0) / dt;
    if (along && along * input.moveX > 0) {
      player.rideVx = along;
      player.rideTimer = PHYSICS.RIDE_KEEP;
    }
    player.onGround = false;
    player.springing = true;
    player.coyoteTimer = 0;
    player.jumpBuffer = 0;
    player.airJumpsLeft = player.abilities.doubleJump ? 1 : 0;
    player.scaleX = 0.78;
    player.scaleY = 1.28;
    player.standingPlatform = null;
    if (events.onSpring) events.onSpring(spring);
    return;
  }

  // Feet on the floor: off the ladder, back to walking speed.
  if (player.onGround && player.climbing && input.moveY >= 0) player.climbing = false;

  if (player.onGround) {
    player.coyoteTimer = PHYSICS.COYOTE_TIME;
    player.airJumpsLeft = player.abilities.doubleJump ? 1 : 0;
    if (!wasOnGround) {
      // A hop barely dents; a long fall flattens.
      const force = Math.max(0, Math.min(1, impact / PHYSICS.MAX_FALL));
      player.scaleX = 1.08 + force * 0.26;
      player.scaleY = 0.94 - force * 0.26;
      if (events.onLand) events.onLand(force);
    }
  }
}

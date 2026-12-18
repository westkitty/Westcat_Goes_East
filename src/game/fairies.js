/**
 * Hidden Fairy Encounters (5 unique one-time pickups, 1 per themed level)
 * and Automatic Single-Spend Rescue Continue System.
 *
 * Character reference: Fairy-Rescue-Character-Reference.png
 * (brown hair & beard, dark glasses, leaf-green jagged tunic/shorts,
 * yellow pom-pom shoe accents, iridescent 4-lobe wings, star wand).
 * Distinct from Smudge, Dexter, Ember, Timbit, and the office human.
 */

export const FAIRY_IDS = [
  "fairy_duncan_station",
  "fairy_ccc_plaza",
  "fairy_cowichan_trail",
  "fairy_kinsol_bluff",
  "fairy_tzouhalem_ridge",
];

export function createEmptyFairies() {
  return {
    foundIds: [],
    banked: 0,
    spentCount: 0,
  };
}

export function normalizeFairies(raw) {
  if (!raw || typeof raw !== "object") return createEmptyFairies();
  const validSet = new Set(FAIRY_IDS);
  const foundIds = Array.isArray(raw.foundIds)
    ? [...new Set(raw.foundIds.filter((id) => typeof id === "string" && validSet.has(id)))]
    : [];
  const banked = Math.max(0, Math.min(5, Math.trunc(Number(raw.banked) || 0)));
  const spentCount = Math.max(0, Math.trunc(Number(raw.spentCount) || 0));
  return { foundIds, banked, spentCount };
}

export function collectFairyEncounter(fairiesRaw, fairyId) {
  const f = normalizeFairies(fairiesRaw);
  if (!FAIRY_IDS.includes(fairyId) || f.foundIds.includes(fairyId)) {
    return { collected: false, fairies: f };
  }
  if (f.foundIds.length >= 5) {
    return { collected: false, fairies: f };
  }
  f.foundIds.push(fairyId);
  f.banked = Math.min(5, f.banked + 1);
  return { collected: true, fairies: f };
}

export function isValidSafeAnchor(pos, level) {
  if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return false;
  if (pos.x < 0 || pos.x > (level?.width || 1280) - 16) return false;
  if (pos.y < 0 || pos.y >= (level?.height || 360) - 16) return false;
  return true;
}

export function attemptFairyRescue(state, save, persistSaveFn = null, onCue = null) {
  if (!state || !save?.progress) return false;
  // Simultaneous fail events in the same tick/animation must spend only once
  if (state.rescueAnim?.active) return true;

  const fairies = normalizeFairies(save.progress.fairies);
  save.progress.fairies = fairies;
  if (fairies.banked <= 0) return false;

  fairies.banked -= 1;
  fairies.spentCount += 1;
  if (typeof persistSaveFn === "function") {
    persistSaveFn();
  }

  const dest = isValidSafeAnchor(state.lastSafePos, state.level)
    ? { ...state.lastSafePos }
    : isValidSafeAnchor(state.respawn, state.level)
    ? { ...state.respawn }
    : { ...state.level.spawn };

  const player = state.player;
  const fromX = player.x;
  const fromY = Math.min(player.y, (state.level.height || 360) - 12);

  player.vx = 0;
  player.vy = 0;
  player.hp = Math.max(2, Math.min(player.maxHp, Math.ceil(player.maxHp * 0.75)));
  player.invulnTimer = 2.4;
  player.dashTimer = 0;
  player.climbing = false;

  // Boss safety reset rule: clear active projectiles/lances & return owl to hover without granting victory
  if (state.boss && state.boss.active && !state.boss.defeated) {
    state.bossProjectiles.length = 0;
    state.bossLances.length = 0;
    state.boss.state = "hover";
    state.boss.stateTimer = 1.25;
  }

  state.rescueAnim = {
    active: true,
    t: 0,
    duration: 1.0,
    fromX,
    fromY,
    toX: dest.x,
    toY: dest.y,
  };

  if (typeof onCue === "function") {
    onCue({
      who: "fairy",
      speaker: "Fairy Rescue",
      line: `Caught you, Smudge! (${fairies.banked} rescue${fairies.banked === 1 ? "" : "s"} left)`,
      audioCueText: "Star-wand chime — safe return",
    });
  }
  return true;
}

export function stepRescueAnimation(state, dt) {
  const anim = state?.rescueAnim;
  if (!anim || !anim.active) return false;
  anim.t += dt;
  const u = Math.min(1, anim.t / anim.duration);
  const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  state.player.x = anim.fromX + (anim.toX - anim.fromX) * ease;
  state.player.y = anim.fromY + (anim.toY - anim.fromY) * ease - Math.sin(u * Math.PI) * 28;
  state.player.vx = 0;
  state.player.vy = 0;

  if (u >= 1) {
    state.player.x = anim.toX;
    state.player.y = anim.toY;
    state.player.invulnTimer = 2.0;
    anim.active = false;
  }
  return true;
}

export function updateFairyEncounters(state, save, dt, persistSaveFn = null, onCue = null) {
  const { level, player } = state;

  // Record last validated safe grounded point on static solid platform
  if (
    player.onGround &&
    player.standingPlatform &&
    !player.standingPlatform.kind &&
    !player.standingPlatform.requiresReveal
  ) {
    const p = player.standingPlatform;
    const safeX = Math.max(p.x + 4, Math.min(p.x + p.w - player.w - 4, player.x));
    state.lastSafePos = { x: safeX, y: p.y - player.h };
  }

  if (state.fairyNoticeTimer > 0) {
    state.fairyNoticeTimer = Math.max(0, state.fairyNoticeTimer - dt);
  }

  const f = level.fairy;
  if (!f) return;
  const fairies = normalizeFairies(save.progress.fairies);
  save.progress.fairies = fairies;
  if (fairies.foundIds.includes(f.id)) return;

  const dx = Math.abs(player.x + player.w * 0.5 - f.x);
  const dy = Math.abs(player.y + player.h * 0.5 - f.y);
  if (dx <= 26 && dy <= 28) {
    const res = collectFairyEncounter(fairies, f.id);
    if (res.collected) {
      save.progress.fairies = res.fairies;
      state.fairyNoticeTimer = 2.4;
      if (typeof persistSaveFn === "function") persistSaveFn();
      if (typeof onCue === "function") {
        onCue({
          who: "fairy",
          speaker: "Fairy",
          line: f.line || `Found a hidden Fairy! (${res.fairies.banked}/5 banked)`,
          audioCueText: "Iridescent wing shimmer — +1 Fairy Rescue",
        });
      }
    }
  }
}

export function drawFairySprite(ctx, sx, sy, pose = "hover", elapsed = 0) {
  const bob = pose === "catch" ? 0 : Math.round(Math.sin(elapsed * 4.5) * 2.5);
  const wingSpread = pose === "catch" ? 11 : 8 + Math.round(Math.sin(elapsed * 10) * 2);

  // Iridescent 4-lobe wings
  ctx.save();
  ctx.globalAlpha = 0.78;
  ctx.fillStyle = "#c4f1fe";
  ctx.fillRect(sx - wingSpread - 4, sy - 22 + bob, wingSpread, 8);
  ctx.fillRect(sx + 4, sy - 22 + bob, wingSpread, 8);
  ctx.fillStyle = "#f5d0fe";
  ctx.fillRect(sx - wingSpread - 1, sy - 14 + bob, wingSpread - 2, 6);
  ctx.fillRect(sx + 3, sy - 14 + bob, wingSpread - 2, 6);
  ctx.restore();

  // Leaf-green jagged tunic & shorts
  ctx.fillStyle = "#4d7c32";
  ctx.fillRect(sx - 5, sy - 16 + bob, 10, 10);
  ctx.fillStyle = "#3b6126";
  ctx.fillRect(sx - 5, sy - 8 + bob, 4, 3);
  ctx.fillRect(sx + 1, sy - 8 + bob, 4, 3);

  // Shoes with yellow pom-pom accents
  ctx.fillStyle = "#4d7c32";
  ctx.fillRect(sx - 5, sy - 5 + bob, 4, 4);
  ctx.fillRect(sx + 1, sy - 5 + bob, 4, 4);
  ctx.fillStyle = "#fde047";
  ctx.fillRect(sx - 6, sy - 4 + bob, 2, 2);
  ctx.fillRect(sx + 4, sy - 4 + bob, 2, 2);

  // Head + brown hair + beard + dark glasses
  ctx.fillStyle = "#eab676";
  ctx.fillRect(sx - 4, sy - 24 + bob, 8, 8);
  ctx.fillStyle = "#4a2e1b";
  ctx.fillRect(sx - 5, sy - 27 + bob, 10, 4); // Brown hair
  ctx.fillRect(sx - 4, sy - 19 + bob, 8, 3);  // Beard
  ctx.fillStyle = "#111827";
  ctx.fillRect(sx - 4, sy - 23 + bob, 3, 2);  // Dark glasses
  ctx.fillRect(sx + 1, sy - 23 + bob, 3, 2);
  ctx.fillRect(sx - 1, sy - 23 + bob, 2, 1);

  // Star wand & pixie dust
  const wandX = sx + (pose === "notice" ? 7 : 6);
  const wandY = sy - (pose === "notice" ? 21 : 17) + bob;
  ctx.fillStyle = "#784c28";
  ctx.fillRect(wandX, wandY, 2, 6);
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(wandX - 1, wandY - 3, 4, 4);
  if (pose !== "hover" || Math.sin(elapsed * 6) > 0.3) {
    ctx.fillStyle = "#fef9c3";
    ctx.fillRect(wandX - 3, wandY - 5, 2, 2);
    ctx.fillRect(wandX + 4, wandY - 2, 2, 2);
  }
}

export function drawFairyEncounters(ctx, state, save, camX, camY) {
  const { level, elapsed, rescueAnim } = state;
  const f = level.fairy;
  const found = save?.progress?.fairies?.foundIds?.includes(f?.id);

  if (f && !found) {
    const fx = Math.round(f.x - camX);
    const fy = Math.round(f.y - camY);
    if (fx >= -40 && fx <= 680) {
      const pose = state.fairyNoticeTimer > 0 ? "notice" : "hover";
      drawFairySprite(ctx, fx, fy, pose, elapsed);
    }
  }

  if (rescueAnim?.active) {
    const px = Math.round(state.player.x + state.player.w * 0.5 - camX);
    const py = Math.round(state.player.y - 4 - camY);
    drawFairySprite(ctx, px, py, "catch", elapsed);
  }
}

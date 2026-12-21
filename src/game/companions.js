/**
 * Consequential Companion System (Smudge remains the sole controllable character).
 * - Dexter: Tricolor floppy-eared blind hound; terse, always right, unimpressed;
 *   provides visual/text equivalents for audio/timing cues and tactical sightlines.
 * - Ember: Calico; cutting, demanding, challenges weak plans and highlights
 *   tougher-but-fair alternate high routes; unsettled by fleeting Timbit glimpses.
 * - Timbit: Smudge's imaginary friend (exact name); translucent subjective shimmer;
 *   never pulls physical switches or appears indoors uninvited; makes overlooked
 *   patterns legible so Smudge causes the outcome.
 */

export const COMPANION_PROFILES = {
  dexter: {
    name: "Dexter",
    role: "Blind tricolor hound — terse, always right",
    color: "#f2d29b",
  },
  ember: {
    name: "Ember",
    role: "Calico — cutting, demanding route challenger",
    color: "#ff9b42",
  },
  timbit: {
    name: "Timbit",
    role: "Smudge's imaginary friend — subjective shimmer",
    color: "#7ef5e8",
  },
  owl_npc: {
    name: "Crystalline Owl",
    role: "Unappointed observer",
    color: "#45e0d0",
  },
};

export function updateCompanions(state, dt, onCue = null) {
  const { level, player } = state;
  if (!state.companionFlags) state.companionFlags = {  owl_npc: {
    name: "Crystalline Owl",
    role: "Unappointed observer",
    color: "#45e0d0",
  },
};
  if (state.companionCueTimer > 0) {
    state.companionCueTimer = Math.max(0, state.companionCueTimer - dt);
    if (state.companionCueTimer <= 0 && onCue) onCue(null);
  }

  for (const c of level.companions || []) {
    if (c.triggered) continue;
    const dx = Math.abs(player.x + player.w * 0.5 - c.x);
    const dy = Math.abs(player.y + player.h * 0.5 - c.y);
    if (dx <= (c.radius || 76) && dy <= 96) {
      c.triggered = true;
      if (c.who === "dexter" && c.effect) {
        state.companionFlags.dexterCue = c.effect;
      } else if (c.who === "ember" && c.effect) {
        state.companionFlags.emberRoute = c.effect;
      } else if (c.who === "timbit" && c.effect) {
        state.companionFlags.timbitHint = c.effect;
      }
      if (c.triggersGraffiti && state.saveRef?.progress?.campaign) {
        state.saveRef.progress.campaign.graffitiTagged = true;
        if (typeof state.persistSaveFn === "function") state.persistSaveFn();
      }
      state.companionCueTimer = c.duration || 4.8;
      if (onCue) {
        onCue({
          who: c.who,
          speaker: COMPANION_PROFILES[c.who]?.name || c.who,
          line: c.line,
          audioCueText: c.audioCueText || "",
        });
      }
    }
  }
}

function drawDexterSprite(ctx, sx, sy) {
  // Tricolor floppy-eared hound (black coat, cream ruff/belly/paws, tan brow dots)
  ctx.fillStyle = "#1a1d26";
  ctx.fillRect(sx - 8, sy - 14, 16, 12);
  ctx.fillRect(sx - 6, sy - 21, 12, 9);
  // Long floppy ears
  ctx.fillStyle = "#11131a";
  ctx.fillRect(sx - 9, sy - 20, 4, 11);
  ctx.fillRect(sx + 5, sy - 20, 4, 11);
  // Cream ruff & paws
  ctx.fillStyle = "#f2e4c9";
  ctx.fillRect(sx - 4, sy - 13, 8, 9);
  ctx.fillRect(sx - 6, sy - 3, 4, 3);
  ctx.fillRect(sx + 2, sy - 3, 4, 3);
  // Warm tan brow spots & muzzle
  ctx.fillStyle = "#d99a5b";
  ctx.fillRect(sx - 4, sy - 19, 2, 2);
  ctx.fillRect(sx + 2, sy - 19, 2, 2);
  ctx.fillRect(sx - 2, sy - 16, 4, 2);
  // Collar
  ctx.fillStyle = "#c94c4c";
  ctx.fillRect(sx - 5, sy - 12, 10, 2);
}

function drawEmberSprite(ctx, sx, sy, elapsed) {
  // Alert calico cat (black, orange, white patches + bright blue eyes + twitching tail)
  const tailWag = Math.round(Math.sin(elapsed * 5) * 1.5);
  ctx.fillStyle = "#1b1d26";
  ctx.fillRect(sx - 7, sy - 13, 14, 11);
  ctx.fillRect(sx - 5, sy - 20, 10, 8);
  // Sharp ears
  ctx.fillRect(sx - 5, sy - 23, 3, 3);
  ctx.fillRect(sx + 2, sy - 23, 3, 3);
  // Calico orange & white patches
  ctx.fillStyle = "#e87e24";
  ctx.fillRect(sx - 7, sy - 12, 5, 6);
  ctx.fillRect(sx + 1, sy - 19, 4, 4);
  ctx.fillStyle = "#f7f5f0";
  ctx.fillRect(sx - 3, sy - 12, 6, 9);
  ctx.fillRect(sx - 5, sy - 3, 3, 3);
  ctx.fillRect(sx + 2, sy - 3, 3, 3);
  // Yellow eyes (Ember canon)
  ctx.fillStyle = "#facc15";
  ctx.fillRect(sx - 3, sy - 18, 2, 2);
  ctx.fillRect(sx + 1, sy - 18, 2, 2);
  // Curved tail
  ctx.fillStyle = "#1b1d26";
  ctx.fillRect(sx - 10, sy - 16 + tailWag, 3, 9);
  ctx.fillStyle = "#e87e24";
  ctx.fillRect(sx - 10, sy - 11 + tailWag, 3, 3);
}

function drawTimbitSprite(ctx, sx, sy, elapsed) {
  // Subjective translucent shimmer silhouette matching Timbit-character-model-sheet-01.png
  // (floating round-bellied pink creature, long snout, upturned tail; never solid/physical)
  const pulse = 0.36 + 0.22 * Math.sin(elapsed * 4.2);
  const bob = Math.round(Math.sin(elapsed * 3.1) * 2.5);
  ctx.save();
  ctx.globalAlpha = pulse;
  // Upturned prehensile tail
  ctx.fillStyle = "#d97c9b";
  ctx.fillRect(sx - 10, sy - 10 + bob, 4, 4);
  ctx.fillRect(sx - 12, sy - 16 + bob, 3, 7);
  ctx.fillStyle = "#f5a7bd";
  ctx.fillRect(sx - 11, sy - 18 + bob, 3, 3);
  // Round floating body + shaded belly
  ctx.fillStyle = "#f5a7bd";
  ctx.fillRect(sx - 6, sy - 17 + bob, 12, 12);
  ctx.fillStyle = "#d97c9b";
  ctx.fillRect(sx - 4, sy - 11 + bob, 8, 5);
  // Head, small ear-bumps, and long snout
  ctx.fillStyle = "#f5a7bd";
  ctx.fillRect(sx - 5, sy - 24 + bob, 10, 7);
  ctx.fillRect(sx - 5, sy - 26 + bob, 2, 2);
  ctx.fillRect(sx + 3, sy - 26 + bob, 2, 2);
  ctx.fillRect(sx + 3, sy - 22 + bob, 5, 4); // Long snout
  // Sly eyes
  ctx.fillStyle = "#7ef5e8";
  ctx.fillRect(sx - 2, sy - 22 + bob, 2, 2);
  ctx.fillRect(sx + 2, sy - 22 + bob, 2, 2);
  ctx.restore();
}

export function drawCompanions(ctx, state, camX, camY) {
  const { level, elapsed, companionFlags = {} } = state;

  for (const c of level.companions || []) {
    const sx = Math.round(c.x - camX);
    const sy = Math.round(c.y - camY);
    if (sx < -48 || sx > 688) continue;

    if (c.who === "dexter") {
      drawDexterSprite(ctx, sx, sy);
    } else if (c.who === "ember") {
      drawEmberSprite(ctx, sx, sy, elapsed);
    } else if (c.who === "timbit") {
      drawTimbitSprite(ctx, sx, sy, elapsed);
    } else if (c.who === "owl_npc") {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(sx - 10, sy - 28, 20, 26);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(sx - 6, sy - 22, 4, 4);
      ctx.fillRect(sx + 2, sy - 22, 4, 4);
    }
  }

  // Consequential tactical visual cues unlocked by companion beats
  if (companionFlags.dexterCue === "bus_cadence") {
    for (const h of level.hazards || []) {
      if (h.kind !== "bus") continue;
      const bx = Math.round(h.x - camX);
      const by = Math.round(h.y - camY);
      ctx.fillStyle = "rgba(255, 224, 71, 0.65)";
      ctx.fillRect(bx + h.w, by + 12, 28, 2);
    }
  }

  if (companionFlags.dexterCue === "rockfall_mark") {
    for (const h of level.hazards || []) {
      if (h.kind !== "falling_rock") continue;
      const rx = Math.round(h.x + h.w * 0.5 - camX);
      const ry = Math.round(h.y - camY);
      ctx.save();
      ctx.strokeStyle = "rgba(255, 195, 80, 0.45)";
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(rx, ry + h.h);
      ctx.lineTo(rx, 310);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (companionFlags.emberRoute) {
    // Ember highlights optional high-road ledges with crisp amber corner ticks
    for (const p of level.platforms || []) {
      if (!p.emberRoute) continue;
      const px = Math.round(p.x - camX);
      const py = Math.round(p.y - camY);
      ctx.fillStyle = "#ff9b42";
      ctx.fillRect(px, py - 3, 6, 2);
      ctx.fillRect(px + p.w - 6, py - 3, 6, 2);
    }
  }

  if (companionFlags.timbitHint) {
    // Timbit illuminates overlooked pattern/resonance lines subjectively
    const pulse = 0.4 + 0.35 * Math.sin(elapsed * 5);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = "#7ef5e8";
    for (const p of level.platforms || []) {
      if (!p.timbitPath && !p.requiresReveal) continue;
      const px = Math.round(p.x - camX);
      const py = Math.round(p.y - camY);
      for (let ox = 8; ox < p.w - 4; ox += 16) {
        ctx.fillRect(px + ox, py - 4, 3, 3);
      }
    }
    if (level.resonator && !level.resonator.activated) {
      const rx = Math.round(level.resonator.x + 16 - camX);
      const ry = Math.round(level.resonator.y - 10 - camY);
      ctx.fillRect(rx - 1, ry - 4, 3, 8);
      ctx.fillRect(rx - 4, ry - 1, 9, 3);
    }
    ctx.restore();
  }
}

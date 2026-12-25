/**
 * Consequential Companion System (Smudge remains the sole controllable character).
 * - Dexter: Tricolor floppy-eared hound; terse, always right, unimpressed;
 *   provides visual/text equivalents for audio/timing cues and tactical sightlines.
 * - Ember: Calico; cutting, demanding, challenges weak plans and highlights
 *   tougher-but-fair alternate high routes; never sees Timbit.
 * - Timbit: Smudge's imaginary friend (exact name); translucent subjective shimmer;
 *   never pulls physical switches or appears indoors uninvited; makes overlooked
 *   patterns legible so Smudge causes the outcome.
 */

import { readingTime } from "../ui/reading.js";
import { drawCast } from "./cast.js";
import { drawSheet } from "./sheets.js";
import { standArt } from "./pieces.js";
import { longShadow } from "./stage_light.js";
import { turning } from "./sway.js";
import { FLOAT, footY, standX, surfaceUnder } from "./placement.js";

export const COMPANION_PROFILES = {
  dexter: {
    name: "Dexter",
    role: "Tricolor hound — terse, always right",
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
    role: "Wants its feather back",
    color: "#45e0d0",
  },
};

export function updateCompanions(state, dt, onCue = null) {
  const { level, player } = state;
  if (!state.companionFlags) state.companionFlags = {};
  if (state.companionCueTimer > 0) {
    state.companionCueTimer = Math.max(0, state.companionCueTimer - dt);
    if (state.companionCueTimer <= 0 && onCue) onCue(null);
  }

  for (const c of level.companions || []) {
    if (c.race && !c.race.done) {
      stepRace(c, level, player, dt);
      continue;
    }
    if (c.triggered) {
      // Stand by them and press Up, and they'll say it again.
      const up = (state.input?.moveY || 0) < -0.5;
      const beside = Math.abs(player.x + player.w * 0.5 - standX(c)) < 44 && Math.abs(player.y + player.h - footY(c)) < 60;
      if (up && !c.askedLast && beside && player.onGround && c.line && !(state.companionCueTimer > 0) && onCue) {
        state.companionCueTimer = readingTime(c.line, c.duration || 4.8);
        onCue({ who: c.who, speaker: c.speaker || COMPANION_PROFILES[c.who]?.name || c.who, line: c.line, audioCueText: "" });
      }
      c.askedLast = up;
      continue;
    }
    const dx = Math.abs(player.x + player.w * 0.5 - standX(c));
    const dy = Math.abs(player.y + player.h - footY(c));
    if (c.before && !state.boss?.met) {
      // Not yet: there is something he has to go back and do first. Said again each time he turns up without having done it.
      if (dx > 260) c.told = false;
      else if (!c.told && dx <= (c.radius || 76)) {
        c.told = true;
        state.companionCueTimer = readingTime(c.before, 5);
        if (onCue) onCue({ who: c.who, speaker: c.speaker || COMPANION_PROFILES[c.who]?.name || c.who, line: c.before, audioCueText: "" });
      }
      continue;
    }
    if (dx <= (c.radius || 76) && dy <= (c.reach || 96)) {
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
      state.companionCueTimer = readingTime(c.line, c.duration || 4.8);
      if (onCue) {
        onCue({
          who: c.who,
          speaker: c.speaker || COMPANION_PROFILES[c.who]?.name || c.who,
          line: c.line,
          audioCueText: c.audioCueText || "",
        });
      }
    }
  }
}

/** Ember on the high road. She stays just ahead, sits down short of the end, and says she won. */
export function stepRace(c, level, player, dt) {
  const r = c.race;
  const at = standX(c);
  if (!r.on && Math.abs(player.x - at) > 150) return;
  r.on = true;
  const want = Math.min(r.to, Math.max(at, player.x + 96));
  const pace = Math.min(260, Math.max(90, (want - at) * 4));
  const next = Math.min(want, at + pace * dt);
  r.moving = next - at > 0.4;
  c.offsetX += next - at;
  c.x = next;
  // Over a gap she jumps, without appearing to.
  const roof = (x) => level.platforms.some((p) => p.y === c.floor.y && x >= p.x + 6 && x <= p.x + p.w - 6);
  const goal = r.moving && [0, 20, 40].some((d) => !roof(next + d)) ? 30 : 0;
  c.hop = (c.hop || 0) + (goal - (c.hop || 0)) * Math.min(1, dt * 11);
  if (next >= r.to - 1) r.done = true;
}

/** What each friend does while waiting, on noticing Smudge, and afterwards. */
const ACTS = {
  dexter: { wait: "idle", greet: "bark", after: "idle", rest: "lie_down" },
  ember: { wait: "idle_groom", greet: "puff_hiss", after: "idle", rest: "sleep" },
};

/** A dark line where the paws meet the floor. It is what makes someone look stood there. */
export function contactShadow(ctx, x, y, w = 34, much = 1, edges = null) {
  longShadow(ctx, x, y, w, much, edges);
  ctx.fillStyle = `rgba(12, 10, 24, ${(0.42 * much).toFixed(2)})`;
  ctx.fillRect(Math.round(x - w / 2), Math.round(y - 1), w, 3);
  ctx.fillRect(Math.round(x - w / 2 + 4), Math.round(y + 2), w - 8, 1);
}

function drawFriend(ctx, c, state, camX, camY) {
  const { player, elapsed } = state;
  const act = ACTS[c.who];
  const wx = standX(c);
  const sx = Math.round(wx - camX);
  const sy = Math.round(footY(c) - camY);
  const away = Math.abs(player.x - wx);
  if (c.triggered && c.metAt === undefined) c.metAt = elapsed;
  const met = c.triggered ? elapsed - c.metAt : -1;
  const greeting = met >= 0 && met < 0.9;
  const clip = c.rest && !greeting ? c.rest : met < 0 ? act.wait : greeting ? act.greet : away > 260 ? act.rest : act.after;
  // Grooming plays once, then he looks up again.
  const loop = greeting ? met : clip === "idle_groom" ? (elapsed * 0.6) % 2.6 : clip === "lie_down" ? (c.rest ? 1.6 : Math.min(1.6, (away - 260) / 60)) : elapsed;
  if (c.race?.on && !c.race.done) {
    drawCast(ctx, c.who, c.race.moving ? "run" : "idle", elapsed, sx, sy, { flip: false });
    return;
  }
  const nervous = c.floor?.nervy && c.floor.nerve > 0.5;
  contactShadow(ctx, sx, sy);
  // While the other one is talking, that's who they look at.
  const talker = state.companionCueTimer > 0 && !greeting && (state.level.companions || []).find((q) => q !== c && q.line === state.cueLine && Math.abs(standX(q) - wx) < 260);
  const turn = turning(c, (talker ? standX(talker) : player.x) < wx ? -1 : 1);
  const o = { flip: turn < 0, scaleX: Math.abs(turn) };
  if (nervous) return void drawCast(ctx, c.who, "puff_hiss", elapsed % 0.9, sx, sy, o);
  drawCast(ctx, c.who, clip, loop, sx, sy, o);
}

/** Seconds until the wind turns nasty or the Owl commits; null when there is nothing to say. */
export function dangerSoon(state) {
  const { level, player, elapsed, world } = state;
  if (world?.owl?.state === "lock") return 0.4;
  if (world?.owl?.state === "aim" && world.owl.timer < 0.5) return world.owl.timer + 0.4;
  const zone = (level.windZones || []).find((z) => z.cycle && player.x >= z.from && player.x < z.to);
  if (!zone || world?.wind.sheltered) return null;
  const { blow, calm } = zone.cycle;
  const into = elapsed % (blow + calm);
  const left = blow + calm - into;
  return into >= blow && left < 0.9 ? left : null;
}

/** Once he has met you, Dexter keeps watch for the rest of the section, from wherever he is. */
function drawWatch(ctx, state) {
  const dexter = (state.level.companions || []).find((c) => c.who === "dexter" && c.triggered);
  const soon = dexter ? dangerSoon(state) : null;
  if (soon === null) return;
  const hop = Math.sin(state.elapsed * 22) > 0 ? 2 : 0;
  ctx.fillStyle = "#1c1626";
  ctx.fillRect(12, 298 - hop, 70, 46);
  ctx.fillStyle = "#fbf3df";
  ctx.fillRect(14, 300 - hop, 66, 42);
  ctx.save();
  ctx.beginPath();
  ctx.rect(14, 300 - hop, 48, 42);
  ctx.clip();
  drawCast(ctx, "dexter", "bark", state.elapsed, 36, 341 - hop, {});
  ctx.restore();
  ctx.fillStyle = "#d9303c";
  ctx.fillRect(68, 307 - hop, 6, 18);
  ctx.fillRect(68, 329 - hop, 6, 6);
}

/** Timbit floats where only Smudge looks, then keeps him company for the rest of the section. */
function drawTimbit(ctx, c, state, camX, camY, images = {}) {
  const { player, elapsed, level } = state;
  const spot = (c.float ??= { x: c.x, y: footY(c), vx: 0, clock: elapsed });
  const dt = Math.min(0.05, Math.max(0, elapsed - spot.clock));
  spot.clock = elapsed;
  const stays = c.holds || c.sits || c.stand === "air" || c.stand === "hang";
  if (c.triggered && c.metAt === undefined) c.metAt = elapsed;
  const following = c.triggered && !stays;
  const wall = c.triggersGraffiti && c.triggered && level.marks?.find((m) => m.kind === "graffiti");
  if (wall && Math.abs(player.x - wall.x - 100) < 620) {
    // He can't keep still. Round and round the wall in big loops, right over Smudge, for as long as he is here.
    const go = (elapsed - (c.metAt ?? elapsed)) * (state.settings?.reducedMotion ? 0.5 : 1.7);
    const gx = wall.x + 110 + Math.sin(go) * 230;
    const gy = wall.y + 62 + Math.sin(go * 2) * 66 + Math.sin(go * 0.63) * 18;
    const pull = 1 - Math.exp(-dt * 7);
    const before = spot.x;
    spot.x += (gx - spot.x) * pull;
    spot.y += (gy - spot.y) * pull;
    if (dt) spot.vx = (spot.x - before) / dt;
  } else if (following) {
    const side = player.facing > 0 ? -1 : 1;
    const gx = player.x + player.w / 2 + side * 54;
    const under = surfaceUnder(level, gx, player.y + player.h - 6);
    const gy = under && under.y - player.y < 90 ? under.y - FLOAT : player.y + player.h - 30;
    const pull = 1 - Math.exp(-dt * 3.4);
    const before = spot.x;
    spot.x += (gx - spot.x) * pull;
    spot.y += (gy - spot.y) * pull;
    if (dt) spot.vx = (spot.x - before) / dt;
  }
  const met = c.triggered ? elapsed - c.metAt : -1;
  const speed = Math.abs(spot.vx);
  const clip = met < 0 ? "hover_hint" : met < 1 ? "victory" : speed > 130 ? "dash" : speed > 40 ? "run" : Math.floor(elapsed / 4) % 3 === 2 ? "idle_fidget" : "idle";
  const flip = speed > 25 ? spot.vx < 0 : player.x < spot.x;
  const x = spot.x - camX;
  const hangs = c.stand === "hang";
  const y = spot.y - camY + (hangs ? 0 : c.sits ? 11 : Math.sin(elapsed * 2.6) * 4);
  if (x < -60 || x > 1980) return;
  if (c.sits && !(met >= 0 && met < 1)) {
    contactShadow(ctx, Math.round(x), Math.round(spot.y - camY + FLOAT), 24, 0.6);
    return void drawCast(ctx, "timbit", "crouch", 0, x, y, { cell: 3, flip: player.x < spot.x, alpha: 0.94, scaleY: 1 + Math.sin(elapsed * 2.2) * 0.02 });
  }
  drawCast(ctx, "timbit", clip, clip === "victory" ? met : elapsed, x, y, { flip: hangs ? !flip : flip, alpha: 0.94, rotation: hangs ? Math.PI + Math.sin(elapsed * 1.7) * 0.09 : 0 });
  const d = flip ? -1 : 1;
  const px = (color, a, b, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x + a), Math.round(y + b), w, h);
  };
  if (c.holds === "can") {
    px("#1c1626", d * 17 - 4, -34, 9, 15);
    px("#ff4fa0", d * 17 - 3, -30, 7, 10);
    px("#d3dde0", d * 17 - 2, -33, 5, 3);
  } else if (c.holds === "box") {
    standArt(ctx, images.spark_donut_closed, Math.round(x + d * 22), Math.round(y - 12), 20);
  }
  for (let i = 0; i < 4; i++) {
    const t = (elapsed * 0.7 + i * 0.27) % 1;
    ctx.globalAlpha = (1 - t) * 0.9;
    const s = i % 2 ? 2 : 3;
    px("#ffd9ea", Math.sin(i * 2.4 + elapsed) * 20 - d * t * 10, 8 + t * 22, s, s);
  }
  ctx.globalAlpha = 1;
}

export function drawCompanions(ctx, state, camX, camY, images = {}) {
  const { level, elapsed, companionFlags = {} } = state;

  for (const c of level.companions || []) {
    const sx = Math.round(standX(c) - camX);
    if (c.who !== "timbit" && (sx < -48 || sx > 688)) continue;

    if (c.who === "timbit") {
      drawTimbit(ctx, c, state, camX, camY, images);
    } else if (ACTS[c.who]) {
      drawFriend(ctx, c, state, camX, camY);
    } else if (c.who === "owl_npc") {
      // The same one that has been following him, sitting where it can keep an eye on its feather.
      const sy = Math.round(footY(c) - camY);
      contactShadow(ctx, sx, sy, 46);
      drawSheet(ctx, "ss_owl_ground", [4, 4, 4, 5, 4, 4, 7, 7, 4, 6][Math.floor(elapsed * 1.3) % 10], sx, sy + 1, { flip: state.player.x > c.x });
    }
  }

  drawWatch(ctx, state);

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
      const ry = Math.round(level.resonator.y + level.resonator.h - 46 - camY);
      ctx.fillRect(rx - 1, ry - 4, 3, 8);
      ctx.fillRect(rx - 4, ry - 1, 9, 3);
    }
    ctx.restore();
  }
}

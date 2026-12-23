/**
 * What Smudge is looking at while he stands about. The nearest interesting thing wins:
 * something that might hurt him, then somebody, then a prize, then a fish. Looks only.
 */
import { secretHint } from "./secrets.js";
import { peekAt, PLACES } from "./strays.js";

const SEES = 190;

export function whereToLook(state) {
  const { level, player, boss, world } = state;
  const cx = player.x + player.w / 2;
  const cy = player.y + player.h / 2;
  let best = null;
  const see = (kind, x, y, pull = 0, far = SEES) => {
    const d = Math.hypot(x - cx, y - cy);
    if (d > far || !Number.isFinite(d)) return;
    const score = d - pull;
    if (!best || score < best.score) best = { kind, dx: x - cx, dy: y - cy, d, score };
  };
  if (boss?.active && !boss.defeated && !boss.passed) see("threat", boss.x + boss.w / 2, boss.y + boss.h / 2, 160, 420);
  for (const e of level.enemies || []) if (e.alive !== false) see(e.kind === "beetle" ? "somebody" : "threat", e.x + e.w / 2, e.y + e.h / 2, 60);
  // Whoever is talking gets looked at.
  for (const c of level.companions || []) {
    const talking = state.companionCueTimer > 0 && c.triggered && c.line && c.line === state.cueLine;
    see("somebody", c.x, c.y, talking ? 240 : 20, talking ? 320 : 150);
  }
  if (level.fairy && !level.fairy.found) see("prize", level.fairy.x, level.fairy.y, 40, 260);
  for (const p of level.pickups || []) if (!p.collected) see("prize", p.x + 8, p.y + 8, 40);
  for (const c of level.coins || []) if (!c.collected) see("fish", c.x, c.y, 0, 120);
  const secret = secretHint(state);
  if (secret) see("prize", secret.x, secret.y - 12, 70, 230);
  // Two empty places. He looks round at them once, and carries on.
  if (level.key === "bay" && state.feel?.still > 0.7 && state.feel.still < 2.4) see("somebody", PLACES[1][0], cy, 200, 170);
  const friend = peekAt(state);
  if (friend) see("somebody", friend.x, friend.y, 260, 400);
  if (world?.wind?.force && best?.kind !== "threat") return null;
  return best;
}

/** Turns a point into one of the four ways a sitting cat can move his head. */
export function headFor(seen, facing) {
  if (!seen) return null;
  if (seen.dy < -44 && Math.abs(seen.dx) < 170) return "up";
  if (seen.dx * facing < -26) return "back";
  if (seen.dy > 26) return "down";
  return "ahead";
}

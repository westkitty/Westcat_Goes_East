import { aabbOverlap } from "../engine/physics.js";
/** One open/closed answer for the exit, read by both the simulation and the renderer. */
export function isGoalOpen(level, boss = null) {
  if (!level?.goal) return false;
  if (level.goal.needs) {
    const state = level.platforms?.find((p) => p.id === level.goal.needs)?.push?.state;
    if (state !== "placed" && state !== "done") return false;
  }
  return !level.goal.requiresBoss || Boolean(boss?.defeated || boss?.passed);
}

/** At the way out, or landed just past it: nobody should have to walk back for jumping too well. */
export function atGoal(level, player) {
  const g = level.goal;
  if (!g) return false;
  const beyond = player.onGround && player.x > g.x && Math.abs(player.y + player.h - (g.y + g.h)) < 4;
  return beyond || aabbOverlap(player, g);
}

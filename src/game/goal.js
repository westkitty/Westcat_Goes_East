/** One open/closed answer for the exit, read by both the simulation and the renderer. */
export function isGoalOpen(level, boss = null) {
  if (!level?.goal) return false;
  if (level.goal.needs) {
    const state = level.platforms?.find((p) => p.id === level.goal.needs)?.push?.state;
    if (state !== "placed" && state !== "done") return false;
  }
  return !level.goal.requiresBoss || Boolean(boss?.defeated || boss?.passed);
}

/**
 * The light on the front of a PlayStation pad. Web pages can't reach it, but the Mac app can:
 * it listens for these. Everywhere else this does nothing.
 */
const PLACE = {
  office: [255, 190, 90], downtown: [90, 140, 255], river: [30, 200, 200], trees: [70, 220, 70], trestle: [150, 180, 210], owl_finale: [60, 90, 255], epilogue: [255, 120, 50],
};
const GOLD = [255, 170, 0];
let shown = "";
export function padLight(state) {
  const post = globalThis.window?.webkit?.messageHandlers?.pad;
  if (!post) return;
  const { boss, level } = state;
  const fight = boss?.active && !boss.passed && !boss.defeated && state.introduced;
  const c = fight ? GOLD : PLACE[level.levelId] || PLACE.office;
  if (c.join() === shown) return;
  shown = c.join();
  post.postMessage({ light: c.map((v) => v / 255) });
}

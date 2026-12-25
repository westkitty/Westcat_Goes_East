/**
 * The otter's own eggplants, in two crates on ropes over his own beach. A yowl or a bump from
 * below brings one down. If he is under it, he sits down for a while. Nobody ever has to.
 */
import { hitBoss, stompWorth } from "./boss_pass.js";
import { drawCrate } from "./furniture.js";
import { box } from "./pieces.js";
import { bend } from "./wind.js";

const HANGS = { river6: [[584, 208, 6], [760, 192, 8]] }; // middle, what it hangs from, how much rope
const W = 40;
const H = 26;
const FLOOR = 304;

export const hangsOf = (level) => (HANGS[level.key] || []).map(([x, from, rope]) => ({ x, from, y: from + 14 + rope, state: "up", t: 0, vy: 0 }));

/** Adds what happened to `events`. Returns true if that finished him. */
export function stepHangs(state, dt, events) {
  const { player: p, boss, level, world, yowls } = state;
  let over = false;
  for (const h of (state.hangs ??= hangsOf(level))) {
    h.t += dt;
    if (h.state === "up") {
      const bumped = p.vy < 0 && Math.abs(p.x + p.w / 2 - h.x) < W / 2 + 8 && p.y < h.y + H && p.y > h.y;
      const heard = yowls.some((y) => Math.abs(y.x + 8 - h.x) < W / 2 + 6 && y.y + 16 > h.y - 14 && y.y < h.y + H + 14);
      if (!bumped && !heard) continue;
      Object.assign(h, { state: "loose", t: 0 });
      events.push({ type: "hangLoose", x: h.x, y: h.y });
    } else if (h.state === "loose" && h.t > 0.22) h.state = "falling";
    else if (h.state === "falling") {
      h.vy += 900 * dt;
      h.y += h.vy * dt;
      const under = boss?.active && !boss.passed && Math.abs(boss.x + boss.w / 2 - h.x) < W / 2 + boss.w / 2 && h.y + H > boss.y + 6;
      if (!under && h.y + H < FLOOR) continue;
      h.state = "gone";
      events.push({ type: "hangHit", x: h.x, y: Math.min(FLOOR - 10, h.y + H), him: Boolean(under) });
      if (under && hitBoss(boss, world, stompWorth(boss))) over = true;
    }
  }
  return over;
}

export function drawHangs(ctx, state, cam, t) {
  for (const h of state.hangs || []) {
    if (h.state === "gone") continue;
    const swing = h.state === "up" && !state.settings.reducedMotion ? Math.sin(t * 1.3 + h.x) * 1.4 + bend(h.x) * 2 : h.state === "loose" ? Math.sin(t * 50) * 2 : 0;
    const x = Math.round(h.x - cam.x + swing);
    const y = Math.round(h.y - cam.y);
    if (h.state !== "falling") for (const s of [-1, 1]) {
      const top = Math.round(h.from + 14 - cam.y);
      for (let i = top; i < y; i += 2) box(ctx, "#b08d57", Math.round(h.x - cam.x + s * 6 + ((i - top) / Math.max(1, y - top)) * (s * 9 + swing)), i, 2, 2);
    }
    // Eggplants, looking out over the top.
    for (const [dx, dy] of [[-13, 0], [-3, -3], [8, 0]]) {
      box(ctx, "#1c1626", x + dx - 1, y - 7 + dy, 12, 12);
      box(ctx, "#5b2f86", x + dx, y - 6 + dy, 10, 10);
      box(ctx, "#8a55b8", x + dx + 1, y - 5 + dy, 3, 5);
      box(ctx, "#5f9a45", x + dx + 3, y - 9 + dy, 4, 4);
    }
    drawCrate(ctx, { x: h.x - W / 2, y: h.y, w: W, h: H }, x - W / 2, y);
  }
}

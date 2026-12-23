/** Signs that somebody lives round here, before you meet them and after. */
import { drawSheet, loopCell } from "./sheets.js";

const met = (state, who) => state.saveRef?.progress?.campaign?.left?.[who];

export const bossBack = {
  clue: (ctx, m, x, y) => drawSheet(ctx, "ss_boss_clues", m.cell, x + 28, y + 3, {}),
  /** He found the sign. The sign had syrup on it. By now everything he owns has syrup on it. */
  stucksquirrel(ctx, m, x, y, t, state) {
    if (!met(state, "met:squirrel")) return;
    drawSheet(ctx, "ss_boss_clues", 9, x + 34, y + 2, {});
    const near = Math.abs(state.player.x - m.x) < 130;
    drawSheet(ctx, "ss_squirrel_moves", near ? 14 : loopCell(12, 2, 2, t), x, y + 2, {});
  },
  /** On his back in the harbour with his eggplant. Going nowhere. Very pleased about it. */
  otterfloat(ctx, m, x, y, t, state) {
    if (!met(state, "met:otter")) return;
    const far = Math.sin(t * 0.16) * 46;
    const bob = Math.sin(t * 1.5) * 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 160, y - 90, 320, 74);
    ctx.clip();
    drawSheet(ctx, "ss_otter_moves", 13, x + far, y + bob, { flip: Math.cos(t * 0.16) < 0, rotation: Math.sin(t * 1.2) * 0.03 });
    ctx.restore();
  },
};

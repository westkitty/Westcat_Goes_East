/** What just happened to him, drawn on him: fur blown flat, paws in syrup, a memo in the face. */
import { drawSheet } from "./sheets.js";

const INK = "#1c1626";
const px = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

/** `x, y` are his feet. */
export function drawStruck(ctx, state, x, y, t) {
  const { why, t: s } = state.struck;
  const { player } = state;
  const face = player.facing;
  const gone = Math.max(0, 1 - s / 1.4);
  ctx.save();
  if (["puff", "gust", "twister"].includes(why)) {
    // Everything that can point backwards does.
    ctx.globalAlpha = Math.min(1, gone * 2);
    for (let i = 0; i < 5; i++) {
      const wave = Math.sin(t * 22 + i) * 2;
      px(ctx, INK, x - face * (16 + i % 2 * 5) - 7, y - 34 + i * 6 + wave, 14, 3);
      px(ctx, "#f4e6cf", x - face * (16 + i % 2 * 5) - 6, y - 33 + i * 6 + wave, 12, 1);
    }
  } else if (why === "syrup" || ["rush", "roll", "slam"].includes(why)) {
    ctx.globalAlpha = Math.min(1, gone * 2);
    for (const [dx, long] of [[-11, 6], [-3, 11], [6, 8], [12, 5]]) {
      const pull = long * (0.6 + Math.abs(Math.sin(t * 6 + dx)) * 0.6);
      px(ctx, "#7c3a06", x + dx - 1, y - 7, 5, pull + 2);
      px(ctx, "#e8890c", x + dx, y - 6, 3, pull);
      px(ctx, "#ffe08a", x + dx, y - 5, 1, 3);
    }
    if (s < 0.35) drawSheet(ctx, "ss_squirrel_props", 7, x, y - 2, { alpha: 1 - s * 2.6 });
  } else if (why === "paper") {
    ctx.translate(x + face * 11, y - 26);
    ctx.rotate(face * (0.12 + Math.sin(t * 30) * 0.06));
    if (s > 1) ctx.translate((s - 1) * 60, (s - 1) * -40);
    ctx.globalAlpha = Math.min(1, gone * 3);
    px(ctx, INK, -9, -8, 18, 19);
    px(ctx, "#fbf3df", -8, -7, 16, 17);
    for (const d of [-4, -1, 2, 5]) px(ctx, "#8b867b", -6, d, d === 5 ? 6 : 12, 1);
  } else if (["slide", "swing", "sting"].includes(why)) {
    for (let i = 0; i < 3; i++) px(ctx, i % 2 ? "#ffd447" : "#fff3cf", x + Math.cos(t * 9 + i * 2.1) * 17, y - 40 + Math.sin(t * 9 + i * 2.1) * 5, 4, 4);
  }
  ctx.restore();
}

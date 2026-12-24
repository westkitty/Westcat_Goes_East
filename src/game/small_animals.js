/** Pine cones with somebody in them, and geese. */
import { gullAt } from "./gulls.js";
import { drawSheet, loopCell } from "./sheets.js";

/** A pine cone that has decided to walk. Landed on, it goes flat and waits. */
export function drawBeetle(ctx, e, x, y, t) {
  const flat = e.tucked > 0;
  const squash = flat ? Math.min(1, (1.6 - e.tucked) / 0.08) * Math.min(1, e.tucked / 0.25) : 0;
  const step = flat ? 0 : Math.sin(t * 9 + e.x * 0.01);
  drawSheet(ctx, "ss_details_wild", 4, x + e.w / 2, y + e.h + 3 - Math.abs(step) * 2, { flip: e.facing < 0, rotation: step * 0.16, scaleX: 1.1 + squash * 0.3, scaleY: 1 - squash * 0.5 });
}

/** They come and stand beside him while he sleeps. */
export function drawGulls(ctx, state, cam, art, t) {
  for (const g of state.gulls || []) {
    const at = gullAt(g);
    const x = at.x - cam.x;
    const y = at.y - cam.y;
    if (at.standing) drawSheet(ctx, "ss_mw_goose", Math.sin(t * 0.8 + g.i * 2.1) > 0.5 ? 11 : 0, x, y + 1, { flip: at.facing < 0 });
    else drawSheet(ctx, "ss_mw_sky_things", loopCell(0, 6, 9, t + g.i * 0.2), x, y, { flip: at.facing < 0 });
  }
}

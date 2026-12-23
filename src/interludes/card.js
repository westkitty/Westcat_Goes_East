/** Three quiet pictures: where it happened, before anybody turns up. */
import { named } from "../game/lettering.js";
import { picture } from "../game/sheets.js";
import { box, clamp, INK } from "./stage.js";

export const CARD_FOR = 2.6;
const PICTURES = { dexter: "ss_mw_card_dexter", ember: "ss_mw_card_ember", timbit: "ss_mw_card_timbit" };

export function drawCard(ctx, id, t, calm) {
  box(ctx, "#14101f", 0, 0, 640, 360);
  const img = picture(PICTURES[id]);
  const seen = clamp(Math.min(t / 0.35, (CARD_FOR - t) / 0.35));
  ctx.save();
  ctx.globalAlpha = seen;
  if (img) {
    box(ctx, INK, 189, 38, 262, 310);
    box(ctx, "#f3e6c4", 191, 40, 258, 306);
    // It creeps up inside its frame, a pixel at a time.
    const at = calm ? 8 : Math.round(16 - (t / CARD_FOR) * 14);
    ctx.drawImage(img, 0, at, 250, 298, 195, 44, 250, 298);
  }
  ctx.font = named(24);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd98a";
  ctx.fillText("Meanwhile", 320, 28);
  ctx.restore();
}

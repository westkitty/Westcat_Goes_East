/**
 * The title: Andrew's film, and then the same picture in pieces so that things in it can move.
 * The room, the lettering, the nameplate and Smudge in his chair are all cut from the film itself, at the
 * place its camera ends up, so one turns into the other without anybody seeing the join.
 */
import { drawCast, hasCast } from "./cast.js";
import { boredom, CHAIR, COVER_FOR, drawCover, drawMuralOutside, drawOutNote, drawSouvenirs, drawTitleSky, drawTitleWindow, FILM_FOR, hopFrom, HOME, MELT, PLATE, SEAT, seated, TABLE_Y, throughGlass } from "./title_life.js";

const WORDS = { x: 180, y: 18 };
const CELL = { w: 102, h: 80, across: 11 };
const TABLE_END = 500;
const GLASS = { x: 246, w: 16, h: 32 };

/** True while the film, or the front of the box, has the whole picture. */
function drawOpening(ctx, imgs, s, calm, vw, vh) {
  const at = s?.cover;
  if (at === undefined) return 0;
  if (s.film === undefined && at === 0) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, vw, vh);
    return 1;
  }
  if (!s.film) {
    if (at >= COVER_FOR || !drawCover(ctx, imgs.title_wordmark, at, calm, vw, vh)) return 0;
    return Math.min(1, (COVER_FOR - at) / 0.5);
  }
  if (at >= FILM_FOR) return 0;
  const left = Math.min(1, (FILM_FOR - at) / MELT);
  if (s.film.readyState >= 2 && at > 0) {
    ctx.save();
    ctx.imageSmoothingEnabled = true; // two of its dots to one of ours
    ctx.drawImage(s.film, 0, 0, vw, vh);
    ctx.restore();
  } else {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, vw, vh);
  }
  return left;
}

export function renderTitleScene(ctx, bundle, s, calm, plain, vw = 640, vh = 360) {
  const imgs = bundle?.images;
  if (!imgs?.title_room || !hasCast("smudge")) return false;
  const showing = drawOpening(ctx, imgs, s, calm, vw, vh);
  if (showing >= 1) return true;
  ctx.save();
  if (showing > 0) ctx.globalAlpha = 1 - showing;
  drawRoom(ctx, imgs, s, calm, plain, vw, vh);
  ctx.restore();
  return true;
}

function drawRoom(ctx, imgs, s, calm, plain, vw, vh) {
  const t = calm ? 0 : s?.t || 0;
  const go = s?.transitioning ? Math.min(1, s.transitionT / s.transitionDuration) : 0;
  const far = s?.far || 1;
  const have = s?.have;
  ctx.drawImage(imgs.title_room, 0, 0);

  // Out of the window: wherever he has got to, in the weather he left it in.
  // Before he has got anywhere it is the film's own window, so nothing changes when the film ends.
  if (!plain && far > 1 && !drawTitleWindow(ctx, s?.place, far, t, calm)) drawTitleSky(ctx, far);
  if (have?.mural) drawMuralOutside(ctx, have.gold);
  // Something pink drifts past now and then. Nobody at the table would notice.
  const pass = (t % 23) - 9;
  if (!calm && pass > 0 && pass < 9) {
    const waves = pass > 3 && pass < 5;
    const x = pass < 3 ? 84 + pass * 45 : waves ? 219 : 219 + (pass - 5) * 48;
    throughGlass(ctx, () => drawCast(ctx, "timbit", waves ? "victory" : "run", waves ? pass - 3 : t, x, 198 + Math.sin(t * 2) * 5));
  }
  if (!plain) drawSouvenirs(ctx, have, t);

  // Him.
  const ripple = s?.rippleTimer > 0 && !calm;
  const bit = calm || go > 0 ? null : boredom(t - (s?.t0 || 0));
  const seat = go > 0 ? (go < 0.22 ? SEAT.up - Math.round((go / 0.22) * 10) : SEAT.empty) : bit ? bit.seat : calm ? 0 : seated(t);
  ctx.drawImage(imgs.title_smudge_chair, (seat % CELL.across) * CELL.w, Math.floor(seat / CELL.across) * CELL.h, CELL.w, CELL.h, CHAIR.x, CHAIR.y, CELL.w, CELL.h);

  if (!plain) {
    ctx.fillStyle = "#fff1c9";
    const was = ctx.globalAlpha;
    for (let i = 0; i < 16; i++) {
      const x = (i * 83 + Math.sin(t * 0.5 + i) * 14 + t * (3 + (i % 4))) % vw;
      const y = 60 + ((i * 47 + t * (4 + (i % 3))) % 200);
      ctx.globalAlpha = was * Math.max(0, 0.3 + 0.3 * Math.sin(t * 1.3 + i * 2));
      ctx.fillRect(Math.round(x), Math.round(y), 1 + (i % 2), 1 + (i % 2));
    }
    ctx.globalAlpha = was;
  }

  // The glass of water trembles when somebody is about to press Start.
  ctx.fillStyle = "rgba(43, 18, 10, 0.4)";
  ctx.fillRect(GLASS.x - 7, TABLE_Y - 4, 15, 3);
  ctx.drawImage(ripple ? imgs.spark_title_glass_ripple : imgs.spark_title_glass_idle, GLASS.x - GLASS.w / 2 + (ripple ? Math.round(Math.sin(s.rippleTimer * 50)) : 0), TABLE_Y - GLASS.h + 1, GLASS.w, GLASS.h);

  const plate = bit ? bit.plate : { dx: 0, dy: 0, turn: 0 };
  if (far >= 8) drawOutNote(ctx, PLATE.x, PLATE.y);
  else if (plate) {
    ctx.save();
    ctx.translate(PLATE.x + Math.round(plate.dx), PLATE.y + Math.round(plate.dy));
    ctx.rotate(plate.turn);
    ctx.drawImage(imgs.title_nameplate, -36, -8);
    ctx.restore();
  }

  // The name of the thing. On Start it goes the way it points.
  if (go < 1) ctx.drawImage(imgs.title_wordmark, WORDS.x + Math.round(go * go * 520), WORDS.y);

  // Up on the table when he is bored, and away to the right on Start.
  let act = bit?.act;
  if (go >= 0.22) {
    const u = (go - 0.22) / 0.78;
    const hop = hopFrom(Math.min(1, u * 1.6), HOME);
    const x = HOME + (u - 0.625) * 640;
    const off = Math.max(0, x - TABLE_END); // and off the end of it
    act = u < 0.625 ? hop : { clip: off ? "pounce" : "run", t: (u - 0.625) * 0.6, x, y: off ? off * off * 0.006 - off * 0.35 : 0, flip: false };
  }
  if (!act) return;
  if (!act.y) {
    ctx.fillStyle = "rgba(43, 18, 10, 0.42)";
    ctx.fillRect(Math.round(act.x) - 23, TABLE_Y - 2, 46, 3);
  }
  drawCast(ctx, "smudge", act.clip, act.t, act.x, TABLE_Y + 1 + (act.y || 0), { scaleX: 1.5, scaleY: 1.5, flip: Boolean(act.flip), fine: true });
}

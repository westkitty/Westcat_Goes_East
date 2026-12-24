/** Six toys, and the shop at the Bay that takes fish for them. */
import { named } from "./lettering.js";
import { box } from "./pieces.js";
import { drawSheet } from "./sheets.js";
import { sway } from "./sway.js";

const I = "#1c1626";
/** Stands at x, y. `t` lets it fidget. */
export function drawToy(ctx, id, x, y, t = 0) {
  const b = (c, ax, ay, w, h) => box(ctx, c, Math.round(x + ax), Math.round(y + ay), w, h);
  if (drawSheet(ctx, "ss_toys", ["ball", "mouse", "duck", "bus", "whale", "fish"].indexOf(id), x, y, {})) return;
  if (id === "ball") {
    b(I, -7, -13, 14, 13); b(I, -8, -11, 16, 9); b("#d8453c", -6, -12, 12, 11); b("#fbf3df", -6, -8, 12, 3); b("#ff8f7a", -4, -11, 4, 2); b("#a3213c", -4, -3, 9, 2);
  } else if (id === "mouse") {
    const k = Math.floor(t * 3) % 2;
    b(I, -11, -9, 21, 9); b("#9aa3b0", -10, -8, 18, 7); b("#c9d3de", -9, -8, 12, 2); b(I, 5, -12, 6, 6); b("#e59bb0", 6, -11, 4, 4); b(I, 8, -5, 2, 2); b("#b4808e", -18, -3, 8, 2); b("#ffd447", -4, -14 - k, 2, 6); b("#ffd447", -7 + k, -16, 8, 3);
  } else if (id === "duck") {
    b(I, -11, -11, 21, 11); b("#ffd447", -10, -10, 19, 9); b("#e8a91f", -8, -3, 15, 2); b(I, 0, -21, 12, 12); b("#ffd447", 1, -20, 10, 10); b(I, 6, -17, 2, 2); b("#f07f2e", 11, -15, 5, 3); b(I, -1, -24, 13, 4); b("#2f4a7a", 0, -23, 11, 3); b("#ffd447", 4, -23, 3, 1);
  } else if (id === "bus") {
    b(I, -20, -19, 40, 17); b("#fbf6e9", -19, -18, 38, 7); b("#2f7fc4", -19, -11, 38, 8); for (const d of [-16, -8, 0, 8]) b("#a7dcf0", d, -16, 6, 5); b(I, -14, -5, 7, 6); b(I, 8, -5, 7, 6); b("#c9d3de", -12, -3, 3, 2); b("#c9d3de", 10, -3, 3, 2); b("#ffd447", 17, -9, 2, 3);
  } else if (id === "whale") {
    b(I, -17, -14, 30, 14); b("#41597f", -16, -13, 28, 9); b("#e6eef5", -14, -4, 24, 3); b("#e6eef5", 3, -5, 9, 4); b(I, 6, -9, 2, 2); b(I, -22, -20, 7, 9); b("#41597f", -21, -19, 5, 9); b(I, -26, -23, 13, 4); b("#41597f", -25, -22, 11, 2); if (t % 4 < 1.2) { b("#dff4ff", -1, -20, 2, 6); b("#dff4ff", -4, -22, 3, 2); b("#dff4ff", 2, -22, 3, 2); }
  } else if (id === "fish") {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if (!(i === 3 && j !== 1)) { const ax = -13 + i * 7; const ay = -17 + j * 6; b(I, ax - 1, ay - 1, 8, 6); b(["#f0a35c", "#e07f4a", "#ffc48a"][(i + j) % 3], ax, ay, 5, 4); b(["#f0a35c", "#e07f4a"][j % 2], ax - 2, ay + 1, 2, 2); b(I, ax + 3, ay + 1, 1, 1); }
    b(I, -23, -20, 8, 20); b("#e07f4a", -22, -18, 6, 6); b("#f0a35c", -22, -8, 6, 6);
  }
}
export const TOY_SPOTS = { ball: [404, 286], mouse: [190, 247], duck: [219, 245], bus: [510, 246], whale: [480, 238], fish: [160, 243] };

/* ---------- The fish shop ---------- */
/** One stall at the market. Sit in front of it and it opens. */
export const SHOP = { key: "bay", x: 2050 };
const near = (state) => state.level.key === SHOP.key && Math.abs(state.player.x + 14 - SHOP.x) < 40 && Math.abs(state.player.y + state.player.h - state.level.ground) < 8;
/** True on the step it opens. It won't open twice until he has walked away. */
const TOLD = "The fish shop! Sit still in front of it, and swap your fish for toys.";
export function stepShop(state, dt, tell = null) {
  if (state.level.key !== SHOP.key) return false;
  const s = (state.shop ??= { wait: 0, shut: false });
  if (tell && !s.told && Math.abs(state.player.x + 14 - SHOP.x) < 190) {
    s.told = true;
    tell(TOLD);
  }
  if (!near(state)) {
    s.wait = 0;
    s.shut = false;
    return false;
  }
  if (s.shut) return false;
  s.wait = Math.abs(state.player.vx) < 10 && state.player.onGround ? s.wait + dt : 0;
  if (s.wait < 0.9) return false;
  s.shut = true;
  return true;
}
export function drawShop(ctx, state, cam, vw, t) {
  if (state.level.key !== SHOP.key) return;
  const x = Math.round(SHOP.x - cam.x);
  if (x < -80 || x > vw + 80) return;
  const y = Math.round(state.level.ground - cam.y);
  const b = (c, ax, ay, w, h) => box(ctx, c, x + ax, y + ay, w, h);
  if (drawSheet(ctx, "ss_stall", state.shop?.shut || state.shop?.wait > 0.3 ? 2 : 1, x, y + 2, {})) {
    const has = state.saveRef?.progress?.collection?.toys || [];
    ["ball", "duck", "mouse"].forEach((id, i) => !has.includes(id) && drawToy(ctx, id, x + 34 + i * 18, y - 2, t));
    drawSheet(ctx, "ss_food", 23, x + 48, y - 52, { scale: 0.6 }); // what it takes, on the sign
    // The board over the top, on two posts, and an arrow to where he sits.
    b(I, -66, -128, 5, 128); b(I, 62, -128, 5, 128); b("#8a5a34", -65, -127, 3, 126); b("#8a5a34", 63, -127, 3, 126);
    b(I, -76, -134, 152, 36); b("#f4ead2", -74, -132, 148, 32); b("#d8453c", -74, -132, 148, 4); b("#d8453c", -74, -104, 148, 4);
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#a3213c";
    ctx.font = named(18);
    ctx.fillText("FISH SHOP", x, y - 110);
    if (!state.shop?.shut) {
      const hop = state.settings.reducedMotion ? 0 : Math.round(Math.abs(Math.sin(t * 3)) * 5);
      ctx.font = named(12);
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { ctx.fillStyle = I; ctx.fillText("SIT HERE", x + ox, y - 144 - hop + oy); }
      ctx.fillStyle = "#ffd447";
      ctx.fillText("SIT HERE", x, y - 144 - hop);
    }
    ctx.restore();
    return;
  }
  b(I, -46, -78, 4, 78); b(I, 42, -78, 4, 78);
  b(I, -50, -90, 100, 16);
  for (let i = 0; i < 8; i++) b(i % 2 ? "#fbf3df" : "#d8453c", -48 + i * 12, -88, 12, 12);
  b(I, -46, -26, 92, 26); b("#a5622f", -44, -24, 88, 22); b("#c98549", -44, -24, 88, 4); b("#7d4522", -44, -8, 88, 2);
  // Somebody in a hat, who only takes fish. Behind the counter, so there is no more of him than that.
  const nod = state.settings.reducedMotion ? 0 : Math.round(sway(2));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 42, y - 76, 84, 50);
  ctx.clip();
  drawSheet(ctx, "ss_mw_crowd_b", 12, x, y - 3 + nod, {});
  ctx.restore();
  const has = state.saveRef?.progress?.collection?.toys || [];
  ["ball", "duck", "mouse"].forEach((id, i) => !has.includes(id) && drawToy(ctx, id, x - 30 + i * 30, y - 24, t));
  b(I, -24, -112, 48, 18); b("#fbf3df", -22, -110, 44, 14); b("#d8453c", -11, -106, 13, 6); b("#d8453c", -16, -107, 4, 8); b(I, -1, -104, 1, 1); b("#3d5a8c", 6, -104, 6, 2); b("#3d5a8c", 10, -106, 2, 6); // fish, this way
}

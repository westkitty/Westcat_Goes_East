/**
 * WeaselVends. An old machine in a quiet alley, just past the mural. Free, no use at all, and he can
 * walk away whenever he likes. A yowl buys what is lit. Down lights the next one. One thing at a time.
 */
import { addFx } from "./effects.js";
import { named } from "./lettering.js";
import { drawSheet } from "./sheets.js";

export const VEND = { dx: 540, w: 96, h: 152 };
/** On the painted cabinet: the middle of each window's shelf, each button, and the flap. */
const WINDOWS = [[23, 67], [52, 67], [23, 98], [52, 98]];
const BUTTONS = [[83, 60], [83, 67], [83, 75], [83, 82]];
const FLAP = [39, 131];
const NAMES = ["a shake", "a small world", "a ball", "a certificate"];
const SHELF = [0, 4, 8, 11];
const [SHAKE, GLOBE, BALL, PAPER] = [0, 1, 2, 3];
const DROP = 1.5; // when it hits the bottom of the machine
const OUT = 1.9; // when it leaves the flap
const DOWN = 2.4; // when it lands
const STAYS = [6, 9, 6.5, 11.5];
const ask = (v) => `WEASELVENDS. Yowl for ${NAMES[v.pick]}. ↓ for something else.`;
const CERTIFICATE = ["CERTIFICATE OF CATNESS. Subject: SMUDGE.", "Classification: CAT. Confidence: 99.97%.", "REVIEW RECOMMENDED."];

export function createVend(level) {
  const m = level.marks?.find((q) => q.kind === "weaselvends");
  if (!m) return null;
  const sign = { x: m.x + m.w / 2, y: level.ground - 16, text: "", bare: true, reach: 62 };
  const v = { x: m.x, y: level.ground, pick: 0, t: null, what: null, held: false, sign, near: false };
  sign.text = ask(v);
  level.signs.push(sign);
  return v;
}

export function stepVend(state, input, dt, { sfx, rumble }) {
  if (state.vend === undefined) state.vend = createVend(state.level);
  const v = state.vend;
  if (!v) return;
  const p = state.player;
  v.near = p.onGround && Math.abs(p.x + p.w / 2 - v.sign.x) < 62;
  const down = (input.moveY || 0) > 0.5;
  const next = down && !v.held;
  v.held = down;
  if (v.near && (next || input.yowlPressed) && (v.t === null || v.t > DOWN + 1.2)) {
    if (next) {
      v.pick = (v.pick + 1) % 4;
      sfx.uiMove?.();
    } else {
      Object.assign(v, { t: 0, what: v.pick, x0: v.x + FLAP[0], far: 0, shaken: 0 });
      sfx.clink?.();
      rumble("tap");
    }
  }
  if (v.t !== null) {
    const was = v.t;
    v.t += dt;
    const passed = (at) => was < at && v.t >= at;
    if (passed(DROP)) { sfx.thud?.(); rumble("thud"); }
    if (passed(DOWN)) land(state, v, sfx);
    if (v.what === SHAKE && passed(DOWN + 2.1)) state.popups.push({ text: "Upright. Somehow.", x: spot(v), y: v.y - 46, vy: -5, life: 2.6, maxLife: 2.6, color: "#bff5d2" });
    if (v.near && v.t < DOWN + 4 && state.feel) state.feel.still = Math.min(state.feel.still, 1); // nobody sleeps through this
    const u = v.t - DOWN;
    if (v.what === BALL && u > 0 && u < 3.4) v.far += dt * 38 * Math.min(1, (3.4 - u) / 1.2);
    if (v.what === BALL && (passed(DOWN + 1.1) || passed(DOWN + 2.1))) sfx.clink?.();
    if (v.what === GLOBE && u > 0) {
      // Walk into it and it snows again.
      const touching = Math.abs(p.x + p.w / 2 - spot(v)) < 22 && Math.abs(p.vx) > 20;
      if (touching && u - v.shaken > 1.2) { v.shaken = u; v.t = Math.min(v.t, DOWN + 5); v.shaken = Math.min(v.shaken, 5); sfx.clink?.(); }
    }
    if (v.t > DOWN + STAYS[v.what] || Math.abs(p.x - v.x) > 700) {
      v.t = null;
      if (v.pick === v.what) v.pick = (v.what + 1) % 4; // unless he has already chosen
    }
  }
  const u = v.t === null ? -1 : v.t - DOWN;
  v.sign.text = v.what === PAPER && u > 0.4 && u < 10 ? CERTIFICATE[Math.min(2, Math.floor((u - 0.4) / 3.2))] : v.t !== null && u < 1.2 ? "WEASELVENDS. (It is thinking.)" : ask(v);
}

function land(state, v, sfx) {
  sfx.land?.(0.4);
  addFx(state, "dust", spot(v), v.y, { scale: 0.7 });
}

/** Where on the ground it ends up. */
const spot = (v) => v.x0 - 66 - (v.far || 0);

export function drawVend(ctx, m, x, y, t, state) {
  if (!drawSheet(ctx, "ss_vend", 0, x + m.w / 2, y + 2)) return;
  const v = state.vend;
  const top = y + 3 - VEND.h;
  ctx.font = named(12);
  ctx.textAlign = "center";
  ctx.fillStyle = "#7a3d16";
  ctx.fillText("WEASELVENDS", Math.round(x + 47), Math.round(top + 22), 74);
  if (!v) return;
  const at = v.t ?? 99;
  const calm = Boolean(state.settings?.reducedMotion);
  for (let i = 0; i < 4; i++) {
    const [wx, wy] = WINDOWS[i];
    const going = v.t !== null && i === v.what;
    // It turns, thinks about it, and lets go.
    const fall = going ? Math.max(0, at - 1.15) : 0;
    if (!going || fall < 0.12 || at > DOWN + 2) drawSheet(ctx, "ss_prizes_small", SHELF[i], x + wx, top + wy + Math.round(fall * 50), {});
    drawSheet(ctx, "ss_vend_coil", going && at > 0.25 && at < 1.15 && !calm ? Math.floor(at * 14) % 6 : 0, x + wx, top + wy + 2, {});
    const lit = v.t !== null && at < DOWN ? i === v.what : i === v.pick;
    drawSheet(ctx, "ss_vend_button", lit ? (at < 0.25 ? 1 : 2) : 0, x + BUTTONS[i][0], top + BUTTONS[i][1] + 4, {});
  }
  if (at > DROP && at < DOWN + 0.5) drawSheet(ctx, "ss_vend_flap", at < OUT - 0.1 || at > DOWN + 0.2 ? 1 : 2, x + FLAP[0], top + FLAP[1], {});
}

/** What came out, on the ground in front, and gone again when nobody needs it. */
export function drawVended(ctx, state, cam) {
  const v = state.vend;
  if (!v || v.t === null || v.t < OUT) return;
  const u = v.t - DOWN;
  const calm = Boolean(state.settings?.reducedMotion);
  const k = Math.min(1, (v.t - OUT) / (DOWN - OUT));
  const x = v.x0 + (spot(v) - v.x0) * k - cam.x;
  const y = v.y - cam.y + 1 - 20 * (1 - k) - Math.sin(k * Math.PI) * 26;
  const o = {};
  const left = STAYS[v.what] - u;
  if (left < 0.5) o.alpha = left * 2;
  let cell = 0;
  if (v.what === SHAKE) cell = calm || u > 1.9 ? 0 : u < 0 ? 1 + (Math.floor(v.t * 9) % 2) : u < 1.6 ? [1, 0, 2, 0][Math.floor(u * (2.6 + u)) % 4] : 0;
  else if (v.what === GLOBE) {
    const s = u - (v.shaken || 0);
    cell = calm ? (s < 1.5 ? 7 : 4) : s < 2.4 ? 5 + (Math.floor(v.t * 6) % 2) : s < 3.6 ? 7 : 4;
    if (!calm && s < 0.4 && u > 0) o.rotation = Math.sin(s * 40) * 0.12;
  } else if (v.what === BALL) {
    cell = u < 1.1 ? 8 : u < 2.1 ? 9 : 10;
    if (u > 0 && u < 1.1) drawSheet(ctx, "ss_prizes", 3, spot({ ...v, far: 38 }) - cam.x - 6, v.y - cam.y + 1, {});
    // It stops the right way up, so what it has picked up can be seen.
    if (!calm && u > 0 && cell === 8) o.rotation = -v.far / 11;
    else if (!calm && u > 1.1 && u < 3.4) o.rotation = Math.sin(u * 5) * 0.14 * Math.min(1, 3.4 - u);
    // It turns about its own middle, on the ground.
    const r = 11;
    if (o.rotation) return void drawSheet(ctx, "ss_prizes", cell, x - r * Math.sin(o.rotation), y - r + r * Math.cos(o.rotation), o);
  } else cell = 11;
  drawSheet(ctx, "ss_prizes", cell, x, y, o);
}

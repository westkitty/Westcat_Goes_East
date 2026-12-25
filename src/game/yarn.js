/**
 * One ball of red yarn in every place. Bat it all the way to the way out and it comes undone, or
 * leave it where it is. It gets itself out of holes; it wants this as much as he does.
 */
import { isPlatformSolid } from "../engine/physics.js";
import { addFx } from "./effects.js";
import { drawSheet } from "./sheets.js";
import { box } from "./pieces.js";

/** Which part of each place it is in, and how far along. */
export const YARN = { office1: 700, duncan2: 300, river3: 210, trees2: 180, trestle1: 420, owl3: 260, bay: 250 };
const R = 11;
/** Where his bed goes, out past the whale and everybody watching it. The last ball only has to get that far. */
export const BED_X = 7905;
const endOf = (level) => (level.key === "bay" ? BED_X : level.goal.x + 16);
export const yarnsIn = (left = {}) => new Set(Object.keys(left).filter((k) => k.startsWith("yarn:") && left[k] === "yes")).size;
export const YARNS = Object.keys(YARN).length;

/** `back` is him going back to a lantern: where the ball had got to, and where the lantern is. It never has to start again. */
export function createYarn(level, won = false, back = null) {
  const x = YARN[level.key];
  if (x === undefined) return null;
  if (won && level.key === "bay") return null; // it is in the bed, or waiting to be
  if (won) return { x: level.goal.x - 60, y: groundAt(level, level.goal.x - 60, level.goal.y), done: 9, cell: 7, thread: [] };
  const { was, lantern } = back || {};
  // Never further on than he is, or it would be waiting somewhere he hasn't been.
  const at = was && !was.done && was.x > x ? Math.max(x, Math.min(was.x, lantern.x + 48)) : x;
  const y = at === x ? groundAt(level, x, 0) - 40 : at === was.x ? was.y - 20 : lantern.y - 10;
  return { x: at, y, vx: 0, vy: 0, turn: 0, done: 0, away: 0, thread: [], start: x, mark: at > x ? was.mark : 0, told: Boolean(was?.told) };
}
/** The highest standing place under a point. */
function groundAt(level, x, from) {
  const under = level.platforms.filter((q) => isPlatformSolid(q) && !q.kind && !q.glide && x > q.x && x < q.x + q.w && q.y >= from);
  return under.length ? Math.min(...under.map((q) => q.y)) : level.ground;
}

/** What it is for, said the first time he is beside it in each place, and shorter once he knows. */
const TOLD = "(A ball of yarn! Bat it all the way to the way out. Seven of these would make a BED.)";
const AGAIN = "(More yarn. All the way to the way out. I am making a bed.)";
const MARKS = [[0.25, "KEEP GOING!"], [0.5, "HALF WAY!"], [0.75, "NEARLY THERE!"]];

export function stepYarn(state, dt, { sfx, rumble, say, knows, learnt }) {
  const y = state.yarn;
  if (!y) return;
  const { player: p, level } = state;
  if (y.done) return void (y.done += dt);
  if (y.away > 0) {
    // It fell in something. Give it a moment.
    if ((y.away -= dt) > 0) return;
    const safe = state.world?.footing || p;
    Object.assign(y, { x: safe.x + 14 + p.facing * 34, y: safe.y - 30, vx: p.facing * 30, vy: -120, thread: [] });
    addFx(state, "puff", y.x, y.y, { scale: 0.5 });
  }
  if (say && !y.told && !(state.companionCueTimer > 0) && Math.abs(y.x - p.x - 14) < 110 && Math.abs(y.y - p.y - p.h) < 90) {
    y.told = true;
    state.companionCueTimer = knows ? 4 : 6;
    say({ who: "smudge", speaker: "Smudge, thinking", line: knows ? AGAIN : TOLD });
    learnt?.();
  }
  const gone = (y.x - y.start) / Math.max(1, endOf(level) - y.start);
  const mark = MARKS[y.mark || 0];
  if (mark && gone >= mark[0]) {
    y.mark = (y.mark || 0) + 1;
    sfx.coin?.(y.mark * 2);
    state.popups.push({ text: mark[1], x: y.x, y: y.y - 34, vy: -18, life: 1.6, maxLife: 1.6, color: "#ff8f8f" });
  }
  const dx = y.x - (p.x + 14);
  const dy = y.y - R - (p.y + 16);
  y.rest = Math.max(0, (y.rest || 0) - dt);
  if (Math.abs(dx) < 25 && Math.abs(dy) < 28 && !y.rest) {
    const way = Math.abs(p.vx) > 20 ? Math.sign(p.vx) : Math.sign(dx) || p.facing;
    const hard = p.dashTimer > 0;
    y.vx = way * Math.max(170, Math.abs(p.vx) * (hard ? 1.15 : 1.35));
    y.vy = -(hard ? 300 : 150);
    y.rest = 0.22;
    state.feel.mood.swat = Math.max(state.feel.mood.swat || 0, Math.abs(p.vx) < 60 ? 0.3 : 0);
    sfx.paper();
    rumble("tap");
  }
  for (const w of state.yowls) if (Math.abs(w.x - y.x) < 24 && Math.abs(w.y - y.y) < 40) y.vx = Math.sign(w.vx) * 240, y.vy = -160;
  y.vy = Math.min(560, y.vy + 900 * dt);
  const was = { x: y.x, y: y.y };
  y.x += y.vx * dt;
  y.y += y.vy * dt;
  let down = false;
  for (const q of level.platforms) {
    if (!isPlatformSolid(q) || y.x < q.x - R || y.x > q.x + q.w + R) continue;
    const inside = y.x > q.x && y.x < q.x + q.w;
    if (inside && y.vy >= 0 && was.y <= q.y + 7 && y.y >= q.y) {
      y.y = q.y;
      y.flat = y.vy > 220 ? 0.12 : 0;
      y.vy = y.vy > 160 ? -y.vy * 0.35 : 0;
      if (q.dx) y.x += q.dx;
      down = true;
    } else if (!q.oneWay && y.y > q.y + 7 && y.y - R * 2 < q.y + q.h) {
      // A step up. It is a very determined ball of yarn.
      const side = was.x < q.x + q.w / 2 ? -1 : 1;
      y.x = side < 0 ? q.x - R : q.x + q.w + R;
      const up = y.y - q.y;
      if (Math.abs(y.vx) > 60 && up < 150) y.vy = -Math.sqrt(2 * 900 * (up + 16)), y.climb = Math.sign(y.vx) * Math.max(120, Math.abs(y.vx));
      else y.vx *= -0.4;
    }
  }
  if (y.climb && y.vy > -140) y.vx = y.climb, y.climb = 0;
  if (down) y.vx *= Math.exp(-dt * 0.75);
  if (Math.abs(y.vx) < 4) y.vx = 0;
  y.turn += (y.vx * dt) / R;
  y.flat = Math.max(0, (y.flat || 0) - dt);
  y.x = Math.max(R, Math.min(level.width - R, y.x));
  const last = y.thread[y.thread.length - 1];
  if (!last || Math.hypot(last[0] - y.x, last[1] - y.y) > 16) y.thread.push([Math.round(y.x), Math.round(y.y - 1)]), y.thread.length > 260 && y.thread.shift();
  const wet = (level.softFalls || []).some((v) => y.x > v.x && y.x < v.x + v.w && y.y > v.y && y.y < v.y + v.h);
  if (wet || y.y > level.height + 20) {
    y.away = 0.9;
    addFx(state, "plip", y.x, Math.min(y.y, level.height - 20), {});
    return;
  }
  if (Math.abs(y.x - endOf(level)) < 40) {
    y.done = 0.001;
    y.thread = y.thread.slice(-60);
    for (let i = 0; i < 3; i++) addFx(state, "star", y.x + (i - 1) * 26, y.y - 14 - i * 6, { scale: 0.8 });
    sfx.powerup();
    rumble("spring");
    state.coins += 10;
    const n = state.onYarn?.();
    if (n >= YARNS && level.key === "bay") return; // the bed says it better
    state.popups.push({ text: n ? `ALL THE WAY! ${n} OF ${YARNS} FOR THE BED` : "ALL THE WAY! +10 FISH", x: y.x, y: y.y - 34, vy: -18, life: 2.4, maxLife: 2.4, color: "#ff8f8f" });
  }
}

export function drawYarn(ctx, state, cam) {
  const y = state.yarn;
  if (!y || y.away > 0) return;
  // The way it came.
  for (let i = 1; i < y.thread.length; i++) {
    const [ax, ay] = y.thread[i - 1];
    const [bx, by] = y.thread[i];
    if (Math.abs(ax - bx) > 40 || bx - cam.x < -20 || bx - cam.x > 1000) continue;
    const n = Math.max(1, Math.round(Math.abs(bx - ax) / 4), Math.round(Math.abs(by - ay) / 4));
    for (let k = 0; k < n; k++) box(ctx, "#c4283c", ax + ((bx - ax) * k) / n - cam.x, ay + ((by - ay) * k) / n - cam.y, 4, 1);
  }
  const x = y.x - cam.x;
  const top = y.y - cam.y + 1;
  if (y.done) return void drawSheet(ctx, "ss_yarn", y.done < 0.35 ? 6 : 7, x, top, { scale: y.done < 0.35 ? 1 : 1.4 });
  drawSheet(ctx, "ss_yarn", y.flat > 0 ? 4 : y.vy < -240 ? 5 : 0, x, top, { rotation: y.flat > 0 || y.vy < -240 ? 0 : y.turn, air: true });
}

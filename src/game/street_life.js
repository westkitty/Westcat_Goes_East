/**
 * People with somewhere to be, and vehicles with somewhere to park. They walk up and down, they
 * jump when something lands beside them, and if he sits still near them they forget their errand.
 * Nobody here can be bumped into, hurt or missed.
 */
import { isPlatformSolid } from "../engine/physics.js";
import { box } from "./pieces.js";
import { drawSheet, loopCell } from "./sheets.js";
import { contactShadow } from "./companions.js";
import { turning } from "./sway.js";

/** [room, x, who (row of the sheet), how far they wander] */
const PEOPLE = {
  duncan1: [["The station", 620, 0, 70], ["Station Street", 420, 3, 50], ["Station Street", 1000, 4, 80]],
  duncan2: [["*", 560, 1, 60], ["*", 1500, 2, 70], ["*", 2300, 0, 50]],
  duncan3: [["The plaza", 690, 4, 50], ["The long block", 500, 1, 70], ["The long block", 1080, 3, 50]],
  duncan4: [["The bus", 860, 2, 60], ["The bus", 1700, 3, 50]],
  duncan5: [["*", 420, 1, 40]],
};
/** [room, x, which vehicle, facing left] */
const PARKED = {
  duncan1: [["Station Street", 700, 1, false]], duncan2: [["*", 1960, 4, true]], duncan3: [["The long block", 760, 0, false]], duncan4: [["The bus", 1190, 3, true]],
};

/** Beside a real person, on this side of the road, a van is taller than they are. */
export const VAN = 1.35;
const PACE = [20, 31, 25, 17, 36];
const TALL = [1, 0.94, 1.05, 0.97];
const place = (level, name, x) => {
  const r = name === "*" ? level.rooms?.[0] : level.rooms?.find((q) => q.name === name);
  if (!r) return null;
  const at = r.x + x;
  const floor = level.platforms.filter((p) => isPlatformSolid(p) && !p.oneWay && !p.kind && !p.push && p.w > 180 && at > p.x + 50 && at < p.x + p.w - 50 && p.y >= level.height - 90);
  return floor.length ? { x: at, y: Math.min(...floor.map((p) => p.y)), from: floor[0].x + 24, to: floor[0].x + floor[0].w - 24 } : null;
};

export function createStreet(level) {
  const people = (PEOPLE[level.key] || []).flatMap(([room, x, row, far]) => {
    const at = place(level, room, x);
    return at ? [{ ...at, home: at.x, row, far, dir: 1, t: x * 0.01, fright: 0, charm: 0, seen: 0 }] : [];
  });
  const parked = (PARKED[level.key] || []).flatMap(([room, x, row, flip]) => {
    const at = place(level, room, x);
    return at ? [{ ...at, row, flip, jolt: 0 }] : [];
  });
  return { people, parked };
}

export function stepStreet(state, dt, audio) {
  const s = (state.street ??= createStreet(state.level));
  const { player: p, feel } = state;
  const mid = p.x + p.w / 2;
  const feet = p.y + p.h;
  const thump = feel.landed && feel.landed.t < 0.05 && feel.landed.force > 0.3;
  const loud = state.yowls.length > 0 || p.dashTimer > 0;
  for (const q of s.people) {
    const d = Math.abs(q.x - mid);
    const near = Math.abs(q.y - feet) < 90;
    q.t += dt;
    if (near && q.fright <= 0 && ((thump && d < 110) || (loud && d < 90)) && q.t - q.seen > 1.5) {
      q.fright = 1;
      q.charm = 0;
      q.seen = q.t;
      audio?.sfx.gasp?.(q.row);
    }
    q.fright = Math.max(0, q.fright - dt);
    q.charm = near && d < 130 && feel.still > 0.8 ? 2.5 : Math.max(0, q.charm - dt);
    if (q.fright > 0 || q.charm > 0) {
      q.dir = mid > q.x ? 1 : -1;
      continue;
    }
    // Everybody goes at their own pace, and now and then stops to remember something.
    q.stood = Math.sin(q.t * (0.31 + q.row * 0.04) + q.home) > 0.86;
    if (q.stood) continue;
    q.x += q.dir * PACE[q.row % PACE.length] * dt;
    if (q.x > Math.min(q.home + q.far, q.to)) q.dir = -1;
    if (q.x < Math.max(q.home - q.far, q.from)) q.dir = 1;
  }
  for (const c of s.parked) {
    if (thump && Math.abs(c.x - mid) < 90) c.jolt = 0.5;
    c.jolt = Math.max(0, c.jolt - dt);
    c.alarm = Math.max(0, (c.alarm || 0) - dt);
  }
}

/** A road behind the pavement, with somebody on it now and then. */
export function drawTraffic(ctx, state, cam, t, vw) {
  const { level } = state;
  if (!ROADS.has(level.key)) return;
  const every = 13;
  for (let i = 0; i < 2; i++) {
    const n = Math.floor((t + i * 6.1) / every);
    const u = ((t + i * 6.1) % every) / every;
    const left = i === 1;
    const x = left ? vw + 90 - u * (vw + 900) : u * (vw + 900) - 90;
    if (x < -90 || x > vw + 90) continue;
    const row = [0, 1, 4, 1, 0][(n * 3 + i * 2) % 5]; // no far-off bus or doughnut van: beside the real Number 7 they only look tiny
    const y = level.ground - cam.y - 3 - i * 3 + (Math.sin(t * 13) > 0.6 ? -1 : 0);
    drawSheet(ctx, "ss_street_traffic", row * 2, x, y, { flip: left });
    drawSheet(ctx, "ss_street_traffic", row * 2, x, y, { flip: left, flat: "#aab6c0", alpha: 0.34 }); // further off
  }
}
/** People going somewhere else entirely, and a goose who found the agenda. They never stop, and he can't reach them. */
export function drawPassers(ctx, state, cam, t, vw) {
  const { level } = state;
  if (!ROADS.has(level.key)) return;
  const calm = state.settings.reducedMotion;
  const y = level.ground - cam.y + 1;
  const across = (n, pace, seed) => {
    const span = level.width + 300;
    const raw = (t * pace + seed * 977) % (span * 2);
    const left = raw > span;
    return { x: (left ? span * 2 - raw : raw) - 150 - cam.x, left };
  };
  for (let i = 0; i < 9; i++) {
    const pace = [23, 17, 34, 13, 27, 29][i % 6];
    const { x, left } = across(i, pace, i + 1);
    if (x < -60 || x > vw + 60) continue;
    const sheet = i % 2 ? "ss_mw_crowd_a" : "ss_mw_crowd_b";
    const cell = (i % 6) * 4 + (calm ? 0 : loopCell(0, 4, pace / 5, t + i));
    drawSheet(ctx, sheet, cell, x, y, { flip: left });
    drawSheet(ctx, sheet, cell, x, y, { flip: left, flat: "#aab6c0", alpha: 0.26 }); // behind everybody who matters
  }
  const g = across(0, 21, 3.3);
  if (g.x > -60 && g.x < vw + 60) {
    const cross = Math.abs(state.player.x - cam.x - g.x) < 70;
    drawSheet(ctx, "ss_mw_goose", cross && !calm ? 16 + (Math.floor(t * 8) % 8) : 24 + (calm ? 0 : Math.floor(t * 7) % 8), g.x, y + 1, { flip: g.left });
  }
}
const ROADS = new Set(["duncan1", "duncan2", "duncan3", "duncan4", "duncan5"]);

export function drawStreet(ctx, state, cam, t) {
  const s = state.street;
  if (!s) return;
  const calm = state.settings.reducedMotion;
  for (const c of s.parked) {
    const x = c.x - cam.x;
    if (x < -90 || x > 1000) continue;
    const near = Math.abs(state.player.x - c.x) < 150;
    drawSheet(ctx, "ss_street_traffic", c.row * 2 + (near && Math.sin(t * 1.6) > 0 ? 1 : 0), x, c.y - cam.y + 1 - (c.jolt && !calm ? Math.abs(Math.sin(c.jolt * 24)) * 4 * c.jolt : 0), { flip: c.flip, scale: VAN });
    // One slow blink at a time: it is upset, not a disco.
    if (c.alarm > 0 && Math.sin(c.alarm * 7) > 0) for (const d of [-46 * VAN, 40 * VAN]) box(ctx, "#fff0a0", x + d, c.y - cam.y - 20 * VAN, 8, 5), box(ctx, "#ffb63d", x + d, c.y - cam.y - 20 * VAN + 5, 8, 2);
  }
  for (const q of s.people) {
    const x = q.x - cam.x;
    if (x < -60 || x > 1000) continue;
    const up = q.fright > 0.7 && !calm ? Math.sin(((1 - q.fright) / 0.3) * Math.PI) * 9 : 0;
    const pace = PACE[q.row % PACE.length];
    const cell = q.fright > 0 ? 4 : q.charm > 0 ? 5 : q.stood ? 1 : loopCell(0, 3, pace / 5, q.t);
    contactShadow(ctx, x, q.y - cam.y, 28);
    const turn = turning(q, q.dir);
    const tall = TALL[(q.row + Math.round(q.home / 100)) % TALL.length];
    drawSheet(ctx, "ss_street_people", q.row * 6 + cell, x, q.y - cam.y + 1 - up, { flip: turn < 0, scaleX: Math.abs(turn) * (2 - tall) ** 0.3, scaleY: tall });
    if (q.charm > 0 && !calm) box(ctx, "#ff7aa2", x + 8 + Math.sin(t * 3) * 3, q.y - cam.y - 70 - ((t * 14) % 14), 3, 3);
  }
}

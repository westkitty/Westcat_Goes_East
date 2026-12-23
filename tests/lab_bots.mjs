/** Scripted players for the test rooms. They see only what a player can see. */
import { createRoomState, stepRoom } from "../src/lab/sim.js";
import { getRoom } from "../src/lab/rooms.js";

const DT = 1 / 60;

/** think(state) returns { x, y, jump }. `delay` is reaction time in frames. */
export function play(roomId, think, { maxSeconds = 90, delay = 0, onStep, setup } = {}) {
  const s = createRoomState(getRoom(roomId));
  setup?.(s);
  const queue = [];
  let held = false;
  for (let i = 0; i < maxSeconds * 60 && !s.done; i++) {
    queue.push(think(s) || {});
    const want = queue.length > delay ? queue.shift() : {};
    const jump = Boolean(want.jump);
    stepRoom(s, {
      moveX: want.x || 0,
      moveY: want.y || 0,
      crouch: (want.y || 0) > 0.45,
      jumpPressed: jump && !held,
      jumpReleased: !jump && held,
      dashPressed: false,
    }, DT);
    held = jump;
    onStep?.(s, i);
  }
  return s;
}

const right = (s) => s.player.x + s.player.w;
const feet = (s) => s.player.y + s.player.h;
const on = (s) => s.player.standingPlatform;
const item = (s, id) => s.level.platforms.find((p) => p.id === id);
const airborne = (s) => ({ x: 1, jump: s.player.vy < 0 });

const center = (s) => s.player.x + s.player.w / 2;
const at = (s, x, y) => s.level.platforms.find((p) => Math.abs(p.x - x) < 1 && (y === undefined || Math.abs(p.y - y) < 1));

/** Walk and jump onto one platform: take off near its edge, or at the end of this one. */
function hopTo(s, target, { reach = 66 } = {}) {
  const p = s.player;
  const here = on(s);
  const d = center(s) < target.x ? 1 : center(s) > target.x + target.w ? -1 : 0;
  if (!p.onGround) return { x: d || Math.sign(target.x + target.w / 2 - center(s)) * (Math.abs(target.x + target.w / 2 - center(s)) > 12 ? 1 : 0), jump: p.vy < 0 };
  if (here === target) return {};
  if (!d) return { jump: true };
  const gap = d > 0 ? target.x - right(s) : p.x - (target.x + target.w);
  const lip = here ? (d > 0 ? here.x + here.w - p.x : right(s) - here.x) : 99;
  const level = target.y >= feet(s) - 2 && here && gap < 4 && lip > 30;
  if (target.y > feet(s) + 20 && gap < 40) return { x: d }; // just step off
  return { x: d, jump: !level && (lip < 12 || (gap < reach && target.y < feet(s) - 2)) };
}

/** Visit platforms in order; each is dropped once stood on. */
function follow(s, stops) {
  s.stop ??= 0;
  while (s.stop < stops.length && s.player.onGround && on(s) === stops[s.stop]) s.stop += 1;
  return s.stop < stops.length ? hopTo(s, stops[s.stop]) : null;
}

function climb(s, lad, up) {
  const off = lad.x + lad.w / 2 - center(s);
  if (s.player.climbing || Math.abs(off) <= 5) return { y: up ? -1 : 1 };
  return { x: Math.sign(off) };
}

export const BOTS = {
  push(s) {
    const [box1, box2, pencil, plant] = ["box1", "box2", "pencil", "plant"].map((id) => item(s, id));
    const desk = at(s, 200, 256);
    const start = (o) => o.push.state === undefined || o.push.state === "rest";
    if (start(box1)) return on(s) === desk || s.stop ? ((s.stop = 1), { x: 1 }) : hopTo(s, desk);
    if (box1.push.state !== "placed") return {};
    s.leg ??= 0;
    const legs = [box1, at(s, 560, 208), box2, at(s, 1040, 208), plant, at(s, 1580, 112)];
    if (s.player.onGround && on(s) === legs[s.leg]) s.leg += 1;
    const next = legs[s.leg];
    if (next === box2 && box2.push.state !== "placed") return start(box2) ? { x: 1 } : {};
    if (next === plant && plant.push.state !== "placed") return start(pencil) ? { x: 1 } : {};
    return next ? hopTo(s, next) : { x: 1 };
  },
  bounce(s) {
    const p = s.player;
    if (!p.onGround) return { x: 1, jump: p.vy < 0 };
    const bench = s.level.platforms.filter((b) => b.bench).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    if (on(s)?.bench) return { x: 1, jump: on(s).x + on(s).w - p.x < 14 };
    if (feet(s) < 100) return { x: 1 };
    return hopTo(s, bench);
  },
  ride(s) {
    const p = s.player;
    const here = on(s);
    const ahead = s.level.platforms.filter((q) => q !== here && q.x + q.w > right(s) + 20 && q.x > p.x);
    const next = ahead.sort((a, b) => a.x - b.x)[0];
    if (!p.onGround) return next || here ? { x: 1, jump: p.vy < 0 } : {};
    if (!here || !next) return { x: 1 };
    const end = here.x + here.w;
    const gap = next.x - end;
    if (gap < 70) return { x: 1, jump: end - p.x < 26 };
    const aim = here.vx || here.roll ? here.x + here.w / 2 : end - 24; // stay balanced, or wait at the edge
    return { x: Math.abs(aim - center(s)) > 10 ? Math.sign(aim - center(s)) : 0 };
  },
  break(s) {
    const here = on(s);
    if (here?.kind === "branch" && here.state !== "lodged") return {};
    // Whichever of the last two limbs he ends up on, carry on from there.
    if (here && (here.id === "high" || here.id === "low")) s.choice = here.id;
    const pick = item(s, s.choice || "high");
    const stops = [at(s, 200, 380), item(s, "first"), at(s, 640, 328), item(s, "bridge"), at(s, 1080, 328), pick];
    stops.push(pick.id === "low" ? at(s, 1494, 404) : at(s, 1510, 300));
    if (here === pick) s.stop = Math.max(s.stop || 0, 6);
    const step = follow(s, stops);
    if (step) return step;
    return feet(s) > 302 ? climb(s, s.level.ladders[0], true) : { x: 1 };
  },
  wind(s) {
    const p = s.player;
    const below = feet(s) > 222;
    const lad = (x) => s.level.ladders.find((l) => l.x === x);
    if (p.climbing) return { y: s.goingDown ? 1 : -1 };
    if (!below) {
      const here = on(s);
      if (!p.onGround) return { x: 1, jump: p.airJumpsLeft > 0 ? p.vy < -30 || p.vy > 20 : p.vy < 0 };
      if (here?.x === 440) return (s.goingDown = true), climb(s, lad(720), false);
      const end = here.x + here.w;
      if (here.x === 1018 && end - p.x < 50 && !(s.wind.force > 0 && s.lastForce <= 0) && !s.going) {
        s.lastForce = s.wind.force;
        return {};
      }
      s.going = here.x === 1018;
      return { x: 1, jump: end - p.x < 12 };
    }
    s.goingDown = false;
    const up = [1040, 1460].find((x) => x > p.x - 40);
    if (p.onGround && Math.abs(up + 10 - center(s)) < 5) return { y: -1 };
    const post = s.level.platforms.find((q) => q.post && q.x >= right(s) - 2 && q.x - right(s) < 30);
    return { x: Math.sign(up + 10 - center(s)), jump: p.onGround ? Boolean(post) : p.vy < 0 };
  },
  bait(s) {
    const o = s.owl;
    const threat = ["lock", "dive", "skim"].includes(o.state);
    if (threat && o.target) return { x: center(s) > o.target.x - 80 ? -1 : 0 };
    const wall = s.level.platforms.find((w) => w.wall && !w.hidden && w.x > s.player.x && w.y + w.h > 300);
    if (wall && wall.x - right(s) < 60 && s.player.onGround) return {};
    if (!s.player.onGround) return { x: 1, jump: s.player.vy < 0 };
    const bump = s.level.platforms.some((w) => !w.oneWay && !w.hidden && w.x >= right(s) - 2 && w.x - right(s) < 26 && w.y < 300 && w.y + w.h > s.player.y);
    return { x: 1, jump: bump };
  },
};

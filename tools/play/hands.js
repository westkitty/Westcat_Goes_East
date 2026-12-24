/**
 * Three pairs of hands. Each plays a Meanwhile part from one end to the other with ordinary
 * presses. The tests use them, and so does room.html, which draws while they play.
 * `go` takes one frame's presses. Left out, they go straight to the rules.
 */
import * as crossing from "../../src/interludes/crossing.js";
import * as way from "../../src/interludes/wayfinder.js";
import * as clouds from "../../src/interludes/clouds.js";

const assert = {
  ok(yes, why) { if (!yes) throw new Error(why || "that didn't happen"); },
  equal(a, b, why) { if (a !== b) throw new Error(`${why || "not the same"}: ${a} / ${b}`); },
};
const DT = 1 / 60;

/* ---------- crossing ---------- */
const NONE_crossing = { moveX: 0, act: false, undo: false, up: false, down: false, tap: null };
export function crossingHands(s, go = (input) => crossing.stepCrossing(s, input, DT)) {
  const heard = [];
  const step = (o = {}) => {
    go({ ...NONE_crossing, ...o });
    heard.push(...s.events.map((e) => ({ ...e })));
  };
  const wait = (sec) => { for (let i = 0; i < sec * 60; i++) step(); };
  const walk = (x) => {
    for (let i = 0; i < 1800 && Math.abs(s.x - x) > 3; i++) step({ moveX: Math.sign(x - s.x) });
    step();
    assert.ok(Math.abs(s.x - x) < 6, `wanted ${x}, stuck at ${s.x}`);
  };
  const lift = (id) => {
    for (let i = 0; i < 6; i++) {
      const list = crossing.liftable(s);
      if (list.length && list[s.pick % list.length].id === id) break;
      step({ up: true });
    }
    step({ act: true });
    assert.equal(s.hold, id);
  };
  const place = (want) => {
    for (let i = 0; i < 20; i++) {
      const o = crossing.ghost(s);
      if (o && Object.entries(want).every(([k, v]) => o[k] === v)) break;
      step({ up: true });
    }
    const o = crossing.ghost(s);
    assert.ok(o && Object.entries(want).every(([k, v]) => o[k] === v), `can't aim at ${JSON.stringify(want)} from ${s.x}: ${JSON.stringify(crossing.options(s))}`);
    step({ act: true });
  };
  const fetch = (id, x) => { walk(x ?? s.where[id].x); lift(id); };
  return { s, step, wait, walk, lift, place, fetch, heard };
}
export const edge = (g) => crossing.at(g, 0) - 10;

export function crossOne(d) {
  d.fetch("L1"); d.walk(edge(1)); d.place({ g: 1, a: 0, b: 7 });
  d.fetch("M1"); d.walk(crossing.at(1, 7)); d.place({ g: 1, a: 7, b: 15 });
  d.wait(5);
}
export function crossTwo(d) {
  d.fetch("B"); d.walk(edge(2)); d.place({ c: 6 });
  d.fetch("F"); d.walk(edge(2)); d.place({ c: 10 });
  d.fetch("L2"); d.walk(edge(2)); d.place({ g: 2, a: 0, b: 10 });
  d.fetch("M2"); d.walk(crossing.at(2, 10)); d.place({ g: 2, a: 10, b: 18 });
  d.wait(5);
}

/* ---------- wayfinder ---------- */
const NONE_way = { moveX: 0, jump: false, jumpHeld: false, dash: false, act: false, call: false };
export function wayHands(s, go = (input) => way.stepWay(s, input, DT)) {
  const heard = [];
  const step = (o = {}) => {
    go({ ...NONE_way, ...o });
    heard.push(...s.events.map((e) => ({ ...e })));
  };
  const until = (yes, o = {}, sec = 40, why = "") => {
    for (let i = 0; i < sec * 60; i++) {
      if (yes()) return;
      step(typeof o === "function" ? o(i) : o);
    }
    assert.ok(yes(), `never happened: ${why || yes} | room ${s.room} ember ${Math.round(s.e.x)},${Math.round(s.e.y)} on ${s.e.stand} dexter ${Math.round(s.d.x)} needs ${s.d.need} on ${JSON.stringify(s.on)}`);
  };
  const run = (x, sec = 20) => until(() => Math.abs(s.e.x - x) < 5 && s.e.ground, () => ({ moveX: Math.abs(x - s.e.x) < 5 ? 0 : Math.sign(x - s.e.x) * Math.min(1, Math.max(0.3, Math.abs(x - s.e.x) / 30)) }), sec, `run to ${x}`);
  /** Jump to a line or the ground at x. */
  const hop = (x, stand, dash = false) => {
    step({ jump: true, jumpHeld: true, moveX: Math.sign(x - s.e.x) });
    let used = false;
    for (let i = 0; i < 120 && !s.e.ground; i++) {
      const go = dash && !used && s.e.vy > -40;
      if (go) used = true;
      step({ jumpHeld: true, dash: go, moveX: Math.abs(x - s.e.x) < 6 ? 0 : Math.sign(x - s.e.x) });
    }
    if (stand !== undefined) assert.equal(s.e.stand, stand, `hop to ${x} landed on ${s.e.stand} at ${Math.round(s.e.x)},${Math.round(s.e.y)}`);
  };
  const swat = (id) => {
    s.e.face = Math.sign(way.SWATS[id].x - s.e.x) || 1;
    assert.equal(way.inReach(s), id, `can't reach ${id} from ${s.e.x},${s.e.y}`);
    step({ act: true });
    until(() => s.e.swat <= 0);
  };
  return { s, step, until, run, hop, swat, heard };
}

export const wayParts = [
  (d) => { d.run(222); d.hop(270, "l0"); d.run(300); d.hop(350, "l1"); d.run(384); d.swat("log1"); d.until(() => d.s.logFall >= 1); d.run(620); d.until(() => d.s.room === 1, { moveX: 1 }); },
  (d) => { d.run(850); d.until(() => d.s.gate >= 1); d.run(935); d.swat("wedge"); d.run(1240); d.until(() => d.s.room === 2); },
  (d) => {
    const { s } = d;
    d.run(1562); d.until(() => s.saw < -0.98); // the far end comes down when he goes up it
    d.run(1530); assert.equal(s.e.stand, "saw");
    d.until(() => s.d.x > 1384 && s.d.x < 1400);
    d.step({ call: true });
    d.until(() => s.saw > 0.95);
    d.hop(1580, "l2");
    d.swat("latch3");
    d.step({ call: true });
    d.run(1800); d.until(() => s.room === 3);
  },
  (d) => {
    const { s } = d;
    d.until(() => s.d.x > 2140);
    d.run(2150); d.swat("branchB"); d.until(() => s.branch >= 1);
    d.run(2134); d.hop(2090, "branch"); d.hop(2150, "l3"); d.run(2180); d.hop(2205, "l4"); d.swat("latch4");
    d.run(2240); d.until(() => s.room === 4);
  },
  (d) => {
    const { s } = d;
    if (s.e.y < 590) d.run(2432);
    if (s.e.y < 590) d.run(2520);
    d.run(2330); d.hop(2370, "l5"); d.run(2346); d.hop(2300, "l6"); d.run(2316); d.hop(2375, "l7"); d.run(2412); d.swat("stone");
    d.until(() => s.d.inBasket);
    d.hop(2470, "basketB"); d.until(() => s.on.lifted);
    d.run(2330); d.hop(2370, "l5"); d.run(2346); d.hop(2300, "l6"); d.run(2316); d.hop(2375, "l7"); d.run(2424); d.hop(2590, undefined);
    d.run(2730); d.until(() => s.room === 5);
  },
  (d) => { d.run(2935); d.until(() => d.s.d.x > 2920); d.hop(3012, "l8"); d.until(() => d.s.on.crow); d.hop(3100); d.run(3200); d.until(() => d.s.room === 6); },
  (d) => {
    for (const p of ["pile1", "pile2"]) { d.run(way.SWATS[p].x - 32); for (let i = 0; i < 3; i++) d.swat(p); }
    d.run(3930); d.until(() => d.s.room === 7);
  },
  (d) => {
    const { s } = d;
    // Up the run, over the logs, then stop one at the foot of the step and use it.
    d.until(() => s.d.x > 4352);
    const near = () => s.rolling.find((l) => l.live && l.x < 4290 && l.x > 4255 && Math.abs(l.y - way.floorAt(l.x)) < 1);
    d.until(() => Boolean(near()));
    d.step({ call: true });
    const log = near();
    d.run(log.x - 40); d.hop(log.x, `r${log.i}`); d.hop(4330);
    d.run(4420); d.step({ call: true }); d.until(() => s.room === 8);
  },
  (d) => {
    const { s } = d;
    d.run(4466);
    d.until(() => way.shuttleX(s) < 4500); d.step({ call: true });
    d.run(4525); assert.equal(s.e.stand, "shuttle");
    d.step({ call: true }); d.until(() => way.shuttleX(s) > 4690); d.step({ call: true });
    d.hop(4800); d.swat("latch9"); d.step({ call: true });
    d.run(4860); d.until(() => s.room === 9);
  },
  (d) => {
    const { s } = d;
    d.run(4940); d.until(() => s.wall !== null);
    d.run(5455); d.hop(5510, "cedar"); d.until(() => s.cedar >= 1); d.run(5780); d.until(() => s.room === 10);
  },
  (d) => { d.run(6010); d.until(() => d.s.phase === "end"); },
];

/* ---------- clouds ---------- */
const NONE_clouds = { moveX: 0, moveY: 0, dash: false, act: false, jump: false, jumpHeld: false };
export function cloudsHands(s, go = (input) => clouds.stepClouds(s, input, DT)) {
  const heard = [];
  const step = (o = {}) => {
    go({ ...NONE_clouds, ...o });
    heard.push(...s.events.map((e) => ({ ...e })));
  };
  const until = (yes, o = {}, sec = 40, why = "") => {
    for (let i = 0; i < sec * 60; i++) {
      if (yes()) return;
      step(typeof o === "function" ? o(i) : o);
    }
    assert.ok(yes(), `never happened: ${why || yes} | part ${s.part} at ${Math.round(s.p.x)},${Math.round(s.p.y)} face ${s.face.state} ${s.face.n}`);
  };
  const to = (x, y) => {
    const [dx, dy] = [x - s.p.x, y - s.p.y];
    const m = Math.max(24, Math.hypot(dx, dy));
    return { moveX: dx / m, moveY: dy / m };
  };
  const fly = (x, y, near = 26, sec = 14) => until(() => Math.hypot(x - s.p.x, y - s.p.y) < near, () => to(x, y), sec, `fly to ${x},${y}`);
  return { s, step, until, to, fly, heard };
}
export function skyPart(d) {
  const { s } = d;
  d.fly(540, 250); d.until(() => s.p.x > 890, () => d.to(1000, 320), 6, "through the wind");
  d.fly(940, 330); d.fly(1088, 400, 60); d.until(() => s.p.y < 142, () => ({ moveX: Math.sign(1090 - s.p.x) * 0.2 }), 6, "up the steam");
  d.fly(1310, 130); d.fly(1420, 210); d.fly(1580, 340);
  d.until(() => s.p.ride?.kind === "chair", () => d.to(1580, 360));
  for (let i = 0; i < 30; i++) d.step();
  d.step({ moveX: 0.7, moveY: -0.7, jump: true });
  d.until(() => s.p.x > 1960, { moveX: 1 }, 6, "thrown over the wall");
  d.fly(2040, 210); d.until(() => s.p.ride?.kind === "fish", () => d.to(2180, 290));
  d.until(() => !s.p.ride, {}, 8);
  d.fly(2830, 290, 40); 
  // From one donkey to the next, while it isn't blowing.
  for (const [x, y] of [[2958, 290], [3128, 260]]) d.until(() => Math.hypot(s.p.x - x, s.p.y - y) < 18, () => d.to(x, y), 20, `behind ${x}`);
  d.until(() => s.part !== 1, { moveX: 1 }, 20, "to the big one");
}
export function facePart(d) {
  const { s } = d;
  d.until(() => s.face.state === "sneeze", () => {
    const f = s.face;
    if (f.state === "in") return d.to(clouds.NOSE.x, clouds.NOSE.y);
    // Out of the way of whichever wind is coming.
    const y = clouds.WIND_NAMES[f.wind] === "curl" ? 330 : 150;
    return d.to(clouds.SKY + 210, y);
  }, 60, "three tickles");
  d.until(() => s.part === 3, {}, 5);
}
export function stormPart(d) {
  const { s } = d;
  d.fly(3040, 220, 40); d.fly(2700, 250); d.until(() => s.p.x < 2330, () => d.to(2200, 280), 6, "through the wind");
  d.fly(2240, 290, 40); d.fly(2012, 400, 60); d.until(() => s.p.y < 142, () => ({ moveX: Math.sign(2010 - s.p.x) * 0.2 }), 6);
  d.fly(1760, 130); d.fly(1680, 200, 40);
  for (const [x, y] of [[1472, 280], [1302, 250]]) d.until(() => Math.hypot(s.p.x - x, s.p.y - y) < 18, () => d.to(x, y), 20, `behind ${x}`);
  d.until(() => s.p.x < 1110, () => d.to(1000, 270), 20); d.fly(1080, 270, 40);
  d.until(() => s.phase === "end", () => d.to(s.cat.x + 60, s.cat.y - 40), 30, "to him");
  d.until(() => s.done, {}, 4);
}

/** Everything from hello to goodbye. */
export const WHOLE = {
  dexter(d) {
    const { at, BANKS } = crossing;
    d.wait(1);
    crossOne(d);
    d.walk(BANKS[1].x + 60);
    crossTwo(d);
    d.walk(BANKS[2].x + 60);
    d.walk(at(2, 10)); d.s.face = -1; d.lift("L2"); d.walk(edge(3)); d.place({ g: 3, a: 0, b: 7 });
    d.fetch("M2", BANKS[2].x + 10); d.walk(at(3, 7)); d.place({ g: 3, a: 7, b: 13 });
    d.fetch("M3", 1650); d.walk(at(3, 13)); d.place({ g: 3, a: 13, b: 20 });
    d.wait(4);
    d.walk(BANKS[3].x + 58);
    for (let i = 0; i < 30 && d.s.phase !== "end"; i++) d.step({ moveX: 1 });
  },
  ember(d) {
    d.until(() => d.s.phase === "play");
    for (const part of wayParts) part(d);
  },
  timbit(d) {
    d.until(() => d.s.phase === "play");
    skyPart(d); ridePart(d); facePart(d); stormPart(d);
  },
};
/** On the whale: up and down to the next doughnut. */
export function ridePart(d) {
  d.until(() => {
    const w = d.s.whale;
    const r = clouds.RINGS.find((q) => q.x > w.x);
    d.step({ moveY: r && Math.abs(r.y - w.y) > 14 ? Math.sign(r.y - w.y) : 0 });
    return d.s.part !== 4;
  });
}
export const HANDS = { dexter: crossingHands, ember: wayHands, timbit: cloudsHands };
/** The same presses, as they'd come from a controller. */
export const asPad = (id, i) => (id === "dexter"
  ? { moveX: i.moveX, moveY: i.up ? -1 : i.down ? 1 : 0, yowlPressed: i.act, dashPressed: i.undo }
  : { moveX: i.moveX, moveY: i.call ? 1 : i.moveY || 0, jumpPressed: Boolean(i.jump), confirmPressed: Boolean(i.jump), jumpHeld: Boolean(i.jumpHeld), dashPressed: Boolean(i.dash), yowlPressed: Boolean(i.act) });

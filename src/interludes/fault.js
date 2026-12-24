/**
 * "Not My Fault". Smudge's version of events, kept in Extras once the story is over.
 * Four spots along the dock, six things to leave on them, and four people coming the other way.
 * There is no losing. Each thing gets whoever reaches it first and hasn't been got yet.
 */
export const THINGS = [
  { id: "banana", name: "A banana skin", high: false },
  { id: "plank", name: "A plank", high: false },
  { id: "bucket", name: "A bucket of water", high: true },
  { id: "leaves", name: "Some leaves", high: false },
  { id: "string", name: "Two bushes and some string", high: false },
  { id: "hive", name: "A party", high: true },
];
export const SPOTS = [170, 280, 390, 500];
export const WHO = 4;
const WALK = 62;
const GAP = 62;
export const WHALE_UP = 1.7;
export const WHALE_DOWN = 3.7;
const DOWN = { banana: 1.5, plank: 1.3, bucket: 1.2, leaves: 1.4, string: 1.5, hive: 1.2 };
/** Three tidy sets of four, so the first go is never an empty dock. */
export const pairs = THINGS.length * WHO;

export function createFault() {
  return { phase: "set", t: 0, phaseT: 0, spot: 0, pick: 0, laid: SPOTS.map(() => null), sprung: SPOTS.map(() => 0), people: [], got: [], goes: 0, events: [{ type: "begin" }], said: [], done: false };
}
const laidAll = (s) => s.laid.every((n) => n !== null);
const freeThing = (s, from, way) => {
  let n = from;
  for (let i = 0; i < THINGS.length; i++) {
    n = (n + way + THINGS.length) % THINGS.length;
    if (!s.laid.includes(n)) return n;
  }
  return from;
};
const go = (s, phase) => Object.assign(s, { phase, phaseT: 0 });
const again = (s) => Object.assign(s, { phase: "set", phaseT: 0, spot: 0, pick: 0, laid: SPOTS.map(() => null), sprung: SPOTS.map(() => 0), people: [], got: [], said: [], finale: false });

export function stepFault(s, input, dt) {
  s.events = s.t === 0 ? s.events : [];
  s.t += dt;
  s.phaseT += dt;
  if (s.phase === "set") {
    if (input.tap) {
      const near = SPOTS.findIndex((x) => Math.abs(x - input.tap.x) < 50);
      if (near >= 0) {
        if (near === s.spot || s.laid[near] !== null) input = { ...input, act: true };
        s.spot = near;
      } else if (laidAll(s)) input = { ...input, act: true, send: true };
    }
    if (input.side) {
      s.spot = Math.max(0, Math.min(SPOTS.length - 1, s.spot + input.side));
      s.events.push({ type: "move" });
    }
    if (input.other && s.laid[s.spot] === null) {
      s.pick = freeThing(s, s.pick, input.other);
      s.events.push({ type: "move" });
    }
    if (input.act && laidAll(s)) {
      s.people = Array.from({ length: WHO }, (_, i) => ({ who: i, x: -40 - i * GAP, state: "walk", t: 0, got: null, wait: 0 }));
      go(s, "walk");
      s.events.push({ type: "coming" });
    } else if (input.act) {
      if (s.laid[s.spot] === null) {
        s.laid[s.spot] = s.pick;
        s.events.push({ type: "put", x: SPOTS[s.spot], thing: THINGS[s.pick].id });
        const next = s.laid.indexOf(null);
        if (next >= 0) s.spot = next;
        else s.events.push({ type: "ready" });
        s.pick = freeThing(s, s.pick, 1);
      }
    } else if (input.undo && s.laid.some((n) => n !== null)) {
      if (s.laid[s.spot] === null) s.spot = s.laid.findLastIndex((n) => n !== null);
      s.pick = s.laid[s.spot];
      s.laid[s.spot] = null;
      s.events.push({ type: "back" });
    }
    return;
  }
  if (s.phase === "walk") {
    s.sprung = s.sprung.map((t) => (t ? t + dt : 0));
    for (const [i, p] of s.people.entries()) {
      p.t += dt;
      if (p.state === "got") {
        if (p.t < DOWN[THINGS[p.got].id]) continue;
        p.state = "walk";
        p.t = 0;
        s.events.push({ type: "up", who: p.who, x: p.x });
      }
      // Nobody walks through anybody. They wait, and look.
      const ahead = s.people.some((q, j) => j !== i && q.state === "got" && q.x > p.x && q.x - p.x < 44);
      p.looking = ahead;
      // Whoever has had theirs hangs about to watch the next one. This is a mistake.
      const spot = [550, 440, 335, 230][i];
      if (!s.finale && p.got !== null && p.x >= spot) {
        p.looking = true;
        continue;
      }
      if (ahead) continue;
      const before = p.x;
      p.x += WALK * dt;
      if (p.got !== null) continue;
      const at = SPOTS.findIndex((x, n) => !s.sprung[n] && before < x && p.x >= x);
      if (at < 0) continue;
      s.sprung[at] = dt;
      Object.assign(p, { state: "got", t: 0, got: s.laid[at], x: SPOTS[at] });
      const thing = THINGS[p.got].id;
      s.got.push(`fault_${thing}_${p.who}`);
      s.events.push({ type: "got", thing, who: p.who, x: p.x });
    }
    if (!s.finale && s.people.every((p) => p.got !== null && p.state === "walk")) {
      // And then, once everybody has had theirs, everything goes off again. All of it. And then the whale.
      s.finale = true;
      s.sprung = s.sprung.map(() => dt);
      for (const p of s.people) Object.assign(p, { state: "got", t: 0 });
      go(s, "all");
      s.events.push({ type: "all" });
      return;
    }
    if (s.people.every((p) => p.x > 700)) {
      s.goes += 1;
      go(s, "after");
      s.events.push({ type: "after", got: [...s.got] });
    }
    return;
  }
  if (s.phase === "all") {
    s.sprung = s.sprung.map((t) => t + dt);
    for (const p of s.people) p.t += dt;
    const was = s.phaseT - dt;
    if (was < WHALE_UP && s.phaseT >= WHALE_UP) s.events.push({ type: "whale" });
    if (was < WHALE_DOWN && s.phaseT >= WHALE_DOWN) {
      for (const p of s.people) p.wet = true;
      s.events.push({ type: "soaked" });
    }
    if (s.phaseT > WHALE_DOWN + 2) {
      for (const p of s.people) Object.assign(p, { state: "walk", t: 0 });
      go(s, "walk");
    }
    return;
  }
  if (s.phase === "after" && s.phaseT > 1) {
    if (input.act) again(s);
    if (input.undo) s.done = true;
  }
}

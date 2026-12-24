/**
 * The three Meanwhile parts. Each has a file of rules, a file of drawing, and a place in the story.
 * They aren't levels: they aren't in the list, they have no number, and nothing counts in them.
 */
import * as crossing from "./crossing.js";
import * as crossingView from "./crossing_view.js";
import * as way from "./wayfinder.js";
import * as wayView from "./way_view.js";
import * as clouds from "./clouds.js";
import * as cloudsView from "./clouds_view.js";
import * as fault from "./fault.js";
import * as faultView from "./fault_view.js";
import { drawCard, CARD_FOR } from "./card.js";
import { ASKS, SPEAKER, WORDS } from "./words.js";
export { emptyInterlude, MEANWHILE_IDS, normalizeInterlude } from "./saved.js";

const down = (m, pad) => {
  // One press of a stick or a key, however long it is held.
  const y = pad.moveY > 0.6 ? 1 : pad.moveY < -0.6 ? -1 : 0;
  const fresh = y !== m.lastY ? y : 0;
  m.lastY = y;
  return fresh;
};
/** Jump or Confirm will do as well. But Up is also a jump key, and pointing up isn't pressing anything. */
const pressed = (pad) => pad.confirmPressed || (pad.jumpPressed && pad.moveY > -0.4);

/** A finger on Dexter says the same thing as Down. */
function pokedHim(m) {
  if (!m.tap) return false;
  const { tap, view: { cam }, s: { d } } = m;
  return Math.abs(tap.x + cam.x - d.x) < 46 && Math.abs(tap.y + cam.y - (d.y - 36)) < 60;
}

export const INTERLUDES = {
  dexter: {
    id: "dexter", who: "Dexter", name: "The Crossing", after: "river", pictures: 2, tune: "river", bed: "river",
    rules: crossing, view: crossingView, make: crossing.createCrossing, step: crossing.stepCrossing, keep: crossing.keepCrossing,
    input: (m, pad) => {
      const y = down(m, pad);
      const tap = m.tap;
      m.tap = null;
      return { moveX: pad.moveX, act: pad.yowlPressed || pressed(pad), undo: pad.dashPressed, up: y < 0, down: y > 0, tap: tap && crossingView.worldPoint(m.view, tap.x, tap.y) };
    },
    keepOn: ["place", "weak", "undo", "lift", "down", "emberover"],
    again: ["Start This Crossing Again", (m) => crossing.startAgain(m.s)], past: ["Let Them Build It Without Me", (m) => crossing.goPast(m.s)],
    where: (s) => (s.ember.bank >= 3 ? "Across" : `Crossing ${crossing.crossingNow(s)} of 3`),
  },
  ember: {
    id: "ember", who: "Ember", name: "The Way Through", after: "trees", pictures: 3, tune: "trestle", bed: "forest",
    rules: way, view: wayView, make: way.createWay, step: way.stepWay, keep: way.keepWay,
    input: (m, pad) => ({ moveX: pad.moveX, jump: pad.jumpPressed, jumpHeld: pad.jumpHeld, dash: pad.dashPressed, act: pad.yowlPressed, call: down(m, pad) > 0 || pokedHim(m) }),
    keepOn: ["lantern"],
    again: ["Back to the Last Lantern", (m) => way.toRoom(m.s, m.s.room)], past: ["Go Past This Bit", (m) => way.goPastRoom(m.s)],
    where: (s) => way.ROOMS[s.room].name,
  },
  timbit: {
    id: "timbit", who: "Timbit", name: "A Few Minutes Earlier", after: "gust", pictures: 5, tune: "bay", bed: "wind",
    rules: clouds, view: cloudsView, make: clouds.createClouds, step: clouds.stepClouds, keep: clouds.keepClouds,
    input: (m, pad) => ({ moveX: pad.moveX, moveY: pad.moveY, dash: pad.dashPressed, act: pad.yowlPressed, jump: pressed(pad), jumpHeld: pad.jumpHeld && Math.abs(pad.moveY) < 0.2 }),
    keepOn: ["lantern", "tickle", "sneezed"],
    again: ["Back to the Last Lantern", (m) => clouds.toLantern(m.s, m.s.lantern)], past: ["Go Past This Bit", (m) => clouds.goPastPart(m.s)],
    where: (s) => ["", "Above the clouds", "Somebody large", "The storm", "Somebody larger"][s.part],
  },
};

/** Smudge's version of events. Not in the story, so not in the list above: only Extras knows about it. */
export const BONUS = {
  id: "fault", who: "Smudge's version", name: "Not My Fault", pictures: 7, tune: "office", bed: "harbour",
  rules: fault, view: faultView, make: fault.createFault, step: fault.stepFault, keep: () => null,
  input: (m, pad) => {
    const y = down(m, pad);
    const x = pad.moveX > 0.5 ? 1 : pad.moveX < -0.5 ? -1 : 0;
    const side = x !== (m.lastX ?? 0) ? x : 0;
    m.lastX = x;
    const tap = m.tap;
    m.tap = null;
    return { side, other: y, act: pad.yowlPressed || pressed(pad), undo: pad.dashPressed, tap };
  },
  keepOn: [],
  again: ["Clear the Dock", (m) => Object.assign(m.s, fault.createFault())], past: null,
  where: () => "Smudge's version of events",
};
const lookUp = (which) => (which === "fault" ? BONUS : INTERLUDES[which]);
export const partOf = lookUp;

/** Which one follows which level. Timbit's comes in the middle of one, so it is not here. */
export const MEANWHILE_AFTER = { river: "dexter", trees: "ember" };

/** A go at one of them. `practice` means nothing is written down. */
export function createMeanwhile(id, saved = null, practice = false) {
  const def = lookUp(id);
  const m = { id, def, practice, s: def.make(saved), view: def.view.createView(), lines: [], lineT: 0, talking: false, asked: {}, lastY: 1, tap: null, closing: 0, waiting: false, over: false, t: 0 };
  // Everything he has heard before stays said, but a new visit starts with the introductions.
  m.resumed = Boolean(saved);
  m.card = saved || id === "fault" ? 0 : CARD_FOR;
  return m;
}

export function sayLines(m, lines, first = false) {
  if (!lines) return;
  // Said late is worse than not said. The introductions are the only thing worth waiting for.
  const by = lines === WORDS[m.id]?.begin || first ? Infinity : m.t + 5;
  m.lines.push(...lines.map((l) => ({ l, by })));
  if (first) m.lineT = 0;
}
const longEnough = (text) => 1.5 + text.length * 0.052;

/** io: { audio, rumble, say(cue or null), ask(text, seconds), keep() }. True when it is all over. */
export function stepMeanwhile(m, pad, dt, io) {
  const { def, s } = m;
  if (m.card > 0) {
    // The place, for a moment, before anybody is in it. A press will do.
    m.card = m.tap || pad.confirmPressed || pad.jumpPressed || pad.yowlPressed ? Math.min(m.card, 0.4) : m.card;
    m.tap = null;
    m.card -= dt;
    if (m.card > 0) return false;
  }
  m.t += dt;
  const input = def.input(m, pad);
  if (m.waiting) {
    // The last picture stays until it's turned, like every other one.
    m.over ||= pad.confirmPressed || pad.jumpPressed || pad.yowlPressed || Boolean(m.tap);
    m.tap = null;
  } else m.tap = null;
  def.step(s, m.over || m.waiting ? { ...input, moveX: 0, moveY: 0, act: false, jump: false, dash: false, undo: false, call: false, up: false, down: false, tap: null } : input, dt);
  listen(m, io);
  def.view.stepView(m.view, s, dt, io);
  if (s.events.some((e) => def.keepOn.includes(e.type))) io.keep();

  m.lineT -= dt;
  if (m.lineT <= 0) {
    while (m.lines.length && m.lines[0].by < m.t) m.lines.shift();
    const next = m.lines[0]?.l;
    if (next) {
      m.lines.shift();
      // The rest of a conversation that has started gets finished.
      if (m.lines.length && m.lines[0].by !== Infinity) m.lines[0].by = Math.max(m.lines[0].by, m.t + 6);
      const [who, speaker] = SPEAKER[next[0]];
      io.say({ who, speaker, line: next[1] });
      m.lineT = longEnough(next[1]);
      m.talking = true;
    } else if (m.talking) {
      io.say(null);
      m.talking = false;
    }
  }
  if (m.over) {
    m.closing = Math.min(1, m.closing + dt / 0.6);
    return m.closing >= 1;
  }
  if (id(m) === "fault") {
    if (s.events.some((e) => e.type === "after")) m.view.seen = io.count?.(s.events.find((e) => e.type === "after").got) ?? new Set(s.got).size;
    if (s.done) m.over = true;
    return false;
  }
  if (id(m) === "timbit") return s.done;
  if (id(m) === "dexter") m.waiting = s.phase === "end" && s.phaseT > 8.2 && !m.lines.length && m.lineT <= 0;
  else if (s.phase === "end" && s.phaseT > 1.5) m.over = true; // they've run off after him; nothing to turn
  return false;
}
const id = (m) => m.id;

/** Turns what happened into what gets said, once each, and what to press the first time it matters. */
function listen(m, io) {
  const { s } = m;
  const words = WORDS[m.id] || {};
  const asks = ASKS[m.id];
  const ask = (key, seconds = 5) => {
    if (m.asked[key]) return;
    m.asked[key] = true;
    io.ask(asks[key], seconds);
  };
  const fresh = (key) => {
    if (s.said.includes(key)) return;
    s.said.push(key);
    sayLines(m, words[key]);
  };
  // What it is all for comes first, and then which button.
  if (m.askNext && m.t > m.askNext[0]) {
    ask(m.askNext[1], 9);
    m.askNext = null;
  }
  for (const e of s.events) {
    if (e.type === "begin") {
      if (!m.resumed) sayLines(m, words.begin);
      if (m.id === "dexter") ask("walk", 7);
      if (m.id === "ember") {
        ask("together", 4.6);
        m.askNext = [4.8, s.lesson < 2 ? "lesson" : "call"];
      }
      if (m.id === "timbit") ask("fly", 6);
      if (m.id === "fault") ask("set", 9);
    }
    if (m.id === "fault") {
      if (e.type === "ready") ask("send", 5);
      if (e.type === "after") ask("again", 6);
      continue;
    }
    if (m.id === "dexter") {
      if (e.type === "remark") sayLines(m, words[e.key]);
      else if (e.type === "alone") sayLines(m, words.alone, true);
      else if (e.type === "hint") sayLines(m, [words.hints[e.g][Math.min(2, e.n)]], true);
      else if (e.type === "emberover" && e.bank < 3) fresh(`over${e.bank}`);
      else if (e.type === "over") sayLines(m, words.end, true);
      else if (e.type === "lift") ask("place", 7);
      else if (["weak", "short", "wash"].includes(e.type)) ask("undo", 5);
      if (e.type === "emberover" && e.bank === 2) fresh("third");
    } else if (m.id === "ember") {
      if (e.type === "lesson") {
        // Whatever was being said can wait: this is the one thing worth knowing.
        m.askNext = null;
        sayLines(m, words[`lesson${e.step}`], true);
        ask(e.step === 1 ? "lesson2" : "act", 7);
      }
      if (e.type === "say") {
        if (e.key === "rush") m.lines.length = 0; // nobody finishes a sentence
        sayLines(m, words[e.key], e.key === "rush");
        if (e.key === "need:saw") ask("call", 7);
      } else if (e.type === "lantern") {
        if (e.room === 7) {
          fresh("hill");
          ask("hill", 8);
        }
        if (e.room === 9) fresh("print");
      } else if (e.type === "view" || e.type === "off") m.lines.length = 0, sayLines(m, words[e.type], true);
    } else if (e.type === "say") {
      if (e.key.startsWith("thing:")) ask(e.key.slice(6), 4);
      if (e.key === "face") ask("face", 7);
      if (e.key === "whale" || e.key === "sneeze") ask(e.key, 6);
      if (e.key === "storm") ask("storm");
    }
  }
  if (m.id === "timbit" && s.part === 1 && s.geese.some((g) => Math.hypot(g.x - s.p.x, g.y - s.p.y) < 130)) ask("hook", 4);
  if (m.id === "dexter" && s.phase === "end" && m.view.raft >= 1 && !m.asked.raft && !m.lines.length) {
    m.asked.raft = true;
    sayLines(m, words.raft);
    m.s.phaseT = Math.min(m.s.phaseT, 6.5);
  }
}
export function drawMeanwhile(ctx, bundle, m, calm) {
  if (m.card > 0) return drawCard(ctx, m.id, CARD_FOR - m.card, calm);
  m.def.view.drawView(ctx, bundle, m.view, m.s, { calm, closing: m.closing });
}

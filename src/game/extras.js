/**
 * People you might miss. Two friends making the same trip, never in the same place at the same time
 * until the end of the pier; and a number of large hairy gentlemen who would rather you said nothing.
 * The two friends always have something nice to say to him. Nobody is solid, and everybody has both feet on something.
 */
import { contactShadow } from "./companions.js";
import { drawSheet, loopCell } from "./sheets.js";
import { readingTime } from "../ui/reading.js";

/**
 * Where: [who, x, what they do, where the floor is if not the lowest, how far they may wander].
 * stroll: up and down, stops to look. sit: a snack, offered. nap: until he comes by. wave: says hello.
 * look: a hand over the eyes. shy: "you saw nothing". slip: gone, before anybody can say so.
 */
export const EXTRAS = {
  duncan1: [["andrew_1", 1400, "stroll", 304, 210]],
  duncan2: [["bigfoot_tourist", 1300, "wave"]],
  duncan4: [["bigfoot_skater", 780, "sit"], ["bryan_1", 1690, "look"]], // by the bus stop, looking up the road for it
  duncan5: [["bigfoot_catfan", 4510, "wave"]],
  river1: [["bryan_1", 1006, "look"]],
  river2: [["bigfoot_rainy", 1904, "wave"], ["andrew_2", 4480, "wave"]],
  duncan6: [["bigfoot_chef", 960, "sit"]],
  river3: [["bigfoot_pajama", 700, "nap"]],
  river4: [["bigfoot_plain_2", 5227, "shy"], ["bryan_2", 8350, "wave"], ["bigfoot_plain_1", 9050, "slip", 304, 130]],
  river5: [["bigfoot_ranger", 1470, "wave"]],
  trees1: [["bigfoot_plain_3", 760, "slip", 1024, 170], ["bigfoot_gardener", 1150, "shy"]],
  trees2: [["bigfoot_lumberjack", 2560, "sit"]],
  trees4: [["bigfoot_plain_4", 3890, "shy", 880]],
  trestle1: [["bigfoot_plain_5", 3500, "slip", 304, 110], ["andrew_2", 3810, "wave", 192]],
  trestle2: [["bryan_2", 2200, "stroll", 304, 180]],
  trestle3: [["bigfoot_plain_6", 3340, "sit", 304]],
  trestle4: [["andrew_1", 4300, "look", 192]],
  trestle5: [["bryan_3", 300, "wave"]],
  owl1: [["bigfoot_plain_7", 6460, "slip", 304, 170]],
  owl2: [["bigfoot_yeti", 7000, "wave"]],
  bay: [["andrew_3", 600, "stroll", 304, 110], ["bigfoot_gardener", 1895, "wave"], ["bryan_1", 2430, "sit"]],
};
export const NEAR = 120;

/** Some of the plain ones were painted a picture early. */
const early = (who) => /plain_[367]$/.test(who);
const big = (who) => who.startsWith("bigfoot");
const wave = (who) => (big(who) ? (early(who) ? [28, 29] : [29, 30]) : who === "andrew_1" ? [27, 27] : who.endsWith("_2") ? [27, 28] : who.endsWith("_3") ? [39, 36] : [27, 27]);
const hush = (who) => (early(who) ? 26 : 27);
const steps = (who) => (big(who) || who === "andrew_3" ? 8 : who === "bryan_3" ? 5 : 4);

const holds = (p) => !p.kind && !p.push && !p.glide && !p.hidden && !p.brittle && !p.wall && !p.requiresReveal && !p.spring;
/** What is under them: the floor named, or the lowest there is. */
export function floorAt(level, x, y) {
  const under = level.platforms.filter((p) => holds(p) && x >= p.x + 6 && x <= p.x + p.w - 6 && (y === undefined || Math.abs(p.y - y) < 3));
  return under.length ? under.reduce((a, b) => (b.y > a.y ? b : a)) : null;
}

/* ---------- What the two of them say to him ---------- */
/** Something only one of them says, in one place, the first time. */
const FIRST = { trestle5: "Watch out for owls." };
export const ADORING = [
  "Oh, I love Smudge.", "So good to see you, Smudge!", "Smudge, you're the best.", "Everybody loves you, Smudge.", "I adore you. You're my best friend.",
  "There he is! There's my guy!", "Look at that face. Look at it!", "You're doing amazing, Smudge.", "Best cat in the whole valley.", "I'd follow you anywhere, Smudge.",
  "Did you get even more handsome?", "Hi, buddy! Hi! Hi!", "You make every day better, you know that?", "I told everybody I know you.", "Those eyes. Every time.",
  "Smudge! You made my whole week.", "I saved you a snack. I ate it. I'm sorry. I love you.", "Nobody does it like you, Smudge.", "You're a legend. I mean it.", "Proud of you, little man.",
  "Go get 'em, Smudge!", "I knew it was you. I'd know that tail anywhere.", "Is it possible to love a cat this much? Yes.", "You're my favourite. Don't tell the others.", "Take care of yourself out there, okay?",
  "My heart. My actual heart.", "Smudge! Over here! It's me!", "You're even fluffier in person.", "I'd give you the whole ocean if you wanted it.", "Everything's better when you turn up.",
];
/** One he hasn't heard; when he has heard them all, any but the last dozen. */
export function nextLine(left = {}, recent = [], random = Math.random) {
  const all = ADORING.map((_, i) => i);
  const fresh = all.filter((i) => !left[`said:love:${i}`] && !recent.includes(i));
  const from = fresh.length ? fresh : all.filter((i) => !recent.includes(i));
  return from[Math.floor(random() * from.length)];
}
const recent = [];
function speakTo(state, e, say, left, keep) {
  const first = FIRST[state.level.key];
  let line = first;
  if (!first || e.spoke) {
    const i = nextLine(left, recent);
    recent.push(i);
    if (recent.length > 12) recent.shift();
    keep?.(`said:love:${i}`);
    line = ADORING[i];
  }
  e.spoke = true;
  e.quiet = 7;
  state.companionCueTimer = readingTime(line, 3);
  say({ who: "local", speaker: e.who.startsWith("andrew") ? "Andrew" : "Bryan", line: `"${line}"` });
}

export function createExtras(level) {
  const list = [];
  for (const [who, x, does, y, room = 0] of EXTRAS[level.key] || []) {
    const floor = floorAt(level, x, y);
    if (floor) list.push({ who, does, x, y: floor.y, home: x, room, face: 1, near: 0, seed: (x % 97) * 0.13, gone: 0, going: false });
  }
  return list;
}

export function stepExtras(state, dt, say, { left, keep } = {}) {
  const list = (state.extras ??= createExtras(state.level));
  const p = state.player;
  const mid = p.x + p.w / 2;
  for (const e of list) {
    const d = mid - e.x;
    const close = Math.abs(d) < NEAR && Math.abs(p.y + p.h - e.y) < 110;
    e.near = close ? e.near + dt : 0;
    if (e.near) e.face = d < 0 ? -1 : 1;
    e.quiet = Math.max(0, (e.quiet || 0) - dt);
    if (!close) e.told = false;
    else if (say && !big(e.who) && !e.told && !e.quiet && !(state.companionCueTimer > 0) && !state.leaving) {
      e.told = true;
      speakTo(state, e, say, left, keep);
    }
    if (e.near && !e.met) e.met = state.elapsed + 0.001;
    if (e.does === "slip" && e.met && state.elapsed - e.met > 0.7) {
      // Away from him if there is room that way, and he is gone before the end of the floor.
      e.dir ??= 1;
      e.face = e.dir;
      e.going = true;
      e.gone = Math.min(1, Math.max(0, (e.x - e.home) / e.room));
      if (e.gone < 1) e.x += e.dir * 62 * dt;
    } else if (e.does === "stroll" && !e.near) {
      e.walk = (e.walk ?? 0) + dt * 34;
      const u = e.walk % (e.room * 2);
      e.face = u < e.room ? 1 : -1;
      e.x = e.home + (u < e.room ? u : e.room * 2 - u);
      e.going = true;
    } else e.going = false;
  }
}

/** Which picture, from what they are doing and how long he has been standing there. */
export function poseOf(e, t) {
  const { who, does, near } = e;
  const u = t + e.seed;
  if (e.going) return loopCell(0, steps(who), big(who) ? 7 : 6, t);
  const [a, b] = wave(who);
  const hello = near % 2.6 < 1.7 ? (Math.floor(near * 4) % 2 ? a : b) : who.endsWith("_3") && !big(who) ? 32 : 16;
  if (near && near < 0.45) return does === "sit" || (does === "nap" && !big(who)) ? 43 : big(who) || who.endsWith("_1") ? 24 + (who === "bigfoot_plain_2" || who === "bigfoot_plain_4" || who === "bigfoot_plain_5" ? 1 : 0) : hello;
  if (does === "sit") return near ? (near % 5 < 3.6 ? (big(who) || who.endsWith("_3") ? 46 : 44) : 45) : [40, 40, 41, 42, 42, 43, 44, 44, 41][Math.floor(u * 0.9) % 9];
  if (does === "nap") return near ? hello : 47;
  if (does === "shy" || does === "slip") return near ? hush(who) : u % 7 > 5.6 ? 23 : 33;
  if (does === "look" && !near) return u % 8 < 5 ? 31 : 16;
  if (near) return hello;
  if (who.endsWith("_3") && !big(who)) return 32;
  return u % 5 > 4.8 ? 20 : big(who) && u % 11 > 9 ? 22 : 16;
}

export function drawExtras(ctx, state, cam, t, vw, vh) {
  for (const e of state.extras || []) {
    const x = e.x - cam.x;
    const y = e.y - cam.y;
    if (x < -60 || x > vw + 60 || y < -10 || y > vh + 100 || e.gone >= 1) continue;
    const alpha = e.gone > 0.55 ? 1 - (e.gone - 0.55) / 0.45 : undefined;
    if (alpha === undefined) contactShadow(ctx, x, y, big(e.who) ? 40 : 26);
    drawSheet(ctx, `ss_${e.who}`, poseOf(e, t), x, y + 1, { flip: e.face < 0 && e.who !== "bigfoot_catfan", alpha });
  }
}

/* ---------- The end of the pier ---------- */
/** They see each other as he comes by, and that is that. */
export const MEET = { from: 6930, andrew: 7060, bryan: 7430, a: 7262, b: 7316 };
/** Behind the crowd, being taller. */
const TALL_ONES = [["tourist", 7487], ["yeti", 7530], ["catfan", 7572], ["skater", 7617], ["ranger", 7659]];
const ALONG = [["lumberjack", 4900], ["pajama", 5760], ["rainy", 5990], ["gardener", 6200], ["plain_7", 6890]];
const PARTY = [["ss_party", 1, 5480], ["ss_party", 8, 6330], ["ss_party", 1, 6980]];

export function stepMeeting(state, dt) {
  if (state.level.key !== "bay") return;
  const mid = state.player.x + state.player.w / 2;
  const m = (state.meeting ??= { t: undefined, a: MEET.andrew, b: MEET.bryan });
  if (m.t === undefined) {
    if (mid < MEET.from) return;
    m.t = 0;
  }
  m.t += dt;
  if (m.t < 0.9) return;
  m.a = Math.min(MEET.a, m.a + 170 * dt);
  m.b = Math.max(MEET.b, m.b - 170 * dt);
}

const glad = (seed, t) => Math.abs(Math.sin(t * 6 + seed)) * 7;

function friends(ctx, state, cam, y, t, calm) {
  const m = state.meeting;
  const a = m?.a ?? MEET.andrew, b = m?.b ?? MEET.bryan;
  const since = m?.t ?? -1;
  const together = a >= MEET.a && b <= MEET.b;
  let pa = 31, pb = 31, up = 0;
  let sa = "ss_andrew_1", sb = "ss_bryan_1";
  if (since >= 0 && since < 0.9) (pa = 24), (pb = 24);
  else if (since >= 0 && !together) (pa = a < MEET.a ? loopCell(4, 4, 11, t) : 27), (pb = b > MEET.b ? loopCell(4, 4, 11, t) : 27);
  else if (together) {
    sa = "ss_andrew_3";
    sb = "ss_bryan_3";
    const u = since % 9;
    [pa, pb] = u < 5 ? [Math.floor(t * 4) % 2 ? 18 : 19, Math.floor(t * 4 + 0.5) % 2 ? 18 : 19] : u < 7 ? [21, 21] : [20, 20];
    up = calm || u >= 5 ? 0 : 1;
  }
  for (const [sheet, x, cell, seed, flip] of [[sa, a, pa, 0, false], [sb, b, pb, 1.2, since >= 0]]) {
    contactShadow(ctx, x - cam.x, y, 26);
    drawSheet(ctx, sheet, cell, x - cam.x, y - up * glad(seed, t), { flip: flip && cell !== 20 });
  }
}

/** The tall ones, and the two of them. Goes in behind everybody else on the pier. */
export function drawPierExtras(ctx, state, cam, y, t, vw, happy) {
  const calm = state.settings?.reducedMotion;
  const see = (x) => x - cam.x > -70 && x - cam.x < vw + 70;
  for (const [id, cell, x] of PARTY) if (see(x)) drawSheet(ctx, id, cell, x - cam.x, y, {});
  for (const [who, x] of [...ALONG, ...TALL_ONES]) {
    if (!see(x)) continue;
    const [a, b] = wave(`bigfoot_${who}`);
    const near = Math.abs(state.player.x - x) < 200;
    contactShadow(ctx, x - cam.x, y, 38);
    drawSheet(ctx, `ss_bigfoot_${who}`, happy || near ? (Math.floor(t * 4 + x) % 2 ? a : b) : (t + x) % 6 > 5 ? 22 : 16, x - cam.x, y - (happy && !calm ? glad(x, t) : 0), {});
  }
  friends(ctx, state, cam, y, t, calm);
  const here = happy || state.meeting?.t > 0;
  fans(ctx, state, cam, PIER_FANS, y, t, vw, here);
  party(ctx, state, cam, PIER_PARTY, y, t, vw, here);
}

/** These go in last, so that nobody stands in front of them. */
export function drawPierFans(ctx, state, cam, y, t, vw) {
  fans(ctx, state, cam, FRONT_FANS, y, t, vw, state.meeting?.t > 0);
}

/* ---------- The whole river turns out ---------- */
/** They have all been waiting years for somebody to get past that otter. [sheet, first, how many, x, how high it hops] */
export const RIVER_PARTY = [
  ["ss_shore_animals", 0, 5, 5010, 0], ["ss_duckling", 4, 3, 5046, 5], ["ss_duckling", 9, 1, 5068, 8], ["ss_shore_animals", 12, 5, 5104, 4], ["ss_small_animals", 8, 6, 5130, 7],
  ["ss_small_animals", 16, 2, 5150, 3], ["ss_shore_animals", 13, 4, 5184, 5], ["ss_duckling", 11, 1, 5216, 8], ["ss_shore_animals", 1, 4, 5262, 0], ["ss_small_animals", 10, 4, 5296, 8],
  ["ss_duckling", 14, 2, 5320, 6], ["ss_shore_animals", 12, 5, 5350, 4], ["ss_small_animals", 16, 2, 5378, 3], ["ss_shore_animals", 0, 5, 5416, 0],
];
const THINGS = [["ss_party", 0, 5232], ["ss_party", 8, 5090], ["ss_party", 16, 5378]];

/** They came all this way for him, down the river and round by the sea. */
const PIER_PARTY = [["ss_shore_animals", 13, 4, 6992, 5], ["ss_duckling", 4, 3, 7022, 5], ["ss_duckling", 9, 1, 7040, 8], ["ss_small_animals", 16, 2, 7160, 3]];

function party(ctx, state, cam, list, y, t, vw, here) {
  const calm = state.settings?.reducedMotion;
  list.forEach(([id, from, n, x, hop], i) => {
    const sx = x - cam.x;
    if (sx < -40 || sx > vw + 40) return;
    const up = here && !calm ? Math.abs(Math.sin(t * 6.5 + i * 1.1)) * hop : 0;
    contactShadow(ctx, sx, y, id === "ss_small_animals" ? 12 : id === "ss_duckling" ? 14 : 28);
    drawSheet(ctx, id, here && !calm ? loopCell(from, n, 4 + (i % 3), t + i * 0.4) : from, sx, y - up, { flip: state.player.x < x });
  });
}

/* ---------- Two old friends of the family ---------- */
/** What each one does about it, over and over: [pictures, how many a second, how high the hop]. */
const JOY = {
  wave: ["squirtle_1", [29, 30], 4, 0], cheer: ["squirtle_1", [11, 12], 3, 6], bubbles: ["squirtle_2", [20, 21, 22, 22, 16, 16], 3, 0], spin: ["squirtle_2", [34, 35, 36, 37, 35, 36, 37, 28, 16, 28], 7, 0],
  jump: ["squirtle_2", [28, 9, 10, 16], 5, 0], laugh: ["squirtle_3", [22, 31, 39, 31], 4, 5], point: ["squirtle_3", [35, 36, 35, 39], 4, 0], dance: ["squirtle_4", [24, 25, 26, 27], 4, 4], peace: ["squirtle_4", [28, 28, 29, 27], 2, 3],
  hello: ["totodile_1", [29, 30], 4, 0], leap: ["totodile_2", [28, 9, 10, 31], 5, 0], twirl: ["totodile_3", [27, 28, 29, 27, 28, 29, 39, 31, 39], 7, 0], jig: ["totodile_4", [24, 25, 26, 27, 28, 29], 4, 4],
};
/** They love that cat. [what they do, x] */
export const RIVER_FANS = [["wave", 4976], ["dance", 5028], ["bubbles", 5082], ["laugh", 5164], ["spin", 5202], ["cheer", 5242], ["jump", 5282], ["peace", 5334], ["point", 5396]];
export const PIER_FANS = [["wave", 7098], ["hello", 7140], ["bubbles", 7180]];
/** Right beside the two friends, and in front of everybody, for the whale. */
export const FRONT_FANS = [["dance", 7220], ["leap", 7362], ["cheer", 7404], ["twirl", 7446]];
export const joyOf = (what) => JOY[what];

function fans(ctx, state, cam, list, y, t, vw, here) {
  const calm = state.settings?.reducedMotion;
  list.forEach(([what, x], i) => {
    const sx = x - cam.x;
    if (sx < -50 || sx > vw + 50) return;
    const [who, cells, rate, hop] = JOY[what];
    // Until he gets here they stand and watch for him. After that there is no holding them.
    const cell = !here ? 0 : calm ? cells[0] : cells[Math.floor(t * rate + i * 0.7) % cells.length];
    contactShadow(ctx, sx, y, 24);
    drawSheet(ctx, `ss_${who}`, cell, sx, y - (here && !calm ? Math.abs(Math.sin(t * 6 + i * 1.3)) * hop : 0), { flip: state.player.x < x });
  });
}

/** All the way down the last stretch: they swim along with the raft, and every so often one can't contain itself. */
const SWIM = [[-250, 0], [-176, 0.9], [-108, 2.1], [150, 1.5], [214, 0.4], [284, 2.7]];
function swimmers(ctx, state, cam, t) {
  const raft = state.level.platforms.find((p) => p.id === "sail");
  if (!raft || !(raft.glide?.leg > 0) || raft.x > 4170) return;
  const calm = state.settings?.reducedMotion;
  const water = state.level.ground - cam.y + 8;
  SWIM.forEach(([off, seed], i) => {
    const wx = raft.x + raft.w / 2 + off + (calm ? 0 : Math.sin(t * 1.1 + seed * 3) * 22);
    if (wx < 1030 || wx > 4290) return;
    const u = calm ? 1 : ((t + seed * 1.7) % 4.2) / 1.1; // one leap each, every four seconds
    const up = u < 1 ? Math.sin(u * Math.PI) * 74 : 0;
    const [id, cell] = u < 1 ? (i % 2 ? ["ss_squirtle_2", u < 0.5 ? 9 : 10] : ["ss_squirtle_4", 24 + (Math.floor(t * 6) % 4)]) : ["ss_squirtle_3", [8, 9, 10, 9][Math.floor(t * 6 + i) % 4]];
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 4000, water + 2);
    ctx.clip();
    drawSheet(ctx, id, cell, wx - cam.x, water + 13 - up + (calm ? 0 : Math.sin(t * 3 + seed) * 2));
    ctx.restore();
    const wet = u < 0.12 || (u > 0.9 && u < 1.15);
    ctx.fillStyle = "#e6fbff";
    for (let k = 0; k < (wet ? 7 : 3); k++) ctx.fillRect(Math.round(wx - cam.x - 20 + k * (wet ? 6 : 5) - (wet ? 0 : 8)), Math.round(water - (wet ? 4 + ((k * 7) % 13) : 1)), wet ? 3 : 5, wet ? 3 : 2);
  });
}

export function drawRiverParty(ctx, state, cam, t, vw) {
  const { level, player } = state;
  if (level.key !== "river6") return;
  swimmers(ctx, state, cam, t);
  if (cam.x + vw < 4960) return;
  const y = level.ground - cam.y + 1;
  for (const [id, cell, x] of THINGS) drawSheet(ctx, id, cell, x - cam.x, y, {});
  fans(ctx, state, cam, RIVER_FANS, y, t, vw, player.x > 4780);
  party(ctx, state, cam, RIVER_PARTY, y, t, vw, player.x > 4780);
}

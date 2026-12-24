/**
 * Three small things in each place that have nothing to do with getting east. No arrow points at
 * them, but they glint now and then, and he looks round when he is near one.
 * `how`: "sit" keeps still on it, "yowl" shouts near it, "touch" can't leave it alone.
 */
import { box } from "./pieces.js";
import { named } from "./lettering.js";
import { drawSheet } from "./sheets.js";
import { sway } from "./sway.js";

const INK = "#1c1626";
const A = "ss_secrets_first";
const B = "ss_secrets_second";
const C = "ss_secrets_third";
/** Each has four pictures in its row: as you find it, and three steps of what happens. */
export const SECRETS = {
  office: [
    { id: "laptop", key: "office1", x: 1500, y: 136, how: "sit", sheet: A, row: 0, sound: "paper", clue: "A laptop, up high, still warm.", line: "kkkkkkkkkkkkjjjjjj;;;;;; REPLY ALL." },
    { id: "cooler", key: "office2", x: 1342, y: 304, how: "yowl", sheet: B, row: 0, sound: "splash", clue: "The water cooler might answer a yowl.", line: "There is a fish in the water cooler. It has been there longer than most of the staff." },
    { id: "copier", key: "office3", x: 2430, y: 784, how: "touch", sheet: C, row: 0, sound: "shutter", clue: "By the way out, something makes copies.", line: "Forty copies of one cat. Both sides." },
  ],
  downtown: [
    { id: "box", key: "duncan5", x: 1342, y: 208, how: "sit", sheet: A, row: 1, sound: "paper", front: true, clue: "There's a free box on a roof.", line: "Free box. At home he has a bed that cost ninety dollars." },
    { id: "meter", key: "duncan2", x: 1412, y: 304, how: "touch", sheet: B, row: 1, sound: "clink", clue: "A parking meter by the café looks sad.", line: "First time all day anybody's been nice to it." },
    { id: "mailbox", key: "duncan3", x: 1062, y: 1124, how: "yowl", sheet: C, row: 1, sound: "peep", clue: "Shout at the green box in the plaza.", line: "A pigeon. It lives there. It would like its post." },
  ],
  river: [
    { id: "duck", key: "river1", x: 1236, y: 306, how: "yowl", sheet: A, row: 2, sound: "peep", bob: true, clue: "A yellow duck near the first ride. Be loud.", line: "The duck will be taking this up with its manager. It is the manager." },
    { id: "frog", key: "river3", x: 984, y: 304, how: "sit", sheet: B, row: 2, sound: "squelch", clue: "Sit with the frog on the rail bed.", line: "That's not one frog. That's a choir." },
    { id: "bottle", key: "river4", x: 8300, y: 124, how: "touch", sheet: C, row: 2, sound: "spring", clue: "A bottle above the foam, on the boards.", line: "There was a letter in it. The letter became a boat. It had somewhere to be." },
  ],
  trees: [
    { id: "hole", key: "trees3", x: 170, y: 868, how: "yowl", sheet: A, row: 3, sound: "voice", lift: -26, clue: "Halfway down the hollow trunk, somebody's in.", line: "Somebody in the tree says: \"Occupied.\"" },
    { id: "mushroom", key: "trees2", x: 3214, y: 304, how: "sit", sheet: B, row: 3, sound: "hum", clue: "It's dry in the rain hollow. Sit a minute.", line: "It was only shy." },
    { id: "cone", key: "trees4", x: 1860, y: 832, how: "yowl", sheet: C, row: 3, sound: "creak", clue: "Knock loudly on the top pantry shelf.", line: "Somebody lives in there. The rent is seeds." },
  ],
  trestle: [
    { id: "button", key: "trestle1", x: 1612, y: 304, how: "touch", sheet: A, row: 4, sound: "uiPick", sign: true, front: true, clue: "There's a button. The sign says not to.", line: "It said not to. That was the whole reason." },
    { id: "lantern", key: "trestle3", x: 1950, y: 192, how: "sit", sheet: B, row: 4, sound: "hum", clue: "An old lantern on the second pier. Wait by it.", line: "Every moth on the bridge has been waiting for this." },
    { id: "spikes", key: "trestle2", x: 3600, y: 1024, how: "touch", sheet: C, row: 4, sound: "clang", clue: "Climb all the way down through the timbers.", line: "Safety first. Safety also last." },
  ],
  owl_finale: [
    { id: "book", key: "owl1", x: 780, y: 490, how: "sit", sheet: A, row: 5, sound: "paper", clue: "The owl left its book on the climb.", line: "\"How to Catch a Cat. Chapter One: Is It a Cat?\" Somebody has underlined a lot of it." },
    { id: "goat", key: "owl1", x: 960, y: 670, how: "yowl", sheet: C, row: 5, sound: "voice", clue: "Wake the goat on the way up.", line: "The goat is wearing one of their ties. It won't say how." },
    { id: "rocks", key: "owl2", x: 2870, y: 724, how: "sit", sheet: B, row: 5, sound: "thud", clue: "Past the scree, sit with some rocks.", line: "That's not a pile of rocks. It's been very patient about it." },
  ],
  epilogue: [
    { id: "smore", key: "bay", x: 5880, y: 208, how: "sit", sheet: A, row: 6, sound: "flourish", clue: "Somebody's toasting something along the pier.", line: "And that's how you get the name." },
    { id: "crab", key: "bay", x: 2420, y: 304, how: "touch", sheet: B, row: 6, sound: "shutter", clue: "There's a crab at the market with a camera.", line: "It says it does weddings." },
    { id: "trap", key: "bay", x: 3290, y: 304, how: "yowl", sheet: C, row: 6, sound: "peep", clue: "Shout into the crab trap by the paper boat.", line: "It wasn't a trap. It was a doughnut shop." },
  ],
};
/** The second time round they have all moved, and nothing says where to. */
const AGAIN = {
  laptop: ["office3", 1012, 480], cooler: ["office1", 3611, 208], copier: ["office3", 790, 784],
  box: ["duncan3", 3569, 1124], meter: ["duncan5", 1774, 432], mailbox: ["duncan3", 6927, 1124],
  duck: ["river3", 853, 224], frog: ["river4", 9020, 304], bottle: ["river4", 10880, 304],
  hole: ["trees2", 3249, 304], mushroom: ["trees1", 702, 208], cone: ["trees4", 4279, 160],
  button: ["trestle3", 3304, 192], lantern: ["trestle3", 3714, 192], spikes: ["trestle3", 4334, 304],
  book: ["owl1", 2352, 304], goat: ["owl1", 6114, 304], rocks: ["owl2", 4136, 724],
  smore: ["bay", 5434, 304], crab: ["bay", 1420, 304], trap: ["bay", 4560, 304],
};
export const ALL_SECRETS = Object.entries(SECRETS).flatMap(([levelId, list]) => list.map((s) => ({ ...s, levelId })));
/** What is hidden in a place on this journey, and where. */
export const secretsIn = (levelId, journey = 1) => (SECRETS[levelId] || []).map((s) => {
  if (journey < 2) return s;
  const [key, x, y] = AGAIN[s.id];
  return { ...s, id: `${s.id}_2`, key, x, y, lift: 0, clue: `It moved. ${key === s.key ? "Not far." : "A long way."}`, line: `It moved. ${s.line}` };
});
export const secretsFound = (levelId, collection, journey = 1) => secretsIn(levelId, journey).filter((s) => collection?.secrets?.includes(s.id));
export const secretMissed = (levelId, collection, journey = 1) => secretsIn(levelId, journey).find((s) => !collection?.secrets?.includes(s.id)) || null;
const STILL_FOR = 1.1;

const mine = (state) => (state.secrets ??= secretsIn(state.level.levelId, state.level.journey).filter((s) => s.key === state.level.key).map((s) => ({ ...s, wait: 0, found: false, t: 0, old: Boolean(state.saveRef?.progress?.collection?.secrets?.includes(s.id)) })));

/** The nearest one he hasn't found, for his eyes and for the camera. */
export function secretHint(state) {
  let best = null;
  for (const s of mine(state)) {
    const d = Math.hypot(s.x - state.player.x, s.y - state.player.y);
    if (!s.found && !s.old && (!best || d < best.d)) best = { x: s.x, y: s.y, d };
  }
  return best;
}

/** Returns the secret on the step it is found, and null on every other. */
export function stepSecret(state, input, dt) {
  const { player } = state;
  let news = null;
  for (const s of mine(state)) {
    if (s.found) {
      s.t += dt;
      continue;
    }
    const dx = player.x + player.w / 2 - s.x;
    const dy = player.y + player.h - s.y;
    let got = false;
    if (s.how === "yowl") got = Boolean(input.yowlPressed) && Math.abs(dx) < 130 && Math.abs(dy) < 120;
    else if (Math.abs(dx) < 26 && Math.abs(dy) < 6 && player.onGround) {
      s.wait = s.how === "touch" ? STILL_FOR : Math.abs(player.vx) < 12 ? s.wait + dt : 0;
      got = s.wait >= STILL_FOR;
    } else s.wait = 0;
    if (!got || news) continue;
    s.found = true;
    news = s;
  }
  return news;
}

/** `front` is the second pass, after the cat: only the box, so he is properly in it. */
export function drawSecret(ctx, state, cam, vw, front) {
  const calm = Boolean(state.settings?.reducedMotion);
  for (const s of mine(state)) {
    const x = Math.round(s.x - cam.x);
    if (x < -90 || x > vw + 90 || front !== Boolean(s.front)) continue;
    const y = Math.round(s.y - cam.y) - (s.lift || 0);
    const cell = !s.found ? 0 : s.t < 0.5 ? 1 : s.t < 1.15 ? 2 : 3;
    // A little jump at each step of it, then it stays as it ended.
    const since = !s.found ? 9 : cell === 1 ? s.t : cell === 2 ? s.t - 0.5 : s.t - 1.15;
    const hop = calm || since > 0.22 ? 0 : Math.round(Math.sin((since / 0.22) * Math.PI) * 5);
    const bob = s.bob && !calm ? Math.round(sway(s.x * 0.01) * 2) : 0;
    if (s.sign) {
      box(ctx, INK, x + 52, y - 34, 3, 35);
      box(ctx, INK, x + 22, y - 64, 64, 32);
      box(ctx, "#fbf3df", x + 24, y - 62, 60, 28);
      ctx.fillStyle = "#a3213c";
      ctx.font = named(12);
      ctx.textAlign = "center";
      ctx.fillText(s.found ? "OH," : "DO NOT", x + 54, y - 50);
      ctx.fillText(s.found ? "SMUDGE." : "PUSH", x + 54, y - 38);
    }
    drawSheet(ctx, s.sheet, s.row * 4 + cell, x, y + 1 - hop + bob);
    if (s.found || s.old) continue;
    // Every few seconds it catches the light.
    const g = (state.elapsed + s.x * 0.37) % 3.4;
    if (g > 0.6 && !calm) continue;
    const r = calm ? 3 : Math.round(Math.sin((g / 0.6) * Math.PI) * 6);
    const [gx, gy] = [x + 13, y - 30 + bob];
    box(ctx, "#ffffff", gx - r, gy, r * 2 + 1, 1);
    box(ctx, "#ffffff", gx, gy - r, 1, r * 2 + 1);
    if (r > 2) box(ctx, "#fff0a0", gx - 1, gy - 1, 3, 3);
  }
}

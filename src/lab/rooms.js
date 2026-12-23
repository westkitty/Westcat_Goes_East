/**
 * Six test rooms, one per gimmick, in plain shapes. Reachable only from lab.html.
 * Layout numbers follow the Level Book: a held full-speed jump travels about 129 px
 * and rises about 64 px. `slick` marks surfaces that cannot be wall-jumped.
 */
const solid = (x, y, w, h, extra = {}) => ({ x, y, w, h, ...extra });
const plank = (x, y, w, extra = {}) => ({ x, y, w, h: 14, oneWay: true, ...extra });
const WATER = 308;

const push = {
  id: "push",
  name: "Push",
  from: "Business Business",
  hint: "Walk into something loose. Keep walking.",
  width: 1780,
  height: 360,
  spawn: { x: 48, y: 274 },
  goal: { x: 1700, y: 52, w: 32, h: 60 },
  look: { sky: "#d9cbb4", far: "#c9b799", ground: "#6b4e3a", trim: "#8f6b4d", prop: "#c4553d" },
  platforms: [
    solid(0, 304, 700, 56),
    solid(200, 256, 200, 48, { slick: true }),
    solid(560, 208, 260, 152, { slick: true }),
    solid(1040, 208, 540, 152, { slick: true }),
    solid(1580, 112, 200, 248, { slick: true }),
    solid(1462, 78, 60, 8, { oneWay: true, shelf: true }),
    { id: "box1", ...solid(300, 208, 40, 48), slick: true, push: { dir: 1, speed: 62, edge: 380, to: { x: 470, y: 256 } } },
    { id: "box2", ...solid(690, 160, 40, 48), slick: true, push: { dir: 1, speed: 62, edge: 800, to: { x: 908, y: 250 } } },
    { id: "pencil", ...solid(1150, 200, 24, 8), push: { dir: 1, speed: 40, nudge: 12, rollSpeed: 110, stopX: 1226, knocks: "mug" } },
    { id: "mug", ...solid(1250, 186, 18, 22), push: { dir: 1, stuck: true, rollSpeed: 140, stopX: 1326, knocks: "jug" } },
    { id: "jug", ...solid(1346, 164, 32, 44), push: { dir: 1, stuck: true, rollSpeed: 170, stopX: 1440, knocks: "plant" } },
    { id: "plant", ...solid(1470, 30, 44, 48), slick: true, push: { dir: 1, stuck: true, rollSpeed: 60, stopX: 1482, to: { x: 1482, y: 160 } } },
  ],
  ladders: [],
  softFalls: [{ x: 820, y: 326, w: 220, h: 60, cost: 1 }],
  water: [{ x: 820, y: 290, w: 220, h: 70 }],
  checkpoints: [{ x: 600, y: 178 }, { x: 1056, y: 178 }],
  coins: [],
};

const awningX = (i) => 260 + i * 176;
const bounce = {
  id: "bounce",
  name: "Bounce",
  from: "Downtown Duncan",
  hint: "Awnings throw you. Hold a direction and stay up there.",
  width: 1560,
  height: 360,
  spawn: { x: 48, y: 274 },
  goal: { x: 1490, y: 24, w: 32, h: 60 },
  look: { sky: "#f3c98b", far: "#dd9f73", ground: "#55505f", trim: "#7a7385", prop: "#d9415d" },
  platforms: [
    solid(0, 304, 1560, 56),
    solid(1296, 84, 264, 220, { slick: true, shop: true }),
    ...[150, 562, 914, 1090].map((x) => plank(x, 256, 38, { bench: true })),
    ...[0, 1, 2, 3, 4].map((i) => plank(awningX(i), 208, 112, { spring: 520, stripes: 2 })),
    plank(awningX(5), 208, 112, { spring: 580, stripes: 3 }),
  ],
  ladders: [],
  checkpoints: [],
  coins: [0, 1, 2, 3, 4].flatMap((i) => [
    { x: awningX(i) + 112 + 24, y: 92 },
    { x: awningX(i) + 56, y: 128 },
  ]),
};

const ride = {
  id: "ride",
  name: "Ride",
  from: "River Crossing",
  hint: "Pale logs carry you. Dark ones sink. Striped ones roll.",
  width: 2460,
  height: 360,
  spawn: { x: 40, y: 258 },
  goal: { x: 2390, y: 228, w: 32, h: 60 },
  look: { sky: "#bcd6cf", far: "#8fb3a8", ground: "#4d5b48", trim: "#71835f", prop: "#c99b62" },
  platforms: [
    ...[0, 1, 2].map((i) =>
      plank(100 + i * 200, 300, 96, { kind: "drifting", log: "rider", vx: 50, minX: 40, maxX: 640, h: 18 })
    ),
    ...[812, 964, 1116].map((x) => plank(x, 300, 96, { log: "sinker", h: 18, sink: { delay: 1.1, speed: 46, depth: 60 } })),
    plank(1420, 300, 160, { log: "roller", h: 18, roll: -30 }),
    ...[0, 1].map((i) =>
      plank(1640 + i * 300, 300, 160, {
        kind: "drifting",
        log: "roller",
        h: 18,
        vx: 45,
        minX: 1638,
        maxX: 2238,
        rollCycle: { speed: 40, hold: 1.5, rest: 0.5 },
      })
    ),
    solid(0, 288, 160, 72),
    solid(640, 288, 120, 72),
    solid(1268, 288, 100, 72),
    solid(1636, 288, 164, 72),
    solid(2238, 288, 222, 72),
  ],
  ladders: [],
  softFalls: [
    { x: 160, y: 334, w: 1108, h: 60, cost: 1 },
    { x: 1368, y: 334, w: 870, h: 60, cost: 0 },
  ],
  water: [{ x: 0, y: WATER, w: 1368, h: 60 }, { x: 1368, y: WATER, w: 1092, h: 60, shallow: true }],
  checkpoints: [{ x: 680, y: 258 }, { x: 1300, y: 258 }, { x: 1700, y: 258 }],
  coins: [{ x: 500, y: 240 }, { x: 1010, y: 240 }, { x: 1950, y: 236 }, { x: 2100, y: 236 }],
};

const limb = (id, x, y, w, lodge) =>
  plank(x, y, w, { id, kind: "branch", state: "cracked", crackDelay: 0.5, lodge });

const breakRoom = {
  id: "break",
  name: "Break",
  from: "Climbing Trees",
  hint: "Pale limbs are cracked. What falls stays where it lands.",
  width: 1780,
  height: 480,
  spawn: { x: 48, y: 402 },
  goal: { x: 1690, y: 240, w: 32, h: 60 },
  look: { sky: "#c8d3b0", far: "#93a77f", ground: "#4a3527", trim: "#5e7a3c", prop: "#e2c48f" },
  platforms: [
    solid(0, 432, 300, 48),
    plank(200, 380, 120, { limb: true }),
    limb("first", 350, 328, 120, { x: 436, y: 376 }),
    plank(640, 328, 120, { limb: true }),
    limb("bridge", 778, 276, 116, { x: 862, y: 328 }),
    plank(1080, 328, 120, { limb: true }),
    limb("high", 1230, 276, 110, { x: 1336, y: 300 }),
    limb("low", 1230, 376, 110, { x: 1320, y: 392 }),
    plank(1494, 404, 100, { limb: true }),
    plank(1510, 300, 240, { limb: true }),
  ],
  ladders: [{ x: 1550, y: 300, w: 20, h: 104 }],
  softFalls: [{ x: -200, y: 500, w: 2400, h: 80, cost: 1 }],
  checkpoints: [{ x: 684, y: 298 }, { x: 1124, y: 298 }],
  coins: [{ x: 1400, y: 256 }, { x: 1440, y: 256 }],
  trunks: [150, 690, 1130, 1600],
};

const wind = {
  id: "wind",
  name: "Wind",
  from: "Kinsol Trestle",
  hint: "Watch the flags. Fast on top when it blows your way. Sheltered below.",
  width: 1760,
  height: 380,
  abilities: { doubleJump: true },
  spawn: { x: 48, y: 170 },
  goal: { x: 1690, y: 140, w: 32, h: 60 },
  look: { sky: "#b9c9dd", far: "#8da3bd", ground: "#5b4636", trim: "#80634b", prop: "#d8572a" },
  shelterBelowY: 222,
  windZones: [
    { from: 0, to: 640, force: 60 },
    { from: 640, to: 1120, force: -60 },
    { from: 1120, to: 1760, force: -60, cycle: { blow: 2.4, calm: 0.9 } },
  ],
  platforms: [
    solid(0, 200, 280, 18),
    solid(440, 200, 380, 18),
    solid(1018, 200, 222, 18),
    solid(1430, 200, 330, 18),
    solid(0, 320, 1760, 60),
    ...[540, 860, 930, 1330].map((x) => solid(x, 284, 26, 36, { post: true })),
  ],
  ladders: [80, 720, 1040, 1460].map((x) => ({ x, y: 200, w: 20, h: 120 })),
  checkpoints: [{ x: 460, y: 170 }, { x: 1090, y: 170 }],
  coins: [{ x: 350, y: 120 }, { x: 890, y: 120 }, { x: 1310, y: 120 }],
  flags: [250, 470, 660, 795, 1030, 1215, 1445, 1600],
};

const bait = {
  id: "bait",
  name: "Bait",
  from: "The Owl",
  hint: "It dives where you stand. Stand in front of the problem, then go under it.",
  width: 1960,
  height: 360,
  spawn: { x: 48, y: 274 },
  goal: { x: 1880, y: 244, w: 32, h: 60 },
  look: { sky: "#aeb4d4", far: "#7f86b3", ground: "#4a4a5e", trim: "#6d7a5a", prop: "#8a6a4c" },
  owlZones: [
    { from: 220, to: 520, wall: "tree", aim: 1.3, speed: 380 },
    { from: 760, to: 1100, wall: "pair", aim: 1.1, speed: 430 },
    { from: 1240, to: 1560, wall: "ridge", aim: 0.9, speed: 480 },
  ],
  platforms: [
    solid(0, 304, 1960, 56),
    solid(520, 96, 52, 208, { wall: "tree", slick: true, hits: 1 }),
    solid(806, 268, 50, 36),
    plank(890, 232, 130, { limb: true }),
    solid(1100, 208, 44, 96, { wall: "pair", slick: true, hits: 1 }),
    solid(1100, 80, 44, 128, { wall: "pair", slick: true, hits: 1, pale: true }),
    solid(1560, 60, 110, 244, { wall: "ridge", slick: true, hits: 3, finale: true }),
  ],
  ladders: [],
  checkpoints: [{ x: 610, y: 274 }, { x: 1180, y: 274 }],
  coins: [{ x: 1100, y: 170 }, { x: 1120, y: 170 }],
};

export const ROOMS = [push, bounce, ride, breakRoom, wind, bait];
export const getRoom = (id) => ROOMS.find((r) => r.id === id) || null;

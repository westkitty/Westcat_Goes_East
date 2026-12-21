/**
 * Level 3 · River Crossing
 * - Somenos Marsh Boardwalk, Cowichan River & CVT Rail-Bed Cut (Double Jump relic).
 * - Hidden Fairy (fairy_cowichan_trail).
 * - Ends with Cloud-Blowing Otter Miniboss (red briefs, held purple eggplant, separate clouds).
 * - Clear -> ev_l3_business.
 */

export const LEVEL_3_RIVER = {
  id: 3,
  levelId: "river",
  name: "3. River Crossing",
  parTime: 105,
  bgm: "river",
  exitEventId: "ev_l3_business",
  sections: [
    {
      index: 1,
      name: "Somenos Marsh & CVT Rail-Bed",
      role: "Marsh & Double Jump",
      width: 1472,
      height: 360,
      spawn: { x: 48, y: 274 },
      goal: { x: 1392, y: 244, w: 32, h: 60 },
      checkpoints: [
        { id: "cp_river_marsh", x: 48, y: 274 },
        { id: "cp_river_rail", x: 768, y: 274 },
      ],
      fairy: {
        id: "fairy_cowichan_trail",
        x: 608,
        y: 112,
        line: "Found the Fairy above the Somenos Marsh reeds! (+1 Rescue banked)",
      },
      platforms: [
        { x: 0, y: 304, w: 352, h: 56 },
        { x: 416, y: 272, w: 128, h: 16, kind: "moving", moveX: 48, speed: 1.4, oneWay: true },
        { x: 640, y: 304, w: 320, h: 56 },
        { x: 1024, y: 240, w: 96, h: 16, oneWay: true },
        { x: 1184, y: 304, w: 288, h: 56 },
        // High marsh perches
        { x: 560, y: 160, w: 112, h: 16, oneWay: true },
        { x: 800, y: 208, w: 112, h: 16, oneWay: true },
      ],
      ladders: [{ x: 656, y: 160, w: 20, h: 144 }],
      hazards: [
        { x: 352, y: 336, w: 288, h: 24, kind: "water" },
        { x: 960, y: 336, w: 224, h: 24, kind: "water" },
      ],
      enemies: [
        { kind: "snail", x: 220, y: 280, w: 24, h: 24, minX: 160, maxX: 320 },
        { kind: "bat", x: 840, y: 140, w: 24, h: 24, minX: 740, maxX: 960, baseY: 140, ampY: 16 },
      ],
      coins: [
        { x: 464, y: 236 },
        { x: 608, y: 132 },
        { x: 848, y: 176 },
        { x: 1072, y: 208 },
      ],
      pickups: [
        { x: 848, y: 180, kind: "doubleJump", label: "Double Jump Relic (Jump again mid-air!)" },
        { x: 704, y: 272, kind: "shield" },
      ],
      companions: [
        {
          id: "river_dexter",
          who: "dexter",
          x: 128,
          y: 274,
          line: "Read the moving boardwalk spans before leaping; the rail-bed ahead gives a second jump.",
        },
      ],
      totems: [],
    },
    {
      index: 2,
      name: "Koksilah Crossing — Otter Territory",
      role: "Otter Miniboss",
      width: 960,
      height: 360,
      spawn: { x: 48, y: 274 },
      goal: { x: 880, y: 244, w: 32, h: 60, requiresBoss: true },
      checkpoints: [{ id: "cp_river_otter", x: 48, y: 274 }],
      platforms: [
        { x: 0, y: 304, w: 960, h: 56 },
        // Escape lane platforms above cloud path
        { x: 256, y: 224, w: 112, h: 16, oneWay: true },
        { x: 480, y: 208, w: 128, h: 16, oneWay: true },
        { x: 688, y: 224, w: 96, h: 16, oneWay: true },
      ],
      ladders: [],
      hazards: [],
      enemies: [],
      coins: [
        { x: 304, y: 196 },
        { x: 544, y: 180 },
      ],
      pickups: [{ x: 160, y: 274, kind: "heart" }],
      companions: [
        {
          id: "river_otter_warn",
          who: "ember",
          x: 120,
          y: 274,
          line: "An otter in red swim briefs holding an eggplant?! Watch his cheeks inflate and take the high stone!",
        },
      ],
      totems: [],
      boss: {
        kind: "otter",
        name: "Eggplant Otter",
        x: 680,
        y: 256,
        w: 40,
        h: 48,
        hp: 6,
        maxHp: 6,
        active: true,
        defeated: false,
        state: "idle",
        stateTimer: 1.0,
        pose: "idle",
        facing: -1,
        hurtTimer: 0,
        arenaMinX: 440,
        arenaMaxX: 820,
      },
    },
  ],
};

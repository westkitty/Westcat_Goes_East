/**
 * Level 4 · Climbing Trees
 * - Koksilah Cedar Gorge vertical trunk & branch climb.
 * - Hidden Fairy (fairy_climbing_trees).
 * - Maple Syrup Squirrel boss at the canopy (independent of Owl).
 * - Distant Owl first visible only AFTER squirrel resolution.
 * - Exit -> ev_l4_business.
 */

export const LEVEL_4_TREES = {
  id: 4,
  levelId: "trees",
  name: "4. Climbing Trees",
  parTime: 110,
  bgm: "trees",
  exitEventId: "ev_l4_business",
  sections: [
    {
      index: 1,
      name: "Koksilah Cedar Gorge",
      role: "Trunk & Branch Climb",
      width: 1280,
      height: 360,
      spawn: { x: 48, y: 274 },
      goal: { x: 1200, y: 116, w: 32, h: 60 },
      checkpoints: [
        { id: "cp_trees_base", x: 48, y: 274 },
        { id: "cp_trees_canopy", x: 704, y: 192 },
      ],
      fairy: {
        id: "fairy_climbing_trees",
        x: 496,
        y: 96,
        line: "Found the Fairy in the cedar hollow! (+1 Rescue banked)",
      },
      platforms: [
        { x: 0, y: 304, w: 320, h: 56 },
        { x: 240, y: 240, w: 112, h: 16, oneWay: true },
        { x: 400, y: 192, w: 128, h: 16, oneWay: true },
        { x: 448, y: 128, w: 112, h: 16, oneWay: true },
        // Wall-jump cedar trunk
        { x: 592, y: 112, w: 32, h: 192 },
        { x: 688, y: 224, w: 160, h: 16, oneWay: true },
        { x: 896, y: 176, w: 144, h: 16, kind: "collapsing", oneWay: true },
        { x: 1088, y: 176, w: 192, h: 184 },
      ],
      ladders: [{ x: 256, y: 240, w: 20, h: 64 }],
      hazards: [{ x: 320, y: 336, w: 768, h: 24, kind: "pit" }],
      enemies: [
        { kind: "bat", x: 740, y: 132, w: 24, h: 24, minX: 640, maxX: 860, baseY: 132, ampY: 14 },
      ],
      coins: [
        { x: 288, y: 212 },
        { x: 464, y: 164 },
        { x: 496, y: 100 },
        { x: 768, y: 192 },
        { x: 960, y: 148 },
      ],
      pickups: [{ x: 720, y: 192, kind: "heart" }],
      companions: [
        {
          id: "trees_dexter",
          who: "dexter",
          x: 144,
          y: 274,
          line: "The cedar bark holds firm. Climb and wall-jump east to the upper canopy.",
        },
      ],
      totems: [],
    },
    {
      index: 2,
      name: "Syrup Canopy — Squirrel Boss",
      role: "Maple Syrup Squirrel",
      width: 960,
      height: 360,
      spawn: { x: 48, y: 242 },
      goal: { x: 880, y: 212, w: 32, h: 60, requiresBoss: true },
      checkpoints: [{ id: "cp_trees_squirrel", x: 48, y: 242 }],
      platforms: [
        { x: 0, y: 272, w: 960, h: 88 },
        { x: 224, y: 192, w: 112, h: 16, oneWay: true },
        { x: 464, y: 176, w: 128, h: 16, oneWay: true },
        { x: 688, y: 192, w: 96, h: 16, oneWay: true },
      ],
      ladders: [],
      hazards: [],
      enemies: [],
      coins: [
        { x: 272, y: 164 },
        { x: 528, y: 148 },
      ],
      pickups: [{ x: 144, y: 242, kind: "heart" }],
      companions: [
        {
          id: "trees_squirrel_cue",
          who: "timbit",
          x: 112,
          y: 242,
          line: "(Timbit points at the sticky maple-syrup squirrel struggling to peel its paws off the branch!)",
        },
      ],
      totems: [],
      boss: {
        kind: "squirrel",
        name: "Maple Syrup Squirrel",
        x: 680,
        y: 224,
        w: 40,
        h: 48,
        hp: 6,
        maxHp: 6,
        active: true,
        defeated: false,
        state: "sticky",
        stateTimer: 1.0,
        pose: "sticky",
        facing: -1,
        hurtTimer: 0,
        baseY: 224,
        arenaMinX: 360,
        arenaMaxX: 820,
      },
      revealDistantOwlOnClear: true,
    },
  ],
};

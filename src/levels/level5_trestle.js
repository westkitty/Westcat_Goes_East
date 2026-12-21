/**
 * Level 5 · Kinsol Trestle ("The Trestle Has Two Floors")
 * - West approach, Ember taunts from exposed upper deck, Dexter cues safer path,
 *   Timbit points to real ladder down to the fictional lower timber line.
 * - Crosswinds with visual wind gauge, hidden Fairy (fairy_kinsol_bluff),
 *   Ancient Resonator activated by Smudge, and gorge reveal.
 * - Owl's first direct greeting ONLY after crossing is complete -> ev_l5_business.
 */

export const LEVEL_5_TRESTLE = {
  id: 5,
  levelId: "trestle",
  name: "5. Kinsol Trestle",
  parTime: 120,
  bgm: "trestle",
  exitEventId: "ev_l5_business",
  sections: [
    {
      index: 1,
      name: "West Approach & Two-Floor Deck",
      role: "Upper vs Lower Route",
      width: 1536,
      height: 360,
      spawn: { x: 48, y: 162 },
      goal: { x: 1456, y: 132, w: 32, h: 60 },
      checkpoints: [
        { id: "cp_trestle_west", x: 48, y: 162 },
        { id: "cp_trestle_mid", x: 768, y: 162 },
      ],
      fairy: {
        id: "fairy_kinsol_bluff",
        x: 688,
        y: 256,
        line: "Found the Fairy tucked among the lower timber bents! (+1 Rescue banked)",
      },
      wind: { dir: -1, force: 34, interval: 4.5, duration: 2.2 },
      platforms: [
        // Upper exposed trestle deck
        { x: 0, y: 192, w: 480, h: 20 },
        { x: 544, y: 192, w: 320, h: 20 },
        { x: 944, y: 192, w: 592, h: 20 },
        // Lower fictional timber line (safer sheltered route)
        { x: 288, y: 288, w: 448, h: 20, oneWay: true },
        { x: 784, y: 288, w: 288, h: 20, oneWay: true },
        // Wall-jump timber bents
        { x: 480, y: 192, w: 32, h: 112 },
        { x: 1056, y: 192, w: 32, h: 112 },
      ],
      ladders: [
        { x: 304, y: 192, w: 20, h: 96 }, // Real ladder Timbit points to
        { x: 992, y: 192, w: 20, h: 96 }, // Main-deck return ladder
      ],
      hazards: [{ x: 0, y: 344, w: 1536, h: 16, kind: "pit" }],
      enemies: [
        { kind: "bat", x: 640, y: 116, w: 24, h: 24, minX: 540, maxX: 840, baseY: 116, ampY: 14 },
        { kind: "frog", x: 1160, y: 164, w: 24, h: 28, minX: 1100, maxX: 1320, onGround: true },
      ],
      coins: [
        { x: 384, y: 256 },
        { x: 512, y: 156 },
        { x: 640, y: 256 },
        { x: 896, y: 156 },
        { x: 1200, y: 156 },
      ],
      pickups: [
        { x: 512, y: 256, kind: "shield" },
        { x: 1264, y: 162, kind: "heart" },
      ],
      companions: [
        {
          id: "trestle_ember",
          who: "ember",
          x: 160,
          y: 162,
          line: "Upper deck is wide open—race the crosswind if you dare!",
        },
        {
          id: "trestle_dexter",
          who: "dexter",
          x: 224,
          y: 162,
          line: "The lower timber line blocks the gorge gust. Take the ladder down.",
        },
        {
          id: "trestle_timbit",
          who: "timbit",
          x: 288,
          y: 162,
          line: "(Only Smudge sees Timbit pointing straight at the real wooden ladder.)",
        },
      ],
      totems: [],
    },
    {
      index: 2,
      name: "East Bluff & Ancient Resonator",
      role: "Gorge Reveal & Owl Greeting",
      width: 1024,
      height: 360,
      spawn: { x: 48, y: 274 },
      goal: { x: 944, y: 244, w: 32, h: 60 },
      checkpoints: [{ id: "cp_trestle_bluff", x: 48, y: 274 }],
      platforms: [
        { x: 0, y: 304, w: 416, h: 56 },
        { x: 480, y: 256, w: 128, h: 16, requiresReveal: true, oneWay: true },
        { x: 672, y: 304, w: 352, h: 56 },
      ],
      ladders: [],
      hazards: [{ x: 416, y: 336, w: 256, h: 24, kind: "pit" }],
      enemies: [],
      coins: [
        { x: 528, y: 224 },
        { x: 736, y: 274 },
      ],
      pickups: [{ x: 352, y: 274, kind: "heart" }],
      resonator: { x: 304, y: 268, w: 28, h: 36 },
      companions: [
        {
          id: "trestle_owl_greeting",
          who: "owl_npc",
          x: 800,
          y: 264,
          line: "Crystalline Owl: \"Where, precisely, are you going?\" (Smudge ignores him and keeps looking east.)",
        },
      ],
      totems: [],
    },
  ],
};

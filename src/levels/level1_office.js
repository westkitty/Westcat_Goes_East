/**
 * Level 1 · Business Business (Playable Office Departure)
 * - Smudge lands on solid floor just beyond the boardroom table, facing east.
 * - Water glass is down, water spilled, Smudge's chair empty, 4 employees stunned.
 * - Accessible desk/cabinet traversal, hidden male Fairy (fairy_business_business),
 *   and meaningful player-controlled east door exit -> ev_after_l1.
 */

export const LEVEL_1_OFFICE = {
  id: 1,
  levelId: "office",
  name: "1. Business Business",
  parTime: 45,
  bgm: "office",
  exitEventId: "ev_after_l1",
  sections: [
    {
      index: 1,
      name: "Boardroom & Hallway",
      role: "Office Departure",
      width: 1120,
      height: 360,
      spawn: { x: 264, y: 274 }, // Solid floor just beyond table, facing east
      goal: { x: 1040, y: 244, w: 36, h: 60 },
      checkpoints: [
        { id: "cp_office_start", x: 264, y: 274 },
        { id: "cp_office_hall", x: 640, y: 274 },
      ],
      fairy: {
        id: "fairy_business_business",
        x: 560,
        y: 120,
        line: "Found the hidden Fairy above the filing cabinets! (+1 Rescue banked)",
      },
      platforms: [
        // Solid office floor
        { x: 0, y: 304, w: 1120, h: 56 },
        // Boardroom table (glass spilled, chair empty)
        { x: 96, y: 224, w: 160, h: 16, oneWay: true, label: "Conference Table" },
        // Empty Smudge chair step
        { x: 144, y: 176, w: 48, h: 14, oneWay: true },
        // Filing cabinets & bookcase accessible route
        { x: 352, y: 240, w: 80, h: 16, oneWay: true },
        { x: 464, y: 192, w: 96, h: 16, oneWay: true },
        { x: 528, y: 144, w: 80, h: 16, oneWay: true },
        { x: 656, y: 224, w: 96, h: 16, oneWay: true },
        { x: 800, y: 256, w: 96, h: 16, oneWay: true },
      ],
      ladders: [{ x: 480, y: 192, w: 20, h: 112 }],
      hazards: [],
      enemies: [],
      coins: [
        { x: 128, y: 196 },
        { x: 176, y: 196 },
        { x: 384, y: 212 },
        { x: 496, y: 164 },
        { x: 688, y: 196 },
        { x: 832, y: 228 },
      ],
      pickups: [{ x: 704, y: 196, kind: "heart" }],
      companions: [
        {
          id: "office_timbit_hint",
          who: "timbit",
          x: 960,
          y: 256,
          line: "(Only Smudge sees Timbit beckoning toward the sunlit exit door.)",
        },
      ],
      totems: [],
      props: [
        { kind: "spilled_glass", x: 204, y: 212 },
        { kind: "empty_chair", x: 152, y: 190 },
        { kind: "office_employees", x: 112, y: 210 },
        { kind: "exit_door", x: 1032, y: 224 },
      ],
    },
  ],
};

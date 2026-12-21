/**
 * Level 2 · Downtown Duncan
 * - Charles Hoey VC Memorial Park & 1912 E&N Station (non-interactive totems/memorials).
 * - Hidden Fairy under E&N Station eaves (fairy_duncan_station).
 * - Station/Craig Cafe & awning high road, compressed CCC Plaza Air Dash relic & training.
 * - Kenneth St Yellow Footprints & fictional alley GET SMUDGED subjective scene.
 * - Exit -> ev_l2_search_collapse.
 */

export const LEVEL_2_DOWNTOWN = {
  id: 2,
  levelId: "downtown",
  name: "2. Downtown Duncan",
  parTime: 90,
  bgm: "downtown",
  exitEventId: "ev_l2_search_collapse",
  sections: [
    {
      index: 1,
      name: "E&N Station & Charles Hoey Park",
      role: "Park & Station",
      width: 1408,
      height: 360,
      spawn: { x: 48, y: 274 },
      goal: { x: 1328, y: 244, w: 32, h: 60 },
      checkpoints: [
        { id: "cp_duncan_park", x: 48, y: 274 },
        { id: "cp_duncan_station", x: 720, y: 274 },
      ],
      fairy: {
        id: "fairy_duncan_station",
        x: 784,
        y: 120,
        line: "Found the Fairy under the 1912 E&N Station eaves! (+1 Rescue banked)",
      },
      platforms: [
        { x: 0, y: 304, w: 544, h: 56 },
        { x: 592, y: 304, w: 416, h: 56 },
        { x: 1056, y: 304, w: 352, h: 56 },
        { x: 256, y: 240, w: 96, h: 16, oneWay: true },
        { x: 400, y: 192, w: 112, h: 16, oneWay: true },
        { x: 704, y: 160, w: 144, h: 16, oneWay: true },
        { x: 896, y: 208, w: 96, h: 16, oneWay: true },
        { x: 1120, y: 224, w: 96, h: 16, oneWay: true },
      ],
      ladders: [{ x: 720, y: 160, w: 20, h: 144 }],
      hazards: [{ x: 544, y: 336, w: 48, h: 24, kind: "pit" }],
      enemies: [
        { kind: "snail", x: 320, y: 280, w: 24, h: 24, minX: 240, maxX: 460 },
        { kind: "snail", x: 840, y: 280, w: 24, h: 24, minX: 760, maxX: 980 },
      ],
      coins: [
        { x: 288, y: 212 },
        { x: 448, y: 164 },
        { x: 768, y: 132 },
        { x: 928, y: 180 },
        { x: 1152, y: 196 },
      ],
      pickups: [{ x: 640, y: 272, kind: "heart" }],
      companions: [
        {
          id: "duncan_dexter_1",
          who: "dexter",
          x: 160,
          y: 274,
          line: "Stay clear of the curb gap ahead; the station eaves hold a safe perch.",
        },
        {
          id: "duncan_ember_1",
          who: "ember",
          x: 416,
          y: 162,
          line: "High awnings are faster if you're not afraid of heights.",
        },
      ],
      totems: [
        { x: 192, y: 224, w: 40, h: 80, label: "Charles Hoey VC Memorial" },
        { x: 656, y: 224, w: 36, h: 80, label: "1912 E&N Heritage Plaque" },
      ],
    },
    {
      index: 2,
      name: "Craig St, CCC Plaza & GET SMUDGED Alley",
      role: "Cafe, Air Dash & Alley",
      width: 1536,
      height: 360,
      spawn: { x: 48, y: 274 },
      goal: { x: 1456, y: 244, w: 32, h: 60 },
      checkpoints: [
        { id: "cp_duncan_craig", x: 48, y: 274 },
        { id: "cp_duncan_ccc", x: 640, y: 274 },
        { id: "cp_duncan_alley", x: 1120, y: 274 },
      ],
      platforms: [
        { x: 0, y: 304, w: 480, h: 56 },
        { x: 544, y: 304, w: 416, h: 56 },
        // Gap requiring Air Dash (taught immediately at CCC Plaza)
        { x: 1088, y: 304, w: 448, h: 56 },
        // Cafe awnings
        { x: 192, y: 224, w: 112, h: 16, oneWay: true },
        { x: 352, y: 176, w: 112, h: 16, oneWay: true },
        { x: 624, y: 224, w: 128, h: 16, oneWay: true },
        { x: 816, y: 192, w: 112, h: 16, oneWay: true },
      ],
      ladders: [{ x: 640, y: 224, w: 20, h: 80 }],
      hazards: [
        { x: 480, y: 336, w: 64, h: 24, kind: "pit" },
        { x: 960, y: 336, w: 128, h: 24, kind: "pit" },
      ],
      enemies: [
        { kind: "bat", x: 360, y: 140, w: 24, h: 24, minX: 280, maxX: 480, baseY: 140, ampY: 14 },
        { kind: "frog", x: 760, y: 276, w: 24, h: 28, minX: 680, maxX: 900, onGround: true },
      ],
      coins: [
        { x: 240, y: 196 },
        { x: 400, y: 148 },
        { x: 688, y: 196 },
        { x: 1024, y: 224 },
        { x: 1264, y: 274 },
      ],
      pickups: [
        { x: 864, y: 164, kind: "airDash", label: "Air Dash Relic (Shift / K / Dash)" },
        { x: 1168, y: 274, kind: "zoomies" },
      ],
      companions: [
        {
          id: "duncan_alley_timbit",
          who: "timbit",
          x: 1216,
          y: 274,
          triggersGraffiti: true,
          line: "(Timbit grins, nods, and tosses a bright pink spray can — GET SMUDGED!)",
        },
      ],
      totems: [
        { x: 576, y: 224, w: 32, h: 80, label: "Friendship Square Backdrop" },
      ],
    },
  ],
};

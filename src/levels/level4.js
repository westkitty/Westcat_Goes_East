export const LEVEL_4 = {
  id: 4,
  name: "Kinsol Trestle & Cowichan River",
  subtitle: "Cedar Trestle Wall-Jumps & Valley Crosswinds",
  width: 2560,
  height: 360,
  parTime: 80,
  bgm: "level2",
  comic: {
    kicker: "Cowichan Valley — Cedar Climb",
    panels: [
      "Above the Cowichan River, the old cedar trestle towers high.",
      "Slide down timber walls and kick off with Wall-Jumps!",
      "Read the valley crosswind gusts before committing to a leap."
    ],
  },
  windGusts: {
    period: 5.2,
    activeRatio: 0.42,
    strength: 95,
  },
  spawn: { x: 48, y: 260 },
  goal: { x: 2464, y: 272, w: 32, h: 32 },
  landmarks: [
    { kind: "totem_marker", x: 160, y: 240 },
    { kind: "footprints", x: 1296, y: 284, count: 5 },
  ],
  signs: [
    { x: 96, y: 288, text: "Hold toward a wall to Wall-Slide, Jump to Wall-Kick!" },
    { x: 1296, y: 272, text: "Kinsol Span • Watch for Valley Crosswind streaks!" },
  ],
  platforms: [
    { x: 0, y: 304, w: 352, h: 64, theme: "bamboo" },
    // Wall-jump timber shaft
    { x: 352, y: 176, w: 48, h: 192, theme: "bamboo" },
    { x: 464, y: 128, w: 48, h: 176, theme: "bamboo" },
    { x: 560, y: 256, w: 288, h: 112, theme: "bamboo" },
    { kind: "collapsing", x: 896, y: 256, w: 96, h: 16, collapseDelay: 0.65, state: "solid" },
    { kind: "moving", x: 1056, y: 256, originX: 1088, originY: 256, rangeX: 48, rangeY: 0, speed: 1.6, w: 96, h: 16, theme: "bamboo" },
    { x: 1248, y: 288, w: 352, h: 80, theme: "bamboo" },
    // Second trestle climb
    { x: 1600, y: 160, w: 48, h: 208, theme: "bamboo" },
    { x: 1712, y: 192, w: 128, h: 16, oneWay: true },
    { kind: "collapsing", x: 1904, y: 224, w: 80, h: 16, collapseDelay: 0.6, state: "solid" },
    { x: 2048, y: 288, w: 224, h: 80, theme: "bamboo" },
    { x: 2320, y: 304, w: 240, h: 64, theme: "bamboo" },
  ],
  ladders: [{ x: 336, y: 176, w: 16, h: 128 }],
  hazards: [
    { kind: "spikes", x: 656, y: 240, w: 48, h: 16 },
    { kind: "falling_rock", x: 1424, y: 48, originY: 48, w: 16, h: 16 },
    { kind: "spikes", x: 2128, y: 272, w: 48, h: 16 },
  ],
  checkpoints: [{ x: 1280, y: 272, w: 16, h: 16 }],
  collectibles: [
    { kind: "fish", x: 192, y: 280, w: 16, h: 16 },
    { kind: "fish", x: 416, y: 192, w: 16, h: 16 },
    { kind: "fish", x: 416, y: 144, w: 16, h: 16 },
    { kind: "zoomies", x: 608, y: 232, w: 16, h: 16 },
    { kind: "fish", x: 928, y: 232, w: 16, h: 16 },
    { kind: "shield", x: 1360, y: 264, w: 16, h: 16 },
    { kind: "fish", x: 1760, y: 168, w: 16, h: 16 },
    { kind: "heart", x: 2080, y: 264, w: 16, h: 16 },
    { kind: "fish", x: 2384, y: 280, w: 16, h: 16 },
  ],
  enemies: [
    { kind: "bat", x: 752, y: 176, baseY: 176, w: 24, h: 20, minX: 624, maxX: 848, vx: -68, ampY: 16, hp: 1 },
    { kind: "frog", x: 1440, y: 264, w: 24, h: 24, minX: 1360, maxX: 1568, dir: -1, hp: 1 },
    { kind: "bat", x: 1856, y: 128, baseY: 128, w: 24, h: 20, minX: 1744, maxX: 2016, vx: -72, ampY: 16, hp: 1 },
  ],
};

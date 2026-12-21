/**
 * Epilogue · Cowichan Bay Waterfront (Safe Free Roam)
 * - Hecate Park, Nature Centre & Boardwalk.
 * - Zero enemies, zero hazards, zero countdown timers.
 * - 8 reachable principal cast encounters -> triggers stranded Dexter/Ember stinger & Credits.
 */

export const LEVEL_7_BAY = {
  id: 7,
  levelId: "epilogue",
  name: "Epilogue · Cowichan Bay",
  parTime: 0,
  bgm: "bay",
  isEpilogue: true,
  sections: [
    {
      index: 1,
      name: "Cowichan Bay Waterfront & Hecate Park",
      role: "Safe Waterfront Free Roam",
      bgOverride: "bg_bay",
      width: 1760,
      height: 360,
      spawn: { x: 64, y: 274 },
      goal: { x: 1680, y: 244, w: 40, h: 60 },
      checkpoints: [{ id: "cp_bay_start", x: 64, y: 274 }],
      platforms: [
        { x: 0, y: 304, w: 1760, h: 56 },
        { x: 320, y: 240, w: 96, h: 16, oneWay: true },
        { x: 720, y: 240, w: 96, h: 16, oneWay: true },
        { x: 1120, y: 240, w: 96, h: 16, oneWay: true },
      ],
      ladders: [],
      hazards: [],
      enemies: [],
      coins: [],
      pickups: [],
      companions: [],
      totems: [
        { x: 120, y: 224, w: 36, h: 80, label: "Cowichan Estuary Nature Centre" },
        { x: 520, y: 224, w: 36, h: 80, label: "E&N Station Postcard Kiosk" },
      ],
    },
  ],
};

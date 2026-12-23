/** Epilogue · Cowichan Bay. Nothing here can hurt you. */
import { section } from "./kit.js";

export const BAY_SECTIONS = [
  section({ index: 1, key: "bay", name: "Cowichan Bay", role: "Everybody loves Smudge", scene: "bay", bgOverride: "bg_bay", exit: "shore", goal: { x: 3752, w: 40 } }, [
    ["The gate", 640, (r) => {
      r.floor(0, 3840);
      r.cp("cp_bay_start", 64);
      r.s.totems.push({ x: 200, y: 224, w: 36, h: 80, label: "Cowichan Estuary Nature Centre" });
      r.ledge(440, 256, 144, { look: "table" });
      r.loose("mug", 256, 456, 492, 536);
      r.loose("plate", 256, 474, 516, 560);
    }],
    ["The shops", 640, (r) => {
      r.awning(96, 224, 1);
      r.awning(400, 224, 1);
      r.ledge(240, 160, 128, { look: "canopy" });
    }],
    ["The float", 640, (r) => {
      r.ledge(48, 208, 544, { look: "boardwalk" });
      r.awning(0, 256, 1, 48);
      r.s.platforms.at(-1).look = "buoy";
      r.log("roller", 240, 286, 160, { roll: -24 });
    }],
    ["The market", 640, (r) => {
      r.crate(120, 32, 48);
      r.crate(168, 64, 48);
      r.limb(300, 208, 128, { look: "flex", spring: 520 });
    }],
    ["Pier end", 640, (r) => {
      r.ledge(80, 208, 128, { look: "boardwalk" });
      r.ledge(368, 208, 128, { look: "boardwalk" });
      r.bench(24);
      r.wind(60, 480, 80);
      r.flag(100, 400);
    }],
    ["The rail", 640, (r) => {
      r.bench(200);
    }],
  ]),
];

/** Epilogue · Cowichan Bay. Nothing here can hurt you. */
import { VIEWS } from "../game/views.js";
import { section } from "./kit.js";

export const BAY_SECTIONS = [
  section({ index: 1, key: "bay", name: "Cowichan Bay", role: "Everybody loves Smudge", scene: "bay", bgOverride: "bg_bay", exit: "shore", goal: { x: 8072, w: 40 }, pullBacks: [{ from: 3300, full: 3640, hold: 4260, to: 4560, most: 1.45, up: true }, { from: 4780, full: 5000, hold: 6600, to: 6800, most: 1.22, up: true }, { from: 6860, full: 7130, hold: 7420, to: 7640, most: 1.5, up: true }] }, [
    ["The gate", 640, (r) => {
      r.mark("parade", 640, 304, { w: 4000 });
      r.floor(0, 2560);
      r.cp("cp_bay_start", 64);
      r.home(VIEWS.epilogue, -260, 760);
      r.s.quietRooms.push({ from: r.x + 40, to: r.x + 600 });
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
    // The agenda, folded. It has never been so useful.
    ["Paper boat", 640, (r) => {
      r.floor(0, 96);
      r.floor(544, 96);
      r.gap(96, 448, 0, "still");
      r.glide("paperboat", "paperboat", 104, 296, 104, [[432, 296]], 58, { glide: { wait: 0.6 } });
      r.arc(200, 480, 246, 12, 6);
      r.mark("flotilla", 96, 296, { w: 448 });
    }],
    // Over the top on the pier, or sit down and let the boat take him round.
    ["Once around the harbour", 1440, (r) => {
      r.floor(0, 160);
      r.floor(1264, 176);
      r.gap(160, 1104, 0, "still");
      r.ledge(24, 248, 72, { look: "boardwalk" });
      r.ledge(104, 200, 72, { look: "boardwalk" });
      r.ledge(192, 152, 1040, { look: "boardwalk" });
      r.bench(700, 56, 152);
      r.glide("fishboat", "fishboat", 168, 292, 124, [[1132, 292], [168, 292]], 38, { glide: { wait: 1.2, stop: 3, loop: true } });
      r.mark("flotilla", 160, 296, { w: 1104 });
      r.mark("gullfollow", 0, 0, { by: "fishboat" });
      r.fish([400, 122], [560, 122], [900, 122], [1060, 122]);
    }],
    // Straight out to sea. Everybody he has met comes with him, and at the end of it is the whale.
    ["The long pier", 2240, (r) => {
      r.block(0, 304, 3520, 12, { look: "boardwalk" });
      r.water(0, 3520, 326, "still");
      r.s.marks.push({ kind: "lanterns", x: 2400, y: 304, w: 5760 });
      r.cp("cp_bay_pier", 72);
      r.ledge(560, 224, 128, { look: "boardwalk" });
      r.ledge(1180, 208, 128, { look: "boardwalk" });
      r.arc(560, 690, 190, 6, 4);
      r.arc(1180, 1310, 174, 6, 4);
      r.bench(300);
      r.bench(1640);
      r.flag(180, 900, 1560, 2060);
    }],
    // Past everybody there is one clear stretch, and his bed goes there: yarn_bed.js.
    ["The end of the pier", 1280, (r) => {
      r.show("whale", 0, 1280, { at: r.x + 330 });
      r.bench(700);
    }],
  ]),
];

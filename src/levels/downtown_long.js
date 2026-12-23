/** Level 2 · Downtown Duncan. Spring awnings. */
import { section } from "./kit.js";

const planter = (r, x) => r.crate(x, 32, 48, undefined, "planter");
export const DOWNTOWN_SECTIONS = [
  section({ index: 1, key: "duncan1", name: "The Station & Station Street", role: "Learn to bounce", scene: "station", exit: "street" }, [
    ["The station", 960, (r) => {
      r.floor(0, 1296);
      r.cp("cp_duncan_park", 48);
      r.s.totems.push({ x: 176, y: 224, w: 36, h: 80, label: "Charles Hoey VC Memorial" }, { x: 704, y: 224, w: 36, h: 80, label: "1912 E&N Heritage Plaque" });
      r.bench(288);
      r.ledge(368, 208, 128, { look: "canopy" });
      planter(r, 560);
      r.loose("case", 304, 620, 640, 664);
      r.bench(800);
      r.prop("spark_duncan_station_kit", 460, { h: 34, w: 86, flat: true });
      r.cast("timbit", 900, 220, "(A pink tail tip slips behind the gable. Nobody else looks up.)");
      r.arc(380, 480, 176, 14, 4);
      r.fish([310, 226], [824, 226]);
      r.mark("footprints", 90, 302, { n: 9 });
      r.snail(470, 440, 550);
    }],
    ["First awning", 640, (r) => {
      r.floor(384, 1856);
      r.gap(336, 48);
      r.bench(96);
      r.awning(168, 208, 1);
      r.ledge(376, 144, 120, { look: "canopy" });
      r.cast("ember", 436, 140, "Awnings throw you. Hold a direction and stay up here.");
      r.arc(224, 400, 116, 22, 6);
      r.sign(60, "Awnings bounce. More stripes, more bounce.");
    }],
    ["Station Street", 1600, (r) => {
      r.floor(688, 912);
      r.gap(640, 48);
      r.cp("cp_duncan_station", 40);
      r.bench(104);
      r.awning(176, 208, 2);
      r.awning(352, 208, 2);
      r.awning(528, 208, 3);
      r.ledge(712, 112, 176, { look: "canopy" });
      r.fairy("fairy_duncan_station", 796, 72, "Tucked under the 1912 station eaves.");
      r.bench(700);
      r.awning(944, 208, 2);
      r.awning(1120, 208, 2);
      r.ledge(1296, 144, 128, { look: "canopy" });
      planter(r, 960);
      planter(r, 1264);
      r.snail(300, 240, 460);
      r.frog(1100, 1040, 1230);
      r.mark("footprints", 60, 302, { n: 14 });
      for (const x of [232, 408, 1000, 1176]) r.fish([x, 126], [x + 88, 96]);
      r.fish([600, 76], [1340, 112], [1380, 112]);
      r.pickup("heart", 1350, 114);
      r.prop("spark_duncan_clock", 1500, { h: 64, y: 230, stand: "air" });
    }],
  ]),
  section({ index: 2, key: "duncan2", name: "Craig Street", role: "Wait for it", scene: "downtown", exit: "street" }, [
    ["Everybody's crossing", 1344, (r) => {
      r.floor(0, 720);
      r.floor(784, 1456);
      r.gap(720, 64);
      r.cp("cp_duncan_craig", 48);
      r.cast("dexter", 236, 296, "Not yet. Feel that rumble? Go when I go.");
      r.hazard("traffic", 304, 250, 128, 54, { cycle: { on: 1.9, off: 2.3, phase: 0.4 } });
      r.prop("spark_duncan_crosswalk", 284, { h: 76, id: "signal" });
      r.bench(464);
      r.awning(536, 208, 2);
      r.ledge(704, 144, 112, { look: "canopy" });
      r.hazard("gutter", 600, 222, 30, 82, { cycle: { on: 0.9, off: 2.2, phase: 0 } });
      r.awning(848, 208, 2);
      r.hazard("traffic", 1056, 250, 128, 54, { cycle: { on: 1.9, off: 2.3, phase: 2.2 } });
      r.prop("spark_duncan_crosswalk", 1036, { h: 76, id: "signal" });
      r.arc(550, 760, 112, 20, 5);
      r.fish([904, 126], [992, 100], [1100, 210]);
      r.mark("footprints", 60, 302, { n: 14 });
      r.awning(1024, 208, 2);
      r.ledge(1200, 144, 96, { look: "canopy" });
    }],
    ["Through the café", 896, (r) => {
      r.mark("cafe", 96, 88, { w: 560, h: 216 });
      r.ledge(144, 256, 448, { look: "counter" });
      r.loose("mug", 256, 176, 212, 262, 300, 352, 402, 440, 500, 540);
      r.loose("plate", 256, 196, 240, 330, 380, 470);
      r.ledge(288, 192, 96);
      r.arc(170, 560, 214, 24, 8);
      r.pickup("heart", 330, 162);
      planter(r, 720);
    }],
  ]),
  section({ index: 3, key: "duncan3", name: "The Plaza & a Wrong Alley", role: "Air Dash", scene: "downtown", height: 540, exit: "street" }, [
    ["The plaza", 1152, (r) => {
      r.floor(0, 432);
      r.floor(576, 240);
      r.floor(976, 944);
      r.cp("cp_duncan_ccc", 48);
      r.pickup("airDash", 216, 446, "Air Dash! Press it in mid-air");
      r.sign(300, "Jump, then dash.");
      r.gap(432, 144, 0, "trench");
      r.gap(816, 160, 1, "trench");
      r.bench(320);
      r.awning(640, 388, 2);
      r.ledge(520, 324, 80, { look: "canopy" });
      r.ledge(816, 308, 112, { look: "canopy" });
      r.arc(420, 580, 440, 26, 5);
      r.arc(800, 970, 436, 30, 5);
      r.prop("spark_duncan_clock", 720, { h: 64, y: 300, stand: "air" });
      r.fish([560, 296], [870, 280]);
      r.crate(704, 48, 48, undefined, "planter");
    }],
    ["The wrong alley", 768, (r) => {
      r.block(272, 132, 48, 288, { look: "brick" });
      r.block(464, 132, 304, 288, { look: "brick" });
      r.awning(328, 404, 2, 128);
      r.ledge(328, 292, 52, { look: "laundry" });
      r.ledge(404, 244, 52, { look: "laundry" });
      r.ledge(328, 196, 52, { look: "laundry" });
      r.arc(480, 720, 100, 20, 8);
      r.pickup("zoomies", 600, 100);
      r.mark("view", 600, 132);
      r.bench(300);
      r.sign(200, "Nothing up there but the view.");
      r.snail(560, 500, 740);
    }],
  ]),
  section({ index: 4, key: "duncan4", name: "The Number 7", role: "Ride the bus", scene: "downtown", exit: "street" }, [
    ["The bus", 1920, (r) => {
      r.floor(0, 560);
      r.floor(624, 640);
      r.floor(1328, 592);
      r.gap(560, 64);
      r.gap(1264, 64);
      r.cp("cp_duncan_bus", 48);
      r.bench(136);
      r.block(-240, 236, 176, 60, { oneWay: true, look: "bus", kind: "drifting", vx: 118, minX: -240, maxX: 2000, spring: 560 });
      r.block(500, 236, 176, 60, { oneWay: true, look: "bus", kind: "drifting", vx: 118, minX: -240, maxX: 2000, spring: 560 });
      r.block(1240, 236, 176, 60, { oneWay: true, look: "bus", kind: "drifting", vx: 118, minX: -240, maxX: 2000, spring: 560 });
      for (const x of [352, 704, 1072, 1440]) r.ledge(x, 128, 112, { look: "canopy" });
      for (const x of [400, 752, 1120, 1488]) r.fish([x - 24, 98], [x + 8, 98]);
      r.arc(500, 680, 96, 24, 4);
      r.arc(850, 1050, 96, 24, 4);
      r.arc(1220, 1420, 96, 24, 4);
      planter(r, 380);
      planter(r, 900);
      planter(r, 1500);
      r.sign(80, "The bus roof is bouncy. Of course it is.");
      r.mark("footprints", 60, 302, { n: 20 });
      r.pickup("shield", 1740, 272);
    }],
  ]),
  section({ index: 5, key: "duncan5", name: "Rooftops", role: "All of it, fast", scene: "downtown", height: 480, exit: "street" }, [
    ["Rooftops", 1152, (r) => {
      r.floor(0, 224);
      r.cp("cp_duncan_roofs", 40);
      r.bench(88);
      r.awning(136, 328, 3, 88);
      r.block(240, 232, 208, 248, { look: "roof" });
      r.block(544, 208, 224, 272, { look: "roof" });
      r.block(864, 232, 288, 248, { look: "roof" });
      r.crate(640, 32, 40, 208, "vent");
      r.crate(980, 32, 40, 232, "vent");
      r.mark("pigeons", 700, 208);
      r.mark("pigeons", 1060, 232);
      r.cast("ember", 330, 228, "I've been up here for ages. You take the scenic route?");
      r.arc(440, 550, 180, 24, 4);
      r.arc(760, 870, 180, 24, 4);
      r.fish([400, 200], [660, 146], [1000, 170]);
    }],
    ["The whole street", 1408, (r) => {
      r.floor(0, 1408);
      r.awning(112, 328, 2);
      r.awning(288, 328, 2);
      r.ledge(464, 272, 112, { look: "canopy" });
      r.hazard("traffic", 604, 370, 128, 54, { cycle: { on: 1.8, off: 2.4, phase: 0.6 } });
      r.prop("spark_duncan_crosswalk", 584, { h: 76, id: "signal" });
      r.awning(640, 328, 2);
      r.awning(816, 328, 3);
      r.block(1000, 232, 160, 200, { look: "roof", bridge: true, oneWay: true });
      r.hazard("gutter", 940, 344, 30, 80, { cycle: { on: 0.9, off: 2.2, phase: 1 } });
      r.crate(420, 32, 48, undefined, "planter");
      r.crate(1230, 32, 48, undefined, "planter");
      r.cast("ember", 1080, 228, "Yes, I did all that. You're welcome.");
      for (const x of [168, 344, 696, 872]) r.fish([x, 246], [x + 88, 220]);
      r.arc(1010, 1150, 200, 16, 5);
      r.bench(64);
      r.mark("rain", 0, 0);
    }],
  ]),
  section({ index: 6, key: "duncan6", name: "A Quiet Alley", role: "Get smudged", scene: "downtown", exit: "street" }, [
    ["The alley", 640, (r) => {
      r.floor(0, 1056);
      r.cp("cp_duncan_alley", 48);
      r.mark("alley", 96, 60, { w: 440, h: 244 });
      r.cast("timbit", 330, 296, "(He holds up a pink can. He looks at you. You look at him. You nod.)", { triggersGraffiti: true, duration: 5.5, holds: "can" });
      r.mark("graffiti", 200, 150);
      r.fish([520, 274]);
    }],
    ["Out of town", 416, (r) => {
      r.crate(60, 32, 48, undefined, "planter");
      r.mark("windows", -100, 72, { w: 430, h: 232 });
      r.arc(100, 300, 250, 10, 5);
    }],
  ]),
];

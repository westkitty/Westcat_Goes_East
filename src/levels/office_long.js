/** Level 1 · Business Business. Knock things over. */
import { G, section } from "./kit.js";

const CO = "office";
export const OFFICE_SECTIONS = [
  section({ index: 1, key: `${CO}1`, name: "Boardroom", role: "Knock things over", scene: "office", exit: "corridor" }, [
    ["The spill", 768, (r) => {
      r.floor(0, 2736);
      r.cp("cp_office_start", 264);
      for (const [i, img] of ["spark_emp1", "spark_emp2_vest", "spark_emp3_tweed", "spark_emp4_bob"].entries()) r.prop(img, 40 + i * 50, { front: true, h: 64, breathe: i });
      r.prop("spark_office_glass", 246, { h: 22 });
      r.prop("spark_office_spill", 290, { h: 20, flat: true });
      r.prop("spark_office_chair", 330, { h: 58 });
      r.sign(312, "Walk into loose things. Keep walking.");
      r.block(400, 256, 128, 48, { look: "desk", slick: true });
      r.push("box1", "file", 452, 208, 40, 48, { edge: 508, to: [596, 256] });
      r.block(652, 208, 84, 96, { look: "cabinet", slick: true });
      r.prop("spark_office_props", 752, { h: 60 });
      r.fish([460, 176], [560, 200], [690, 170]);
    }],
    ["The table", 640, (r) => {
      r.ledge(48, 256, 528, { look: "table" });
      r.loose("mug", 256, 90, 210, 330, 450);
      r.loose("laptop", 256, 140, 270, 400, 520);
      r.loose("plate", 256, 180, 360, 490);
      r.prop("spark_office_chair", 120, { h: 58, behind: true });
      r.prop("spark_office_chair", 300, { h: 58, behind: true });
      r.prop("spark_office_chair", 480, { h: 58, behind: true });
      r.ledge(176, 192, 96);
      r.ledge(368, 192, 96);
      r.arc(60, 560, 216, 36, 9);
      r.pickup("heart", 408, 162);
    }],
    ["Chair ferry", 640, (r) => {
      r.gap(80, 464, 0, "spill");
      r.glide("chair1", "chair", 88, 282, 60, [[250, 282]], 120);
      r.glide("chair2", "chair", 322, 282, 60, [[478, 282]], 120);
      r.cast("ember", 0, 0, "The floor is wet. The chairs have wheels. Do keep up.", { on: "chair2" });
      r.arc(120, 500, 226, 26, 7);
      r.sign(30, "Hop on a chair. It goes by itself.");
    }],
    ["Filing canyon", 688, (r) => {
      r.block(368, 144, 96, 160, { look: "cabinet", slick: true });
      r.ledge(64, 256, 64, { id: "drawer1", look: "drawer" });
      r.ledge(160, 208, 64, { id: "drawer2", look: "drawer", needs: "drawer1" });
      r.ledge(256, 160, 80, { id: "drawer3", look: "drawer", needs: "drawer2" });
      r.ledge(144, 112, 64, { id: "drawer4", look: "drawer", needs: "drawer3" });
      r.prop("spark_office_cooler", 30, { h: 60 });
      r.fairy("fairy_business_business", 176, 70, "One drawer further than anyone files.");
      r.fish([90, 226], [186, 178], [290, 130], [400, 112]);
    }],
  ]),
  section({ index: 2, key: `${CO}2`, name: "Break Room & Copier", role: "One paw", scene: "office", exit: "corridor" }, [
    ["Break room", 512, (r) => {
      r.floor(0, 1408);
      r.cp("cp_office_break", 40);
      r.ledge(112, 256, 272, { look: "counter" });
      r.loose("mug", 256, 124, 146, 168, 212, 256, 300, 344);
      r.loose("plate", 256, 190, 234, 278, 322, 364);
      r.prop("spark_office_cooler", 84, { h: 60 });
      r.prop("spark_office_agenda", 456, { h: 34 });
      r.cast("dexter", 428, 296, "Nobody needs those cups knocked over. I'm only saying.", { rest: true });
      r.arc(130, 370, 208, 20, 6);
    }],
    ["One paw", 896, (r) => {
      r.block(80, 256, 432, 48, { look: "desk", slick: true });
      r.block(640, 128, 128, 176, { look: "cabinet", slick: true });
      r.push("pencil", "pencil", 150, 248, 24, 8, { speed: 40, nudge: 12, rollSpeed: 110, stopX: 226, knocks: "mug" });
      r.push("mug", "mug", 250, 234, 18, 22, { stuck: true, rollSpeed: 140, stopX: 316, knocks: "jug" });
      r.push("jug", "jug", 336, 212, 32, 44, { stuck: true, rollSpeed: 170, stopX: 414, knocks: "plant" });
      r.push("plant", "plant", 440, 208, 40, 48, { stuck: true, rollSpeed: 90, stopX: 506, to: [548, 256] });
      r.prop("spark_office_printer", 604, { h: 70, id: "copier" });
      r.block(384, 252, 104, 200, { hidden: true, look: "paper", rise: { by: "plant", toY: 224, speed: 26 }, oneWay: true });
      r.block(472, 296, 96, 200, { hidden: true, look: "paper", rise: { by: "plant", toY: 184, speed: 60 }, oneWay: true });
      r.block(552, 300, 96, 200, { hidden: true, look: "paper", rise: { by: "plant", toY: 144, speed: 76 }, oneWay: true });
      r.sign(110, "One pencil. One paw.", 256);
      r.fish([590, 90], [620, 80], [690, 90]);
    }],
  ]),
  section({ index: 3, key: `${CO}3`, name: "Elevator & Way Out", role: "Out of here", scene: "office", height: 720, ground: 664, exit: "daylight", goalNeeds: true }, [
    ["The elevator", 1280, (r) => {
      r.floor(0, 480, 304);
      r.floor(576, 160, 304);
      r.floor(0, 1920, 664);
      r.cp("cp_office_hall", 40, 304);
      r.prop("spark_office_props", 180, { h: 60, y: 304 });
      r.prop("spark_office_chair", 330, { h: 58, y: 304 });
      r.glide("lift", "lift", 480, 304, 96, [[480, 664]], 105, { glide: { wait: 0.6 } });
      r.mark("shaft", 480, 0, { w: 96, h: 664 });
      r.mark("meeting", 200, 420);
      r.mark("meeting", 610, 520);
      r.arc(500, 540, 400, 0, 2);
      r.sign(430, "Stand still. It's an elevator.", 304);
      r.cp("cp_office_lobby", 620);
      r.push("box2", "file", 760, 616, 40, 48, { edge: 838, to: [838, 616] });
      r.block(920, 568, 112, 96, { look: "cabinet", slick: true });
      r.fish([780, 580], [860, 580], [970, 530]);
    }],
    ["The door", 640, (r) => {
      r.glide("chair3", "chair", 0, 642, 60, [[150, 642]], 130);
      r.loose("paper", 664, 230, 300, 370);
      r.cast("timbit", 560, 660, "(Only Smudge can see him. He's pointing at the sunshine.)");
      r.push("doorstop", "stop", 430, 652, 16, 12, { edge: 470, to: [474, 652] });
      r.sign(380, "The last thing to push.");
      r.arc(220, 420, 610, 20, 5);
    }],
  ]),
];
OFFICE_SECTIONS[2].goal = { x: 1280 + 540, y: 604, w: 32, h: 60, look: "daylight", needs: "doorstop" };

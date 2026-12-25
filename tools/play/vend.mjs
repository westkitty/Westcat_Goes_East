/** WeaselVends, all four, by the real keys; then him in his bed: node tools/play/vend.mjs 8792 <folder> */
import { check, errors, finish, mode, open, peek, press, run, OUT, sleep, until } from "./chrome.mjs";
import fs from "node:fs";
import path from "node:path";

const grab = `const grab = () => { const c = document.querySelector("canvas"); const o = Object.assign(document.createElement("canvas"), { width: 640, height: 360 }); o.getContext("2d").drawImage(c, 0, 0, 640, 360); return o; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const strip = (all) => { const s = Object.assign(document.createElement("canvas"), { width: 4 * 404, height: Math.ceil(all.length / 4) * 264 }); const g = s.getContext("2d"); all.forEach((o, i) => g.drawImage(o, X, 100, 400, 260, (i % 4) * 404, Math.floor(i / 4) * 264, 400, 260)); return s.toDataURL("image/jpeg", 0.9); };`;
const save = (name, url) => fs.writeFileSync(path.join(OUT, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64"));
const go = async (li, si, key) => {
  await run(`__peek.startLevel(${li}, ${si}, { hp: 9, score: 0, coins: 0, stageTimer: 0 })`);
  await until(async () => { if ((await mode()) === "playing" && (await run(`return __peek.s?.level?.key === "${key}" && !__peek.s.postcard`))) return true; await press("Enter", 60); await sleep(400); return false; }, 40);
};
await peek();
await open({ interlude: { now: null, done: ["dexter", "ember", "timbit"] }, left: Object.fromEntries(["office", "downtown", "river", "trees", "trestle", "owl", "bay"].map((k) => [`yarn:${k}`, "yes"])) }, { levelIndex: 0, sectionIndex: 0 });
await check("vend", async () => {
  await go(1, 5, "duncan6");
  await run(`const { s } = __peek; await new Promise((r) => setTimeout(r, 300)); Object.assign(s.player, { x: s.vend.sign.x + 20, y: s.level.ground - 30, vx: 0, vy: 0 }); s.feel.card = null; __peek.snapCamera(s.camera, s.player);`);
  await sleep(900);
  for (const n of [0, 1, 2, 3]) {
    await press("KeyX", 80);
    if ((await run("return __peek.s.vend.what")) !== n) throw new Error(`wanted ${n}: ${JSON.stringify(await run("const { s } = __peek; return [s.vend.near, s.vend.t, s.vend.what, s.vend.held, s.player.x, s.player.y, s.player.onGround, s.vend.sign.x, __peek.mode]"))}`);
    save(`vend-${n}`, await run(`const X = 120; ${grab} const all = []; for (let i = 0; i < 16; i++) { all.push(grab()); await wait(${n === 3 ? 700 : 430}); } return strip(all);`));
    await until(() => run("return __peek.s.vend.t === null"), 15);
  }
  await press("ArrowDown", 80);
  if ((await run("return __peek.s.vend.pick")) !== 1) throw new Error("Down did not light the next one");
});
await check("bed", async () => {
  await go(6, 0, "bay");
  await run(`const { s } = __peek; s.feel.card = null; s.level.shows.find((w) => w.kind === "whale").t = 99; Object.assign(s.player, { x: s.bed.x - 14, y: s.bed.seat.y - 60, vx: 0, vy: 0 }); __peek.snapCamera(s.camera, s.player);`);
  save("bed", await run(`const X = 120; ${grab} const all = []; for (let i = 0; i < 24; i++) { all.push(grab()); await wait(i < 14 ? 620 : 1700); } return strip(all);`));
});
if (errors.length) console.log(errors.join("\n"));
finish();

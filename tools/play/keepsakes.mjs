/** Smudge beside every keepsake and big sign: node tools/play/keepsakes.mjs 8792 <folder> [section key] */
import { LEVELS } from "../../src/levels/index.js";
import { KEEPSAKES, SCENERY } from "../../src/game/last_call.js";
import { errors, finish, mode, open, peek, press, run, OUT, sleep, until } from "./chrome.mjs";
import fs from "node:fs";
import path from "node:path";

await peek();
await open({ interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 0, sectionIndex: 0 }, "s.settings.freeFalls = true");
for (const [li, l] of LEVELS.entries()) for (const [si, s] of l.sections.entries()) {
  if (process.argv[4] ? s.key !== process.argv[4] : !KEEPSAKES[s.key] && !SCENERY[s.key]) continue;
  await run(`__peek.startLevel(${li}, ${si}, { hp: 9, score: 0, coins: 0, stageTimer: 0 })`);
  await until(async () => { if ((await mode()) === "playing" && (await run(`return __peek.s?.level?.key === "${s.key}" && !__peek.s.postcard`))) return true; await press("Enter", 60); await sleep(400); return false; }, 40);
  const url = await run(`const { s } = __peek; const p = s.player; s.feel.card = null; const wait = (ms) => new Promise((r) => setTimeout(r, ms)); const all = [];
    for (const k of s.level.signs.filter((q) => q.bare)) {
      Object.assign(p, { x: k.x - 14 - (k.reach > 60 ? 0 : 38), y: k.y + 16 - 30, vx: 0, vy: 0, hp: 9 }); __peek.snapCamera(s.camera, p); await wait(900); s.feel.card = null; await wait(250);
      const c = document.querySelector("canvas"); const o = Object.assign(document.createElement("canvas"), { width: 640, height: 360 }); o.getContext("2d").drawImage(c, 0, 0, 640, 360); all.push(o); }
    const sheet = Object.assign(document.createElement("canvas"), { width: 1284, height: Math.ceil(all.length / 2) * 364 }); const g = sheet.getContext("2d"); all.forEach((o, i) => g.drawImage(o, (i % 2) * 644, Math.floor(i / 2) * 364)); return sheet.toDataURL("image/jpeg", 0.88);`);
  fs.writeFileSync(path.join(OUT, `keep-${s.key}.jpg`), Buffer.from(url.split(",")[1], "base64"));
  if (errors.length) console.log(s.key, errors.splice(0).join("\n"));
}
finish();

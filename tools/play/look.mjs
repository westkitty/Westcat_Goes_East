/**
 * A picture of the real game at every lantern: node tools/play/look.mjs 8792 <folder> [level numbers, e.g. 3,5]
 * Also says how busy the picture is behind the path, and whether anything went wrong on the way.
 */
import fs from "node:fs";
import path from "node:path";
import { LEVELS } from "../../src/levels/index.js";
import { errors, finish, goOn, mode, open, OUT, press, run, shot, sleep, until } from "./chrome.mjs";

const only = process.argv[4]?.split(",").map(Number);
const found = [];
for (const [levelIndex, l] of LEVELS.entries()) {
  if (only && !only.includes(levelIndex + 1)) continue;
  for (const [sectionIndex, s] of l.sections.entries()) for (const cp of [null, ...(s.checkpoints || [])]) {
    const name = `${levelIndex + 1}-${sectionIndex + 1}-${cp ? cp.id : "start"}`;
    await open({ levelId: l.levelId, checkpointId: cp?.id ?? null, interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex, sectionIndex, checkpointId: cp?.id ?? null });
    await goOn();
    await until(async () => { if ((await mode()) === "playing") return true; await press("Enter", 700); return false; }, 40);
    await sleep(sectionIndex || cp ? 1300 : 5200);
    const got = await run(`const c = document.querySelector("canvas"); const g = c.getContext("2d"); const z = c.width / 640;
      const small = Object.assign(document.createElement("canvas"), { width: 640, height: 360 }); const q = small.getContext("2d"); q.drawImage(c, 0, 0, 640, 360);
      const d = q.getImageData(0, 90, 640, 200).data; let busy = 0; const lum = (i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
      for (let y = 0; y < 199; y++) for (let x = 0; x < 639; x++) { const i = (y * 640 + x) * 4; busy += Math.abs(lum(i) - lum(i + 4)) + Math.abs(lum(i) - lum(i + 2560)); }
      return { url: small.toDataURL("image/jpeg", 0.9), busy: busy / (639 * 199 * 2) }`);
    if (cp === null) await shot(`page-${name}`);
    fs.writeFileSync(path.join(OUT, `${name}.jpg`), Buffer.from(got.url.split(",")[1], "base64"));
    found.push([name, got.busy]);
    if (errors.length) console.log(name, errors.splice(0).join("\n"));
  }
}
found.sort((a, b) => b[1] - a[1]);
console.log(found.map(([n, b]) => `${b.toFixed(1)} ${n}`).join("\n"));
finish();

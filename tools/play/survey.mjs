/**
 * Every part of a section, one picture after another, taken from the running game:
 *   node tools/play/survey.mjs 8792 <folder> 2-3,4-4:1200-3400 [step]
 */
import fs from "node:fs";
import path from "node:path";
import { check, finish, open, OUT, peek, press, run, sleep, until } from "./chrome.mjs";

await peek();
const step = Number(process.argv[5]) || 560;
await open({ interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 0, sectionIndex: 0 }, "s.settings.freeFalls = true");
for (const what of process.argv[4].split(",")) await check(what, async () => {
  const [at, range, high] = what.split(":");
  const [l, n] = at.split("-").map(Number);
  await run(`__peek.startLevel(${l - 1}, ${n - 1}, { hp: 9, score: 0, coins: 0, stageTimer: 0 })`);
  await until(async () => {
    const m = await run("return __peek.mode");
    if (m === "playing" && !(await run("return Boolean(__peek.s?.postcard)")) && (await run(`return __peek.s.level.sectionIndex === ${n}`))) return true;
    await press("Enter", 60);
    await sleep(400);
    return false;
  }, 40);
  const wide = await run("return __peek.s.level.width");
  const [from, to] = range ? range.split("-").map(Number) : [320, wide];
  const url = await run(`const all = []; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let x = ${from}; x < ${to}; x += ${step}) {
      const { s } = __peek; const p = s.player; const L = s.level; s.feel.card = null; __peek.els.stageBanner.classList.add("hidden");
      const tops = L.platforms.filter((q) => !q.hidden && !q.requiresReveal && !q.spring && !q.glide && !q.kind && !q.push && q.look !== "wall" && x > q.x + 4 && x < q.x + q.w - 30 && q.y > ${high ? Number(high) : 0} - 60).map((q) => q.y).sort((a, b) => a - b);
      const y = ${high ? "tops[0]" : "tops[tops.length - 1]"} ?? L.ground;
      Object.assign(p, { x, y: y - 31, vx: 0, vy: 0, hp: 9, invulnTimer: 9, climbing: false });
      __peek.snapCamera(s.camera, p); await wait(420);
      const c = document.querySelector("canvas"); const k = Object.assign(document.createElement("canvas"), { width: 640, height: 360 }); const g = k.getContext("2d"); g.drawImage(c, 0, 0, 640, 360);
      g.fillStyle = "#000"; g.fillRect(0, 0, 120, 12); g.fillStyle = "#fff"; g.font = "10px sans-serif"; g.fillText("${at} x" + x + " y" + Math.round(y), 2, 9); all.push(k);
      if (__peek.mode !== "playing") break;
    }
    const cols = 3; const sheet = Object.assign(document.createElement("canvas"), { width: cols * 644, height: Math.ceil(all.length / cols) * 364 }); const g = sheet.getContext("2d"); all.forEach((k, i) => g.drawImage(k, (i % cols) * 644, Math.floor(i / cols) * 364)); return sheet.toDataURL("image/jpeg", 0.85);`);
  fs.writeFileSync(path.join(OUT, `survey-${at}${range ? `-${range}` : ""}.jpg`), Buffer.from(url.split(",")[1], "base64"));
});
finish();

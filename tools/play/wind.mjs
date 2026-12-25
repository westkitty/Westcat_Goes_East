/**
 * A gust going over, and a room's way in and way out, as strips of pictures:
 *   node tools/play/wind.mjs 8792 <folder> [doors: only the way in and out]
 */
import fs from "node:fs";
import path from "node:path";
import { check, down, finish, open, OUT, peek, press, run, sleep, until, up } from "./chrome.mjs";

await peek();
await open({ interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 0, sectionIndex: 0 }, "s.settings.freeFalls = true");
const start = (l, n) => run(`__peek.startLevel(${l - 1}, ${n - 1}, { hp: 9, score: 0, coins: 0, stageTimer: 0 })`);
const playing = () => until(async () => {
  if ((await run("return __peek.mode")) === "playing" && !(await run("return Boolean(__peek.s?.postcard)"))) return true;
  await press("Enter", 60);
  await sleep(300);
  return false;
}, 40);
/** The stillest moment and the wildest one out of ten seconds, one over the other. */
const pair = async (name) => {
  const url = await run(`const { gustAt } = await import("/src/game/wind.js"); let lo = null; let hi = null; const shot = (g) => { const k = Object.assign(document.createElement("canvas"), { width: 640, height: 360 }); const c = k.getContext("2d"); c.drawImage(document.querySelector("canvas"), 0, 0, 640, 360); return { g, k }; };
    for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 250)); const { s } = __peek; s.elapsed += 0.2; const g = Math.abs(gustAt(s.camera.x + 320)); if (!lo || g < lo.g) lo = shot(g); if (!hi || g > hi.g) hi = shot(g); }
    const c = Object.assign(document.createElement("canvas"), { width: 1280, height: 1440 }); const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.font = "20px sans-serif"; [lo, hi].forEach((q, i) => { x.drawImage(q.k, 0, i * 720, 1280, 720); x.fillStyle = "#fff"; x.fillText(q.g.toFixed(2), 8, i * 720 + 24); }); return c.toDataURL("image/jpeg", 0.88);`);
  fs.writeFileSync(path.join(OUT, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64"));
};
const strip = async (name, each, count, before = "", cols = 2) => {
  const url = await run(`const all = []; ${before};
    for (let i = 0; i < ${count}; i++) {
      await new Promise((r) => setTimeout(r, ${each}));
      const { s } = __peek; const k = Object.assign(document.createElement("canvas"), { width: 640, height: 360 }); const g = k.getContext("2d"); g.drawImage(document.querySelector("#game canvas, canvas"), 0, 0, 640, 360);
      g.fillStyle = "#000"; g.fillRect(0, 0, 210, 12); g.fillStyle = "#fff"; g.font = "10px sans-serif"; g.fillText(i + " t" + s.elapsed.toFixed(2) + " cam" + s.camera.x.toFixed(1) + " view" + (s.view || 1).toFixed(3) + " w" + (s.world.wind?.force || 0), 2, 9); all.push(k);
    }
    const sheet = Object.assign(document.createElement("canvas"), { width: ${cols} * 644, height: Math.ceil(all.length / ${cols}) * 364 }); const g = sheet.getContext("2d"); all.forEach((k, i) => g.drawImage(k, (i % ${cols}) * 644, Math.floor(i / ${cols}) * 364)); return sheet.toDataURL("image/jpeg", 0.88);`);
  fs.writeFileSync(path.join(OUT, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64"));
};
const stand = (x) => run(`const { s } = __peek; const p = s.player; const L = s.level; s.feel.card = null; __peek.els.stageBanner.classList.add("hidden");
  const y = L.platforms.filter((q) => !q.hidden && !q.requiresReveal && !q.kind && !q.push && q.look !== "wall" && ${x} > q.x + 4 && ${x} < q.x + q.w - 30).map((q) => q.y).sort((a, b) => b - a)[0] ?? L.ground;
  Object.assign(p, { x: ${x}, y: y - 31, vx: 0, vy: 0, hp: 9, invulnTimer: 9 }); __peek.snapCamera(s.camera, p)`);
const only = process.argv[4];
for (const [l, n, x] of only ? [] : [[4, 2, 320], [5, 3, 420], [6, 1, 1900], [7, 1, 1120]]) await check(`gust ${l}-${n}`, async () => {
  await start(l, n);
  await playing();
  await stand(x);
  await sleep(500);
  await pair(`gust-${l}-${n}`);
});
await check("way in", async () => {
  await start(4, 2);
  await strip("in", 170, 10);
});
await check("way out", async () => {
  await start(4, 1);
  await playing();
  await sleep(1500);
  await run(`const { s } = __peek; const g = s.level.goal; Object.assign(s.player, { x: g.x - 130, y: g.y + g.h - 31, vx: 0, vy: 0, invulnTimer: 9 }); __peek.snapCamera(s.camera, s.player)`);
  await sleep(300);
  await run("__peek.s.feel.card = null");
  await down("ArrowRight");
  await strip("out", 90, 14);
  await up("ArrowRight");
});
finish();

/**
 * The same places, the same way, for putting two versions side by side:
 *   node tools/play/compare.mjs 8792 <folder> [stations] [WxH]
 * A station is level-section:x. He stands on the lowest floor there and the clock always says the same.
 * One picture each (the canvas alone, no words), and how long pictures were taking.
 */
import fs from "node:fs";
import path from "node:path";
import { check, finish, open, OUT, peek, press, run, send, sleep, until } from "./chrome.mjs";

export const STATIONS = "1-1:900,1-1:2600,1-2:1300,1-3:1500,2-1:700,2-1:2300,2-2:1400,2-3:1500,2-4:1500,2-5:1500,2-6:1500,3-1:1200,3-1:2600,3-2:1500,3-3:1500,3-4:1500,3-5:1500,3-6:1500,4-1:1300,4-2:1300,4-3:1500,4-4:1300,4-5:1300,5-1:1300,5-2:1500,5-3:1500,5-4:1300,5-5:1300,6-1:1300,6-2:1400,6-3:1400,7-1:900,7-1:3200,7-1:5400";
const size = process.argv[5]?.split("x").map(Number);
await peek();
if (size) await send("Emulation.setDeviceMetricsOverride", { width: size[0], height: size[1], deviceScaleFactor: 2, mobile: true, screenWidth: size[0], screenHeight: size[1] });
if (size) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await open({ interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 0, sectionIndex: 0 }, "s.settings.freeFalls = true");
let last = "";
const times = {};
for (const what of (process.argv[4] || STATIONS).split(",")) await check(what, async () => {
  const [at, x] = what.split(":");
  const [l, n] = at.split("-").map(Number);
  if (last !== at) {
    await run(`__peek.startLevel(${l - 1}, ${n - 1}, { hp: 9, score: 0, coins: 0, stageTimer: 0 })`);
    await until(async () => {
      if ((await run("return __peek.mode")) === "playing" && !(await run("return Boolean(__peek.s?.postcard)")) && (await run(`return __peek.s.level.sectionIndex === ${n}`))) return true;
      await press("Enter", 60);
      await sleep(400);
      return false;
    }, 40);
    last = at;
  }
  times[what] = await run(`const { s } = __peek; const p = s.player; const L = s.level; s.feel.card = null; __peek.els.stageBanner.classList.add("hidden");
    const x = ${x}; const tops = L.platforms.filter((q) => !q.hidden && !q.requiresReveal && !q.spring && !q.glide && !q.kind && !q.push && q.look !== "wall" && x > q.x + 4 && x < q.x + q.w - 30).map((q) => q.y).sort((a, b) => a - b);
    const y = tops[tops.length - 1] ?? L.ground;
    const still = () => Object.assign(p, { x, y: y - 31, prevX: x, prevY: y - 31, vx: 0, vy: 0, hp: 9, invulnTimer: 0, climbing: false, facing: 1, onGround: true });
    still(); __peek.snapCamera(s.camera, p);
    for (let i = 0; i < 90; i++) { await new Promise((r) => requestAnimationFrame(r)); still(); }
    // How long the painting itself takes, with nothing left waiting in the graphics card.
    const c = document.querySelector("canvas"); const g = c.getContext("2d"); const took = [];
    for (let i = 0; i < 30; i++) { const was = performance.now(); __peek.paint(); g.getImageData(0, 0, 1, 1); took.push(performance.now() - was); if (i % 5 === 4) { await new Promise((r) => requestAnimationFrame(r)); still(); } }
    s.elapsed = 100; still(); __peek.snapCamera(s.camera, p); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    took.sort((a, b) => a - b); return { usual: +took[15].toFixed(2), slow: +took[28].toFixed(2), low: Boolean(s.lowQuality), x: Math.round(p.x), mode: __peek.mode };`);
  if (size) {
    // A thumb on the picture's buttons, so they are there: Jump held.
    await run(`for (const [id, kinds] of [["tc-down", ["pointerdown", "pointerup"]], ["tc-jump", ["pointerdown"]]]) for (const k of kinds) document.getElementById(id)?.dispatchEvent(new PointerEvent(k, { pointerId: 3, bubbles: true, cancelable: true }))`);
    await sleep(120);
    const { result } = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(OUT, `${what.replace(":", "_")}.png`), Buffer.from(result.data, "base64"));
    return;
  }
  const url = await run(`const c = document.querySelector("canvas"); return new Promise((r) => requestAnimationFrame(() => r(c.toDataURL("image/png"))))`);
  fs.writeFileSync(path.join(OUT, `${what.replace(":", "_")}.png`), Buffer.from(url.split(",")[1], "base64"));
});
fs.writeFileSync(path.join(OUT, "times.json"), JSON.stringify(times, null, 1));
finish();

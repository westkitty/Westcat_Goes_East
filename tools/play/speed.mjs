/** How long one picture takes, by room: node tools/play/speed.mjs 8792 <folder> 7-1:1100,4-2:1100 */
import { finish, open, peek, press, run, sleep, until } from "./chrome.mjs";
await peek();
await open({ interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 0, sectionIndex: 0 }, "s.settings.freeFalls = true");
for (const what of process.argv[4].split(",")) {
  const [at, x] = what.split(":");
  const [l, n] = at.split("-").map(Number);
  await run(`__peek.startLevel(${l - 1}, ${n - 1}, { hp: 9, score: 0, coins: 0, stageTimer: 0 })`);
  await until(async () => {
    if ((await run("return __peek.mode")) === "playing" && !(await run("return Boolean(__peek.s?.postcard)")) && (await run(`return __peek.s.level.sectionIndex === ${n}`))) return true;
    await press("Enter", 60);
    await sleep(400);
    return false;
  }, 40);
  const out = await run(`const { s } = __peek; const p = s.player; Object.assign(p, { x: ${x}, y: s.level.ground - 31, vx: 0, vy: 0, hp: 9, invulnTimer: 99 }); __peek.snapCamera(s.camera, p);
    await new Promise((r) => setTimeout(r, 1200));
    const gaps = []; let last = performance.now();
    for (let i = 0; i < 240; i++) { const now = await new Promise((r) => requestAnimationFrame(r)); gaps.push(now - last); last = now; }
    gaps.sort((a, b) => a - b); return { usual: +gaps[120].toFixed(1), slow: +gaps[228].toFixed(1), low: Boolean(s.lowQuality || s.settings.lowQuality) };`);
  console.log(at, x, JSON.stringify(out));
}
finish();

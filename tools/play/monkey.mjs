/**
 * Hits keys at random in every room, in a real browser, and looks for anything that breaks:
 *   node tools/play/monkey.mjs 8792 <folder> [seconds a room] [1-1,2-3]
 * It says nothing about whether a room is fair or fun. It finds errors, numbers that aren't numbers, a stuck clock and slow pictures.
 */
import { check, down, finish, open, peek, press, run, shot, sleep, until, up } from "./chrome.mjs";

const seconds = Number(process.argv[4]) || 8;
const KEYS = ["ArrowRight", "ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Space", "Space", "KeyX", "ShiftLeft", "Enter"];
let seed = 20261224;
const chance = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
await peek();
await open({ interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 0, sectionIndex: 0 });
const counts = await run(`const { LEVELS } = await import("/src/levels/index.js"); return LEVELS.map((l) => (l.sections || [l]).length)`);
const rooms = process.argv[5]?.split(",").map((r) => r.split("-").map(Number)) || counts.flatMap((n, l) => Array.from({ length: n }, (_, i) => [l + 1, i + 1]));
for (const [l, n] of rooms) await check(`${l}-${n}`, async () => {
  await run(`__peek.startLevel(${l - 1}, ${n - 1}, { hp: 9, score: 0, coins: 0, stageTimer: 0 })`);
  await until(async () => {
    if ((await run("return __peek.mode")) === "playing" && !(await run("return Boolean(__peek.s?.postcard)"))) return true;
    await press("Enter", 60);
    await sleep(300);
    return false;
  }, 40);
  await run(`const w = window.__frames = { n: 0, slow: 0, worst: 0, from: performance.now() }; let last = w.from; const go = (t) => { if (window.__frames !== w) return; const d = t - last; last = t; if (w.n) { w.worst = Math.max(w.worst, d); if (d > 34) w.slow++; } w.n++; requestAnimationFrame(go); }; requestAnimationFrame(go)`);
  const held = new Set();
  const ends = Date.now() + seconds * 1000;
  for (let i = 0; Date.now() < ends; i++) {
    const k = KEYS[Math.floor(chance() * KEYS.length)];
    if (held.has(k)) { held.delete(k); await up(k); } else { held.add(k); await down(k); }
    // Somewhere else in the room now and then, so that all of it gets its share.
    if (i % 14 === 13) await run(`const { s, mode } = __peek; if (mode === "playing" && s?.player && !s.meanwhile) { const x = ${chance()} * (s.level.width - 80); const under = s.level.platforms.filter((q) => !q.hidden && !q.kind && x > q.x && x < q.x + q.w - 20); if (under.length) { const q = under[Math.floor(${chance()} * under.length)]; Object.assign(s.player, { x, y: q.y - 40, vx: 0, vy: 0, hp: 9 }); } }`);
    await sleep(40 + chance() * 160);
  }
  for (const k of held) await up(k);
  const bad = await run(`const s = __peek.s; const out = []; const seen = new Set();
    const look = (v, at, deep) => { if (typeof v === "number") { if (Number.isNaN(v)) out.push(at); return; } if (!v || typeof v !== "object" || seen.has(v) || deep > 5 || v instanceof Element || out.length > 9) return; seen.add(v); for (const k of Object.keys(v)) look(v[k], at + "." + k, deep + 1); };
    look(s, "state", 0);
    const p = s?.player; if (p && (p.y > s.level.height + 400 || p.x < -200 || p.x > s.level.width + 400)) out.push("he is outside the room at " + [p.x | 0, p.y | 0]);
    const big = Object.entries(s || {}).filter(([, v]) => Array.isArray(v) && v.length > 900).map(([k, v]) => k + " has " + v.length); out.push(...big);
    const t = s?.elapsed; let going = false;
    for (let i = 0; i < 20 && !going; i++) { await new Promise((r) => setTimeout(r, 400)); going = __peek.mode !== "playing" || __peek.s !== s || s.elapsed !== t || s.leaving || !__peek.els.pressOn.classList.contains("hidden"); } // a boss's entrance holds the clock for a few seconds, or until he turns the page
    if (!going) out.push("the clock has stopped");
    return out`);
  const f = await run("const w = window.__frames; window.__frames = null; return { fps: w.n / ((performance.now() - w.from) / 1000), slow: w.slow, worst: w.worst }");
  console.log(`      ${l}-${n} ${f.fps.toFixed(0)} pictures a second, ${f.slow} slow, worst ${f.worst.toFixed(0)} ms, ${await run("return __peek.mode")}`);
  if (bad.length) { await shot(`monkey-${l}-${n}`); throw new Error(bad.join("\n      ")); }
});
finish();

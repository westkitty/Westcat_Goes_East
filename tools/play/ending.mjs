/** The carry, the long pier and the whale, in the real game: node tools/play/ending.mjs 8792 <folder> [carry,pier] */
import { check, down, finish, goOn, mode, open, press, run, shot, sleep, until, up } from "./chrome.mjs";

const want = (process.argv[4] || "carry,pier").split(",");
if (want.includes("carry")) await check("the Owl has hold of him all the way", async () => {
  await open({}, { levelIndex: 5, sectionIndex: 0 });
  await goOn();
  await until(async () => (await mode()) === "playing", 20);
  await sleep(1500);
  await run(`const { drawCarry } = await import("/src/game/flight.js"); const c = document.createElement("canvas"); c.width = 1280; c.height = 720;
    c.style.cssText = "position:fixed;inset:0;width:1280px;height:720px;z-index:99999;image-rendering:pixelated"; document.body.append(c); const g = c.getContext("2d");
    g.imageSmoothingEnabled = false; g.fillStyle = "#8fb0c8"; g.fillRect(0, 0, 1280, 720); g.scale(0.5, 0.5);
    [[0.3, 0.3], [0.8, 0.8], [1.1, 1.1], [1.35, 1.35], [1.6, 1.6], [1.9, 1.9], [2.6, 2.6], [3.1, 3.1], [6, 6], [9, 13.4], [9.2, 13.65], [9.6, 14]].forEach(([air, t], i) => { g.save(); g.translate((i % 4) * 640, Math.floor(i / 4) * 480); g.beginPath(); g.rect(0, 0, 638, 478); g.clip(); drawCarry(g, { air, t }, false); g.restore(); });`);
  await shot("carry");
});
if (want.includes("pier")) await check("down the long pier to the whale", async () => {
  await open({}, { levelIndex: 6, sectionIndex: 0, checkpointId: "cp_bay_pier" });
  await goOn();
  await until(async () => { if ((await mode()) === "playing") return true; await press("Enter", 300); return false; }, 30); // past the film on the way in
  await down("ArrowRight");
  for (let i = 0; i < 44 && (await mode()) === "playing"; i++) {
    await sleep(900);
    if (i % 2 === 0 || i > 14) await shot(`pier-${String(i).padStart(2, "0")}`);
  }
  await up("ArrowRight");
  const seen = [];
  for (let i = 0; i < 110; i++) {
    const m = await mode();
    if (seen.at(-1) !== m) seen.push(m);
    if (i % 4 === 0) await shot(`after-${String(i).padStart(2, "0")}-${m}`);
    if (m !== "roll") await press("Enter", 60);
    await sleep(m === "roll" ? 900 : 700);
  }
  console.log(seen.join(" > "));
});
if (want.includes("sounds")) await check("every recorded sound loads, and the song's silence sits just before the leap", async () => {
  const got = await run(`const R = await import("/src/engine/recordings.js"); const c = new OfflineAudioContext(1, 44100, 44100); const bad = [];
    for (const n of R.FILES) { try { const b = await c.decodeAudioData(await (await fetch(R.pathOf(n))).arrayBuffer()); if (!(b.duration > 0.05)) bad.push(n); } catch (e) { bad.push(n + " " + e.message); } }
    const M = await import("/src/engine/music_loops.js"); const { WHALE } = await import("/src/game/showstoppers.js");
    const b = await c.decodeAudioData(await (await fetch(M.MUSIC_TRACKS.sunrise.path)).arrayBuffer()); const d = b.getChannelData(0); const loud = (a, z) => { let s = 0; for (let i = a * b.sampleRate | 0; i < z * b.sampleRate; i++) s += d[i] * d[i]; return +Math.sqrt(s / ((z - a) * b.sampleRate)).toFixed(4); };
    return JSON.stringify({ files: R.FILES.length, bad, up: WHALE.up, before: loud(M.SUNRISE_HIT - 2, M.SUNRISE_HIT - 1), hush: loud(M.SUNRISE_HIT - 0.7, M.SUNRISE_HIT - 0.1), hit: loud(M.SUNRISE_HIT, M.SUNRISE_HIT + 0.5) });`);
  console.log(got);
  if (JSON.parse(got).bad.length) throw new Error("some won't play");
});
finish();

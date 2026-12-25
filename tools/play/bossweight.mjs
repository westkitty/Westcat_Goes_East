/** Frame strips of every boss move: node tools/play/bossweight.mjs 8792 <folder> */
import fs from "node:fs";
import path from "node:path";
import { check, finish, open, OUT, peek, press, run, sleep, until } from "./chrome.mjs";

await peek();
await open({ interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 0, sectionIndex: 0 }, "s.settings.freeFalls = true");
const go = async (l, n) => {
  await run(`__peek.startLevel(${l - 1}, ${n - 1}, { hp: 9, score: 0, coins: 0, stageTimer: 0 })`);
  await until(async () => {
    if ((await run("return __peek.mode")) === "playing" && !(await run("return Boolean(__peek.s?.postcard)")) && (await run(`return __peek.s.level.sectionIndex === ${n}`))) return true;
    await press("Enter", 60);
    await sleep(400);
    return false;
  }, 40);
};
const save = (name, url) => fs.writeFileSync(path.join(OUT, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64"));
/** `each` runs before every picture; `at` gives the middle of the crop in the world. */
const strip = (rows, W, H, shots, every) => run(`
  const rows = ${JSON.stringify(rows)}; const frame = () => new Promise((r) => requestAnimationFrame(r));
  const c = document.querySelector("canvas"); const sheet = Object.assign(document.createElement("canvas"), { width: ${shots} * (${W} + 3), height: rows.length * (${H} + 3) }); const g = sheet.getContext("2d"); g.imageSmoothingEnabled = false;
  for (const [j, move] of rows.entries()) {
    const s = __peek.s; const b = s.boss; const p = s.player; const owl = s.world?.owl;
    const hold = () => { p.invulnTimer = 0.5; p.hp = 9; s.feel.card = null; if (!owl) { p.x = window.__at; p.vx = 0; } };
    if (!owl) {
      b.y = b.baseY ?? b.y; b.x = (b.arenaMinX + b.arenaMaxX) / 2 - 20; window.__at = b.x + (move === "swing" ? -50 : -150); b.climb = null; b.glued = false; b.hurtTimer = 0; b.tier = b.tier || 0;
      Object.assign(b, { plan: [move, "winded"], phase: null, short: 0.6, surprised: true });
      p.y = b.baseY + b.h - 31; __peek.snapCamera(s.camera, p); s.bossClouds && (s.bossClouds.length = 0);
    }
    let i = 0, f = 0;
    while (i < ${shots}) {
      hold(); await frame();
      if (f++ % ${every}) continue;
      const t = owl || { x: b.x + b.w / 2, y: b.baseY + b.h - 45 }; const z = c.width / 640;
      const sx = Math.round(t.x - s.camera.x - ${W} / 2), sy = Math.round(t.y - s.camera.y - ${H} / 2);
      g.drawImage(c, sx * z, sy * z, ${W} * z, ${H} * z, i * (${W} + 3), j * (${H} + 3), ${W}, ${H});
      g.fillStyle = "#fff"; g.font = "9px sans-serif"; g.fillText((owl ? owl.state : b.state + " " + b.phase) + " " + (owl ? owl.timer : b.t || 0).toFixed(2), i * (${W} + 3) + 3, j * (${H} + 3) + 10); i++;
    }
  }
  return sheet.toDataURL("image/jpeg", 0.9);`);
const BOSSES = [["otter", 3, 6, ["run", "hop", "slide", "swing", "puff:low"]], ["squirrel", 4, 5, ["throw", "rush", "slam", "roll"]]];
for (const [who, l, n, moves] of BOSSES) await check(who, async () => {
  await go(l, n);
  await run("const s = __peek.s; const b = s.boss; s.player.x = b.x - 140; s.player.y = (b.baseY ?? b.y) + b.h - 31;");
  // His film, his close-up and his few words come first. He is only ready when his clock has run for a second.
  let ran = 0, last = -1;
  await until(async () => {
    const t = await run("const s = __peek.s; s.player.hp = 9; s.player.invulnTimer = 1; return __peek.mode === 'playing' && s.boss.phase ? s.elapsed + s.boss.t : -1");
    ran = t > 0 && t !== last ? ran + 1 : 0;
    last = t;
    if (ran >= 8) return true;
    if (!ran) await press("Enter", 60);
    await sleep(120);
    return false;
  }, 60);
  save(who, await strip(moves, 130, 110, 16, 5));
});
await check("owl dive", async () => {
  await go(6, 3);
  await run("const s = __peek.s; s.player.x = 1100; s.player.y = 273; __peek.snapCamera(s.camera, s.player)");
  await until(() => run("return __peek.s.world.owl.state === 'aim' && __peek.s.world.owl.timer < 0.5"), 20);
  save("owl_dive", await strip(["a", "b"], 220, 150, 12, 6));
});
await check("owl landing", async () => {
  await run("const s = __peek.s; s.player.x = s.level.owlRest.x - 100; s.player.y = 273; __peek.snapCamera(s.camera, s.player)");
  await until(() => run("const s = __peek.s; const r = s.level.owlRest; s.player.hp = 9; return s.world.owl.state === 'landing' && Math.hypot(r.x - s.world.owl.x, r.y - s.world.owl.y) < 150"), 20);
  save("owl_land", await strip(["a", "b"], 220, 150, 12, 6));
});
finish();

/**
 * The three Meanwhile parts laid out from end to end, drawn by the game itself, so the maps can't be wrong:
 *   node tools/play/maps.mjs 8792 docs/level_maps
 */
import fs from "node:fs";
import path from "node:path";
import { check, finish, OUT, PORT, run, send, sleep } from "./chrome.mjs";

await send("Page.navigate", { url: `http://127.0.0.1:${PORT}/tools/play/room.html?blank` });
await sleep(800);
await check("three maps", async () => {
  const got = await run(`const { loadAssetBundle } = await import("/src/engine/assets.js"); const { loadLettering } = await import("/src/game/lettering.js");
    const { INTERLUDES } = await import("/src/interludes/index.js"); const K = await import("/src/interludes/clouds.js");
    const [bundle] = await Promise.all([loadAssetBundle("/assets/manifest.json"), loadLettering()]);
    const quiet = new Proxy({}, { get: () => () => {} }); const io = { audio: { sfx: quiet, setBgmTheme() {}, setBed() {}, setRain() {} }, rumble() {} };
    const one = Object.assign(document.createElement("canvas"), { width: 640, height: 360 }); const g = one.getContext("2d"); g.imageSmoothingEnabled = false;
    const rows = { dexter: [["", 0, 1260, 0], ["", 1260, 2520, 0]], ember: [0, 1, 2, 3].map((i) => ["", i * 1580, (i + 1) * 1580, [300, 300, 250, 20][i]]), timbit: [["", 0, 1700, 90, 1], ["", 1700, 3400, 90, 1], ["", 3360, 4000, 78, 2], ["", 1540, 3080, 90, 3], ["", 60, 1540, 90, 3]] };
    const out = {};
    for (const [id, list] of Object.entries(rows)) {
      const def = INTERLUDES[id]; const wide = Math.max(...list.map((r) => r[2] - r[1]));
      const all = Object.assign(document.createElement("canvas"), { width: wide, height: list.length * 370 - 10 }); const a = all.getContext("2d"); a.fillStyle = "#14101f"; a.fillRect(0, 0, all.width, all.height);
      list.forEach(([, from, to, y, part], n) => {
        const s = def.make(null); const v = def.view.createView();
        if (part) K.toLantern(s, part === 1 ? 0 : part === 2 ? 6 : K.LANTERN_COUNT - 1), (s.part = part);
        for (let i = 0; i < 4; i++) def.view.stepView(v, s, 1 / 60, io);
        v.t = 4; // past the fade
        for (let x = from; x < to; x += 320) {
          v.cam.x = Math.max(0, x - 160); v.cam.y = y; v.shake = 0;
          g.clearRect(0, 0, 640, 360); def.view.drawView(g, bundle, v, s, { calm: true, closing: 0 });
          const w = Math.min(320, to - x); a.drawImage(one, x - v.cam.x, 0, w, 360, x - from, n * 370, w, 360);
        }
      });
      out[id] = all.toDataURL("image/jpeg", 0.86);
    }
    return out;`);
  for (const [id, url] of Object.entries(got)) fs.writeFileSync(path.join(OUT, `${id}.jpg`), Buffer.from(url.split(",")[1], "base64"));
});
finish();

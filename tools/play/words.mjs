/** Everything that has words on it, one picture each: node tools/play/words.mjs 8792 <folder> [width x height] */
import { check, finish, open, peek, press, run, send, shot, sleep, until } from "./chrome.mjs";

const size = process.argv[4]?.split("x").map(Number);
if (size) await send("Emulation.setDeviceMetricsOverride", { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: size[0] < 900 });
const tag = size ? `-${size[0]}` : "";
await peek();
await open({ interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 0, sectionIndex: 0 }, "s.settings.freeFalls = true");
const go = async (l, n) => {
  await run(`__peek.startLevel(${l}, ${n}, { hp: 9, score: 0, coins: 0, stageTimer: 0 })`);
  await until(async () => {
    if ((await run("return __peek.mode")) === "playing" && !(await run("return Boolean(__peek.s?.postcard)")) && (await run(`return __peek.s.level.sectionIndex === ${n + 1}`))) return true;
    await press("Enter", 60);
    await sleep(400);
    return false;
  }, 40);
};
const stand = (x) => run(`const p = __peek.s.player; Object.assign(p, { x: ${x}, y: __peek.s.level.ground - 31, vx: 0, vy: 0, hp: 9, invulnTimer: 9 }); __peek.snapCamera(__peek.s.camera, p); __peek.s.feel.card = null`);
const only = (id, html) => run(`for (const i of ["companion-cue", "stage-banner", "save-notice", "song-chip", "press-on"]) document.getElementById(i).classList.add("hidden"); const e = document.getElementById("${id}"); ${html ? `e.innerHTML = ${JSON.stringify(html)};` : ""} e.classList.remove("hidden", "is-going")`);
await check("card, sign, notices", async () => {
  await go(0, 0);
  await sleep(500);
  await shot(`card${tag}`);
  await stand(await run("return __peek.s.level.signs[0].x"));
  await run(`document.getElementById("stage-banner").classList.add("hidden"); document.getElementById("companion-cue").classList.add("hidden")`);
  await sleep(700);
  await shot(`sign${tag}`);
  await stand(700);
  await only("companion-cue", `<span class="cue-speaker">Dexter:</span>There is a very good smell coming from the river, and it is getting closer.`);
  await sleep(300);
  await shot(`cue${tag}`);
  await only("stage-banner", "Hold on a moment. Something is coming.");
  await sleep(300);
  await shot(`banner${tag}`);
  await only("save-notice", "Your browser is out of room. This journey may not be kept.");
  await sleep(300);
  await shot(`notice${tag}`);
  await only("song-chip", "♪ The Legendary S'mores Cat");
  await run(`const n = document.getElementById("sticker-note"); n.classList.remove("hidden"); n.innerHTML = "<canvas width=54 height=54></canvas><span>Sticker: Good Boy</span>"`);
  await sleep(500);
  await shot(`chip${tag}`);
  await run(`document.getElementById("sticker-note").classList.add("hidden")`);
});
await check("paused, and with a camera", async () => {
  await press("KeyP");
  await sleep(500);
  await shot(`pause${tag}`);
  await run(`document.getElementById("btn-photo").click()`);
  await sleep(500);
  await shot(`photo${tag}`);
  await press("Escape");
  await sleep(300);
});
await check("a film, with words and a button", async () => {
  await run(`__peek.mode = "paused"; const s = document.getElementById("screen-pause"); s.classList.add("hidden"); const c = document.querySelector(".cutaway-screen"); c.classList.remove("hidden"); c.querySelector(".intro-caption").textContent = "He is not in the building. Has anybody looked under the building?"; document.getElementById("press-on").classList.remove("hidden", "is-hint"); document.getElementById("press-on-word").textContent = "Next"`);
  await sleep(300);
  await shot(`film${tag}`);
  await run(`document.getElementById("press-on").classList.add("is-hint")`);
  await sleep(200);
  await shot(`film-hint${tag}`);
  await run(`document.querySelector(".cutaway-screen").classList.add("hidden"); document.getElementById("press-on").classList.add("hidden"); __peek.mode = "playing"`);
});
await check("the market", async () => {
  await go(6, 0);
  await stand(1960);
  await run(`__peek.s.popups.push({ text: "FISH x3", x: 2000, y: 230, life: 5, maxLife: 5, color: "#ffd447" })`);
  await sleep(300);
  await shot(`market${tag}`);
});
await check("the last line, and one line in a box", async () => {
  await run(`const { renderStinger } = await import("/src/game/epilogue.js"); const { saidIn } = await import("/src/game/lettering.js"); const { FLASH_LINE } = await import("/src/lab/flash.js");
    const c = document.createElement("canvas"); c.width = 640; c.height = 360; c.style.cssText = "position:fixed;inset:0;width:100vw;height:56.25vw;z-index:99999;image-rendering:pixelated"; document.body.append(c); const g = c.getContext("2d");
    renderStinger(g, { phase: "snow", t: 8 }, null); saidIn(g, FLASH_LINE, 12);`);
  await sleep(200);
  await shot(`last-line${tag}`);
});
finish();

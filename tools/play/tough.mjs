/**
 * What happens when things go missing: node tools/play/tough.mjs 8792 <folder>
 * Blocks one kind of file at a time and starts the game; then turns the connection off altogether.
 */
import fs from "node:fs";
import path from "node:path";
import { check, click, errors, finish, goOn, mode, open, OUT, PORT, press, run, send, shot, sleep, until } from "./chrome.mjs";

await send("Network.enable");
const block = (...urls) => send("Network.setBlockedURLs", { urls });
const play = async () => {
  await goOn();
  await until(async () => { if ((await mode()) === "playing") return true; await press("Enter", 300); return false; }, 40);
};
const start = () => open({ levelId: "downtown", interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 1, sectionIndex: 0 });
for (const [what, ...urls] of [
  ["the music", "*assets/music/*"], ["every film", "*.mp4"], ["the small films only", "*media/light/*"], ["our lettering", "*smudge.ttf"], ["the postcards and views", "*showstoppers/postcard*", "*showstoppers/view*", "*business/0*.png", "*media/stills/*"],
]) await check(`without ${what}, he still gets to play`, async () => {
  errors.splice(0);
  await block(...urls);
  await start();
  await play();
  await sleep(1500);
  await shot(`without-${what.replaceAll(" ", "-")}`);
  const real = errors.splice(0).filter((e) => !/Failed to load resource|ERR_BLOCKED/.test(e));
  if (real.length) throw new Error(real.join("\n"));
});
await check("without a level's pictures it says so, and Try Again works once they are back", async () => {
  await block();
  await start();
  await block("*assets/spark/*", "*assets/showstoppers/*");
  await run("location.reload()");
  await sleep(6000);
  for (let i = 0; i < 20 && !(await run("return !document.getElementById('screen-loading').classList.contains('hidden')")); i++) await press("Enter", 300);
  await sleep(1500);
  await shot("no-pictures");
  const stuck = await run("return document.getElementById('screen-loading').innerText");
  if (!/Try|Couldn't/.test(stuck)) throw new Error(`it said: ${stuck}`);
  await block();
  await run("[...document.querySelectorAll('#screen-loading button')].find((b) => b.offsetParent)?.click()");
  await until(async () => (await mode()) === "title", 30);
  errors.splice(0); // the ones it just told him about
});
await check("with no connection at all, what has been played can be played again", async () => {
  await block();
  await start();
  await send("Page.navigate", { url: `http://127.0.0.1:${PORT}/index.html?offline` });
  await sleep(4000);
  await until(() => run("return navigator.serviceWorker?.controller ? true : (location.reload(), false)").then(async (r) => (r || (await sleep(2500), false))), 20);
  const arrive = async () => {
    await until(async () => { if (await run("return window.__GAME_STATUS__?.mode === 'title' && !document.getElementById('screen-title').classList.contains('hidden') && !document.getElementById('screen-title').classList.contains('is-cover')")) return true; await press("Enter"); await sleep(300); return false; }, 40);
    await play();
  };
  await sleep(6000);
  await arrive();
  await sleep(4000);
  await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await run("location.reload()");
  await sleep(2500);
  await arrive();
  await sleep(1500);
  await shot("offline");
  await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await run("for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister()");
});
finish();

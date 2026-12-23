/** One button, in the scenes between the ordinary rooms: node tools/play/one.mjs 8792 <folder> */
import { check, click, finish, goOn, mode, open, press, run, shot, sleep, until } from "./chrome.mjs";

const list = process.argv[4]?.split(",");
const all = ["dexter", "ember", "timbit"];
const level = { dexter: 2, ember: 3, timbit: 5 };
const only = async (want, seconds) => {
  for (let i = 0; i < seconds * 2; i++) {
    if (want(await mode())) return;
    await press("Space", 60);
    await sleep(440);
  }
  await shot("one-stuck");
  throw new Error(`still ${await mode()}`);
};
for (const who of all) if (!list || list.includes(who)) await check(`${who}: the same one button carries it to the end`, async () => {
  await open({ interlude: { now: { id: who, data: null }, done: all.slice(0, all.indexOf(who)) } }, { levelIndex: level[who], sectionIndex: 0 }, "s.settings.oneButton = true");
  await goOn();
  await until(async () => { if ((await mode()) === "interlude") return true; await press("Enter", 400); return false; }, 30);
  await sleep(3500);
  await shot(`one-${who}`);
  await only((m) => m !== "interlude" && m !== "paused", 75);
});
await check("The Throw: he climbs, the button jumps, and he is thrown", async () => {
  await open({ levelId: "trestle", interlude: { now: null, done: all } }, { levelIndex: 4, sectionIndex: 0 }, "s.settings.oneButton = true; s.progress.journal.completedLegs = [1, 2, 3, 4]; s.progress.collection.moments.push('throw')");
  await click("btn-extras");
  await click("btn-levels");
  await sleep(300);
  await run(`[...document.querySelectorAll("#level-grid button")].find((b) => b.textContent === "The Throw").click()`);
  await until(async () => (await mode()) === "throw", 20);
  await sleep(5000);
  await shot("one-throw");
  await only((m) => m !== "throw", 90);
});
finish();

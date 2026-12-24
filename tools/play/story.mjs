/** The three Meanwhile parts, in the real game, in their places in the story: node tools/play/story.mjs */
import { check, click, finish, goOn, hold, mode, open, press, reopen, run, saved, shot, sleep, until } from "./chrome.mjs";

/* ---------- What gets checked ---------- */
const past = async () => { await press("KeyP"); await until(async () => (await mode()) === "paused", 5); await click("btn-carry"); };
const film = async (want) => until(async () => (await mode()) === want, 12);
/** Turns every picture and film until he can play again. */
const turnAll = async (sec = 60) => until(async () => {
  if ((await mode()) === "playing") return true;
  await hold("Enter", 900);
  return false;
}, sec);

await check("river: Dexter, paused, left halfway, come back, over, then the film and Level 4", async () => {
  await open({ levelId: "trees", checkpointId: null, pendingEventId: "ev_l3_business", interlude: { now: { id: "dexter", data: null }, done: [] } }, { levelIndex: 3, sectionIndex: 0 });
  await goOn();
  await film("interlude");
  await sleep(4500);
  await shot("dexter-1");
  await hold("ArrowRight", 900); // to the first log
  await press("KeyX");
  await sleep(300);
  await shot("dexter-2");
  await press("KeyX");
  await press("KeyP");
  await until(async () => (await mode()) === "paused", 4);
  await shot("dexter-pause");
  if (!(await saved()).campaign.interlude.now.data) throw new Error("nothing was written down");
  await click("btn-quit-title");
  await reopen();
  if (!(await run("return document.getElementById('btn-continue').textContent")).includes("Meanwhile")) throw new Error("Continue doesn't say so");
  await goOn();
  await film("interlude");
  await past();
  await until(async () => { await press("Enter"); return (await mode()) !== "interlude"; }, 25);
  if ((await mode()) !== "cutaway") throw new Error(`then ${await mode()}`);
  const { campaign } = await saved();
  if (campaign.interlude.now || campaign.interlude.done[0] !== "dexter" || campaign.pendingEventId !== "ev_l3_business") throw new Error(JSON.stringify(campaign.interlude));
  await turnAll();
  if ((await run("return window.__GAME_STATUS__.levelId")) !== "trees") throw new Error("not in the trees");
});
await check("trees: Ember, then the flash of the four of them, then Level 5", async () => {
  await open({ levelId: "trestle", checkpointId: null, interlude: { now: { id: "ember", data: null }, done: ["dexter"] } }, { levelIndex: 4, sectionIndex: 0 });
  await goOn();
  await film("interlude");
  await sleep(4000);
  await hold("ArrowRight", 700);
  await press("Space", 200);
  await press("ArrowDown");
  await shot("ember-1");
  for (let i = 0; i < 11; i++) { if ((await mode()) !== "interlude") break; await past(); await sleep(350); if (i === 3 || i === 7) await shot(`ember-${i}`); }
  await sleep(3000);
  await shot("ember-end");
  await until(async () => { const m = await mode(); if (m === "interlude") await hold("ArrowRight", 400); if (m === "cutaway") await press("Enter", 300); return m === "limbs"; }, 40);
  await turnAll();
  if ((await run("return window.__GAME_STATUS__.levelId")) !== "trestle") throw new Error("not at the trestle");
});
await check("the fall: Timbit, then the film, then the third part of the mountain", async () => {
  await open({ levelId: "owl_finale", checkpointId: null, finaleRound: 2, interlude: { now: { id: "timbit", data: null }, done: ["dexter", "ember"] } }, { levelIndex: 5, sectionIndex: 1 });
  await goOn();
  await film("interlude");
  await sleep(4000);
  await hold("ArrowRight", 900);
  await shot("timbit-1");
  await past();
  await sleep(2500);
  await shot("timbit-face");
  await past();
  await sleep(2500);
  await shot("timbit-storm");
  for (let i = 0; i < 4 && (await mode()) === "interlude"; i++) { await past(); await sleep(1500); }
  await until(async () => (await mode()) === "cutaway", 25);
  await sleep(900);
  await shot("timbit-film");
  await turnAll();
  if ((await saved()).campaign.interlude.done.length !== 3) throw new Error("not written down");
});
await check("Extras: played again, and nothing written", async () => {
  await reopen();
  const before = JSON.stringify((await saved()).campaign);
  await click("btn-extras");
  await run(`[...document.querySelectorAll("#shelf-buttons button")].find((b) => b.textContent === "Meanwhile").click()`);
  await sleep(1500);
  await shot("extras");
  await run(`document.querySelectorAll("#shelf-body button")[0].click()`);
  await film("interlude");
  await past();
  await sleep(500);
  await press("KeyP");
  await until(async () => (await mode()) === "paused", 4);
  await click("btn-quit-title");
  await sleep(600);
  if ((await mode()) !== "title") throw new Error(await mode());
  if (JSON.stringify((await saved()).campaign) !== before) throw new Error("the journey changed");
});
await check("a finished river goes: card, Dexter, film", async () => {
  await open({ levelId: "trees", checkpointId: null, interlude: { now: null, done: ["dexter"] } }, { levelIndex: 3, sectionIndex: 0 });
  await goOn();
  await turnAll(20);
  if ((await run("return window.__GAME_STATUS__.levelId")) !== "trees") throw new Error("a second helping");
});
finish();

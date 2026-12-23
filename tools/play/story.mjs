/**
 * Plays the real game in a real Chrome with nobody watching: node tools/play/story.mjs [port]
 * Needs the game served on that port. Uses its own empty profile, so no real journey is touched.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PORT = process.argv[2] || 8792;
const OUT = process.argv[3] || path.join(os.tmpdir(), "westcat-story");
fs.mkdirSync(OUT, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "westcat-chrome-"));
const DEBUG = 9400 + Math.floor(Math.random() * 300);
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, "--window-size=1280,720", "--mute-audio", "--autoplay-policy=no-user-gesture-required", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 60 && !target; i++) {
  await sleep(250);
  target = await fetch(`http://127.0.0.1:${DEBUG}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let n = 0;
const waiting = new Map();
export const errors = [];
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { waiting.get(m.id)(m); waiting.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map((a) => a.value || a.description).join(" "));
};
const send = (method, params = {}) => new Promise((r) => { n += 1; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
await send("Runtime.enable");
await send("Page.enable");
export const run = async (code) => {
  const { result } = await send("Runtime.evaluate", { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
};
export const shot = async (name) => {
  const { result } = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
  fs.writeFileSync(path.join(OUT, `${name}.jpg`), Buffer.from(result.data, "base64"));
};
const CODES = { Enter: 13, Space: 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, KeyX: 88, KeyP: 80, ShiftLeft: 16 };
const down = (code) => send("Input.dispatchKeyEvent", { type: "keyDown", code, key: code.replace("Key", "").replace("Space", " "), windowsVirtualKeyCode: CODES[code] });
const up = (code) => send("Input.dispatchKeyEvent", { type: "keyUp", code, key: code.replace("Key", "").replace("Space", " "), windowsVirtualKeyCode: CODES[code] });
export const press = async (code, ms = 70) => { await down(code); await sleep(ms); await up(code); await sleep(90); };
export const hold = async (code, ms) => { await down(code); await sleep(ms); await up(code); };
export const mode = () => run("return window.__GAME_STATUS__?.mode");
export const until = async (what, sec = 20) => {
  for (let i = 0; i < sec * 10; i++) {
    if (await what()) return;
    await sleep(100);
  }
  await shot("stuck");
  throw new Error(`never happened (${await mode()}): ${what}`);
};
/** Puts a journey in the save and opens the game at Continue. */
export async function open(campaign, resume, more = "") {
  await send("Page.navigate", { url: `http://127.0.0.1:${PORT}/tools/play/room.html?blank` });
  await sleep(500);
  await run(`localStorage.clear(); const S = await import("/src/ui/storage.js"); const m = S.createSaveManager(); const s = m.loadSave();
    s.settings.setUp = true; s.progress.unlockedLevel = 7; s.progress.resume = ${JSON.stringify(resume)}; Object.assign(s.progress.campaign, ${JSON.stringify(campaign)}); ${more}; m.writeSave(s);`);
  await reopen();
}
export async function reopen() {
  await send("Page.navigate", { url: `http://127.0.0.1:${PORT}/index.html` });
  await sleep(1500);
  await until(async () => {
    if (await run("return window.__GAME_STATUS__?.mode === 'title' && !document.getElementById('screen-title').classList.contains('hidden') && !document.getElementById('screen-title').classList.contains('is-cover')")) return true;
    await press("Enter");
    await sleep(300);
    return false;
  }, 30);
}
export const saved = () => run("return JSON.parse(localStorage.getItem('westcat_goes_east_save_v1')).progress");
export const click = (id) => run(`document.getElementById("${id}").click()`);
export const goOn = async () => { await click("btn-continue"); };
const results = [];
export async function check(name, fn) {
  const before = errors.length;
  try {
    await fn();
    if (errors.length > before) throw new Error(errors.slice(before).join("\n"));
    results.push([true, name]);
    console.log(`ok    ${name}`);
  } catch (e) {
    results.push([false, name]);
    console.log(`FAIL  ${name}\n      ${e.message}`);
  }
}
export function finish() {
  ws.close();
  chrome.kill();
  console.log(`${results.filter(([ok]) => ok).length} of ${results.length}. Pictures in ${OUT}`);
  process.exit(results.every(([ok]) => ok) ? 0 : 1);
}
process.on("uncaughtException", (e) => { console.log(e.stack); chrome.kill(); process.exit(1); });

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
  await until(async () => { const m = await mode(); if (m === "interlude") await hold("ArrowRight", 400); return m === "limbs"; }, 30);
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
  await past();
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

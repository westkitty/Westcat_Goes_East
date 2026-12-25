/**
 * A real Chrome with nobody watching, for playing the real game. `[port] [folder for pictures]`
 * Needs the game served on that port (8792). Uses its own empty profile, so no real journey is touched.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const PORT = process.argv[2] || 8792;
export const OUT = process.argv[3] || path.join(os.tmpdir(), "westcat-story");
fs.mkdirSync(OUT, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "westcat-chrome-"));
const DEBUG = 9400 + Math.floor(Math.random() * 300);
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, "--window-size=1280,720", "--mute-audio", "--autoplay-policy=no-user-gesture-required", "about:blank"], { stdio: "ignore" });
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 240 && !target; i++) {
  await sleep(250);
  target = await fetch(`http://127.0.0.1:${DEBUG}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null);
}
if (!target) {
  chrome.kill("SIGKILL"); // or it stays open for good, with nobody to close it
  throw new Error("Chrome never answered");
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let n = 0;
const waiting = new Map();
let onPaused = null;
export const errors = [];
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { waiting.get(m.id)(m); waiting.delete(m.id); }
  if (m.method === "Fetch.requestPaused") onPaused?.(m.params.requestId);
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map((a) => a.value || a.description).join(" "));
};
export const send = (method, params = {}) => new Promise((r) => { n += 1; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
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
const CODES = { Enter: 13, Space: 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, KeyX: 88, KeyP: 80, KeyV: 86, ShiftLeft: 16 };
export const down = (code) => send("Input.dispatchKeyEvent", { type: "keyDown", code, key: code.replace("Key", "").replace("Space", " "), windowsVirtualKeyCode: CODES[code] });
export const up = (code) => send("Input.dispatchKeyEvent", { type: "keyUp", code, key: code.replace("Key", "").replace("Space", " "), windowsVirtualKeyCode: CODES[code] });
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
/** Opens a door into the running game for a test: window.__peek. The file itself, and what ships, are not touched. */
export async function peek() {
  const more = "\nwindow.__peek = { paint: () => renderGame(ctx, bundle, gameState, 0), get s() { return gameState; }, get mode() { return mode; }, set mode(m) { mode = m; }, get save() { return save; }, get film() { return cutawayState; }, get audio() { return audio; }, get meanwhile() { return meanwhile; }, startLevel, settleBoss, showOverlay, els, snapCamera, loop, goVisit, endVisit, persistSave, goMeanwhile, startFlight, inputManager };\n";
  await send("Fetch.enable", { patterns: [{ urlPattern: "*/app.js*", requestStage: "Request" }] });
  const src = await fetch(`http://127.0.0.1:${PORT}/app.js`).then((r) => r.text());
  onPaused = (id) => send("Fetch.fulfillRequest", { requestId: id, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "text/javascript" }], body: Buffer.from(src + more).toString("base64") });
}
/** Puts a journey in the save and opens the game at Continue. */
export async function open(campaign, resume, more = "") {
  await send("Page.navigate", { url: `http://127.0.0.1:${PORT}/tools/play/room.html?blank` });
  await sleep(500);
  await run(`localStorage.clear(); const S = await import("/src/ui/storage.js"); const L = await import("/src/levels/index.js"); const m = S.createSaveManager(); const s = m.loadSave();
    s.settings.setUp = true; s.progress.unlockedLevel = 7; const to = ${JSON.stringify(resume)}; L.recordContinueTarget(s.progress, to.levelIndex, to.sectionIndex, to.checkpointId ?? null); Object.assign(s.progress.campaign, ${JSON.stringify(campaign)}); ${more}; m.writeSave(s);`);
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
export const click = (id) => run(`const el = document.getElementById("${id}"); el.focus(); el.click()`);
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
// A profile is over a hundred megabytes, and nobody wants it afterwards.
process.on("exit", () => {
  chrome.kill("SIGKILL");
  try {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 });
  } catch { /* still letting go of it */ }
});
process.on("uncaughtException", (e) => { console.log(e.stack); chrome.kill(); process.exit(1); });


/** Every menu, with the keyboard, the way a person would go round them: node tools/play/menus.mjs 8792 <folder> [width x height] */
import { check, click, errors, finish, open, press, run, send, shot, sleep } from "./chrome.mjs";

const size = process.argv[4]?.split("x").map(Number);
if (size) await send("Emulation.setDeviceMetricsOverride", { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: size[0] < 900 });
const tag = size ? `-${size[0]}` : "";
const showing = () => run(`return document.querySelector(".overlay-screen:not(.hidden)")?.id`);
const where = () => run(`const a = document.activeElement; return a?.id || a?.textContent?.trim().slice(0, 40)`);
/** Anything that can be chosen has to have a name a screen reader can say, and stay inside its panel. */
const faults = () => run(`
  const scr = document.querySelector(".overlay-screen:not(.hidden)"); const out = [];
  for (const el of scr.querySelectorAll("button, input, select, a, [role=slider]")) { if (!el.offsetParent) continue;
    const label = el.getAttribute("aria-label") || el.closest("label")?.textContent || el.textContent || [...(el.labels || [])].map((l) => l.textContent).join(" ") || document.getElementById(el.getAttribute("aria-labelledby") || "")?.textContent;
    const img = el.querySelector("img[alt]:not([alt=''])");
    if (!label?.trim() && !img) out.push("no name: " + (el.id || el.className));
    if (el.tagName === "BUTTON" && !el.querySelector("small") && el.scrollWidth > el.clientWidth + 2) out.push("words don't fit: " + el.textContent.trim().slice(0, 30));
    const r = el.getBoundingClientRect(); if (r.left < -1 || r.right > innerWidth + 1) out.push("off the side: " + (el.id || el.textContent.trim().slice(0, 30)));
    if (${size && size[0] < 900 ? 1 : 0} && el.tagName === "BUTTON" && r.height < 40) out.push("too small for a thumb: " + (el.id || el.textContent.trim().slice(0, 30)) + " " + Math.round(r.height)); }
  if (scr.getAttribute("role") === "dialog" && !scr.getAttribute("aria-label") && !scr.getAttribute("aria-labelledby")) out.push("the panel has no name");
  return [...new Set(out)];`);
async function look(name) {
  await sleep(350);
  await shot(`${name}${tag}`);
  const bad = await faults();
  if (bad.length) throw new Error(`${name}: ${bad.join("; ")}`);
}
const rich = `s.progress.totalCoins = 220; s.progress.journal.visitedSections = ["2-0","2-1","4-1"]; s.progress.journal.completedLegs = [1,2,3,4]; s.progress.campaign.interlude.done = ["dexter","ember","timbit"]`;
await open({ levelId: "trees" }, { levelIndex: 3, sectionIndex: 1 }, rich);
await look("title");
await check("Settings, and back to where he was", async () => {
  await click("btn-options");
  await look("options");
  if ((await where()) !== "opt-volume") throw new Error(`started on ${await where()}`);
  await press("ArrowDown");
  await press("ArrowDown");
  const was = await where();
  await look("options-2");
  await run(`document.getElementById("btn-keys").focus()`);
  await click("btn-keys");
  await look("keys");
  await click("btn-keys-back");
  await sleep(100);
  if ((await where()) !== "btn-keys") throw new Error(`came back to ${await where()}, was ${was}`);
  await press("Escape");
  await sleep(100);
  if ((await showing()) !== "screen-title" || (await where()) !== "btn-options") throw new Error(`${await showing()} ${await where()}`);
});
await check("Checks, and clearing notes asks first", async () => {
  await click("btn-options");
  await run(`document.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyT", shiftKey: true, bubbles: true }))`);
  await click("btn-checks");
  await look("checks");
  await click("btn-notes-clear");
  if (!(await run(`return document.getElementById("btn-notes-clear").textContent`)).includes("?")) throw new Error("it didn't ask");
  await click("btn-checks-back");
  await press("Escape");
});
await check("Extras: every page", async () => {
  await click("btn-extras");
  await look("extras");
  for (const id of await run(`return [...document.querySelectorAll("#shelf-buttons button")].map((b) => b.id)`)) {
    await run(`document.getElementById("${id}").focus()`);
    await click(id);
    await sleep(700);
    await look(id.replace("btn-", ""));
    await press("Escape");
    await sleep(120);
    if ((await where()) !== id) throw new Error(`${id}: came back to ${await where()}`);
  }
  for (const id of ["btn-levels", "btn-skins", "btn-tutorial", "btn-credits"]) {
    await click(id);
    await look(id.replace("btn-", ""));
    await press("Escape");
    await sleep(120);
  }
  await press("Escape");
});
await check("Journeys, and starting over keeps the safe answer in front", async () => {
  await click("btn-slots");
  await look("slots");
  await press("Escape");
  await click("btn-new-game");
  await look("new-game");
  if ((await where()) !== "btn-cancel-new") throw new Error(await where());
  await press("Escape");
});
await check("The Throw can be visited", async () => {
  await click("btn-extras");
  await click("btn-levels");
  await sleep(200);
  await run(`[...document.querySelectorAll("#level-grid button")].find((b) => b.textContent === "The Throw").click()`);
  for (let i = 0; i < 60 && (await run("return window.__GAME_STATUS__.mode")) !== "throw"; i++) await sleep(150);
  if ((await run("return window.__GAME_STATUS__.mode")) !== "throw") throw new Error(await run("return window.__GAME_STATUS__.mode"));
});
if (errors.length) console.log(errors.join("\n"));
finish();

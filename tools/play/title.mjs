/** The title: the film, the menu coming up under it, what he does when he's bored, and Start: node tools/play/title.mjs 8792 <folder> [how far, 0-7] */
import { check, click, down, errors, finish, mode, open, press, run, send, shot, sleep, until, up, PORT } from "./chrome.mjs";

const at = Number(process.argv[4] || 0);
const menu = () => run(`const e = document.getElementById("screen-title"); return !e.classList.contains("hidden") && !e.classList.contains("is-cover")`);
const again = async () => {
  await send("Page.navigate", { url: `http://127.0.0.1:${PORT}/index.html` });
  await sleep(1200);
  for (let i = 0; i < 40 && (await mode()) !== "title"; i++) { if ((await mode()) === "stamp") await press("Enter", 400); await sleep(60); }
};
const rich = `s.progress.journal.completedLegs = [1,2,3,4,5]; s.progress.journal.visitedSections = ["2-0"];`;
await open(at > 6 ? { stingerSeen: true } : {}, { levelIndex: Math.min(at, 6), sectionIndex: 1 }, `${rich} s.progress.unlockedLevel = ${Math.min(7, at + 1)};`);
await check("the film plays, and the menu comes up while it is still going", async () => {
  await again();
  for (let i = 0; i < 9; i++) { await shot(`film-${i}`); await sleep(700); }
  if (!(await menu())) throw new Error("no menu");
  if (!(await run(`return ["btn-continue", "btn-play"].includes(document.activeElement?.id)`))) throw new Error("nothing chosen");
});
await check("bored: down behind the table, up on it, the nameplate, and back", async () => {
  await sleep(9000);
  for (let i = 0; i < 30; i++) { await shot(`bored-${String(i).padStart(2, "0")}`); await sleep(520); }
});
await check("a press gets past the film", async () => {
  await again();
  await sleep(1300);
  await press("Enter");
  await sleep(150);
  await shot("past-0");
  if (!(await menu())) throw new Error("still waiting");
  await sleep(600);
  await shot("past-1");
  if ((await mode()) !== "title") throw new Error(`that press did something else: ${await mode()}`);
});
await check("Start: he goes, and so does the name", async () => {
  await run(`document.getElementById("btn-new-game").click()`);
  await sleep(200);
  await run(`document.getElementById("btn-confirm-new").click()`);
  for (let i = 0; i < 7; i++) { await shot(`start-${i}`); await sleep(40); }
  await until(async () => (await mode()) === "opening", 5);
});
finish();

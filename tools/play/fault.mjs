/** Plays "Not My Fault" from Extras with a real browser and real keys: node tools/play/fault.mjs 8792 <folder> */
import { check, click, errors, finish, mode, open, press, run, saved, shot, sleep, until } from "./chrome.mjs";

const pick = (text) => run(`const b = [...document.querySelectorAll("button")].find((q) => q.offsetParent && q.textContent.includes(${JSON.stringify(text)})); if (!b) return false; b.focus(); b.click(); return true`);
const toMeanwhile = async () => {
  await click("btn-extras");
  await until(async () => (await pick("Meanwhile")) || (await sleep(300), false), 10);
  await sleep(500);
};
await check("not there until the ending has been seen", async () => {
  await open({ levelId: "bay" }, { levelIndex: 6, sectionIndex: 0 });
  await toMeanwhile();
  if (await pick("Not My Fault")) throw new Error("it was there");
});
await check("four things, four people, and back to Extras with four of twenty-four seen", async () => {
  await open({ levelId: "bay", stingerSeen: true }, { levelIndex: 6, sectionIndex: 0 });
  await toMeanwhile();
  await shot("fault-extras");
  if (!(await pick("Not My Fault"))) throw new Error("not in Extras");
  await until(async () => (await mode()) === "interlude", 20);
  await sleep(1200);
  await shot("fault-set");
  for (let i = 0; i < 4; i++) await press("Space"), await sleep(250);
  await shot("fault-ready");
  await press("Space");
  for (let i = 0; i < 11; i++) await sleep(1000), await shot(`fault-walk-${String(i).padStart(2, "0")}`);
  await sleep(7000);
  await until(async () => (await saved()).collection.scenes.some((g) => g.startsWith("fault_")), 25);
  await shot("fault-after");
  const seen = (await saved()).collection.scenes.filter((g) => g.startsWith("fault_"));
  if (seen.length !== 4) throw new Error(`${seen.length} seen`);
  await sleep(3000); // the four of them get their say first
  await press("ShiftLeft");
  await until(async () => (await mode()) !== "interlude", 10);
  await sleep(700);
  await shot("fault-back");
  if (errors.length) throw new Error(errors.splice(0).join("\n"));
});
await check("a Meanwhile part opens on its picture", async () => {
  await open({ levelId: "trees", interlude: { now: { id: "dexter", data: null }, done: [] } }, { levelIndex: 3, sectionIndex: 0 });
  await click("btn-continue");
  await until(async () => (await mode()) === "interlude" || (await press("Enter", 200), false), 30);
  await sleep(700);
  await shot("card");
  await sleep(2500);
  await shot("card-gone");
  if (errors.length) throw new Error(errors.splice(0).join("\n"));
});
finish();

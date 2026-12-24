/** How long from a press to the first picture that shows it: node tools/play/press.mjs 8792 */
import { check, finish, goOn, mode, open, press, run, sleep, until } from "./chrome.mjs";
await check("every move shows within three pictures of the press", async () => {
  await open({ levelId: "downtown", interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 1, sectionIndex: 0 });
  await goOn();
  await until(async () => { if ((await mode()) === "playing") return true; await press("Enter", 300); return false; }, 40);
  await sleep(7500); // the postcard has gone by itself
  const late = [];
  for (const [name, code, what] of [["walk", "ArrowRight", "x"], ["jump", "Space", "y"], ["crouch", "ArrowDown", "low"], ["yowl", "KeyX", "yowls"]]) for (let i = 0; i < 4; i++) {
    const n = await run(`const look = () => window.__GAME_STATUS__.${what}; const was = look(); let frames = 0;
      const key = (type) => dispatchEvent(new KeyboardEvent(type, { code: "${code}", bubbles: true }));
      await new Promise(requestAnimationFrame); key("keydown");
      while (look() === was && frames < 30) { await new Promise(requestAnimationFrame); frames += 1; }
      key("keyup"); return frames`);
    late.push([name, n]);
    await sleep(900);
  }
  console.log("      pictures:", late.map(([a, b]) => `${a} ${b}`).join(", "));
  if (late.some(([, n]) => n > 3)) throw new Error("late");
});
finish();

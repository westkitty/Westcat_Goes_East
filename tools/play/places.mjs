/** A picture of any places by name, then the menus: node tools/play/places.mjs 8792 <folder> 2-4,4-4:cp_trees_amber,menus */
import { check, click, finish, goOn, mode, open, press, run, shot, sleep, until } from "./chrome.mjs";

for (const what of (process.argv[4] || "menus").split(",")) await check(what, async () => {
  if (what === "menus") {
    await open({ journey: 1 }, { levelIndex: 6, sectionIndex: 0 }, "s.progress.bossDefeated = true; s.progress.journal.completedLegs = [1,2,3,4,5,6,7]; s.progress.collection.moments.push('whale','domino','salmon')");
    await sleep(500);
    for (const id of ["btn-options", "btn-extras", "btn-levels", "btn-shelf-moments", "btn-shelf-harder", "btn-shelf-gallery"]) {
      const there = await run(`const b = document.getElementById("${id}"); if (!b) return false; b.click(); return true`);
      await sleep(1100);
      await shot(`menu-${there ? id : `${id}-missing`}`);
      if (!/shelf|extras/.test(id)) await press("Escape", 300);
      if (/shelf/.test(id)) { await press("Escape", 300); await run(`document.getElementById("btn-extras").click()`); await sleep(300); }
    }
    return;
  }
  const [at, cp, wait] = what.split(":");
  const [l, s] = at.split("-").map(Number);
  await open({}, { levelIndex: l - 1, sectionIndex: s - 1, checkpointId: cp || undefined });
  await goOn();
  await until(async () => ["playing", "cutaway"].includes(await mode()), 20);
  await sleep(Number(wait) || 2600);
  await shot(`${at}-${cp || "start"}-${wait || ""}`);
  if ((await mode()) === "cutaway") console.log(await run("const v = document.getElementById('cutaway-video') || document.querySelector('video'); return JSON.stringify([v.src.split('/').pop(), v.currentTime, v.paused, v.muted, v.volume, v.className])"));
});
finish();

/** The end of the pier as it plays, one picture after another:  node tools/play/pier.mjs 8792 <folder> */
import fs from "node:fs"; import path from "node:path";
import { check, finish, open, OUT, peek, press, run, sleep, until } from "./chrome.mjs";
await peek();
await open({ interlude: { now: null, done: ["dexter", "ember", "timbit"] } }, { levelIndex: 0, sectionIndex: 0 }, "s.settings.freeFalls = true");
await check("pier", async () => {
  await run(`__peek.startLevel(6, 0, { hp: 9, score: 0, coins: 0, stageTimer: 0 })`);
  await until(async () => { const m = await run("return __peek.mode"); if (m === "playing" && !(await run("return Boolean(__peek.s?.postcard)")) && (await run("return __peek.s.level.key==='bay'"))) return true; await press("Enter", 60); await sleep(400); return false; }, 40);
  const url = await run(`const all=[]; const wait=(ms)=>new Promise(r=>setTimeout(r,ms)); const {s}=__peek; const p=s.player; Object.assign(p,{x:6700,y:273,vx:0,vy:0}); __peek.snapCamera(s.camera,p); s.feel.card=null;
   for(let i=0;i<24;i++){ window.dispatchEvent(new KeyboardEvent("keydown",{code:"ArrowRight",key:"ArrowRight",bubbles:true})); await wait(i<10?430:900);
    const c=document.querySelector("canvas");const k=Object.assign(document.createElement("canvas"),{width:640,height:360});const g=k.getContext("2d");g.drawImage(c,0,0,640,360);g.fillStyle="#fff";g.font="10px sans-serif";g.fillText("x"+Math.round(p.x)+" m"+(s.meeting?.t??-1).toFixed(1)+" w"+(s.level.shows[0].t??-1).toFixed?.(1)+" "+__peek.mode,2,9);all.push(k);}
   const sheet=Object.assign(document.createElement("canvas"),{width:3*644,height:8*364});const g=sheet.getContext("2d");all.forEach((k,i)=>g.drawImage(k,(i%3)*644,Math.floor(i/3)*364));return sheet.toDataURL("image/jpeg",.85);`);
  fs.writeFileSync(path.join(OUT, "pier.jpg"), Buffer.from(url.split(",")[1], "base64"));
});
finish();

// The existing game bootstrap requires a browser. Exercise its actual
// Continue and chapter-transition functions against the real save manager
// and level data while stubbing only rendering, UI, and audio effects.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
import {loadRecords,newRun,openTrail,settleRun} from '../src/game/records.js';
import {medalFor} from '../src/game/rewards.js';
import {keepMedal} from '../src/game/collection.js';
import {createResults} from '../src/game/results.js';
import * as S from '../src/ui/storage.js';
import * as L from '../src/levels/index.js';
import {placeCast} from '../src/game/placement.js';
import {attachStory,WHY} from '../src/game/story.js';
import {stillEventFor} from '../src/game/level_stills.js';
import {bossTune,tuneFor} from '../src/engine/music_loops.js';
import {createAntics,TOUCHES} from "../src/game/antics.js";
import {BAY_FILM,ENTRANCE_FILM,LEAVING_FILM} from '../src/game/story_films.js';
import {setHome} from '../src/game/soft_fall.js';
import {createWorld} from '../src/game/world.js';
import {recordSectionVisit,recordLegComplete} from '../src/game/journal.js';

const src=fs.readFileSync(new URL('../app.js', import.meta.url),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j)};
const code=cut('function refreshTitleMenu()', '\nfunction playCutaway(')+'\n'+cut('function completeStage()', '\nfunction triggerStrandedStinger')+'\n'+cut('  els.btnContinue.addEventListener(', '\n  let extrasFocus');
const makeStore=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))}};
function launch(storage) {
 const manager=S.createSaveManager(storage);const save=manager.loadSave();
 const el={classList:{toggle(){},add(){},remove(){}},focus(){},addEventListener(_,h){ctx.fire=h;}};
 const ctx={createEffects:()=>({}),MUSIC_TRACKS:{},bossTune,tuneFor,newRun,openTrail,settleRun,createResults,writeRecords(){},records:loadRecords(makeStore()),run:null,results:null,arrive(){},echoOf(){},playtest:{note(){}},pace:{isLight:()=>false},structuredClone,attachStory,WHY,stillEventFor,setHome,placeCast,createWorld,paintOutside(){},wordsEnd:()=>0,peekSlots:()=>[],throwScene:null,flight:null,limbFlash:null,bundle:{ready:()=>true},rememberPlace(){},fishIn:()=>0,fishOf:()=>1,startLimbFlash(done){ctx.cutaway={id:"limbs",h:{onComplete:done}};},...L,save,DEFAULT_CAMPAIGN:S.DEFAULT_CAMPAIGN,hasCommittedSave:S.hasCommittedSave,els:{stageBanner:el,btnContinue:{...el},btnPlay:el,btnNewGame:el,hud:el,touch:el},createPlayer:p=>({...p,maxHp:9,hp:9}),persistSave:()=>assert.ok(manager.writeSave(save,{practiceMode:ctx.practiceMode}).ok),
  audio:{unlock(){},setBgmTheme(){},setBed(){},hush(){},setRoom(){},setRain(){}},bedFor(){},sceneIdFor(){},loop:{setPaused(){}},VIEW_W:640,VIEW_H:360,createCamera(){return {};},inputManager:{poll:()=>({}),clearAll(){}},recordSectionVisit,recordLegComplete,showCompanionCue(){},showOverlay(){},syncTouchControlsVisibility(){},syncHud(){},showStageBanner(){},hideStageBanner(){},showPress(){},createFeel:()=>({mood:{}}),createAntics,TOUCHES,createYarn:()=>null,createBed:()=>null,yarnsIn:()=>0,startSetDown:()=>null,canvas:{addEventListener(){}},secretsHere:()=>[],secretMissed:()=>null,attachStrays(){},minutesNow:()=>1,previously:()=>null,visit:null,titleState:{},goneToSee:()=>false,journeyNow:()=>1,medalFor,keepMedal,deed(){},endVisit(){},showResults(card){ctx.results=card;},startPostcard(){},showCard(){},snapCamera(){},driftIn(){},
  playCutaway:(id,h)=>ctx.cutaway={id,h},MEANWHILE_AFTER:{river:'dexter',trees:'ember'},goMeanwhile(id,then){ctx.save.progress.campaign.interlude.now=null;ctx.save.progress.campaign.interlude.done.push(id);ctx.met=[...(ctx.met||[]),id];then();},ENTRANCE_FILM,LEAVING_FILM,BAY_FILM,backToPlay:()=>()=>{},playFilm:(id,then)=>{ctx.films=[...(ctx.films||[]),id];then?.();},endPractice(){ctx.practiceMode=false;},practiceMode:false,mode:'title',gameState:null,currentLevelIndex:0,currentSectionIndex:0};
 vm.createContext(ctx);vm.runInContext(code,ctx);return ctx;
}
function seed(li,si,campaign){
 const storage=makeStore();
 const mgr=S.createSaveManager(storage);
 const save=structuredClone(S.DEFAULT_SAVE);
 save.progress.unlockedLevel=7;
 save.progress.resume={levelIndex:li,sectionIndex:si};
 Object.assign(save.progress.campaign,campaign);
 assert.ok(mgr.writeSave(save).ok);return storage;
}
for (const [li,level] of L.LEVELS.entries()) {
 for (const [si,sec] of level.sections.entries()) for (const cp of sec.checkpoints??[]) {
  test(cp.id+' serialized and reloaded',()=>{
   const storage=seed(li,si,{levelId:level.levelId,checkpointId:cp.id});
   for(let repeat=0;repeat<2;repeat++){
    const c=launch(storage);c.refreshTitleMenu();c.fire();
    assert.equal(c.gameState.respawn.x,cp.x);assert.equal(c.gameState.respawn.y,cp.y);
    const back=JSON.parse(storage.getItem(S.STORAGE_KEY));
    assert.equal(back.progress.campaign.checkpointId,cp.id);
   }
  });
 }
 if(li+1<L.LEVELS.length) test(level.levelId+' completion survives reload to next chapter',()=>{
   const si=level.sections.length-1;
   const storage=seed(li,si,{levelId:level.levelId,checkpointId:null});
   const c=launch(storage);
   c.startLevel(li,si);c.completeStage();
   const fresh=launch(storage);
   fresh.fire();
   for(let film;(film=fresh.cutaway);){fresh.cutaway=null;film.h.onComplete();} // the film, then its picture, then on
   assert.equal(fresh.gameState.level.levelId,L.LEVELS[li+1].levelId);
   assert.equal(fresh.currentSectionIndex,0);
   assert.equal(fresh.save.progress.campaign.checkpointId,null);
   assert.equal(JSON.parse(storage.getItem(S.STORAGE_KEY)).progress.resume.levelIndex,li+1);
 });
}
test('practice completion preserves exact bytes',()=>{
 const storage=seed(1,0,{levelId:L.LEVELS[1].levelId});
 const old=storage.getItem(S.STORAGE_KEY);
 const c=launch(storage);c.practiceMode=true;c.startLevel(1,0);c.completeStage();
 assert.equal(storage.getItem(S.STORAGE_KEY),old);
});
test('pending cutaway and checkpoint agree after reload',()=>{
 const level=L.LEVELS[4],cp=level.sections[0].checkpoints[0];
 const storage=seed(4,0,{levelId:level.levelId,checkpointId:cp.id,pendingEventId:'fixture'});
 const c=launch(storage);c.fire();
 assert.equal(c.gameState,null);c.cutaway.h.onComplete();
 assert.equal(c.gameState.respawn.x,cp.x);assert.equal(c.gameState.respawn.y,cp.y);
});

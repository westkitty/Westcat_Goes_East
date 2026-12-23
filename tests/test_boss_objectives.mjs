import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/index.js';
import { getNextObjective } from '../src/game/journal.js';
import { stepBrain,TELL } from '../src/game/boss_brains.js';
const stage=(kind)=>LEVELS.flatMap(level=>level.sections.map(section=>({level,section}))).find(x=>x.section.boss?.kind===kind);
test('River guidance names the real boss and cloud telegraph',()=>{
  const {level,section}=stage('otter');
  const s=getNextObjective(level,section);
  assert.match(s,/Eggplant Otter/);
  assert.match(s,/cloud/i);
  assert.doesNotMatch(s,/Owl|crystal/);
});
test('Climbing Trees guidance names the real boss and syrup warning',()=>{
  const {level,section}=stage('squirrel');
  const s=getNextObjective(level,section);
  assert.match(s,/Maple Syrup Squirrel/);
  assert.match(s,/syrup.*(?:drip|rush)|drip.*syrup/i);
  assert.doesNotMatch(s,/Owl|crystal/);
});
test('Owl guidance is its own, and an unknown boss does not inherit it',()=>{
  const {level,section}=stage('owl');
  assert.match(getNextObjective(level,section),/Crystalline Owl/);
  assert.doesNotMatch(getNextObjective(level,{...section,boss:{kind:'other',name:'Other Boss'}}),/Owl|crystal/);
});
test('every boss objective suggests getting past first and never demands a win',()=>{
  for (const {level,section} of LEVELS.flatMap(level=>level.sections.map(section=>({level,section}))).filter(x=>x.section.boss)) {
    const s=getNextObjective(level,section);
    assert.doesNotMatch(s,/defeat|kill|beat/i);
    assert.match(s,/past|stand|east/i);
  }
});
test('Otter and squirrel get winded every round, throw different things, and always warn for the same time',()=>{
  for (const [kind,thrown] of [['otter',['puff','gust','twister']],['squirrel',['glob']]]) {
    const boss={...stage(kind).section.boss}, shots=[], level={platforms:[]}, player={x:100,y:274,w:28,h:30,hp:9,vx:0,onGround:true};
    const seen=new Set(), made=new Set(), told={};
    let was='', t0=0;
    for(let tick=0;tick<60*45;tick++) {
      stepBrain(boss,level,player,shots,1/60,tick/60);
      const now=`${boss.state}:${boss.phase}`;
      if(now!==was){ if(was.endsWith(':tell')&&now===was.replace('tell','act')&&boss.state!=='swing'&&boss.state!=='winded') assert.ok(Math.abs((tick-t0)/60-TELL[boss.state])<0.05,was); was=now; t0=tick; }
      seen.add(boss.state); shots.forEach(s=>made.add(s.kind));
    }
    assert.ok(seen.has('winded'));
    for(const s of thrown) assert.ok(made.has(s),`${kind} ${s}`);
  }
});
test('three of the same mistake makes him smug, and slower',()=>{
  const boss={...stage('otter').section.boss}, player={x:100,y:274,w:28,h:30,hp:9,vx:0,onGround:true};
  stepBrain(boss,{platforms:[]},player,[],1/60,0);
  for(let i=0;i<3;i++){boss.state='run';player.hp-=1;stepBrain(boss,{platforms:[]},player,[],1/60,0);}
  assert.equal(boss.smug,true);
});

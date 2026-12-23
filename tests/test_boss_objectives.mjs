import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/index.js';
import { getNextObjective } from '../src/game/journal.js';
import { updateOtterBoss,updateSquirrelBoss } from '../src/game/bosses.js';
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
test('Otter and squirrel reach recovery and emit different hazards on their native timers',()=>{
  for (const [kind,update,launchField] of [['otter',updateOtterBoss,'vx'],['squirrel',updateSquirrelBoss,'vy']]) {
    const boss={...stage(kind).section.boss}, hazards=[], visited=new Set();
    let max=0;
    for(let tick=0;tick<450;tick++) {
      update(boss,{x:100},hazards,1/60,tick/60);
      visited.add(boss.state);
      if(hazards.length) assert.equal(typeof hazards[0][launchField],'number');
      max=Math.max(max,hazards.length);
    }
    assert.ok(visited.has('recovery'));
    assert.ok(max>0);
  }
});

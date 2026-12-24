import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=(path)=>readFileSync(new URL(path,import.meta.url),'utf8');
const src=read('../app.js'), html=read('../index.html');
const slice=(first,last)=>src.slice(src.indexOf(first),src.indexOf(last));
function element() {
 const attrs=new Map(), classes=new Set();
 return { getAttribute:k=>attrs.get(k)??null,setAttribute:(k,v)=>attrs.set(k,String(v)),
  markupWrites:0,set innerHTML(v){this.markupWrites++; this.markup=v},style:{},
  classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x),toggle:(x,on)=>on?classes.add(x):classes.delete(x)} };
}
test('the health meter is named, and no boss has a bar',()=>{
 assert.match(html,/<div id="hud-hearts"[^>]*role="meter"[^>]*aria-label="Health"/);
 assert.doesNotMatch(html,/boss-bar|hud-boss/);
 assert.doesNotMatch(src,/bossWrap|bossMeter|bossFill/);
});
test('actual HUD updates exact health without rewrites on steady frames',()=>{
 const els=Object.fromEntries('hearts lives level coins score timer buffs'.split(' ').map(k=>[k,element()]));
 const player={hp:9,maxHp:9,abilities:{}},boss={active:true,passed:false,name:'Eggplant Otter'};
 const gameState={player,boss,level:{name:'River',sectionName:'Crossing'}};
 const ctx=vm.createContext({gameState,els,save:{progress:{}},practiceMode:false,formatTime:()=>''});
 const start=src.includes('function syncHealthMeter(')?'function syncHealthMeter(':'function syncHud(';
 vm.runInContext(slice(start,'function refreshTitleMenu('),ctx);
 const sync=()=>vm.runInContext('syncHud()',ctx);
 sync();
 assert.equal(els.hearts.getAttribute('aria-valuenow'),'9');
 assert.equal(els.hearts.getAttribute('aria-valuemax'),'9');
 sync(); assert.equal(els.hearts.markupWrites,1);
 player.hp=8; sync();
 assert.equal(els.hearts.getAttribute('aria-valuenow'),'8');
 assert.equal(els.hearts.markupWrites,2);
});

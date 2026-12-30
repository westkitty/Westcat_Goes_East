import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import {ensureBrowserCompatibility} from "../src/engine/browser_compat.js";
test("browser compatibility leaves native data APIs untouched",()=>{
  const natives=[globalThis.structuredClone,Array.prototype.at,String.prototype.at,Array.prototype.findLastIndex];
  ensureBrowserCompatibility();
  assert.deepEqual([globalThis.structuredClone,Array.prototype.at,String.prototype.at,Array.prototype.findLastIndex],natives);
});
test("old-browser fallback preserves game-data graph, sparse arrays and numeric values",()=>{
  const context=vm.createContext({}); vm.runInContext("delete Array.prototype.at; delete String.prototype.at; delete Array.prototype.findLastIndex",context);
  const target=vm.runInContext("globalThis",context);
  ensureBrowserCompatibility(target);
  assert.equal(vm.runInContext("[1,2,3].at(-1)",context),3);
  assert.equal(vm.runInContext("'xy'.at(-1)",context),"y");
  assert.equal(vm.runInContext("[1,3,1].findLastIndex(n=>n===1)",context),2);
  const data={filled:[1,,3],map:new Map(),number:Infinity,undefined:undefined};
  data.self=data;data.map.set("self",data);
  const copy=target.structuredClone(data);
  assert.notEqual(copy,data);assert.equal(copy.self,copy);assert.equal(copy.map.get("self"),copy);
  assert.equal(1 in copy.filled,false);assert.equal(copy.number,Infinity);assert.equal("undefined" in copy,true);
});

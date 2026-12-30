import assert from "node:assert/strict";
import test from "node:test";
import { createLoadQueue } from "../src/engine/assets.js";
test("phone decode queue bounds concurrent work and recovers after failure", async () => {
  const q = createLoadQueue(3);
  let active=0, peak=0;
  const out=await Promise.allSettled(Array.from({length:12},(_,i)=>q(async()=>{
    active++;peak=Math.max(peak,active);
    await new Promise(resolve=>setTimeout(resolve,3));
    active--;
    if(i===4) throw Error("fixture");
    return i;
  })));
  assert.equal(peak,3);
  assert.equal(out.filter(x=>x.status==="fulfilled").length,11);
  assert.equal(out[4].status,"rejected");
  assert.equal(await q(()=>42),42);
});

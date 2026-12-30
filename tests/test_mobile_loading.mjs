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

test("a hung image times out and cannot occupy a phone queue forever", async () => {
  const original = globalThis.Image;
  let created = 0, cleared = 0;
  globalThis.Image = class {
    constructor() { created++; }
    set src(value) { this.url = value; }
    removeAttribute() { cleared++; }
  };
  try {
    const { loadImage } = await import("../src/engine/assets.js");
    await assert.rejects(loadImage("fixture.png", { tries: 2, timeoutMs: 8 }), /Timed out/);
    assert.equal(created, 2);
    assert.equal(cleared, 2);
    const controller = new AbortController();
    const result = loadImage("fixture.png", { timeoutMs: 1000, signal: controller.signal });
    controller.abort();
    await assert.rejects(result, /cancelled/);
    assert.equal(created, 3);
  } finally { globalThis.Image = original; }
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const src = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");

test("the ending plays every time he reaches the end of the Bay, not only the first", () => {
  const i = src.indexOf("const atTheEnd");
  assert.ok(i > 0);
  assert.doesNotMatch(src.slice(i, i + 700), /stingerSeen/);
  assert.match(src.slice(i, i + 500), /allBayPrincipalsSeen\(greeted\)/);
});

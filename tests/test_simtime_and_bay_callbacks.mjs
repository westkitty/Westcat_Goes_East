import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CUTAWAY_EVENTS, getActiveCaption } from "../src/game/cutaways.js";

const appSrc = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");

test("Owl Round 1 and Round 3 transitions use simulation-time pendingAdvanceTimer, not wall-clock setTimeout", () => {
  const fnStart = appSrc.indexOf("function settleBoss()");
  const fnEnd = appSrc.indexOf("function completeSectionOrStage()");
  assert.ok(fnStart >= 0 && fnEnd > fnStart);
  const block = appSrc.slice(fnStart, fnEnd);
  assert.doesNotMatch(block, /setTimeout\s*\(/);
  assert.match(block, /pendingAdvanceTimer/);
  assert.match(block, /pendingAdvanceAction/);
});

test("whoever he meets on the pier is written down once, and nobody stops him for a film there", () => {
  const bayStart = appSrc.indexOf("// Cowichan Bay Epilogue principal encounters");
  const bayEnd = appSrc.indexOf("// Goal", bayStart);
  assert.ok(bayStart >= 0 && bayEnd > bayStart);
  const block = appSrc.slice(bayStart, bayEnd);
  assert.equal(block.match(/seen\.push\(npc\.id\)/g)?.length, 1);
  assert.match(block, /if \(firstTime\)/);
  assert.doesNotMatch(block, /triggersCutaway/);
});

test("ev_after_l1 Mostly caption ends at 8.3s per v6/v7 audio alignment", () => {
  const ev = CUTAWAY_EVENTS.ev_after_l1;
  assert.equal(getActiveCaption(ev, 7.5)?.text, "Mostly.");
  assert.equal(getActiveCaption(ev, 8.35), null);
});

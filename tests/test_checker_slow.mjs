/** The same rooms, played by somebody who is always 0.4 seconds late. */
import assert from "node:assert/strict";
import test from "node:test";
import { abilitiesBefore, LEVELS } from "../src/levels/index.js";
import { solve } from "./campaign_player.mjs";

LEVELS.forEach((level, li) => level.sections.forEach((section, si) => {
  for (const cp of section.checkpoints) test(`${cp.id} waits for a slow player`, () => {
    const run = solve(section, { abilities: abilitiesBefore(li, si), from: { x: cp.x, y: cp.y }, late: 24 });
    assert.ok(run.done, `${level.levelId}-${section.index} from ${cp.id}: ${JSON.stringify(run.best)}`);
  });
}));

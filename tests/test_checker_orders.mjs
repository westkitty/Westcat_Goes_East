/** Limbs stay where they fall, so every way they can have fallen must still leave a way on. */
import assert from "node:assert/strict";
import test from "node:test";
import { abilitiesBefore, LEVELS } from "../src/levels/index.js";
import { solve } from "./campaign_player.mjs";

const fell = (p, spot = p.lodge) => Object.assign(p, { state: "lodged", x: spot.x, y: spot.y, lodge: spot, stood: true });
const outcomes = (p) => (p.lodges ? [p.lodges.left, p.lodges.right] : [p.lodge]);

LEVELS.forEach((level, li) => level.sections.forEach((section, si) => {
  const limbs = section.platforms.map((p, i) => [p, i]).filter(([p]) => p.kind === "branch" && p.state === "cracked");
  if (!limbs.length) return;
  const cases = [["all of them", limbs.flatMap(([p, i]) => [[i, outcomes(p)[0]]])]];
  for (const [p, i] of limbs) outcomes(p).forEach((spot, n) => cases.push([`${p.id || i}${n ? " the other way" : ""}`, [[i, spot]]]));
  for (const [name, down] of cases) test(`${section.name}: still a way on with ${name} already down`, () => {
    // From the last lantern before the limb, and for "all", from the first.
    const x = Math.min(...down.map(([i]) => section.platforms[i].x));
    const from = [...section.checkpoints].filter((c) => c.x <= x).sort((a, b) => b.x - a.x)[0] || section.checkpoints[0];
    const run = solve(section, { abilities: abilitiesBefore(li, si), from: { x: from.x, y: from.y }, change: (lv) => down.forEach(([i, spot]) => fell(lv.platforms[i], spot)) });
    assert.ok(run.done, `${level.levelId}-${section.index}: ${JSON.stringify(run.best)}`);
  });
}));


test("the filing room cannot be left without pushing a file off", () => {
  const section = LEVELS[0].sections[0];
  const file = section.platforms.find((p) => p.id === "fileR");
  const goal = { x: section.platforms.find((p) => p.look === "cabinet" && p.w === 96 && p.x > file.x).x + 60, y: 40, w: 32, h: 72 };
  const room = { ...section, route: (section.route || []).filter(([x]) => x > file.x - 330 && x < file.x + 250), goal, platforms: section.platforms.filter((p) => p.x + p.w > file.x - 380 && p.x < file.x + 460) };
  const from = { x: file.x - 330, y: 274 };
  assert.ok(solve(room, { from }).done, "with files");
  const nailed = { ...room, platforms: room.platforms.map((p) => (p.push ? { ...p, push: undefined } : p)) };
  assert.ok(!solve(nailed, { from, budget: 5000 }).done, "files nailed down");
});

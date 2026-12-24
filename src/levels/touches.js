/**
 * Small things that belong to a place but not to its rules, by section: { kind, x, y, ... }.
 * They are added to that section's marks. x and y are where they stand, in the section's own pixels.
 */
const clue = (cell, x, y, extra) => ({ kind: "clue", cell, x, y, ...extra });

export const TOUCHES = {
  // You can feel a boss coming two rooms early.
  river4: [clue(3, 9020, 304), clue(0, 9160, 304)],
  river5: [clue(1, 1370, 304), clue(2, 1460, 304), clue(0, 1550, 304)],
  trees3: [clue(4, 1200, 1400), clue(5, 2090, 1400), clue(4, 2430, 1296)],
  trees4: [clue(6, 1470, 1024), clue(4, 2620, 880), clue(7, 3340, 880), clue(6, 3860, 880), clue(4, 4240, 160)],
  trestle4: [clue(8, 3550, 192)],
  trestle5: [clue(9, 860, 304), clue(8, 1150, 304), clue(11, 1240, 304)],
  owl1: [clue(8, 300, 1024), clue(10, 940, 1024), clue(9, 1310, 304), clue(10, 4980, 304)],
  // And you have not quite seen the last of them.
  trestle1: [{ kind: "stucksquirrel", x: 660, y: 192 }],
  bay: [{ kind: "otterfloat", x: 2880, y: 332 }],
};

# Final visual pass, 2026-12-25

Looks only. No rule, collision, story, song or approved film changed. Before is `c4aef13`.

## What changed
- **Branches and trunks.** Every branch in the tree levels swells out of its trunk with a knot, tapers without a step, has no seam down it, and never comes out of the far side of its own tree. (`bark.js`, `painted.js`, `painted_pieces.js`)
- **Light.** No more pale stripes on trunks or sticker edge on the cast. Thick things have a shaded side. Leaf light moves over bark. Office furniture throws a shade on the wall. (`stage_light.js`, `light.js`, `finish.js`)
- **Water.** Deeper further down, sun glitter, lamps and lanterns lying in it. At the Bay at night the painted sun is off the sea. (`finish.js`, `dressing.js`, `showstopper_art.js`)
- **Depth.** Haze between the hills and the play. Front plants grow in clumps instead of a flat cut row. Cloud shadows stay on the land. Leaves tumble. (`finish.js`, `scenery.js`, `day.js`)
- **Rain in town.** The road shines and holds the lamps and his feet; wet paws splash and leave prints that dry. (`finish.js`, `feel.js`)
- **Phones.** Buttons light at once and let go slowly; Dash is faint until he has it. Pause can always be reached on a phone held sideways. Badges sit under the picture, not on it, on a phone held upright. (`styles.css`, `app.js`)

## Pictures
`docs/qa/final_before_after_1.jpg`, `_2.jpg`, `_phone.jpg`. Before on the left. Same spot, same clock. Take them again with `tools/play/compare.mjs`.

## Checked
| Check | Result |
| --- | --- |
| `node --test tests/test_*.mjs` | 684 of 684, then one test added and its file run alone: 9 of 9 |
| Python tests, intake, manifest | 8 of 8; pass; 643 assets |
| Syntax and `git diff --check` | clean |
| Browser: story, ending to credits, menus, pier | 5, 2, 5 and 1, all pass |
| Browser: random keys, 6 s in each of 29 rooms | no errors |
| 34 fixed places | no errors |
| Calm, high contrast, lower effects | looked at in a few places |

## Speed
Headless Chrome on this Mac, 8 places, three runs each, old and new by turns. Usual time to paint one picture: 4.2 ms before, 4.7 ms after. A picture has 16.7 ms.
One full set of old pictures was thrown away because the Mac was busy and the old game had dropped to its lower effects.
Random play showed a few single hitches (the longest 533 ms, at the Bay). They did not come back in three more runs of the three worst rooms; the old version had one of its own there.

## Not checked
- A real phone. The phone pictures are Chrome pretending to be one.
- The Dock app, which draws with WebKit, not Chrome. It has not been rebuilt with this.
- A person playing it from start to finish.

# Polish pass, 24 December 2026

Every room was photographed from end to end and looked at. The faults below are the ones found and fixed.

## Learned from other games

- **Celeste** ([its maker on forgiveness](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html)): the game already had nearly all of these kindnesses (late jumps, early presses, corner nudges, ledge catches). The help showed as a small jump in the picture; now it is spread over a tenth of a second.
- **[Scroll Back](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers)**, a study of side-scrolling cameras: ours looked ahead properly but started and stopped with a jerk. It now eases in and out.

## Everywhere

- Camera: the jolt on landing somewhere 80 pixels higher went from 7.3 pixels to 1.9; on starting, stopping and turning, from 1.0 to 0.5.
- Enemies, the Owl, bosses, sparks, thrown things and drifting pieces are drawn between steps, so they move smoothly on fast screens.
- The picture no longer shivers when the action freezes for a hit.
- Signs, talk and banners slide in and out. Pickups pop up and fade, and hidden ones grow into place.
- A lost heart flashes and drains, a regained one pops, and the last one beats.
- Stomped enemies squash flat and drop away. Yowled ones tumble off.
- The score line is only redrawn when it changes. It was being rewritten 60 times a second.
- Unlit lanterns look unlit in the Mac app, and lighting one has a hop and a glow.

## Level by level

- **1 Office**: no fault of its own found. It gets everything above.
- **2 Duncan**: the flat rooftop buildings are painted brick with people in the windows. Three iron balconies and a rooftop that hung in the air have posts. The blank grey box is now the painted drainpipe, which drips before it gushes. A heart no longer hides behind a fish.
- **3 River**: no fault of its own found. It gets everything above.
- **4 Trees**: the syrup branches in 4-4 were drawn backwards. They now grow from the tree, sag as the syrup softens and spring back as it sets. The cedar's floor has real moss, its trunk is no longer cut in two, and the swing hangs from a painted bough. The squirrel's MINE sign uses the game's own lettering, clear of the heart.
- **5 Trestle**: loose boards tip and fall, and new ones lift into place. The river below no longer ends in a hard edge. A stray block of grass is now stone. The crystal bridge arrives a step at a time in place of plain yellow squares.
- **6 Owl**: the boards up the hillside stand on posts, the mud flat blends into the grass, and a heart is clear of the fish.
- **Bay**: no fault of its own found. It gets everything above.

With reduced motion on, the new slides, pops and tumbles are off.

## Not checked

- Played unbroken from start to finish by a person, with a real controller, or on a 120 Hz screen.
- Sound was measured, not listened to.
- Bigfoot is not in. He needs his painted sheet first: see `BIGFOOT_PROMPT.md`.

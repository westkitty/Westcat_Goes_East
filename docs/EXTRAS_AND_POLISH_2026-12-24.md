# Extras, painted scenery and a bug sweep: 24 December 2026

## Who is new
- Andrew and Bryan are extras in the background, in the sprites Andrew supplied. They are never in the same place at the same time until the end pier, where they see each other, run together and cheer.
- Seventeen Bigfoots are spread through the levels. All of them come to the pier at the end.
- The river ends with a party: seals, ducks, ducklings, crabs and frogs. Animals of the game's own celebrate on the pier too.
- Squirtles celebrate at the river's end and on the pier, and Totodiles beside Andrew and Bryan on the pier, in the sprites Andrew supplied. They are Nintendo's characters, here for a private joke in a private gift. Take them out before this is ever public.
- `docs/ART_MAP_4.json` lists every new sheet. `src/game/extras.js` says who stands where.

## What we took from other games
- **Celeste** forgives near misses ([Blizzard Watch](https://blizzardwatch.com/2020/03/13/celeste-developer-game-feel/)). A dash that clips the end of a plank now lands on it.
- **Ori** gets its look from painted layers and many small passes ([Nintendo Life](https://www.nintendolife.com/news/2021/01/feature_moon_studios_on_ori_and_the_will_of_the_wisps_journey_from_xbox_to_switch)). That is why the shapes listed below became paintings.
- **Donkey Kong Country** sends each pickup to its own counter ([Game Developer](https://gamedeveloper.com/design/extra-loops---donkey-kong-country)). Checked: the fish already did, and the counter already jumps.

## What was fixed
- The close-ups at the top and bottom of the picture (ferns, wires and crows, beams, bunting, umbrellas) were drawn by code. They are now paintings.
- The leaf curtain and the plank curtain between places are now painted.
- The office flood was a flat blue slab. It is painted water.
- Gaps in the pavement were flat grey. They are brick going down into the dark.
- The inside of the hollow tree was brown stripes, and its way out was a hard square. It is bark, with a rounded doorway. Every low way through a trunk has the same.
- The mountain floor stopped short when the view pulled back. The rock goes on down.
- "TRY AGAIN" piled up on itself and covered the thought bubble. Words that pop up now make room for each other.
- The bus sign and the "do not push" sign use the game's own lettering.
- The falling drop of syrup is painted.
- The fish over the awnings sat in front of lit windows. They fly above them.
- A new room could catch for up to a second as its curtain opened, because its biggest pictures are handed over in the first few frames. The curtain now waits for them. The worst frame seen in five rooms went from 1233 ms to 33 ms, on a busy machine.

## What was checked
- 622 JavaScript tests and 8 Python tests.
- A real browser, by script: title, menus, story, ending, sound, pier, missing files, and Not My Fault.
- `tools/play/monkey.mjs` (new) hits random keys in all 29 rooms and looks for errors, bad numbers, a stopped clock and slow frames.

## What was not checked
- Nobody has played it from start to finish by hand since these changes.
- No real controller, no 120 Hz screen, and nobody has listened to it.
- Random keys find crashes. They do not say whether a room is fair or fun.

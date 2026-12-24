# Where everything came from

Fill in the last two columns before any public release. "Known" is only what this repository itself shows. Nothing here has been confirmed with whoever made it.

| Files | How many | What they are | Known from the repository | Made by, and with what | Allowed to publish? |
|---|---:|---|---|---|---|
| `assets/sprites/` | 24 | Smudge, creatures, tiles | Added 2026-12-17; the scripts in `tools/` build at least some of the sheets | | |
| `assets/bg/` | 14 | Painted backdrops | Added in the 2026-12-17 overhaul and since | | |
| `assets/ui/` | 2 | Portrait and interface | | | |
| `assets/spark/` | 193 | Scenery, cast sheets, interface | Added 2026-12-22; `tools/spark_assets_specs.json` describes them | | |
| `assets/media/*.mp4` | 3 | Opening, after Level 1, Prevost | Approved films, shown uncut | | |
| `assets/media/business/` | 10 | Search clips | | | |
| `assets/media/stills/` | 12 | Stills used if a film can't play | Taken to match the films | | |
| `assets/music/` | 8 | Approved Round II tracks | Loop points checked in `AUDIO_LOOP_AUDIT.md` | | |
| `assets/music/18_*`, `19_*`, `assets/sounds/get_smudged_1.mp3` | 3 | Arrangements | Cut from approved songs 06, 07 and 08 with `tools/music/arrange.py` | Same as those songs | Same as those songs |
| `assets/showstoppers/owl_nest.png` | 1 | The Owl's nest | Cut from our own `home_owl.png` | Same as that picture | Same as that picture |
| Sound effects and ambience | – | Made in code while playing | `src/engine/audio.js`, `src/engine/ambience.js`; no recordings | This project | Yes, with the code |
| `assets/showstoppers/` (names with `mw_`) | 27 | Pictures for the three Meanwhile parts, and their cards | Delivered by Andrew 2026-12-23; cut and registered here (`docs/ART_MAP.json`) | | |
| `assets/media/light/` | 16 | Smaller copies of the films, whole and uncut | Made here from the originals with `tools/light_films.sh`; originals kept | Same as the originals | Same as the originals |
| `assets/ui/icon_192.png`, `icon_512.png`, `link_preview.jpg` | 3 | Home-screen icons and the picture shown with a link | Icons made from the Dock icon; the preview is a photograph of the game's own title | Same as the cover | Same as the cover |
| Banks, posts, awnings, buses, wind, water edges | – | Drawn in code | `src/game/pieces.js` and neighbours | This project | Yes, with the code |

Also to confirm: the real place names, the station and the public markers shown in Duncan and at Kinsol.

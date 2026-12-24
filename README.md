# West Cat Goes East (v6)

A zero-build-step 2D HTML5 Canvas platformer built by **Stinky Weasel Productions** (Andrew Dolby), starring **Smudge** (West Cat) on a 6-level campaign + Cowichan Bay Epilogue across **Duncan, British Columbia** and the **Cowichan Valley**.

## Features
- **Native `640×360` Modern Pixel-Art Pipeline**: Integer-scaled `640×360` Canvas2D rendering (`imageSmoothingEnabled = false`, `image-rendering: pixelated`) with 585 SHA-256 verified assets (`assets/manifest.json`); pictures load level by level, and the ones the game never draws are not downloaded.
- **Bespoke Boardroom Title Screen & Cutaway Player**: Low boardroom composition matching `start.mp4` frame 1, custom stepped `WEST CAT GOES EAST` wordmark with eastbound arrow, single-gesture audio unlock, inline MP4 playback with timed-still fallback, and fresh-input Skip guard.
- **6-Level Campaign + Cowichan Bay Epilogue**:
  1. *1. Business Business* (Playable boardroom/office departure, `fairy_business_business`, exits to `after_L1.mp4`)
  2. *2. Downtown Duncan* (Charles Hoey VC Memorial Park, 1912 E&N Station, `fairy_duncan_station`, Craig St & CCC Plaza Air Dash, Kenneth St Yellow Footprints, fictional alley `GET SMUDGED` subjective scene)
  3. *3. River Crossing* (Somenos Marsh, `fairy_cowichan_trail`, CVT Rail-Bed Double Jump, Cloud-Blowing Eggplant Otter miniboss)
  4. *4. Climbing Trees* (Koksilah Cedar Gorge, `fairy_climbing_trees`, Maple Syrup Squirrel boss)
  5. *5. Kinsol Trestle* (*The Trestle Has Two Floors*: exposed upper deck vs lower timber line, `fairy_kinsol_bluff`, Ancient Resonator, Owl greeting)
  6. *6. The Owl* (3 continuous rounds: Mount Tzouhalem → Mount Prevost `timbit_catch.mp4` Timbit catch → Cowichan Estuary *Timbit Discovers Timbits* & Owl walkaway; `fairy_tzouhalem_ridge`)
  - *Epilogue · Cowichan Bay* (Safe free-roam waterfront, 8 principal callbacks, stranded Dexter & Ember `"Dude, what the fuck?"` stinger, Credits, safe waterfront return)
- **Two or more big moments in every level**: Domino Floor, Runaway Caboose, Salmon Run, Log Drive, Syrup Flood, Fog Train, Eclipse, the Dive, Lantern Night, the whale and others, listed in Extras → Big Moments.
- **Three-part bosses** with homes, close-ups, clear warnings and quiet mercy. They can be beaten, but getting past pays better.
- **Three journeys, a second journey, harder rooms and rematches, 21 secrets, 30 stickers, a mural, photographs, hats, a duckling.** The full list is `docs/POLISH_CHECKLIST.md`.
- **It fits the player**: four first questions, buttons drawn for the controller in hand, movable touch buttons, plain letters, less motion, a late-night sound setting.
- **An opening stamp, then a card**: Start goes to one black card about the legendary S'mores Cat, and a click, tap, key or button goes on to the opening film.
- **Words along the top**: everything anybody says, and every film caption, is at the top of the screen (above the picture on an upright phone).
- **Approved Round II Soundtrack**: the title, every level, the bosses and the Bay have music (the title shares the Bay's); 16 looped MP3s (`assets/music/`) with audited `loopStart`/`loopEnd` boundaries and boss offset save/restore.
- **Places with a sound**: seven quiet ambience beds made in code (`src/engine/ambience.js`), at least 12 dB under the music. Nothing depends on hearing them.
- **It remembers**: broken limbs, bosses passed or beaten, which floor of the trestle he took and the mess he made are saved, and shown again in the flight and by the people at the Bay (`src/game/left_behind.js`).
- **9 HP & Atomic Fairy Rescue**: Full 9 HP, 6 active Fairy encounters + legacy `fairy_ccc_plaza` migration, uncapped stacking, zero-Fairy checkpoint retry, and write-isolated Practice/Extras.

## Local Launch & Validation

```bash
python3 -m http.server --bind 127.0.0.1 8000
# Open http://127.0.0.1:8000/

python3 tools/verify_intake.py
python3 tools/build_manifest.py --verify
python3 -m unittest discover -s tests -v
node --test tests/test_*.mjs   # 585 checks: every lantern is finished by a scripted player, by one who is 0.4 s late, and with every limb already down
node --check app.js
git diff --check
```

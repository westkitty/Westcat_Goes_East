# Project State

- **Repository:** https://github.com/westkitty/Westcat_Goes_East
- **Branch:** `round1-test-rooms` (test copy; the branch is also on GitHub; the push address here is switched off on purpose)
- **Owner:** Andrew Dolby (Stinky Weasel Productions)
- **Status:** v6 Full Production Implementation plus the Ascension pass, all 47 of its rooms, the Second Pass, the Polish Pass the Showstopper Pass and the Meanwhile Pass below (test copy, not live)
- **Date:** 2026-12-24

## Architecture Summary
- `index.html`, `styles.css`, `app.js`: Entry point, bespoke boardroom title dock, cutaway player, 9-HP HUD, Settings/Extras, and main 60Hz orchestrator.
- `src/engine/`: `loop.js` (60Hz fixed-step), `input.js` (keyboard/gamepad/touch/haptics), `assets.js` (manifest loader), `physics.js`, `music_loops.js` (the 8 approved tracks and two arrangements cut from them), `audio.js` (WebAudio MP3 looper + 16-bit SFX), `ambience.js` (seven beds), `asset_groups.js` (what loads when, and what never does).
- `src/game/`: `title.js` (boardroom pixel-art title), `cutaways.js` (single transition/film owner + timed-still fallback), `bosses.js` (Eggplant Otter & Maple Syrup Squirrel), `epilogue.js` (Cowichan Bay principal cast & Tzouhalem stinger), `fairies.js` (6 active + legacy CCC migration, 9-HP atomic rescue), `companions.js`, `entities.js`, `backgrounds.js`, `renderer.js`, `camera.js` (including the pull-back views), `journal.js`, `left_behind.js` (what the save remembers), `set_pieces.js`, `limb_flash.js`, `flight.js`.
- `src/game/room_rules.js`, `src/game/room_art.js`: rules and looks that belong to one or two rooms each (tested in `tests/test_room_rules.mjs`).
- `src/game/soft_fall.js` (where he is put back, and the only places allowed), `level_stills.js` (a picture after every level), `story.js` (title-card lines, memos, far-off coworkers), `wonders.js` + `wonder_art.js` + `show.js` (the big moment in each level: rules, pictures, sound).
- `src/game/ink.js` (the dark line round props, animals and fish, and the heron), `small_animals.js` (sap beetles, gulls on the ground), `gulls.js` (they settle near him when he rests at the Bay).
- `src/ui/keybinds.js`: which keys do what.
- `src/levels/`: `level1_office.js` .. `level7_bay.js` (6 numbered levels + Cowichan Bay epilogue), `index.js`.
- `src/ui/storage.js`: Schema v2 save manager with raw v1 backup (`westcat_goes_east_save_v1_backup`), practice isolation, corrupt/conflict/quota protection.
- `assets/manifest.json`: 593 SHA-256 verified assets.
- `docs/`: `MEDIA_CONSUMER_LEDGER.md`, `AUDIO_LOOP_AUDIT.md`, `DUNCAN_ROUTE_REGISTER.md`, `PROVENANCE.md` (origins still to confirm before release).

## Playthrough corrections (2026-12-24)
Full list, evidence and what still needs a person: `docs/PLAYTHROUGH_CORRECTIONS.md`.
- **Music rule:** only approved songs 01 to 08, and arrangements cut from them (18, 19 and `get_smudged_1`), ever play. All of it is meant to be a version of "Legendary S'mores Cat". Commit `720670a` had swapped in drafts 09 to 17; they stay in the folder, unused.
- **Run:** hold R2, L2, V or L for 1.3 times the speed. Dash moved to Triangle and the shoulder buttons. He catches a vine by himself when he falls past one.
- **Film order:** a boss's film and the Bay's play on arrival, before he can move, once a journey. The feather film is at the way out of 5-4. Timbit's whale film comes before the cloud; then a stop, a meow, and he hurries. End of 6-1: crash, both down, the Owl up first, film, flight.
- **Words:** people in Duncan and at the Bay know who Smudge is. Smudge only thinks, in brackets. After the mountain: "Smudge will be back, right?" "He won't."
- **Every level ends on a scene** (`src/game/endings.js`), never a bench or a pump.
- **Never use** `film_dexter`: it is the wrong Dexter.
- **Leave alone:** salmon, Timbit's reflection, the papers and ghost train, the whale.
- **A moving piece keeps its own bit of the painting** (`grain` in `painted_pieces.js`). Picking it from where the piece is made logs flicker.
- **Living characters take the room's light** (`relight` in `sheets.js`), except the Owl's colour, which stays blue.
- Tests: `tests/test_corrections.mjs`.

## Memory, syrup and best run (2026-12-23)
- **"The squirrel reset the game" was memory.** The slow pull-back at the end of Duncan baked a new full-size sky for every frame (over 1 GB) until macOS shut the page. Each sky is baked once now and stretched, and `scenery.js` keeps 24 layers at most. Same spot in WebKit: 1,511 MB before, 287 MB after. Never bake a picture at a size that changes from frame to frame.
- **If the page is shut anyway**, the Mac app loads `?back`, which goes straight to the last lantern. The page side was run; a real shutdown in the Dock app was not.
- **One drawing error no longer stops the game** (`loop.js` reports it once and carries on). The bark board can be drawn before its first step, which used to freeze the game at the syrup tap.
- **Syrup** moves continuously: `src/game/syrup.js`, used by the flood and the squirrel's globs and puddles. Drawing only; no rule changed.
- **"Show my best run beside me" is off by default** (`pastRun`). The old `ghost` setting is dropped from saves, because nobody chose it.
- Tests: `tests/test_back_and_syrup.mjs`. Not yet played by a person.

## Meanwhile Pass (2026-12-23)
`docs/NEXT_PLAN.md` is built: three playable parts between levels (`src/interludes/`), the bonus "Not My Fault", and most of a hundred pieces of polish.
- **What was checked and how, and what isn't done:** `docs/MEANWHILE_REPORT.md`. Item by item: `docs/POLISH_CHECKLIST.md`.
- **Never checked by a person:** any of it.
- `src/interludes/`: `crossing` (Dexter), `wayfinder` (Ember), `clouds` (Timbit), `fault` (the bonus). Rules and pictures are in separate files; `index.js` joins them to the game. They are not levels and are never counted as levels.
- `src/game/one_button.js` plays the running for him. `rehearse.js` holds the rules it uses to look ahead.
- `src/engine/films.js` picks the smaller copy of a film; the original is the backup. `sw.js` keeps what has been played for playing offline.
- A missing postcard or view no longer stops the game; a missing sheet still does, with Try Again.

## Showstopper Pass (2026-12-23)
All ten phases of `docs/BUILD_PLAN.md` are built. `docs/POLISH_CHECKLIST.md` goes through the 125 polish items one by one.
- **Not done:** five people playing (item 99), and the speed on a phone (part of item 94).
- **Never checked by a person:** how it plays, how it sounds, and rumble and light colours on a real controller.
- **Speed:** a repeating canvas pattern for moving water cost 20 ms a picture. It is now laid tile by tile (`paintedWater` in `dressing.js`), about 1 ms for the whole room. Don't bring `createPattern` back. Trestle legs are only drawn where they can be seen.
- **Settings → Checks → How smooth it has been** shows real numbers per level on any device.
- **Trailer:** `docs/trailer/west_cat_trailer.mp4`, cut by `tools/make_trailer.mjs`. Kept out of git because of its size, and not posted anywhere.
- **Signposts** talk along the top like everybody else.

## Polish Pass (2026-12-23)
Andrew asked for all 25 suggestions. Nothing was bought, recorded or generated; no rule of movement changed.

**Built (4-19, 21-25)**
- Smudge: `smudge_poses.js` (24 poses cut from his own painted sheet), `gaze.js` (his head follows animals, fish and threats), waiting habits in `cast.js`.
- Sound: `foley.js` (every noise and mumbled voice), `score.js` (music that thins and swells, room echo), crossfades in `audio.js`.
- Picture: `light.js`, `weather.js`, `near.js` (branches, wires, umbrellas in the rain), `furniture.js`, water that reflects.
- Staging: `staging.js` (boss entrances, arriving, leaning in), `curtains.js` (a different way out of every level).
- Replay: `records.js` (best time, fish, stamps and a ghost, kept apart from the save), `results.js` (the card), `secrets.js` (one per level and one at the Bay).
- Menus: `title_life.js`, `trail_map.js`, `src/ui/menu_feel.js`.
- Speed: `src/engine/pace.js` drops the dressing on a machine that can't keep up; Settings can force it either way.

**Made ready, but only people can finish (1-3, 20)**
- `docs/PLAYTEST_SHEET.html`: one page for watching somebody play, plus phone, controller and listening lists.
- Settings > For testing: playtest notes (this device only) and a Checks screen for sounds, buttons and rumble.
- Rough spots ease themselves: after three falls at one lantern the wind drops and falls are free; after five, Pause offers to carry him past. Whether the levels are the right difficulty is still unknown.

**Finishing a level saves before the card is shown**, so closing the game on the card loses nothing.

## Controller (2026-12-23)
DualShock 4 over Bluetooth, checked against how the Mac app's window reports it (standard order, 17 buttons, rumble).
- Left stick or D-pad moves, Cross jumps and chooses, Square or Circle yowls (Circle is Back), L1/R1/L2/R2/Triangle dash, flicking the right stick dashes that way, Options, Share or the touchpad pause.
- `tools/mac_app/main.swift` passes on the touchpad click (web pages never see it) and asks macOS to leave Share alone. The PS button stays with macOS.
- **DualShock 4:** Switching the controller off mid-level pauses. Settings with a list can be changed from the controller.

## Round 3 Bug Sweep & Release Check (2026-12-23)
- **QA Reports:** `docs/qa/BUG_SWEEP_REPORT.md`, `docs/qa/BUG_LEDGER.md`, `docs/qa/COVERAGE.md`.
- **Repairs:** `WGE-BUG-013` (`app.js`: reset `journal` and `bossDefeated` on `startNewCampaignRun`), `WGE-BUG-014` (`src/engine/input.js`: latch <16 ms key taps until `poll()`), `WGE-BUG-015` (`src/engine/foley.js`: `NOISES.entrance` triangle wave).
- **Verified Counts:** `444` manifest assets, `578` Node tests (`575` baseline + `3` in `tests/test_sweep_round3.mjs`), `8` Python tests, Chrome helpers (`look`, `story`, `menus`, `one`, `fault`, `sound`, `tough`, `press`) passing, and WebKit `footprint -p` `188–290 MB` (`p50 = 17 ms`) post-fix. Not yet played by a person.

## Third delivery (2026-12-23)
- Painted pieces, 16 story films with their own sound, recorded sounds and voices, and the whale song are in. The ending is the long pier and the whale.
- Checked: 585 manifest assets, 585 Node tests, 8 Python tests, every checkpoint and the ending looked at in Chrome. Not played start to finish by a person, and nothing listened to.
- Waiting: the Knot-hole room, and about 20 smaller sheets listed under NOT_DRAWN in `src/engine/asset_groups.js`.

# Project State

- **Repository:** https://github.com/westkitty/Westcat_Goes_East
- **Branch:** `round1-test-rooms` (test copy; the branch is also on GitHub; the push address here is switched off on purpose)
- **Owner:** Andrew Dolby (Stinky Weasel Productions)
- **Status:** v6 Full Production Implementation plus the Ascension pass, all 47 of its rooms, the Second Pass and the Polish Pass below (test copy, not live)
- **Date:** 2026-12-23

## Architecture Summary
- `index.html`, `styles.css`, `app.js`: Entry point, bespoke boardroom title dock, cutaway player, 9-HP HUD, Settings/Extras, and main 60Hz orchestrator.
- `src/engine/`: `loop.js` (60Hz fixed-step), `input.js` (keyboard/gamepad/touch/haptics), `assets.js` (manifest loader), `physics.js`, `music_loops.js` (8 Round II track loop metadata), `audio.js` (WebAudio MP3 looper + 16-bit SFX), `ambience.js` (seven beds), `asset_groups.js` (what loads when, and what never does).
- `src/game/`: `title.js` (boardroom pixel-art title), `cutaways.js` (single transition/film owner + timed-still fallback), `bosses.js` (Eggplant Otter & Maple Syrup Squirrel), `epilogue.js` (Cowichan Bay principal cast & Tzouhalem stinger), `fairies.js` (6 active + legacy CCC migration, 9-HP atomic rescue), `companions.js`, `entities.js`, `backgrounds.js`, `renderer.js`, `camera.js` (including the pull-back views), `journal.js`, `left_behind.js` (what the save remembers), `set_pieces.js`, `limb_flash.js`, `flight.js`.
- `src/game/room_rules.js`, `src/game/room_art.js`: rules and looks that belong to one or two rooms each (tested in `tests/test_room_rules.mjs`).
- `src/game/soft_fall.js` (where he is put back, and the only places allowed), `level_stills.js` (a picture after every level), `story.js` (title-card lines, memos, far-off coworkers), `wonders.js` + `wonder_art.js` + `show.js` (the big moment in each level: rules, pictures, sound).
- `src/game/ink.js` (the dark line round props, animals and fish, and the heron), `small_animals.js` (sap beetles, gulls on the ground), `gulls.js` (they settle near him when he rests at the Bay).
- `src/ui/keybinds.js`: which keys do what.
- `src/levels/`: `level1_office.js` .. `level7_bay.js` (6 numbered levels + Cowichan Bay epilogue), `index.js`.
- `src/ui/storage.js`: Schema v2 save manager with raw v1 backup (`westcat_goes_east_save_v1_backup`), practice isolation, corrupt/conflict/quota protection.
- `assets/manifest.json`: 271 SHA-256 verified assets (174 interface and scenery pictures, 49 stills, 14 backdrops, 13 sprite and tile sheets, 13 films, 8 music tracks).
- `docs/`: `MEDIA_CONSUMER_LEDGER.md`, `AUDIO_LOOP_AUDIT.md`, `DUNCAN_ROUTE_REGISTER.md`, `PROVENANCE.md` (origins still to confirm before release).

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
- Switching the controller off mid-level pauses. Settings with a list can be changed from the controller.

# Project State

- **Repository:** https://github.com/westkitty/Westcat_Goes_East
- **Branch:** `round1-test-rooms` (local test copy; pushing is disabled)
- **Owner:** Andrew Dolby (Stinky Weasel Productions)
- **Status:** v6 Full Production Implementation plus the Ascension pass and all 47 of its rooms (local test copy, not published)
- **Date:** 2026-12-22

## Architecture Summary
- `index.html`, `styles.css`, `app.js`: Entry point, bespoke boardroom title dock, cutaway player, 9-HP HUD, Settings/Extras, and main 60Hz orchestrator.
- `src/engine/`: `loop.js` (60Hz fixed-step), `input.js` (keyboard/gamepad/touch/haptics), `assets.js` (manifest loader), `physics.js`, `music_loops.js` (8 Round II track loop metadata), `audio.js` (WebAudio MP3 looper + 16-bit SFX), `ambience.js` (seven beds), `asset_groups.js` (what loads when, and what never does).
- `src/game/`: `title.js` (boardroom pixel-art title), `cutaways.js` (single transition/film owner + timed-still fallback), `bosses.js` (Eggplant Otter & Maple Syrup Squirrel), `epilogue.js` (Cowichan Bay principal cast & Tzouhalem stinger), `fairies.js` (6 active + legacy CCC migration, 9-HP atomic rescue), `companions.js`, `entities.js`, `backgrounds.js`, `renderer.js`, `camera.js` (including the pull-back views), `journal.js`, `left_behind.js` (what the save remembers), `set_pieces.js`, `limb_flash.js`, `flight.js`.
- `src/game/room_rules.js`, `src/game/room_art.js`: rules and looks that belong to one or two rooms each (tested in `tests/test_room_rules.mjs`).
- `src/levels/`: `level1_office.js` .. `level7_bay.js` (6 numbered levels + Cowichan Bay epilogue), `index.js`.
- `src/ui/storage.js`: Schema v2 save manager with raw v1 backup (`westcat_goes_east_save_v1_backup`), practice isolation, corrupt/conflict/quota protection.
- `assets/manifest.json`: 271 SHA-256 verified assets (174 interface and scenery pictures, 49 stills, 14 backdrops, 13 sprite and tile sheets, 13 films, 8 music tracks).
- `docs/`: `MEDIA_CONSUMER_LEDGER.md`, `AUDIO_LOOP_AUDIT.md`, `DUNCAN_ROUTE_REGISTER.md`, `PROVENANCE.md` (origins still to confirm before release).

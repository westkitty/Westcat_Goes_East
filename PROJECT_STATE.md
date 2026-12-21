# Project State

- **Repository:** https://github.com/westkitty/Westcat_Goes_East
- **Branch:** `main`
- **Owner:** Andrew Dolby (Stinky Weasel Productions)
- **Status:** v6 Full Production Implementation (Private Playable Release Candidate — Uncommitted Local Working Tree)
- **Date:** 2026-12-21

## Architecture Summary
- `index.html`, `styles.css`, `app.js`: Entry point, bespoke boardroom title dock, cutaway player, 9-HP HUD, Settings/Extras, and main 60Hz orchestrator.
- `src/engine/`: `loop.js` (60Hz fixed-step), `input.js` (keyboard/gamepad/touch/haptics), `assets.js` (manifest loader), `physics.js`, `music_loops.js` (8 Round II track loop metadata), `audio.js` (WebAudio MP3 looper + 16-bit SFX).
- `src/game/`: `title.js` (boardroom pixel-art title), `cutaways.js` (single transition/film owner + timed-still fallback), `bosses.js` (Eggplant Otter & Maple Syrup Squirrel), `epilogue.js` (Cowichan Bay principal cast & Tzouhalem stinger), `fairies.js` (6 active + legacy CCC migration, 9-HP atomic rescue), `companions.js`, `entities.js`, `backgrounds.js`, `renderer.js`, `camera.js`, `journal.js`.
- `src/levels/`: `level1_office.js` .. `level7_bay.js` (6 numbered levels + Cowichan Bay epilogue), `index.js`.
- `src/ui/storage.js`: Schema v2 save manager with raw v1 backup (`westcat_goes_east_save_v1_backup`), practice isolation, corrupt/conflict/quota protection.
- `assets/manifest.json`: 57 SHA-256 verified assets (sprites, tiles, backdrops, 8 music tracks, 13 videos, 12 stills).
- `docs/`: `MEDIA_CONSUMER_LEDGER.md`, `AUDIO_LOOP_AUDIT.md`, `DUNCAN_ROUTE_REGISTER.md`.

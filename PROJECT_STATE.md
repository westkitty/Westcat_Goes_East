# Project State

- **Repository:** https://github.com/westkitty/Westcat_Goes_East
- **Branch:** `work/duncan-layout-rebuild` (based on `main` @ `488feacc12d4fbbc60ed6522a54a345db48d3c10`)
- **Live Site:** https://westkitty.github.io/Westcat_Goes_East/
- **Owner:** Andrew Dolby (Stinky Weasel Productions)
- **Status:** Duncan, BC 15-Section Campaign Rebuild (Local Branch)
- **Date:** 2026-12-17

## Architecture Summary
- `index.html`, `styles.css`, `app.js`: Entry point, responsive HUD/overlays, `#save-notice`, `#companion-cue`, `>=56px` touch controls, and main game loop orchestrator.
- `src/engine/`: `loop.js` (60Hz fixed-step), `input.js` (keyboard/gamepad/touch/haptics), `assets.js` (manifest loader & skins), `physics.js` (AABB, coyote, buffer, wall-slide/wall-jump, platform variants), `audio.js` (WebAudio 16-bit synth).
- `src/game/`: `camera.js`, `backgrounds.js`, `companions.js` (Dexter, Ember, Timbit), `entities.js` (Smudge, enemies, 3-phase Owl boss), `renderer.js` (Duncan landmarks, wind gauge, zero-seam terrain).
- `src/levels/`: `level1.js` .. `level5.js` (5 levels × 3 sections = 15 playable sections), `index.js`.
- `src/ui/storage.js`: `createSaveManager`, `_meta` revision/tab conflict detection, corrupt-byte preservation, and quota error reporting.
- `docs/DUNCAN_ROUTE_REGISTER.md`: Primary-source Duncan/CVRD/North Cowichan route register, travel cuts, and verification ledger.
- `assets/`: `manifest.json` (12 SHA-256 verified PNGs).

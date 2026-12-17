# Project State

- **Repository:** https://github.com/westkitty/Westcat_Goes_East
- **Live Site:** https://westkitty.github.io/Westcat_Goes_East/
- **Owner:** Andrew Dolby (Stinky Weasel Productions)
- **Status:** Active — 2026 Optimized Rebuild Complete & Deployed to GitHub Pages
- **Date:** 2026-12-17

## Architecture Summary
- `index.html`, `styles.css`, `app.js`: Entry point, responsive HUD/overlays, `>=58px` touch controls, and main game loop orchestrator.
- `src/engine/`: `loop.js` (60Hz fixed-step), `input.js` (keyboard/gamepad/touch/haptics), `assets.js` (manifest loader & skins), `physics.js` (AABB, coyote, buffer, platform variants), `audio.js` (WebAudio 124 BPM synth).
- `src/game/`: `camera.js`, `entities.js` (player, enemies, 3-phase Owl boss), `renderer.js`.
- `src/levels/`: `level1.js` .. `level4.js`, `index.js`.
- `assets/`: `manifest.json` (SHA-256 verified), `sprites/` (`westcat_atlas.png`, `enemies_atlas.png`, `boss_owl.png`, `world_tiles.png`), `ui/` (`title_hero.png`, `westcat_portrait.png`).

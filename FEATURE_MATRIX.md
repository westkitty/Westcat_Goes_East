# Feature Matrix

| Feature | Status | Verification |
|---|---|---|
| Real-Asset West Cat Sprite Atlas (`westcat_atlas.png`) | Implemented | `tools/build_manifest.py --verify` + visual `read_file` |
| Enemy & Boss Atlases (`enemies_atlas.png`, `boss_owl.png`) | Implemented | `tools/build_manifest.py --verify` + visual `read_file` |
| Fixed-Step 60Hz Loop + DPR Canvas | Implemented | `tests/test_physics.mjs` + Browser QA |
| Coyote Time, Jump Buffer, Slide, Climb, Relics | Implemented | `tests/test_physics.mjs` |
| Static, One-Way, Moving, Collapsing, Disappearing Platforms | Implemented | `tests/test_physics.mjs` + `tests/test_levels.mjs` |
| Yowl-Wave Projectile & Stomp Combos | Implemented | Verified in live Browser QA (Snail defeated, +150) |
| 4-Level Campaign + 3-Phase Crystalline Owl Boss | Implemented | `tests/test_levels.mjs` |
| SNES/Genesis WebAudio BGM & SFX | Implemented | `node --check app.js` + `src/engine/audio.js` |
| Touch Controls (`>=58px`), Gamepad Deadzone, Haptics | Implemented | `tests/test_physics.mjs` + resize fix in `app.js` |
| Title, Level Select, Skins, Options, Tutorial, Credits, 3-Star Results | Implemented | Verified in live Browser QA (`localStorage` persistence) |
| GitHub Pages CI/CD | Implemented | `.github/workflows/pages.yml` (`main` -> `dist-pages/`) |

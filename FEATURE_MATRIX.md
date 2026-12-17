# Feature Matrix

| Feature | Status | Verification |
|---|---|---|
| Real-Asset Smudge Sprite Atlas (`westcat_atlas.png`) | Implemented (Provisional) | `tools/build_manifest.py --verify` + Browser QA |
| Enemy & Boss Atlases (`enemies_atlas.png`, `boss_owl.png`) | Implemented | `tools/build_manifest.py --verify` |
| Fixed-Step 60Hz Loop + `640×360` Pixel Canvas | Implemented | `tests/test_physics.mjs` + Browser QA |
| Coyote Time, Jump Buffer, Slide, Climb, Wall-Jump, Relics | Implemented | `tests/test_physics.mjs` + Browser QA (`2-2`, `4-3`, `5-3`) |
| Static, One-Way, Moving, Collapsing, Disappearing, Astral Platforms | Implemented | `tests/test_physics.mjs` + `tests/test_levels.mjs` |
| 5-Level × 3-Section Duncan, BC Campaign (15 sections) | Implemented | `tests/test_levels.mjs` (15/15 structural); Browser QA (`1-1`, `2-2`, `4-3`, `5-3`) |
| Consequential Companions (Dexter, Ember, Timbit) | Implemented | `tests/test_levels.mjs` + Browser QA (`1-1` Dexter, `4-3` Timbit) |
| Animated Business Business Opening (`src/game/opening.js`) | Implemented | `tests/test_fairies_and_intro.mjs` + Browser QA (`#btn-play`, Skip, Hold, Watch Opening, Continue, `390×844`) |
| 5 Hidden Fairy Encounters & Single-Spend Rescue (`src/game/fairies.js`) | Implemented | `tests/test_fairies_and_intro.mjs` + Browser QA (`1-1` collect + real fall rescue + `0`-charge death) |
| Non-Interactive Totem & Memorial Respect Clearance | Implemented | `tests/test_levels.mjs` (0 overlaps across all 15 sections) |
| Storage Integrity (Corrupt/Conflict Preservation + Quota Notice) | Implemented | `tests/test_storage.mjs` (4/4 Node tests); browser `localStorage` injection blocked in `webview_browser` |
| Touch Controls (`>=56px`), Gamepad Deadzone, Haptics | Implemented | `tests/test_physics.mjs` + Browser QA (`390×844` mobile layout fix applied) |
| GitHub Pages CI/CD | Existing | `.github/workflows/pages.yml` (`main` -> `dist-pages/`) |

# Feature Matrix (v6)

| Feature | Status | Verification |
|---|---|---|
| Package Intake (`v4 Part1/2`, `v5 Media`, `v6 Flow2`) | Verified | `tools/verify_intake.py` (`103` v4, `18` v5, `10` v6) |
| Asset Manifest & Consumer Ledger (`585` assets; originally `57` in early v6) | Verified | `tools/build_manifest.py --verify` + `docs/MEDIA_CONSUMER_LEDGER.md` |
| Bespoke Boardroom Pixel Title Screen (`src/game/title.js`) | Implemented & Verified | Browser QA (`http://127.0.0.1:8000/`) |
| Cutaway & Film Player (`start.mp4`, `after_L1.mp4`, `timbit_catch.mp4`, 10 Business clips, Search Collapse) | Implemented & Verified | `tests/test_cutaways_and_audio.mjs` + Browser QA |
| Approved 8-Track Round II Soundtrack (`src/engine/audio.js`, `music_loops.js`) | Implemented & Audited | `docs/AUDIO_LOOP_AUDIT.md` + `tests/test_cutaways_and_audio.mjs` |
| 6-Level Campaign + Cowichan Bay Epilogue (`src/levels/`) | Implemented & Verified | `tests/test_levels.mjs` + Browser QA (L1 -> L2, L3 Practice) |
| Eggplant Otter & Maple Syrup Squirrel Bosses (`src/game/bosses.js`) | Implemented | `tests/test_levels.mjs` + static/atlas checks |
| 3-Round Crystalline Owl Finale & Prevost Timbit Catch | Implemented | `tests/test_levels.mjs` + `tests/test_fairies_and_intro.mjs` |
| Cowichan Bay Callbacks & Stranded Dexter/Ember Stinger (`src/game/epilogue.js`) | Implemented | `tests/test_levels.mjs` + `tests/test_cutaways_and_audio.mjs` |
| 9 HP & 6-Fairy Atomic Rescue + Legacy CCC Migration (`src/game/fairies.js`) | Implemented & Verified | `tests/test_fairies_and_intro.mjs` |
| v2 Save Migration, Conflict/Corrupt/Quota & Practice Isolation (`src/ui/storage.js`) | Implemented & Verified | `tests/test_storage.mjs` + `tests/test_cutaways_and_audio.mjs` |
| Mobile (`390×844`) & Accessibility Controls | Implemented & Verified | Browser QA (`390×844` + Settings modal) |

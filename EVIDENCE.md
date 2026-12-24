# Verification Evidence (v6)

- **Date:** 2026-12-21
- **Repository:** `/Users/andrew/Westcat_Goes_East_2026` (`westkitty/Westcat_Goes_East`, branch `main`)
- **Launch Command:** `python3 -m http.server --bind 127.0.0.1 8000` (open `http://127.0.0.1:8000/`)

## 1. Automated Verification Commands
- `python3 tools/verify_intake.py` → **PASS** (`Manifest.tsv`: 103 rows, `media.json`: 18 files, `Flow2/bindings.tsv`: 10 files)
- `python3 tools/build_manifest.py --verify` → **PASS** (`57` SHA-256 verified manifest assets)
- `python3 -m unittest discover -s tests -v` → **PASS** (`8/8` template tests)
- `node --test tests/*.mjs` → **PASS** (`23/23` tests across `test_cutaways_and_audio.mjs`, `test_fairies_and_intro.mjs`, `test_levels.mjs`, `test_physics.mjs`, `test_storage.mjs`)
- `node --check app.js` → **PASS**
- `git diff --check` → **PASS**

## 2. Live Browser QA (`http://127.0.0.1:8000/`)
- **Cold boot & Title screen:** Rendered bespoke boardroom pixel-art title (`WEST CAT GOES EAST ->`, 4 employees, Smudge, upright glasses, `SMUDGE` nameplate). `50/50` network requests returned HTTP `200 OK`, zero console errors.
- **New Game → `ev_start_film` → Level 1 (`1. Business Business`):** Confirmation modal (`Cancel`, `Replace Save & Start`), cutaway overlay with captions (`Human: We have the shareholders' meeting.`), Skip → playable Level 1 with 9 HP hearts and `FAIRY ×0`.
- **Level 1 traversal & exit (`ev_after_l1` → Level 2):** Keyboard `ArrowRight` walked Smudge east to the exit door, triggered `ev_after_l1` cutaway (`Human: This isn't like him.`), and Skip transitioned to `2. Downtown Duncan`.
- **Settings & Extras (Practice):** Verified Master/Music/SFX/Dialogue volume sliders, Reduced Motion, Caption Size/Background, and all 7 Stage Practice entries (`1. Business Business` through `Epilogue · Cowichan Bay`), launching `3. River Crossing` in `PRACTICE` mode.
- **Mobile (`390×844`):** Zero horizontal overflow and zero clipped controls; post-QA CSS adjustment applied so `.v6-title` stacks cleanly below the 16:9 canvas on narrow screens and `<canvas>` renders cutaway stills behind `<video>` while buffering.

## 3. Untested / Hardware Boundaries
- **Physical Bluetooth DualSense / DualShock 4 & Physical Android Touch Device:** Controller mapping (`applyRadialDeadzone`, `isPlayStationController`) and touch button bindings (`>=56px`) were verified in Node unit tests and `390×844` browser viewport, not on physical DualSense or Android hardware in this session.
- **End-to-End Real-Time Full Campaign Playthrough:** Browser QA verified Title → `ev_start_film` → L1 → `ev_after_l1` → L2, Settings, and Extras → L3; L3 Otter, L4 Squirrel, L5 Trestle, L6 3-Round Owl, and L7 Cowichan Bay stinger/credits were verified structurally and via unit tests (`test_levels.mjs`, `test_cutaways_and_audio.mjs`), not played end-to-end in real time in the browser.
- **Git State:** All changes are uncommitted in the local working tree (`no commit / no push / no publish` per directive).

---

## 4. Round 3 Sweep Update (2026-12-23, `round1-test-rooms`)
- `python3 tools/build_manifest.py --verify` → **PASS** (`444` SHA-256 verified assets)
- `python3 -m unittest discover -s tests` → **PASS** (`8/8` tests)
- `node --test tests/test_*.mjs` → **PASS** (`575/575` baseline + `3/3` in `tests/test_sweep_round3.mjs`; `72/72` targeted post-fix run)
- Chrome helpers (`look`, `story`, `menus`, `one`, `fault`, `sound`, `tough`, `press`) + WebKit `wk_probe` (`188–290 MB` post-fix, `p50 = 17 ms`, 0 JS errors). See `docs/qa/BUG_SWEEP_REPORT.md`.

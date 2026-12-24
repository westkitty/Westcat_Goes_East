# Bug Sweep Report — West Cat Goes East (v3.0)

## Where I got to
**COMPLETE.** All baseline checks, Passes A–P, repairs (`WGE-BUG-013` to `015`), regression tests, and post-fix re-verifications in Chrome and WebKit are finished.

---

## Verdict
**CONDITIONAL PASS — No person has played this build.**

- Zero P0 or P1 bugs remain open in automated, Chrome, or WebKit checks.
- All Section 5 decisions hold.
- Automated suites pass: `575/575` baseline Node tests, `72/72` post-fix targeted + new regression tests (`test_sweep_round3.mjs`), `8/8` Python tests, `444/444` manifest assets verified.
- **Condition:** Human playtesting, physical phone/tablet, physical DualShock 4, audio listening pass, and live Dock app `?back` shutdown have not been run.

## Main Repairs
1. **`WGE-BUG-013` (P1 — Save / New Game):** `startNewCampaignRun()` in `app.js` now resets `save.progress.journal = createEmptyJournal()` and `save.progress.bossDefeated = false` so a New Game's Pause Map does not show prior legs as completed. (`totalCoins`, `levels`, and `collection` remain intact for `fishLeft()` and `hasSouvenir()` across journeys.)
2. **`WGE-BUG-014` (P2 — Input):** `src/engine/input.js` now latches fast key-taps (<16 ms) in a `tapped` Set until `poll()` consumes them, preventing dropped jumps/pauses on quick taps.
3. **`WGE-BUG-015` (P2 — Sound):** `NOISES.entrance` in `src/engine/foley.js` switched from `"sawtooth"` to `"triangle"`, eliminating the `x4.1` waveform click at `0.057 s` in `tools/play/sound.mjs`.

## Sweep Pass Status (A–P)
- **A (Memory & long play):** Done. WebKit `footprint -p` stayed `186–373 MB` across all 7 sampled rooms (`duncan6` active pull-back `290–321 MB`, well below 1 GB). Zero `createPattern` uses; `scenery.js` `KEEP = 24` cap verified.
- **B (Resets, freezes, dead ends):** Done. `renderGame` before first simulation step passed across all 29 sections with 0 errors.
- **C (Whole journey):** Done. `story.mjs` (5/5), `one.mjs` (4/4), `fault.mjs` (3/3), `look.mjs` (all 7 levels, 124 lanterns, 0 errors).
- **D (Hearts, Fairies, lanterns):** Done. Atomic rescue, simultaneous-fail single spend, scripted-transition guard verified.
- **E (Bosses):** Done. Otter, Squirrel, Owl 1–3 verified via tests, Chrome (`sweep_browser.mjs` restart mid-Otter), and WebKit.
- **F (Saves):** Done. Fresh, v1 migration, corrupt preservation, quota error, 3 slots, practice isolation, and New Game (`WGE-BUG-013`).
- **G (Movement & ground):** Done. Fixed `1/60s` step determinism + 575-test room/trap/slow-player suite.
- **H (Drawing & screen):** Done. 124 lantern screenshots + visual spot checks (`2-6`, `3-6`, `4-5`, `6-1`, `6-3`, `7-1`).
- **I (Words, menus, map):** Done. `menus.mjs` (5/5), `trail_map.js` verified.
- **J (Input):** Done. `press.mjs` (1/1, <=2 frames), `WGE-BUG-014` 3 ms tap fix verified in Chrome.
- **K (Sound & films):** Done. `sound.mjs` (2/2 after `WGE-BUG-015`), `tough.mjs` (7/7).
- **L (Comfort settings):** Done. Wired in `app.js` and tested via `test_comfort.mjs`.
- **M (Speed):** Done. WebKit `p50 = 17 ms`, `p95 = 19–27 ms` post-fix across sampled rooms.
- **N (Code quality):** Done. `app.js` has 0 `src/lab` imports; `node --check` clean on all edited files.
- **O (Tests & CI):** Done. `validate.yml` runs Python tests; `pages.yml` runs Python + Node + manifest on `main`.
- **P (Publishing):** Done (check only). `0` manifest exact-case mismatches, `0` forbidden strings, `sw.js` relative paths.

## Remaining / Untested
- **Human playtest:** Fun, difficulty curve, and audio mix (`docs/PLAYTEST_SHEET.html`).
- **Physical hardware:** Phone/tablet touch, DualShock 4 Bluetooth rumble/lightbar, live Dock app macOS page-shutdown `?back` recovery.
- **Provenance:** `docs/PROVENANCE.md` still needs Andrew's author/license entries before public release.

## Files Changed
- `app.js` (`WGE-BUG-013`)
- `src/engine/input.js` (`WGE-BUG-014`)
- `src/engine/foley.js` (`WGE-BUG-015`)
- `tests/test_sweep_round3.mjs` (3 regression tests)
- `docs/qa/BUG_LEDGER.md`, `docs/qa/COVERAGE.md`, `docs/qa/BUG_SWEEP_REPORT.md`
- `PROJECT_STATE.md`, `README.md`, `FEATURE_MATRIX.md`, `EVIDENCE.md`

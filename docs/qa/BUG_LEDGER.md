# Bug Ledger — West Cat Goes East (Round 3 Sweep)

**Repository:** `/Users/andrew/Westcat_Goes_East_2026_round1` (`round1-test-rooms`, base `561155a`)  
**Date:** 2026-12-23

## 1. Status of Prior Leads (`WGE-BUG-001` to `WGE-BUG-012` from original `main`)

| Prior ID | Summary | Status in `round1-test-rooms` |
|---|---|---|
| `WGE-BUG-001` | Fairy rescue during Otter/Squirrel freezes boss | **Already fixed** (`src/game/fairies.js:148-155` resets `otter`/`squirrel` to winded + clears `bossClouds`) |
| `WGE-BUG-002` | Kinsol Trestle two-floor ladder & timber block | **Already fixed** (`src/engine/physics.js:165` `ladderPasses` + `level5_trestle.js`) |
| `WGE-BUG-003` | River moving boardwalk (`moveX` vs `rangeX`) | **Already fixed** (`src/engine/physics.js:64` `rangeX`) |
| `WGE-BUG-004` | Trees collapsing branch never collapses | **Already fixed** (`src/engine/physics.js:144,173`) |
| `WGE-BUG-005` | Pit fall ignored while invulnerable/shielded | **Already fixed** (`app.js:2398-2402` calls `putDown` + `safeFooting` directly) |
| `WGE-BUG-006` | New Game retains prior run progress | **Partially present** (`journal` & `bossDefeated` leaked) → **Logged & fixed as `WGE-BUG-013`** |
| `WGE-BUG-007` | Practice mode mutates save / lacks abilities | **Already fixed** (`practiceMode` isolated in `storage.js` & `app.js`) |
| `WGE-BUG-008` | Wind-gust indicator missing | **Not applicable / redesigned** (`gust.js` draws wind streaks directly) |
| `WGE-BUG-009` | Pause restart / touch sync / Extras Back | **Already fixed** (`btn-lantern` separate from `btn-restart`; `menus.mjs` 5/5 passes) |
| `WGE-BUG-010` | Journal `pickups`, `spark_layers`, `epilogue.js` grey Ember | **Already fixed** (`journal.js:62` uses `collectibles`; `epilogue.js:138` uses `drawCast` with yellow-eyed Ember) |
| `WGE-BUG-011` | Fast key-taps (<16ms) dropped before `poll()` | **Still present** (`onKeyUp` deleted key before `poll()`) → **Logged & fixed as `WGE-BUG-014`** |
| `WGE-BUG-012` | Title `Continue` `::before` paw shifts `Extras` | **Already fixed** (`styles.css` uses `.menu-glide::before` overlay) |

---

## 2. New Bugs Found & Fixed (`WGE-BUG-013`+)

| ID | Rank | Title | Where | Root Cause | Fix | Proof & State |
|---|---|---|---|---|---|---|
| `WGE-BUG-013` | **P1** | New Game retains `journal` and `bossDefeated` from previous run | `app.js` (`startNewCampaignRun`) | **Proven:** `startNewCampaignRun()` reset `unlockedLevel`, `campaign`, `abilities`, `fairies`, `resume`, but left `save.progress.journal` and `save.progress.bossDefeated` intact, causing a new run's Pause Map to show future legs as completed. (`totalCoins` and `levels` are intentionally retained so `fishLeft()` and `hasSouvenir()` work across journeys.) | Imported `createEmptyJournal` in `app.js` and reset `save.progress.journal = createEmptyJournal()` and `save.progress.bossDefeated = false` in `startNewCampaignRun()`. | **FIXED (`Verified`)** — `tests/test_sweep_round3.mjs` (failed before, passed after) + Chrome E2E (`sweep_browser.mjs` 3/3) |
| `WGE-BUG-014` | **P2** | Fast key-taps (<16 ms) dropped before `poll()` | `src/engine/input.js` (`onKeyDown`, `onKeyUp`, `poll`, `clearAll`) | **Proven:** `onKeyUp` immediately removed `e.code` from `keys`, so any tap pressed and released between two 60 Hz `poll()` calls was invisible to `poll()`. | Added `tapped` Set latched in `onKeyDown`, read via `keyDown(code)` in `poll()`, and cleared at the end of `poll()` and in `clearAll()`. | **FIXED (`Verified`)** — `tests/test_sweep_round3.mjs` (failed before, passed after) + Chrome E2E (`sweep_browser.mjs` 3 ms `Space` jump & `Escape` pause) |
| `WGE-BUG-015` | **P2** | Boss `entrance` foley clicks at 0.057 s | `src/engine/foley.js:392` (`NOISES.entrance`) | **Proven:** `NOISES.entrance` used `type: "sawtooth"` on the low 82 Hz tone, producing a step discontinuity every wave cycle (`x4.1` jump at `0.057 s` in `tools/play/sound.mjs`). | Changed `type: "sawtooth"` to `type: "triangle"` in `NOISES.entrance`. | **FIXED (`Verified`)** — `tests/test_sweep_round3.mjs` (failed before, passed after) + Chrome `tools/play/sound.mjs` (2/2 passed) |

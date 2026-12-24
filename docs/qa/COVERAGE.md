# Test Coverage & Performance — West Cat Goes East

**Date:** 2026-12-23 | **Repo:** `/Users/andrew/Westcat_Goes_East_2026_round1` (`round1-test-rooms`)

## 1. Level Parts & Meanwhile Parts (4-Column Matrix)

| Part | Script pass | Simulated result | Browser run (engine) | Physical device / person |
|---|---|---|---|---|
| 1-1 `office1` (Business Business) | Pass (`test_campaign_rooms`, `test_level1_boxes`) | Reaches exit from start & lantern | Chrome (`look.mjs`, `sweep_browser.mjs`) + WebKit (`wk_probe`) | |
| 1-2 `office2` (Domino Floor) | Pass | Reaches exit from all lanterns; dominoes cost 0 HP | Chrome (`look.mjs`) | |
| 1-3 `office3` (Quarterly Reports) | Pass | Reaches exit from all lanterns; filing room gated | Chrome (`look.mjs`) | |
| 2-1 `duncan1` (Hoey Park / Station) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 2-2 `duncan2` (Craig St) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 2-3 `duncan3` (CCC / Caboose) | Pass | Reaches exit from all lanterns; caboose reaches end | Chrome (`look.mjs`) | |
| 2-4 `duncan4` (Bus) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 2-5 `duncan5` (Awnings) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 2-6 `duncan6` (Alley Pull-Back) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) + WebKit (`wk_probe` 290 MB) | |
| 3-1 `river1` (Marsh) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 3-2 `river2` (Logs / Tandem) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 3-3 `river3` (Rail) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 3-4 `river4` (Salmon / Log Drive) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 3-5 `river5` (Jam / Breath) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 3-6 `river6` (Eggplant Otter) | Pass | Reaches exit from start & otter lantern | Chrome (`look.mjs`, `sweep_browser.mjs`) + WebKit (`wk_probe` 250 MB) | |
| Meanwhile: Dexter (`crossing`, 3 rooms) | Pass (`test_crossing`) | Both Dexter & Ember cross all 3 rooms | Chrome (`story.mjs`, `one.mjs`) | |
| 4-1 `trees1` (Base) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 4-2 `trees2` (Knot / Rain) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 4-3 `trees3` (Hollow Trunk / Vines) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 4-4 `trees4` (Canopy / Syrup Flood) | Pass | Reaches exit from all lanterns; all limbs down still passable | Chrome (`look.mjs`) | |
| 4-5 `trees5` (Maple Syrup Squirrel + The Throw) | Pass | Reaches exit; Throw cannot be failed | Chrome (`look.mjs`, `menus.mjs`, `one.mjs`) + WebKit (`wk_probe` 188 MB) | |
| Meanwhile: Ember (`wayfinder`, 11 rooms) | Pass (`test_wayfinder`) | All 11 rooms & lanterns finished | Chrome (`story.mjs`, `one.mjs`) | |
| 5-1 `trestle1` | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 5-2 `trestle2` (Two Floors) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 5-3 `trestle3` (Gulls / Pier) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 5-4 `trestle4` (Paper Gale / Fog Train) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 5-5 `trestle5` (Bluff) | Pass | Reaches exit from all lanterns | Chrome (`look.mjs`) | |
| 6-1 `owl1` (Tzouhalem, Round 1) | Pass | Reaches exit; Owl Round 1 | Chrome (`look.mjs`) + WebKit (`wk_probe` 212 MB) | |
| 6-2 `owl2` (Prevost, Round 2 + Gust) | Pass | Reaches exit; Owl Round 2 | Chrome (`look.mjs`) + WebKit (`wk_probe` 287 MB) | |
| Meanwhile: Timbit (`clouds`, 3 rooms) | Pass (`test_clouds`) | All 3 cloud rooms & lanterns finished | Chrome (`story.mjs`, `one.mjs`) | |
| 6-3 `owl3` (Estuary, Round 3) | Pass | Reaches exit; Owl Round 3 | Chrome (`look.mjs`) + WebKit (`wk_probe` 186 MB) | |
| — `bay` (Cowichan Bay + Credits) | Pass (`test_bay_ending`) | Ending & stinger replayable | Chrome (`look.mjs`, `fault.mjs`) | |
| Bonus: Not My Fault (`fault`) | Pass (`test_not_my_fault`) | All 24 outcomes reachable | Chrome (`fault.mjs` 3/3) | |

## 2. Subsystems & Story Joins

| Area | Verification | Result |
|---|---|---|
| Bosses (Otter, Squirrel, Owl 1–3) | `test_boss_objectives`, `test_new_pieces`, `sweep_browser.mjs` | **Verified** (evasion + pounce paths, winded phases, restart mid-fight) |
| Story joins (stamp → title → card → films → Meanwhile → Bay → credits) | `story.mjs` (5/5), `one.mjs` (4/4), `test_story.mjs` | **Verified** in Chrome (leave, resume, carry past) |
| Saves (fresh, v1 migration, corrupt, quota, 3 slots, practice, New Game) | `test_storage.mjs`, `test_slots.mjs`, `sweep_headless.mjs`, `sweep_browser.mjs` | **Verified** (`WGE-BUG-013` fixed) |
| Input (keyboard, fast taps, 1-button, menus, controller unit tests) | `press.mjs`, `menus.mjs`, `test_controller.mjs`, `test_keybinds.mjs`, `sweep_browser.mjs` | **Verified** (`WGE-BUG-014` fixed); physical DualShock/touch **Untested** |
| Map (Pause & Extras Trail Map) | `trail_map.js`, `test_polish.mjs`, `menus.mjs` | **Verified** |
| Sound & Films (foley clicks, bar-aligned crossfades, missing-file fallback) | `sound.mjs` (2/2), `tough.mjs` (7/7), `test_cutaways_and_audio.mjs` | **Verified** (`WGE-BUG-015` fixed) |

## 3. WebKit Memory (`footprint -p`) & Frame Times (`wk_probe`, 1280×720, Mac)

| Room | Before (`footprint`) | Before Frame Times (ms) | After (`footprint`) | After Frame Times (ms) | JS Errors |
|---|---|---|---|---|---|
| `office1` (quiet) | 49 MB | p50 17, p95 33, p99 67 (slow20: 68, slow33: 15) | 205 MB | p50 17, p95 19, p99 74 (slow20: 15, slow33: 5) | 0 |
| `duncan6` (pull-back) | 373 MB (321 MB @ 13s) | p50 17, p95 33, p99 81 (slow20: 106, slow33: 24) | 290 MB | p50 17, p95 22, p99 37 (slow20: 32, slow33: 9) | 0 |
| `river6` (Otter) | 349 MB | p50 17, p95 32, p99 52 (slow20: 109, slow33: 21) | 250 MB | p50 17, p95 19, p99 31 (slow20: 13, slow33: 4) | 0 |
| `trees5` (Squirrel) | 215 MB | p50 17, p95 43, p99 94 (slow20: 120, slow33: 40) | 188 MB | p50 17, p95 22, p99 28 (slow20: 42, slow33: 3) | 0 |
| `owl1` (Tzouhalem) | 195 MB | p50 17, p95 25, p99 52 (slow20: 46, slow33: 9) | 212 MB | p50 17, p95 27, p99 48 (slow20: 47, slow33: 13) | 0 |
| `owl2` (Prevost) | 198 MB | p50 17, p95 29, p99 60 (slow20: 75, slow33: 13) | 287 MB | — (sampled) | 0 |
| `owl3` (Estuary) | 186 MB | p50 17, p95 55, p99 104 (slow20: 82, slow33: 34) | — (unchanged code) | — | 0 |

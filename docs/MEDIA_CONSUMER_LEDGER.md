# Media-to-Consumer Ledger (v6)

Every shipped asset in `assets/manifest.json` (57 SHA-256 verified entries) is bound to an active runtime consumer below.
Zero draft `Score/` files, zero `primeb` / `Human_speaking` takes, and zero remote runtime links are shipped.

## 1. Spritesheets & Tilesets
| Manifest ID | Path | Runtime Consumer |
|---|---|---|
| `westcat_atlas` | `assets/sprites/westcat_atlas.png` | `src/game/renderer.js` (`drawAtlasFrame`), `src/game/epilogue.js` |
| `enemies_atlas` | `assets/sprites/enemies_atlas.png` | `src/game/renderer.js` (snail, bat, frog) |
| `boss_owl` | `assets/sprites/boss_owl.png` | `src/game/renderer.js` (Crystalline Owl 3-round boss & L4 distant perch) |
| `otter_boss` | `assets/sprites/otter_boss.png` | `src/game/bosses.js` (`drawLocalBoss` — L3 Eggplant Otter & separate cloud puffs) |
| `squirrel_boss` | `assets/sprites/squirrel_boss.png` | `src/game/bosses.js` (`drawLocalBoss` — L4 Maple Syrup Squirrel) |
| `cast_atlas` | `assets/sprites/cast_atlas.png` | `src/game/renderer.js` (L1 employees), `src/game/epilogue.js` (Bay cast, box, Timbit catch) |
| `world_tiles` | `assets/sprites/world_tiles.png` | `src/game/renderer.js` (`drawTile`) |
| `terrain_strips` | `assets/sprites/terrain_strips.png` | `src/game/renderer.js` (`drawStripSpan`) |

## 2. Backdrops & UI
| Manifest ID | Path | Runtime Consumer |
|---|---|---|
| `bg_office` | `assets/bg/bg_office.png` | `src/game/backgrounds.js` (L1 Business Business) |
| `bg_duncan` | `assets/bg/bg_duncan.png` | `src/game/backgrounds.js` (L2 Downtown Duncan) |
| `bg_river` | `assets/bg/bg_river.png` | `src/game/backgrounds.js` (L3 River Crossing) |
| `bg_trees` | `assets/bg/bg_trees.png` | `src/game/backgrounds.js` (L4 Climbing Trees) |
| `bg_trestle` | `assets/bg/bg_trestle.png` | `src/game/backgrounds.js` (L5 Kinsol Trestle) |
| `bg_tzouhalem` | `assets/bg/bg_tzouhalem.png` | `src/game/backgrounds.js` (L6 Round 1), `src/game/epilogue.js` (Stranded Stinger) |
| `bg_prevost` | `assets/bg/bg_prevost.png` | `src/game/backgrounds.js` (L6 Round 2) |
| `bg_estuary` | `assets/bg/bg_estuary.png` | `src/game/backgrounds.js` (L6 Round 3) |
| `bg_bay` | `assets/bg/bg_bay.png` | `src/game/backgrounds.js` (L7 Epilogue), `src/game/epilogue.js` |
| `bg_title`, `bg_meadow`, `bg_bamboo`, `bg_obsidian`, `bg_spire` | `assets/bg/*.png` | `src/game/backgrounds.js` (legacy/reveal fallback & resonator sky) |
| `title_hero`, `westcat_portrait` | `assets/ui/*.png` | `index.html` (Credits portrait) & `assets/manifest.json` |

## 3. Approved Round II Music (8 Tracks)
| Manifest ID | Path | Runtime Consumer |
|---|---|---|
| `music_01` | `assets/music/01_Office_Window_Seat_A.mp3` | `src/engine/music_loops.js` (`office`, L1) |
| `music_02` | `assets/music/02_Duncan_Sidewalk_Syncopation_A.mp3` | `src/engine/music_loops.js` (`downtown`, L2) |
| `music_03` | `assets/music/03_River_Water_Climbs_the_Branches_A.mp3` | `src/engine/music_loops.js` (`river`, L3) |
| `music_04` | `assets/music/04_Trees_Water_Climbs_the_Branches_B.mp3` | `src/engine/music_loops.js` (`trees`, L4) |
| `music_05` | `assets/music/05_Trestle_Sidewalk_Syncopation_B.mp3` | `src/engine/music_loops.js` (`trestle`, L5) |
| `music_06` | `assets/music/06_Owl_Eyes_Above_the_Switchback_A.mp3` | `src/engine/music_loops.js` (`owl_approach`, L6 approach) |
| `music_07` | `assets/music/07_Bay_Window_Seat_B.mp3` | `src/engine/music_loops.js` (`bay`, Title, Epilogue & Credits) |
| `music_08` | `assets/music/08_Boss_Eyes_Above_the_Switchback_B.mp3` | `src/engine/music_loops.js` (`boss`, Otter, Squirrel, Owl R1-R3) |

## 4. Cinematics, Business Group Clips & Stills
| Manifest IDs | Paths | Runtime Consumer |
|---|---|---|
| `film_start`, `film_after_l1`, `film_timbit_catch`, `film_stamp` | `assets/media/start.mp4`, `after_L1.mp4`, `timbit_catch.mp4` | `src/game/cutaways.js` (`ev_start_film`, `ev_after_l1`, `ev_prevost_gust`) |
| `biz_03`, `biz_05`, `biz_07`, `biz_08`, `biz_10` | `assets/media/business/*.mp4` | `src/game/cutaways.js` (`ev_l4_business`, `ev_l5_business`, `ev_l3_business`, `ev_l6_business_owl`, `ev_bay_boardwalk`) |
| `biz_01`, `biz_02`, `biz_04`, `biz_06`, `biz_09` (+ above 5) | `assets/media/business/*.mp4` | `src/game/cutaways.js` (`EXTRAS_SEARCH_SHORT_CLIPS` 10-clip Search Short in Extras) |
| `still_boardroom_fallback`, `still_search_*`, `still_start_*`, `still_after_l1_*`, `still_timbit_catch_*`, `still_stamp_logo`, `still_signoff` | `assets/media/stills/*.jpg` | `src/game/cutaways.js` (`ev_l2_search_collapse` + timed-still fallback) |

## Added on 2026-12-23
- Songs 09 to 16: `src/engine/music_loops.js`, chosen per place by the level data. Song 15 is also under the trailer.
- The business films play with their own sound.
- Showstopper pictures (`ss_*`): grouped by place in `src/engine/asset_groups.js`; `tests/test_assets_loaded.mjs` fails on any that download without being drawn.
- `assets/font/smudge.ttf`: the game's own lettering, made by `tools/build_font.py`.

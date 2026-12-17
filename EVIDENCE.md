# Verification Evidence

## Automated Checks (2026-12-17 — Duncan, BC 5-Stage Expansion)
- `python3 tools/build_manifest.py --verify` → `PASS: verified 12 manifest assets`
- `python3 -m unittest discover -s tests -v` → `Ran 8 tests ... OK`
- `node --test tests/*.mjs` → `6 passed, 0 failed` (all 5 Duncan BC levels aligned to `16px` grid with `<=120px` gaps, wall-slide & wall-jump physics, radial deadzone, coyote jump, collapsing platforms, AABB overlap)
- `node --check app.js` → exit `0`

## Live Browser QA (Local Server `http://127.0.0.1:8000/`)
- **Desktop `1280×720`**: `0` console errors, `0` 404/4xx/5xx responses across:
  - Title Screen → Stage 1 Comic Intro (`Let's Go!`) → Stage 1 (*Stoneridge & Cowichan Trail*)
  - Stage 2 (`?level=2`: *Cowichan Centre & Giant Stick* + World's Largest Hockey Stick landmark)
  - Stage 3 (`?level=3`: *Downtown Duncan — Station St* + Cowichan Transit Bus + Yellow Footprints + Double Jump Relic)
  - Stage 4 (`?level=4`: *Kinsol Trestle & Cowichan River* + Wall-Slide/Wall-Kick timber shafts)
  - Stage 5 (`?level=5`: *East Gate & Mt. Tzouhalem* + Crystalline Owl Sentinel Arena)
- Fixed Yellow Footprints z-order in `src/game/renderer.js` so sidewalk footprints render cleanly on top of platforms.

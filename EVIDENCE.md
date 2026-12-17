# Verification Evidence

## Automated Checks (2026-12-17 — 5-Level × 3-Section Connected Campaign)
- `python3 tools/build_manifest.py --verify` → `PASS: verified 12 manifest assets`
- `python3 -m unittest discover -s tests -v` → `Ran 8 tests ... OK`
- `node --test tests/*.mjs` → `6 passed, 0 failed` (validates all 5 levels × 3 sections = 15 playable sections, `Establish/Transform/Pay off` roles, `16px` grid alignment, `<=120px` gaps, `4-3` Resonator + `requiresReveal` bridges, `5-3` Boss, wall-slide/wall-jump, radial deadzone, coyote jump, collapsing platforms)
- `node --check app.js` → exit `0`

## Live Browser QA (Local Server `http://127.0.0.1:8000/` at `1280×720`)
- **Stage 1-1** (Title → Comic Intro → `1-1`): `0` console errors, `0` 404s (`33/33` requests).
- **Stage 2-2** (`?level=2&section=2`): `0` console errors, `0` 404s (`50/50`); Giant Hockey Stick rendered.
- **Stage 3-1** (`?level=3&section=1`): `0` console errors, `0` 404s (`50/50`); Cowichan Transit Bus & Yellow Footprints visible on sidewalk.
- **Stage 4-3** (`?level=4&section=3`): `0` console errors, `0` 404s; Yowl-Wave (`X`) awakened the Ancient Resonator, materialized the Ancient Astral Bridges across the gorge, and shifted the sky to aurora twilight.
- **Stage 5-3** (`?level=5&section=3`): `0` console errors, `0` 404s (`50/50`); Crystalline Owl Boss & bottom-center segmented HP bar active.

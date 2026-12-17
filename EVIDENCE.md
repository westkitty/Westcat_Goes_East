# Verification Evidence

## Automated Checks (2026-12-17 — Commercial AAA Visual Finishing Pass)
- `python3 tools/build_manifest.py --verify` → `PASS: verified 12 manifest assets`
- `python3 -m unittest discover -s tests -v` → `Ran 8 tests ... OK`
- `node --test tests/*.mjs` → `5 passed, 0 failed` (16px grid alignment, `<=120px` gap reachability, radial deadzone, coyote jump, collapsing platform state machine, AABB overlap)
- `node --check app.js` → exit `0`

## Live Browser QA (Local Server `http://127.0.0.1:8000/`)
- **Desktop `1280×720`**: `0` console errors, `0` 4xx/5xx network errors across Title (`31/31` HTTP 200), `?level=1` (`50/50`), `?level=2` (`50/50`), `?level=3` (`50/50`), and `?level=4` (`50/50`).
- **Verified Visuals**:
  - Zero-seam mirrored `244px` terrain strips across Meadow, Bamboo, and Obsidian biomes.
  - Pre-baked horizon mist + vignette, 4-plane parallax depth, swaying grass/lantern/crystal props, height-responsive ground shadows, and twinkling collectible glints.
  - Sprite-icon pixel Hearts & Fish Coin HUD, active ability/buff badges, bottom-center segmented Boss HP bar with damage-drain trail, and unobstructed Title Screen crest + bottom dock.
- **Mobile `844×390`**: All 6 circular `.tc-btn` touch buttons visible (`58×58` D-pad, `58×58` Dash/Yowl, `68×68` Jump) with `0` console/network errors.

# Verification Evidence

## Automated Checks (2026-12-17 — AAA Seamless Pixel-Art Overhaul)
- `python3 tools/build_manifest.py --verify` → `PASS: verified 12 manifest assets`
- `python3 -m unittest discover -s tests -v` → `Ran 8 tests ... OK`
- `node --test tests/*.mjs` → `5 passed, 0 failed` (16px grid alignment, `<=120px` gap reachability, radial deadzone, coyote jump, collapsing platform state machine, AABB overlap)
- `node --check app.js` → exit `0`

## Live Browser QA (Local Server `http://127.0.0.1:8000/`)
- **Desktop `1280×720`**: `0` console errors, `0` 404s across Title (`31/31` HTTP 200), `?level=1` (`50/50` HTTP 200), `?level=2` (`50/50` HTTP 200), `?level=3` (`50/50` HTTP 200), and `?level=4` Boss Arena (`50/50` HTTP 200).
- **Verified Visuals**:
  - Seamless `256×32` meadow/rock/bamboo/obsidian/wood/collapsing/astral/lava terrain strips with zero gaps between tiles.
  - 3-plane parallax panoramas (`bg_meadow`, `bg_bamboo`, `bg_obsidian`, `bg_spire`, `bg_title`) with horizon mist and biome weather motes.
  - Pixel-bevel HUD (`FISH 0`, `SCORE 0`, `LIVES`, hearts, `PAUSE`), unobstructed tutorial sign tooltips, and bottom-center segmented Boss HP bar (`CRYSTALLINE OWL — EASTERN SPIRE GUARDIAN`) in Level 4.
- **Mobile `844×390`**: All 6 circular touch buttons visible and `>=58px` (`58×58` D-pad, `58×58` Dash/Yowl, `68×68` Jump).

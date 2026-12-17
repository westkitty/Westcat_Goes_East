# Verification Evidence

## Automated Checks (2026-12-17 — 640×360 Modern Pixel-Art Release)
- `python3 tools/build_manifest.py --verify` → `PASS: verified 6 manifest assets`
- `python3 -m unittest discover -s tests -v` → `Ran 8 tests ... OK`
- `node --test tests/*.mjs` → `5 passed, 0 failed` (16px grid alignment, `<=120px` gap reachability, radial deadzone, coyote jump, collapsing platform state machine, AABB overlap)
- `node --check app.js` → exit `0`

## Live Browser QA (Local Server `http://127.0.0.1:8000/`)
- **Desktop `1280×720` (Title + `?level=1..4`)**: `0` console errors, `25/25` HTTP `200 OK` asset requests (including all pixel-art atlases and ES modules), HUD verified across all 4 stages.
- **Mobile `844×390`**: Canvas centered cleanly (`693.33×390`), all 6 touch buttons visible and `>=58px` (`58×58` D-pad, `58×68` Dash/Yowl, `68×68` Jump).
- *Note*: Screenshot capture in the second browser QA pass timed out at the browser host (`CAPTURE_FAILED`); all 4 pixel-art atlases were directly inspected via `read_file` PNG rendering.

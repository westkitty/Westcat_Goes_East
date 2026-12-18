# Verification Evidence

## Automated Checks (2026-12-17 — `work/duncan-layout-rebuild`)
- `python3 tools/build_manifest.py --verify` → `PASS: verified 12 manifest assets`
- `python3 -m unittest discover -s tests -v` → `Ran 8 tests ... OK`
- `node --test tests/*.mjs` → `18 passed, 0 failed` (includes PlayStation DualSense Bluetooth mapping, auto-hide `inputMode` switching, `input.clearAll()` blur/cancel safety, Business Business verbatim opening + single-handoff convergence, 5 unique fairy IDs + anti-farming + single-spend rescue + boss safe reset, 5 levels × 3 sections = 15 playable sections, `16px` grid alignment, `<=120px` gaps, non-interactive totem/memorial clearance, companion recurrence, physics invariants, and `tests/test_storage.mjs` corrupt/conflict/quota preservation)
- `node --check app.js` → exit `0`
- `git diff --check` → exit `0`

## Live Browser QA — Business Business & Fairy Rescues (`http://127.0.0.1:8000/`)
- **Business Business Opening (1280×720, no query params, `0` console errors):**
  - Title `#btn-play` → `#screen-intro` animated scene (`intro_desk`, `intro_walkout` with verbatim human line `"Smudge, this isn't really appropriate. We have the shareholder's meeting. This isn't really the time to go on an adventure, even if you're bored."`, `intro_cut` Scene Cut to Charles Hoey Park & E&N Station) → natural completion into `1-1` on safe ground.
  - `#btn-watch-opening` + `#btn-intro-skip` returned to Title without starting a campaign; `#btn-play` + `#btn-intro-skip` converged cleanly on `1-1`; `#btn-continue` after reload skipped the opening and resumed directly in `1-1`.
- **Real Fairy Discovery & Fall Rescue in `1-1` (`0` console errors):**
  - Collected `fairy_duncan_station` on the upper station-eaves awning (`FAIRY x1` in `#hud-buffs`, `Fairies: 1/5 found · 1 banked` + `★` in `#pause-journal`).
  - Walked into `1-1` pit gap: Fairy automatically caught Smudge (`rescue_before` → `rescue_catch` → `rescue_after`) and returned him to safe ground with **LIVES unchanged (5)** and `FAIRY` count dropping `1 → 0`.
  - Second pit fall with `0` banked decremented `LIVES` from `5` to `4`.
- **390×844 Touch & Reduced Motion (`0` console errors):**
  - `#opt-reduced-motion` toggled cleanly; intro controls (`#btn-intro-hold`, `#btn-intro-skip`) and all 6 `#touch-controls` buttons fit within `390px` with `0` clipped buttons.
- **Targeted Probes (labeled separately from continuous run, `0` console errors):**
  - `?level=2&section=1` (`2-1`), `?level=3&section=1` (`3-1`), `?level=4&section=1` (`4-1`), `?level=5&section=2` (`5-2`) loaded cleanly.

## Prior Campaign & Storage Notes
- **Continuous Campaign Run (`1-1` → `3-3`):** Verified earlier in browser from Title through `3-3`, including `2-2` Air Dash Relic, `3-2` Double Jump Relic, death/checkpoint retry in `2-2`, Pause Trail Journal, and Continue save/reload in `3-3`; `3-3` crystal timing was widened afterward and `4-1`..`5-3` continuous end-to-end completion remains unverified in a single unbroken run.
- **Browser `localStorage` Injection:** Blocked in `webview_browser` (`page.evaluate` disallowed); corrupt/conflict/quota save preservation is verified in Node (`tests/test_storage.mjs`).

# Verification Evidence

## Automated Checks (2026-12-17 — `work/duncan-layout-rebuild`)
- `python3 tools/build_manifest.py --verify` → `PASS: verified 12 manifest assets`
- `python3 -m unittest discover -s tests -v` → `Ran 8 tests ... OK`
- `node --test tests/*.mjs` → `11 passed, 0 failed` (validates 5 levels × 3 sections = 15 playable sections, `16px` grid alignment, `<=120px` gaps, spawn/checkpoint support, zero `Stoneridge` or `hockey_stick` references, non-interactive totem/memorial clearance, companion recurrence, physics invariants, and `tests/test_storage.mjs` corrupt/conflict/quota preservation)
- `node --check app.js` → exit `0`
- `git diff --check` → exit `0`

## Live Browser QA (Loopback `http://127.0.0.1:8000/` via `browser` subagent)
- **Normal Title → `1-1` Flow (1280×720, no query params):** `0` console errors; Title → Comic Intro (`Charles Hoey VC Memorial Park`) → `1-1` HUD → Dexter cue (`#companion-cue`) + Pause/Resume verified.
- **Stage `2-2` (`?level=2&section=2`):** `0` console errors; `2-2 · Cowichan Community Centre Plaza` verified.
- **Stage `4-3` (`?level=4&section=3`):** `0` console errors; Timbit cue + Yowl-Wave (`KeyX`) awakened the Ancient Resonator (`"The Ancient Astral Bridges Awaken!"`).
- **Stage `5-3` (`?level=5&section=3`):** `0` console errors; Crystalline Owl Boss & bottom-center HP bar active; Yowl-Wave fired.
- **Phone Viewport (`390×844` on `?level=1&section=1`):** `#touch-controls` visible; observed right-edge `JUMP` clip and banner overlap at `390×844` and applied `@media (max-width: 520px)` fix in `styles.css`.
- **Browser Storage Edge-Case Gap:** `webview_browser` blocks `page.evaluate` / direct `localStorage` injection, so corrupt-JSON and multi-tab `rev` conflict tests are verified in Node (`tests/test_storage.mjs`) rather than live browser DevTools.
- **Unverified Continuous Playthrough:** Sections `1-2`, `1-3`, `2-1`, `2-3`, `3-1`, `3-2`, `3-3`, `4-1`, `4-2`, `5-1`, `5-2` and a continuous `1-1` → `5-3` ending/replay run have not yet been played end-to-end in a live browser session.

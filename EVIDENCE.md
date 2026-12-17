# Verification Evidence

## Automated Checks (2026-12-17)
- `python3 tools/build_manifest.py --verify` -> `PASS: verified 6 manifest assets`
- `python3 -m unittest discover -s tests -v` -> `Ran 8 tests ... OK`
- `node --test tests/*.mjs` -> `5 passed, 0 failed`
- `node --check app.js` -> exit `0`

## Live Browser QA (Local Server `http://127.0.0.1:8000/`)
- **Desktop 1280x720**: 0 console errors, 21/21 HTTP `200 OK` network requests, Title Screen, Options persistence across reload, Skins, Credits, Level 1 entry, Assist Mode (6 hearts), High Contrast Mode, keyboard movement, Fish collection (`Fish 0 -> Fish 2`), and Yowl-Wave Snail defeat (`+150`, score `0 -> 250`) verified.
- **Mobile 844x390 & 390x844**: Zero horizontal overflow; identified and fixed `syncTouchControlsVisibility()` on `window.resize` in `app.js`.

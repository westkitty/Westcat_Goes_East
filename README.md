# West Cat Goes East

An optimized, zero-build-step 2D HTML5 Canvas platformer built by **Stinky Weasel Productions** (Andrew Dolby), starring Smudge, the playable West Cat, on a five-stage Duncan and Cowichan Valley journey to defeat the three-phase Crystalline Owl.

**Play Live:** https://westkitty.github.io/Westcat_Goes_East/

## Features
- **Native `640×360` Modern Pixel-Art Pipeline**: Crisp integer-scaled `640×360` Canvas2D rendering (`imageSmoothingEnabled = false`, `image-rendering: pixelated`), `64×64` 16-frame West Cat atlas (`westcat_atlas.png`), `16×16` 9-slice auto-tiled worlds (`world_tiles.png`), `32×32` enemies (`enemies_atlas.png`), and `96×96` Crystalline Owl Boss (`boss_owl.png`) with SHA-256 manifest verification (`assets/manifest.json`).
- **Fixed-Step 60Hz Engine**: Deterministic 60Hz simulation (`STEP = 1/60`) with interpolated presentation, DPR-aware `1280x720` Canvas2D rendering, and tab-visibility auto-pause.
- **Platformer Feel & Combat**: Coyote time (`0.11s`), jump buffer (`0.12s`), variable jump height, crouch/slide, ladder climbing, stomp bounce combos, teal Yowl-Wave sonic projectile, plus unlockable **Air Dash** and **Double Jump** relics.
- **Five-stage Duncan-inspired campaign:** Stoneridge and the Cowichan Valley Trail, Cowichan Community Centre, Downtown Duncan and E&N Station, Kinsol Trestle over the Koksilah River, and the East Gate/Mount Tzouhalem finale.
- **Narrative and stage feedback:** animated Business Business prologue, optional travel postcards, staged Resonator cues, one-use fairy rescues, and the ending overlook. Existing SFX remain; there is no background music in the integrated build.
- **Touchscreen-First & Accessible**: `>=58px` touch controls, gamepad radial deadzone (`0.25`), haptic vibration (ON by default), auto-run (OFF by default), Assist Mode, High Contrast Mode, Reduced Motion, and `localStorage` persistence.

See [Forge integration](docs/FORGE_INTEGRATION.md) for runtime placement, proof boundaries, and art provenance.

## Local Preview & Validation

```bash
python3 -m http.server --bind 127.0.0.1 8000
# Open http://127.0.0.1:8000/

python3 tools/build_manifest.py --verify
python3 -m unittest discover -s tests -v
node --test tests/*.mjs
```

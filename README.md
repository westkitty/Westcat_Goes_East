# West Cat Goes East

An optimized, zero-build-step 2D HTML5 Canvas platformer built by **Stinky Weasel Productions** (Andrew Dolby), starring **Smudge** (West Cat) on a 5-level × 3-section (15-section) journey across real-world **Duncan, British Columbia** and the **Cowichan Valley** to face the 3-phase Crystalline Owl.

**Play Live:** https://westkitty.github.io/Westcat_Goes_East/

## Features
- **Native `640×360` Modern Pixel-Art Pipeline**: Crisp integer-scaled `640×360` Canvas2D rendering (`imageSmoothingEnabled = false`, `image-rendering: pixelated`) with 12 SHA-256 verified assets (`assets/manifest.json`).
- **Fixed-Step 60Hz Engine**: Deterministic 60Hz simulation (`STEP = 1/60`) with interpolated presentation and tab-visibility auto-pause.
- **Platformer Feel & Combat**: Coyote time (`0.11s`), jump buffer (`0.12s`), variable jump height, crouch/slide, ladder climbing, wall-slide/wall-jump, stomp bounce combos, teal Yowl-Wave sonic projectile, Crystal Parry, plus unlockable **Air Dash** and **Double Jump** relics.
- **5-Level × 3-Section Duncan, BC Campaign** (see [docs/DUNCAN_ROUTE_REGISTER.md](docs/DUNCAN_ROUTE_REGISTER.md)):
  1. *Downtown Duncan & E&N Station* (Charles Hoey VC Memorial Park → Station St & Craig St → Kenneth St Yellow-Footprint Loop)
  2. *Canada Ave & Cowichan Centre* (Canada Ave Complete Streets → 2687 James St CCC Plaza / Air Dash Relic → Evans Park Fields)
  3. *Cowichan River & Valley Trail* (Somenos Marsh Boardwalk → CVT Rail-Bed Cut / Double Jump Relic → Koksilah Cedar Gorge)
  4. *Kinsol Trestle (Koksilah River)* (44m Timber Bents Wall-Jump → 187m Mid-Span Crosswinds → East Bluff & Ancient Resonator)
  5. *Mount Tzouhalem Ridge & Summit* (Nevilane Trailhead & A Grand Traverse → Awesome Trail Ridgeline → Mt. Tzouhalem Overlook Crystalline Owl Duel)
- **Smudge Only + Consequential Companions**: **Smudge** is the sole controllable character; **Dexter**, **Ember**, and **Timbit** provide recurring route cues, alternate high-road markers, and harmonic hints.
- **Resilient Save Storage**: Revision/timestamp conflict detection, corrupt-byte preservation (never overwrites unreadable saves or newer tabs), and truthful quota/error notices.
- **Touchscreen-First & Accessible**: `>=56px` touch controls, gamepad radial deadzone (`0.25`), haptic vibration (ON by default), auto-run (OFF by default), Assist Mode, High Contrast Mode, Reduced Motion, and visual equivalents for audio/wind cues.

## Local Preview & Validation

```bash
python3 -m http.server --bind 127.0.0.1 8000
# Open http://127.0.0.1:8000/

python3 tools/build_manifest.py --verify
python3 -m unittest discover -s tests -v
node --test tests/*.mjs
node --check app.js
git diff --check
```

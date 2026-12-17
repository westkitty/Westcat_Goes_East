# West Cat Goes East

An optimized, zero-build-step 2D HTML5 Canvas platformer built by **Stinky Weasel Productions** (Andrew Dolby), starring West Cat on a 4-stage journey to defeat the 3-phase Crystalline Owl.

**Play Live:** https://westkitty.github.io/Westcat_Goes_East/

## Features
- **Optimized Real-Asset Sprite Pipeline**: West Cat's animations (`idle`, `run`, `jump`, `fall`, `crouch`, `slide`, `climb`, `pounce`, `hurt`, `victory`) are derived directly from the Drive character sheets and packed into a transparent `768x512` sprite atlas (`assets/sprites/westcat_atlas.png`) with SHA-256 manifest verification (`assets/manifest.json`) — zero `DecompressionStream`/gzip hacks.
- **Fixed-Step 60Hz Engine**: Deterministic 60Hz simulation (`STEP = 1/60`) with interpolated presentation, DPR-aware `1280x720` Canvas2D rendering, and tab-visibility auto-pause.
- **Platformer Feel & Combat**: Coyote time (`0.11s`), jump buffer (`0.12s`), variable jump height, crouch/slide, ladder climbing, stomp bounce combos, teal Yowl-Wave sonic projectile, plus unlockable **Air Dash** and **Double Jump** relics.
- **4-Stage Campaign + 3-Phase Boss**:
  1. *Sunlit West Meadow*
  2. *Whispering Bamboo Bridges* (moving & collapsing platforms, ladders, Air Dash Relic)
  3. *Obsidian Viaduct* (astral disappearing platforms, lava, timed lasers, Double Jump Relic)
  4. *Eastern Spire* (3-phase Crystalline Owl boss: swoops, crystal volleys, enraged dashes + stun windows)
- **SNES/Genesis WebAudio Synth**: Loopable 124 BPM melodic BGM + boss motif + full SFX suite with mute & volume slider.
- **Touchscreen-First & Accessible**: `>=58px` touch controls, gamepad radial deadzone (`0.25`), haptic vibration (ON by default), auto-run (OFF by default), Assist Mode, High Contrast Mode, Reduced Motion, and `localStorage` persistence.

## Local Preview & Validation

```bash
python3 -m http.server --bind 127.0.0.1 8000
# Open http://127.0.0.1:8000/

python3 tools/build_manifest.py --verify
python3 -m unittest discover -s tests -v
node --test tests/*.mjs
```

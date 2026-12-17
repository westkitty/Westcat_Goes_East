# West Cat Goes East — 50 Meaningful Improvements (Duncan, BC Edition)

Synthesized from **S'mores Katamari** (`SMORES_KATAMARI_APPROVED_MAP_IMPLEMENTATION_SPEC.md`, `FULL_DUNCAN_MAIN_LOCATIONS_AUDIT_AND_CODEX_ROADMAP_2026-07.md`), **`westcat-goes-east-duncan.html` (*Duncan Reclamation*)**, and the **2026 Modern Pixel-Art Engine**.

---

## Pillar 1: Duncan, BC World-Building & Real-World Landmarks (1–10)
1. **6030 Stoneridge Rd Starting Duplex** *(Implemented in Stage 1)* — Anchor spawn at Smudge/West Cat's residential Stoneridge duplex with a cozy porch signpost.
2. **Yellow Footprints Trail** *(Implemented in Stages 1, 3, 5)* — Paint Duncan's iconic downtown yellow sidewalk footprints along safe/secret routing paths.
3. **Cowichan Valley Trail (CVT) Gravel Transitions** — Add gravel-kick dust particles and crunch SFX when running across CVT trail segments in Stage 1.
4. **Somenos Marsh & Garry Oak Canopy** — Add foreground Garry oak branches and Somenos marsh reed silhouettes in Stage 1's eastern half.
5. **World's Largest Hockey Stick & Puck Monument** *(Implemented in Stage 2)* — Render the iconic CCC monument at Evans Park / Duncan Sportsplex.
6. **Protected Totem Walk Orientation Doctrine** *(Implemented in Stages 2 & 4)* — Keep Totem Walk silhouettes strictly non-collectible, non-interactive orientation landmarks per S'mores Katamari's cultural policy.
7. **Duncan Garage Café & Farmers' Market Plaza** *(Implemented in Stage 3)* — Feature the striped café awning, market stalls, and Station/Craig Street rooftop routes.
8. **E&N Train Station & Cowichan Valley Museum** *(Implemented in Stage 3)* — Anchor Stage 3's goal at the E&N clock tower with an animated station bell chime.
9. **Kinsol Cedar Trestle & Cowichan River** *(Implemented in Stage 4)* — Towering timber trestle wall-jump shafts spanning the Cowichan River gorge.
10. **Mount Tzouhalem East Gate & Sentinel Arena** *(Implemented in Stage 5)* — Summit approach through the East Gate to face the Crystalline Owl Boss.

## Pillar 2: Platformer Mechanics, Physics & Combat Depth (11–20)
11. **Wall-Slide & Wall-Kick Jumps** *(Implemented in `physics.js`)* — Friction-capped wall-slides (`110 px/s`) and crisp opposite-direction wall-kicks for Stage 4's timber shafts.
12. **Cowichan Transit Bus Lane Hazard** *(Implemented in Stage 3)* — Rhythmic transit bus sweeping Station Street with headlight telegraphs, forcing players onto café roofs.
13. **Valley Crosswind Gusts** *(Implemented in Stage 4)* — Periodic directional wind gusts with visible streaks that push airborne players across the Kinsol Trestle.
14. **Boss Feather Lance Ground Strikes** *(Implemented in Stage 5)* — Telegraphed vertical cyan warning beams (`0.65s`) before ground strikes in Boss Phases 2 & 3.
15. **Corner-Correction Ledge Forgiveness** *(Implemented in `physics.js`)* — 6px horizontal corner-nudge when grazing platform undersides during jumps.
16. **Variable-Height Jump & Coyote Buffer** *(Implemented in `physics.js`)* — `0.11s` coyote time, `0.12s` jump buffer, and `0.48x` early-release jump cut.
17. **Air Dash & Double Jump Relic Progression** *(Implemented in Stages 2 & 3)* — Unlock permanent movement relics at CCC and Farmers' Market Plaza, persisted in `localStorage`.
18. **Stomp-Bounce Combo Chains** *(Implemented in `app.js`)* — Escalating `2x / 3x / 4x` air-stomp multipliers that refresh Double Jump mid-air.
19. **Yowl-Wave Sonic Parry** — Allow Yowl-Wave projectiles to shatter incoming Crystalline Owl shards mid-air for bonus score.
20. **Speedrun Ghost Replay** — Record best Stage clear inputs in `localStorage` to race a translucent West Cat ghost.

## Pillar 3: Modern 32-Bit Pixel Art, Lighting & VFX (21–30)
21. **Zero-Seam Mirrored Terrain Strips** *(Implemented in `renderer.js`)* — `244px` cropped & alternating-mirrored strips eliminate all tile seams.
22. **Pre-Baked Radial Glow Sprite Cache** *(Implemented in `renderer.js`)* — Zero per-frame `createRadialGradient` allocations for lanterns, lava, astral platforms, and boss crystals.
23. **Pre-Baked Horizon Mist & Vignette Cache** *(Implemented in `backgrounds.js`)* — Cached `640×360` biome atmospheric overlays.
24. **Height-Responsive Raycasted Ground Shadow** *(Implemented in `renderer.js`)* — Dynamic elliptical shadow beneath West Cat that shrinks and fades with jump altitude.
25. **4-Plane Parallax Depth** *(Implemented in `backgrounds.js` & `renderer.js`)* — Far studio panorama (`0.20x`), horizon mist, midground silhouettes (`0.42x`), playable world (`1.0x`), foreground tufts (`1.22x`).
26. **Biome-Specific Weather Motes** *(Implemented in `backgrounds.js`)* — Dandelion petals, bamboo leaves, volcanic embers, and astral motes.
27. **Indexed-Palette Pixel Skin Baking** *(Implemented in `assets.js`)* — Crisp offscreen-baked *Classic*, *Moonlight Mist*, *Amber Dawn*, and *Astral Guardian* coats.
28. **Spring-Damped Squash & Stretch + Run Lean** *(Implemented in `physics.js` & `renderer.js`)* — Launch/landing deformation plus subtle velocity lean.
29. **Hitstop Freeze-Frames & Dash Afterimages** *(Implemented in `app.js`)* — `0.04s–0.06s` impact hitstop and astral-tinted dash trails.
30. **Duncan-Themed Custom Panorama for Kinsol Trestle** — Generate a bespoke 32-bit pixel panorama of the Cowichan River & Cedar Trestle for Stage 4.

## Pillar 4: 16-Bit Audio, Music & Narrative Presentation (31–40)
31. **3-Panel Duncan Comic Story Intros** *(Implemented in `index.html` & `app.js`)* — Skippable act intro cards bridging Stoneridge → CCC → Downtown → Kinsol → Mt. Tzouhalem.
32. **5-Theme Multi-Channel 16-Bit Synth** *(Implemented in `audio.js`)* — Distinct Title, Meadow, Bamboo, Downtown, and Boss themes with noise-channel drums.
33. **Transit Bus Horn Telegraph SFX** — Synthesize a 2-tone brassy bus horn cue right before the Cowichan Transit Bus enters Station Street.
34. **Crosswind Whoosh Filter Sweep** — Modulate filtered white noise in `audio.js` synced to `windState.active` on Kinsol Trestle.
35. **Combo-Pitched Fish & Stomp Chimes** *(Implemented in `audio.js`)* — Rising pitch intervals on consecutive pickups and aerial stomps.
36. **Victory Fanfare & 3-Star Jingle** *(Implemented in `audio.js`)* — Arpeggiated 16-bit clear fanfare on Shrine/Boss victory.
37. **District Stamp Passport** — Collectible postmark stamps for each Duncan landmark (*Stoneridge*, *CCC*, *E&N Station*, *Kinsol*, *Mt. Tzouhalem*).
38. **Dynamic Boss Phase Music Tempo Boost** — Increase Boss BGM tempo by 12% when Crystalline Owl enters Phase 3.
39. **Purr-Chime Checkpoint Audio** — Soft low-frequency purr oscillator layered under checkpoint lantern activation.
40. **Interactive Duncan Map Progression Screen** — Visual Blue → Orange → Pink route map between stages showing unlocked landmarks.

## Pillar 5: UI/UX, Accessibility, Persistence & Performance (41–50)
41. **Sprite-Icon Pixel-Bevel HUD** *(Implemented in `index.html` & `styles.css`)* — Real `16×16` Ruby Heart and Golden Fish sprite icons with stepped pixel borders.
42. **Active Ability & Buff Strip** *(Implemented in `app.js`)* — Live Air Dash cooldown, Double Jump badge, and Zoomies/Shield countdowns.
43. **Bottom-Center Segmented Boss HP Bar + Trail** *(Implemented in `index.html` & `styles.css`)* — Phase I/II/III ticks with delayed gold damage-drain trail.
44. **Unobstructed Full-Bleed Title Crest** *(Implemented in `index.html` & `styles.css`)* — Top emblem + bottom dock keeping the leaping cat centerpiece clear.
45. **Circular `>=58px` Mobile Touch Controls** *(Implemented in `styles.css`)* — Responsive D-pad + Dash/Yowl/Jump buttons with haptic vibration (`navigator.vibrate`).
46. **Assist Mode, High Contrast & Reduced Motion** *(Implemented in `storage.js` & `app.js`)* — Persisted toggles (`autoRun` OFF by default, `vibration` ON by default).
47. **Adaptive Effect Quality** *(Implemented in `backgrounds.js`)* — Scales ambient weather particle count cleanly on constrained devices.
48. **Capped Particle Pool (`120` max)** *(Implemented in `entities.js`)* — Prevents GC spikes during intense combat/boss volleys.
49. **Automated Level Solvability & Grid Tests** *(Implemented in `tests/test_levels.mjs` & `tests/test_physics.mjs`)* — Enforces `16px` grid alignment, `<=120px` gaps, and wall-slide/wall-jump invariants.
50. **SHA-256 Asset Manifest & GitHub Pages CI/CD** *(Implemented in `tools/build_manifest.py` & `.github/workflows/pages.yml`)* — Zero-dependency static deployment verified on every push.

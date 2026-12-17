# West Cat Goes East — Iterative Improvement Log

This log records every iterative improvement loop across **Stage 1 (Sprite & Art Pipeline)**, **Stage 2 (Core 2D Engine, Audio & UI)**, **Stage 3 (4-Level Campaign & 3-Phase Boss)**, and **Stage 4 (End-to-End QA & GitHub Pages Deployment)**.

---

## Stage 1: Sprite & Art Pipeline (10 Loops)

| Loop | Pathway / Target | Improvement Applied | Verification |
|---|---|---|---|
| 1 | Drive Asset Ingestion | Floodfill-removed white backgrounds on all 7 key Drive cat poses (`Decoupler_*`) with 8% fuzz into transparent RGBA. | Verified transparent alpha channels via ImageMagick & `read_file`. |
| 2 | Turnaround Pose Extraction | Cropped `Decoupler_Turnaround_Poses.png` into 4 distinct trimmed poses: `pose_seated_alert`, `pose_sleep`, `pose_crouch`, `pose_victory`. | Verified clean quadrant crops with zero overlap. |
| 3 | Cell Normalization | Standardized all West Cat frames to `128x128` logical cells with bottom-center foot anchor at `(64, 124)`. | Verified consistent baseline alignment across all cells. |
| 4 | Animation Articulation | Derived 6-frame `run`, 4-frame `idle`, `jump`, `fall`, `crouch`, `slide`, 2-frame `climb`, 2-frame `pounce`, `hurt`, 2-frame `victory`, and `sleep` directly from the real Drive cat assets. | Visually inspected in `assets/sprites/westcat_atlas.png`. |
| 5 | Sprite Atlas Packing | Packed all 22 West Cat frames into a single `768x512` (6x4) PNG atlas + `westcat_atlas.json` metadata (no gzip/DecompressionStream). | Verified zero frame bleeding and valid JSON frame indices. |
| 6 | Title & Portrait UI Art | Generated crisp transparent `assets/ui/title_hero.png` (520px) and `assets/ui/westcat_portrait.png` (420px) from `Dynamic_Lunge` & `Neutral_Front`. | Visually verified clean ink edges. |
| 7 | Enemy & Boss Atlases | Generated & sliced style-matched `enemies_atlas.png` (Snail, Bat, Frog 4x3 @ 96x96) and `boss_owl.png` (Crystalline Owl 2x2 @ 192x192). | Visually verified via `read_file` on both atlases. |
| 8 | World Tileset & Icons | Built `assets/sprites/world_tiles.png` (8x2 @ 64x64) with meadow, bamboo, obsidian, one-way, collapsing, astral, spikes, lava, fish, checkpoint, heart, power-ups, relic, shrine, and sign. | Visually verified via `read_file`. |
| 9 | Skin Palette Support | Designed CSS/Canvas filter presets (`classic`, `moonlight`, `sunset`, `astral`) for unlockable West Cat skins without duplicating atlas bytes. | Integrated into manifest & engine skin system. |
| 10 | Manifest & SHA-256 Verification | Built `tools/build_manifest.py` generating `assets/manifest.json` with byte sizes, frame metadata, and SHA-256 hashes. | `python3 tools/build_manifest.py --verify` passed all 6 assets. |

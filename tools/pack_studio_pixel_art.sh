#!/usr/bin/env bash
set -euo pipefail

ART="/Users/andrew/.gemini/antigravity/brain/fe37ba2e-1013-4e79-b596-a7ac82f71bd7"
SPRITES="/Users/andrew/Westcat_Goes_East_2026/assets/sprites"
BG="/Users/andrew/Westcat_Goes_East_2026/assets/bg"
TMP="/tmp/wc_studio_pack"
rm -rf "$TMP"
mkdir -p "$TMP/wc" "$TMP/en" "$TMP/bo" "$TMP/ti" "$BG"

slice_grid() {
  local src="$1"
  local cols="$2"
  local rows="$3"
  local cell_w="$4"
  local cell_h="$5"
  local fit_w="$6"
  local fit_h="$7"
  local grav="$8"
  local out_dir="$9"
  local prefix="${10}"

  local w h cw ch
  w=$(magick identify -format "%w" "$src")
  h=$(magick identify -format "%h" "$src")
  cw=$((w / cols))
  ch=$((h / rows))

  local idx=0
  for ((r=0; r<rows; r++)); do
    for ((c=0; c<cols; c++)); do
      local x=$((c * cw))
      local y=$((r * ch))
      local num
      num=$(printf "%02d" "$idx")
      magick "$src" -crop "${cw}x${ch}+${x}+${y}" +repage \
        -alpha set -fuzz 10% -fill none \
        -draw "color 0,0 floodfill" \
        -draw "color $((cw-1)),0 floodfill" \
        -draw "color 0,$((ch-1)) floodfill" \
        -draw "color $((cw-1)),$((ch-1)) floodfill" \
        -trim +repage \
        -filter point -resize "${fit_w}x${fit_h}" \
        -background none -gravity "$grav" -extent "${cell_w}x${cell_h}" \
        "$out_dir/${prefix}_${num}.png"
      idx=$((idx + 1))
    done
  done
}

# 1. West Cat: 8 run (4x2) + 8 actions (4x2) -> 4x4 @ 64x64 = 256x256
slice_grid "$ART/westcat_run_raw_1797532778363.jpg"     4 2 64 64 56 56 south "$TMP/wc" "0_run"
slice_grid "$ART/westcat_actions_raw_1797532800924.jpg" 4 2 64 64 56 56 south "$TMP/wc" "1_act"
magick montage "$TMP/wc"/*.png -tile 4x4 -geometry 64x64+0+0 -background none "$SPRITES/westcat_atlas.png"

# 2. Enemies: 4x3 @ 48x48 = 192x144
slice_grid "$ART/enemies_pixel_raw_1797532776543.jpg"   4 3 48 48 42 42 south "$TMP/en" "en"
magick montage "$TMP/en"/*.png -tile 4x3 -geometry 48x48+0+0 -background none "$SPRITES/enemies_atlas.png"

# 3. Boss Owl: 2x2 @ 128x128 = 256x256
slice_grid "$ART/boss_owl_pixel_raw_1797532784814.jpg"  2 2 128 128 118 118 center "$TMP/bo" "bo"
magick montage "$TMP/bo"/*.png -tile 2x2 -geometry 128x128+0+0 -background none "$SPRITES/boss_owl.png"

# 4. Tileset & Collectibles: 4x4 @ 32x32 = 128x128
# Terrain blocks (0..3) & lava (8) fill full 32x32 edge-to-edge for seamless tiling
slice_grid "$ART/tileset_pixel_raw_1797532776391.jpg"   4 4 32 32 30 30 center "$TMP/ti" "ti"
for idx in 00 01 02 03 08; do
  magick "$TMP/ti/ti_${idx}.png" -trim +repage -filter point -resize 32x32! "$TMP/ti/ti_${idx}.png"
done
magick montage "$TMP/ti"/*.png -tile 4x4 -geometry 32x32+0+0 -background none "$SPRITES/world_tiles.png"

# 5. 5 Biome Panoramas -> 640x360 crisp PNGs
magick "$ART/bg_title_raw_1797532783899.jpg"    -filter point -resize 640x360! "$BG/bg_title.png"
magick "$ART/bg_meadow_raw_1797532794315.jpg"   -filter point -resize 640x360! "$BG/bg_meadow.png"
magick "$ART/bg_bamboo_raw_1797532805009.jpg"   -filter point -resize 640x360! "$BG/bg_bamboo.png"
magick "$ART/bg_obsidian_raw_1797532816007.jpg" -filter point -resize 640x360! "$BG/bg_obsidian.png"
magick "$ART/bg_spire_raw_1797532824223.jpg"    -filter point -resize 640x360! "$BG/bg_spire.png"

rm -rf "$TMP"
ls -lh "$SPRITES"/*.png "$BG"/*.png

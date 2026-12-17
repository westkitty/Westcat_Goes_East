#!/usr/bin/env bash
set -euo pipefail

SRC="/Users/andrew/.gemini/antigravity/brain/fe37ba2e-1013-4e79-b596-a7ac82f71bd7/terrain_strips_raw_1797536533889.jpg"
OUT="/Users/andrew/Westcat_Goes_East_2026/assets/sprites/terrain_strips.png"
TMP="/tmp/wc_terrain_strips"
rm -rf "$TMP"
mkdir -p "$TMP"

# 1024x1024 sheet has 6 horizontal bands:
# Band 0 (Grass):    y=20..195
# Band 1 (Rock):     y=220..365
# Band 2 (Bamboo):   y=395..525
# Band 3 (Obsidian): y=550..690
# Band 4 (Wood/Col): y=710..830 (left half = wood, right half = collapsing)
# Band 5 (Ast/Lava): y=830..995 (left half = astral, right half = lava)

extract_strip() {
  local x="$1" y="$2" w="$3" h="$4" dst="$5"
  magick "$SRC" -crop "${w}x${h}+${x}+${y}" +repage \
    -alpha set -fuzz 10% -fill none \
    -draw "color 0,0 floodfill" \
    -draw "color $((w-1)),0 floodfill" \
    -draw "color 0,$((h-1)) floodfill" \
    -draw "color $((w-1)),$((h-1)) floodfill" \
    -trim +repage \
    -filter point -resize "256x32!" \
    "$dst"
}

extract_strip 24  20  976 175 "$TMP/00_grass.png"
extract_strip 24  220 976 145 "$TMP/01_rock.png"
extract_strip 24  395 976 130 "$TMP/02_bamboo.png"
extract_strip 24  550 976 140 "$TMP/03_obsidian.png"
extract_strip 20  710 470 120 "$TMP/04_wood.png"
extract_strip 520 710 480 120 "$TMP/05_collapse.png"
extract_strip 20  835 470 160 "$TMP/06_astral.png"
extract_strip 520 845 480 150 "$TMP/07_lava.png"

magick montage "$TMP"/*.png -tile 1x8 -geometry 256x32+0+0 -background none "$OUT"
rm -rf "$TMP"
ls -lh "$OUT"

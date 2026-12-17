#!/usr/bin/env bash
set -euo pipefail

RAW="/Users/andrew/Westcat_Goes_East_2026/assets/sprites/raw_clean"
FRAMES="/Users/andrew/Westcat_Goes_East_2026/assets/sprites/frames"
SPRITES="/Users/andrew/Westcat_Goes_East_2026/assets/sprites"
UI="/Users/andrew/Westcat_Goes_East_2026/assets/ui"

rm -rf "$FRAMES"
mkdir -p "$FRAMES"

# Helper: fit source image into WxH inside a 128x128 cell, anchored bottom-center at (64, 124) with optional y_offset and scale/rotate
fit_cell() {
  local src="$1"
  local out="$2"
  local w="$3"
  local h="$4"
  local rot="${5:-0}"
  local dx="${6:-0}"
  local dy="${7:-0}"
  local flop="${8:-0}"

  local tmp="/tmp/wc_cell_tmp.png"
  if [ "$flop" = "1" ]; then
    magick "$src" -flop -rotate "$rot" -background none -resize "${w}x${h}" "$tmp"
  else
    magick "$src" -rotate "$rot" -background none -resize "${w}x${h}" "$tmp"
  fi
  magick -size 128x128 xc:none "$tmp" -gravity south -geometry "+${dx}+$((4 - dy))" -composite "$out"
}

# Loop 3 & 4: Generate 20 normalized 128x128 animation frames from real Drive cat assets
# Row 0 (0..5): run_0..run_5 (6 frames from Strict_Profile with natural stride bob & lean)
fit_cell "$RAW/Decoupler_Strict_Profile_trim.png" "$FRAMES/00_run_0.png" 112 96  -2  0  0
fit_cell "$RAW/Decoupler_Strict_Profile_trim.png" "$FRAMES/01_run_1.png" 116 90   1  2  3
fit_cell "$RAW/Decoupler_Strict_Profile_trim.png" "$FRAMES/02_run_2.png" 110 98  -4  1  6
fit_cell "$RAW/Decoupler_Strict_Profile_trim.png" "$FRAMES/03_run_3.png" 114 94   0  0  2
fit_cell "$RAW/Decoupler_Strict_Profile_trim.png" "$FRAMES/04_run_4.png" 118 88   2 -1  0
fit_cell "$RAW/Decoupler_Strict_Profile_trim.png" "$FRAMES/05_run_5.png" 112 98  -3  1  5

# Row 1 (6..9): idle_0..idle_3 (4 frames from Ambient_Seated + Turnaround seated)
fit_cell "$RAW/Decoupler_Ambient_Seated_trim.png" "$FRAMES/06_idle_0.png" 96 106  0  0  0
fit_cell "$RAW/Decoupler_Ambient_Seated_trim.png" "$FRAMES/07_idle_1.png" 98 103  0  0  0
fit_cell "$RAW/pose_seated_alert.png"             "$FRAMES/08_idle_2.png" 96 106  0  0  0
fit_cell "$RAW/Decoupler_Ambient_Seated_trim.png" "$FRAMES/09_idle_3.png" 95 108  0  0  0

# Row 1 (10..11): jump_0, fall_0 (from The_Leap)
fit_cell "$RAW/Decoupler_The_Leap_trim.png" "$FRAMES/10_jump_0.png" 116 96 -7 0 6
fit_cell "$RAW/Decoupler_The_Leap_trim.png" "$FRAMES/11_fall_0.png" 114 98  8 0 2

# Row 2 (12..13): crouch_0, slide_0 (from pose_crouch)
fit_cell "$RAW/pose_crouch.png" "$FRAMES/12_crouch_0.png" 106 82  0 0 0
fit_cell "$RAW/pose_crouch.png" "$FRAMES/13_slide_0.png"  116 74 -8 2 0

# Row 2 (14..15): climb_0, climb_1 (from Heroic_Ascent, alternating paw)
fit_cell "$RAW/Decoupler_Heroic_Ascent_trim.png" "$FRAMES/14_climb_0.png" 100 112 0 0 0 0
fit_cell "$RAW/Decoupler_Heroic_Ascent_trim.png" "$FRAMES/15_climb_1.png" 100 112 0 0 2 1

# Row 2 (16..17): pounce_0, pounce_1 (from Dynamic_Lunge)
fit_cell "$RAW/Decoupler_Dynamic_Lunge_trim.png" "$FRAMES/16_pounce_0.png" 114 104  0 2 2
fit_cell "$RAW/Decoupler_Dynamic_Lunge_trim.png" "$FRAMES/17_pounce_1.png" 118 100 -4 4 4

# Row 3 (18..19): hurt_0, victory_0, victory_1, sleep_0
fit_cell "$RAW/Decoupler_The_Leap_trim.png" "$FRAMES/18_hurt_0.png"    110 96 -14 -2 4
fit_cell "$RAW/pose_victory.png"            "$FRAMES/19_victory_0.png" 102 112  0  0 0
fit_cell "$RAW/pose_victory.png"            "$FRAMES/20_victory_1.png" 106 108  0  0 6
fit_cell "$RAW/pose_sleep.png"              "$FRAMES/21_sleep_0.png"   110 78   0  0 0

# Loop 5: Pack into 6-column x 4-row atlas (768x512) with 128x128 cells
# Pad list to 24 cells with 2 blank cells so montage makes exact 6x4
magick -size 128x128 xc:none "$FRAMES/22_blank.png"
magick -size 128x128 xc:none "$FRAMES/23_blank.png"

magick montage "$FRAMES"/*.png -tile 6x4 -geometry 128x128+0+0 -background none "$SPRITES/westcat_atlas.png"

# Loop 6: Title Screen Hero & Portrait Badge from Neutral_Front and Dynamic_Lunge
magick "$RAW/Decoupler_Neutral_Front_trim.png" -background none -resize 420x420 "$UI/westcat_portrait.png"
magick "$RAW/Decoupler_Dynamic_Lunge_trim.png" -background none -resize 520x520 "$UI/title_hero.png"

ls -lh "$SPRITES/westcat_atlas.png" "$UI/westcat_portrait.png" "$UI/title_hero.png"

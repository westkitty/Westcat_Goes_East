#!/usr/bin/env bash
set -euo pipefail

OUT="/Users/andrew/Westcat_Goes_East_2026/assets/sprites/world_tiles.png"
TMP="/tmp/wc_tiles"
rm -rf "$TMP"
mkdir -p "$TMP"

render_svg() {
  local name="$1"
  local body="$2"
  cat << SVG > "$TMP/${name}.svg"
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
$body
</svg>
SVG
  magick -background none "$TMP/${name}.svg" "$TMP/${name}.png"
}

# 00: Meadow grass block
render_svg "00_grass" '
  <rect x="1" y="1" width="62" height="62" rx="6" fill="#6b4b35" stroke="#1e1b18" stroke-width="2.5"/>
  <rect x="4" y="18" width="56" height="42" rx="4" fill="#7f5a3e"/>
  <circle cx="18" cy="36" r="4" fill="#5c3f2b"/><circle cx="44" cy="48" r="5" fill="#5c3f2b"/><circle cx="32" cy="28" r="3" fill="#5c3f2b"/>
  <path d="M2 14 Q10 22 18 14 Q26 22 34 14 Q42 22 50 14 Q58 22 62 14 L62 6 Q62 2 56 2 L8 2 Q2 2 2 6 Z" fill="#4fa85a" stroke="#1e1b18" stroke-width="2"/>
  <path d="M6 7 H58" stroke="#7fd87d" stroke-width="3" stroke-linecap="round"/>
'

# 01: Bamboo bridge
render_svg "01_bamboo" '
  <rect x="1" y="4" width="62" height="22" rx="5" fill="#8dbb56" stroke="#1e1b18" stroke-width="2.5"/>
  <line x1="20" y1="4" x2="20" y2="26" stroke="#3c5e24" stroke-width="3"/>
  <line x1="44" y1="4" x2="44" y2="26" stroke="#3c5e24" stroke-width="3"/>
  <line x1="6" y1="10" x2="58" y2="10" stroke="#c3e88d" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="8" y="26" width="8" height="36" fill="#6c8e3d" stroke="#1e1b18" stroke-width="2"/>
  <rect x="48" y="26" width="8" height="36" fill="#6c8e3d" stroke="#1e1b18" stroke-width="2"/>
'

# 02: Obsidian stone
render_svg "02_obsidian" '
  <rect x="1" y="1" width="62" height="62" rx="4" fill="#2b2d3c" stroke="#11131a" stroke-width="2.5"/>
  <rect x="5" y="5" width="25" height="24" rx="2" fill="#3a3d52"/>
  <rect x="34" y="5" width="25" height="24" rx="2" fill="#35384b"/>
  <rect x="5" y="33" width="35" height="25" rx="2" fill="#35384b"/>
  <rect x="44" y="33" width="15" height="25" rx="2" fill="#43475e"/>
  <path d="M4 4 H60" stroke="#62688a" stroke-width="2"/>
'

# 03: One-way ledge
render_svg "03_oneway" '
  <rect x="2" y="4" width="60" height="16" rx="6" fill="#d39a57" stroke="#1e1b18" stroke-width="2.5"/>
  <line x1="8" y1="9" x2="56" y2="9" stroke="#f3c687" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="14" cy="14" r="2" fill="#5e3e1e"/><circle cx="50" cy="14" r="2" fill="#5e3e1e"/>
'

# 04: Collapsing timber
render_svg "04_collapse" '
  <rect x="2" y="6" width="60" height="18" rx="4" fill="#9c5a3c" stroke="#1e1b18" stroke-width="2.5"/>
  <path d="M22 6 L28 16 L24 24 M42 6 L37 15 L44 24" stroke="#1e1b18" stroke-width="2.5" fill="none"/>
  <line x1="8" y1="11" x2="18" y2="11" stroke="#c88360" stroke-width="2" stroke-linecap="round"/>
'

# 05: Phasing astral rune platform
render_svg "05_astral" '
  <rect x="2" y="6" width="60" height="18" rx="6" fill="#1e3c4c" stroke="#45e0d0" stroke-width="2.5"/>
  <polygon points="32,9 37,15 32,21 27,15" fill="#7df9eb"/>
  <circle cx="14" cy="15" r="3" fill="#45e0d0"/><circle cx="50" cy="15" r="3" fill="#45e0d0"/>
'

# 06: Spikes
render_svg "06_spikes" '
  <polygon points="2,62 12,18 22,62" fill="#a8b4c4" stroke="#1e1b18" stroke-width="2.5"/>
  <polygon points="22,62 32,12 42,62" fill="#c7d3e2" stroke="#1e1b18" stroke-width="2.5"/>
  <polygon points="42,62 52,18 62,62" fill="#a8b4c4" stroke="#1e1b18" stroke-width="2.5"/>
'

# 07: Lava
render_svg "07_lava" '
  <rect x="0" y="10" width="64" height="54" fill="#d9381e"/>
  <path d="M0 12 Q16 2 32 12 Q48 22 64 12 L64 28 L0 28 Z" fill="#ff9a2e"/>
  <circle cx="16" cy="40" r="5" fill="#ff6a1a"/><circle cx="46" cy="46" r="6" fill="#ffb84d"/>
'

# 08: Fish-treat coin
render_svg "08_fish" '
  <ellipse cx="30" cy="32" rx="19" ry="12" fill="#ffca45" stroke="#1e1b18" stroke-width="2.5"/>
  <polygon points="46,32 58,21 58,43" fill="#f0a824" stroke="#1e1b18" stroke-width="2.5"/>
  <circle cx="20" cy="29" r="3" fill="#1e1b18"/>
  <path d="M27 25 Q32 32 27 39" stroke="#d98218" stroke-width="2.5" fill="none"/>
  <ellipse cx="26" cy="26" rx="7" ry="3" fill="#fff3b0" opacity="0.7"/>
'

# 09: Checkpoint Lantern
render_svg "09_checkpoint" '
  <rect x="29" y="24" width="6" height="38" fill="#5e3e28" stroke="#1e1b18" stroke-width="2"/>
  <rect x="18" y="10" width="28" height="20" rx="5" fill="#45e0d0" stroke="#1e1b18" stroke-width="2.5"/>
  <polygon points="14,12 32,2 50,12" fill="#2b2d3c" stroke="#1e1b18" stroke-width="2"/>
  <circle cx="32" cy="20" r="5" fill="#d9fff9"/>
'

# 10: Heart crystal
render_svg "10_heart" '
  <path d="M32 54 C14 40 8 29 8 20 C8 12 15 7 22 7 C27 7 30 10 32 14 C34 10 37 7 42 7 C49 7 56 12 56 20 C56 29 50 40 32 54 Z" fill="#ff4d6d" stroke="#1e1b18" stroke-width="2.5"/>
  <ellipse cx="20" cy="18" rx="5" ry="3" fill="#ffb3c1" transform="rotate(-25 20 18)"/>
'

# 11: Zoomies Star power-up
render_svg "11_zoomies" '
  <polygon points="32,4 40,22 60,24 45,37 49,57 32,47 15,57 19,37 4,24 24,22" fill="#ffe047" stroke="#1e1b18" stroke-width="2.5"/>
  <circle cx="32" cy="32" r="6" fill="#fff8c9"/>
'

# 12: Moon Shield power-up
render_svg "12_shield" '
  <circle cx="32" cy="32" r="23" fill="#4de0d6" stroke="#1e1b18" stroke-width="2.5"/>
  <circle cx="32" cy="32" r="15" fill="#a8fbf4"/>
  <path d="M24 24 L32 18 L40 24 L38 38 L32 44 L26 38 Z" fill="#1e8896"/>
'

# 13: Relic Orb (Dash / Double Jump)
render_svg "13_relic" '
  <circle cx="32" cy="32" r="22" fill="#9b5de5" stroke="#1e1b18" stroke-width="2.5"/>
  <circle cx="32" cy="32" r="13" fill="#f15bb5"/>
  <polygon points="32,16 37,32 32,48 27,32" fill="#fee440"/>
'

# 14: Eastern Goal Shrine
render_svg "14_goal" '
  <rect x="12" y="18" width="8" height="44" fill="#c93b2b" stroke="#1e1b18" stroke-width="2"/>
  <rect x="44" y="18" width="8" height="44" fill="#c93b2b" stroke="#1e1b18" stroke-width="2"/>
  <path d="M4 14 Q32 4 60 14 L58 22 Q32 14 6 22 Z" fill="#e04836" stroke="#1e1b18" stroke-width="2"/>
  <rect x="8" y="25" width="48" height="6" fill="#e04836" stroke="#1e1b18" stroke-width="2"/>
  <circle cx="32" cy="40" r="7" fill="#ffe047" stroke="#1e1b18" stroke-width="2"/>
'

# 15: Tutorial Signpost
render_svg "15_sign" '
  <rect x="29" y="34" width="6" height="28" fill="#6b4b35" stroke="#1e1b18" stroke-width="2"/>
  <rect x="10" y="12" width="44" height="26" rx="4" fill="#d9a66c" stroke="#1e1b18" stroke-width="2.5"/>
  <line x1="16" y1="20" x2="48" y2="20" stroke="#5c3d22" stroke-width="3" stroke-linecap="round"/>
  <line x1="16" y1="28" x2="40" y2="28" stroke="#5c3d22" stroke-width="3" stroke-linecap="round"/>
'

magick montage "$TMP"/*.png -tile 8x2 -geometry 64x64+0+0 -background none "$OUT"
rm -rf "$TMP"
ls -lh "$OUT"

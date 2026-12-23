#!/usr/bin/env bash
# Makes the smaller copies of the films the game plays. Whole and uncut, same size, same sound
# track untouched; only the picture is packed tighter. The originals are never changed.
# A copy that saves less than a fifth is not kept.
set -euo pipefail
cd "$(dirname "$0")/.."
for f in $(cd assets/media && find . -name '*.mp4' -not -path './light/*' | sed 's|^\./||' | sort); do
  out="assets/media/light/$f"
  mkdir -p "$(dirname "$out")"
  ffmpeg -hide_banner -loglevel error -y -i "assets/media/$f" -c:v libx264 -preset veryslow -crf 23 -pix_fmt yuv420p -fps_mode passthrough -movflags +faststart -c:a copy "$out"
  was=$(stat -f %z "assets/media/$f"); now=$(stat -f %z "$out")
  if (( now * 10 > was * 8 )); then rm "$out"; echo "$f $was kept as it is"; continue; fi
  like=$(ffmpeg -hide_banner -nostats -i "$out" -i "assets/media/$f" -lavfi ssim -f null - 2>&1 | grep -oE 'All:[0-9.]+' || true)
  frames() { ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$1"; }
  echo "$f $was -> $now  $like  frames $(frames "assets/media/$f") $(frames "$out")"
done

#!/usr/bin/env bash
# Contact sheets from a folder of pictures: sheet.sh <folder> <out-prefix> [columns] [rows]
set -euo pipefail
cols="${3:-3}"; rows="${4:-4}"
ffmpeg -v error -y -pattern_type glob -i "$1/*.png" -vf "scale=640:-2:flags=neighbor,tile=${cols}x${rows}:padding=4" "$2_%02d.jpg"

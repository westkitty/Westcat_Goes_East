#!/usr/bin/env bash
# Three films had people really talking in them. The game has no recorded voices, so the talking is
# taken out: each stretch of it is swapped for that film's own room, and the picture is not touched.
# usage: quiet_films.sh <folder holding the films as they were made>
set -euo pipefail
cd "$(dirname "$0")/.."
from=$1
# file, where its room can be heard alone (from, to), and an expression that is 1 wherever somebody talks
quiet() {
  local f=$1 a=$2 b=$3 talk=$4 extra=${5:-} mid; mid=$(mktemp -d)
  local n; n=$(awk "BEGIN{print int(($b-$a)*48000)}")
  ffmpeg -v error -y -i "$from/$f" -filter_complex "
    [0:a]aresample=48000,asplit=2[x][y];
    [x]volume='1-($talk)':eval=frame[film];
    [y]atrim=$a:$b,asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st=$(awk "BEGIN{print $b-$a-0.05}"):d=0.05,aloop=-1:$n,volume='$talk':eval=frame[room];
    [film][room]amix=inputs=2:normalize=0:duration=first[out]" -map '[out]' "$mid/a.wav"
  if [ -n "$extra" ]; then
    ffmpeg -v error -y -i "$mid/a.wav" -stream_loop -1 -i assets/sounds/loop_wind.mp3 -i assets/sounds/gull_1.mp3 -i assets/sounds/gull_3.mp3 -filter_complex "
      [1:a]volume=0.8[w];[2:a]adelay=300:all=1,volume=0.5[g];[3:a]adelay=2300:all=1,volume=0.6[h];[0:a][w][g][h]amix=inputs=4:normalize=0:duration=first,afade=t=in:d=0.05,afade=t=out:st=3.8:d=0.2[out]" -map '[out]' "$mid/b.wav"
    mv "$mid/b.wav" "$mid/a.wav"
  fi
  for out in "assets/media/$f" "assets/media/light/$f"; do
    ffmpeg -v error -y -i "$out" -i "$mid/a.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 128k -ac 2 -movflags +faststart "$mid/v.mp4"
    cp "$mid/v.mp4" "$out"
  done
}
# ramps of a twentieth of a second either side
span() { echo "clip((t-$1)/0.05,0,1)*clip(($2-t)/0.05,0,1)"; }
quiet start.mp4 8.5 11.0 "clip((5.95-t)/0.05,0,1)"
quiet after_L1.mp4 8.4 9.9 "$(span 1.2 3.6)+$(span 4.4 6.1)+$(span 6.9 7.7)"
quiet business/10_boardwalk_4s.mp4 2.35 2.45 "1" gulls

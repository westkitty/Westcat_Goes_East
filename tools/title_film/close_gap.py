"""WESTCAT is one word: slides CAT up against WEST, in the film and in the cut-out lettering.

    python3 tools/title_film/close_gap.py <old title.mp4> <old wordmark.png> <new title.mp4> <new wordmark.png>
The wall behind it comes from a frame of the same film before the words arrive. Give it the old pieces, never its own.
"""
import os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from lib import A, blur, match, warp

W, H, STEP = 1280, 720, 9          # STEP is in the lettering's own pixels; the film is twice that
FIRST, FILLING, SOLID, BARE = 40, 60, 74, 42    # words begin; start to fill in; are solid; nothing there yet
film_in, word_in, film_out, word_out = sys.argv[1:5]

# The cut-out lettering
w, h = 300, 114
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", word_in, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], capture_output=True, check=True).stdout
word = np.frombuffer(raw, np.uint8).reshape(h, w, 4)
y, x = np.mgrid[0:h, 0:w]
cat = (x >= 168) & (y <= 57) & ~((x >= 266) & (y >= 54)) & (word[..., 3] > 40)
moved = word.copy(); moved[cat] = 0
to = np.roll(cat, -STEP, 1)
over = np.zeros_like(word); over[to] = word[cat]
moved = np.where((over[..., 3:] >= moved[..., 3:]) & to[..., None], over, moved)
moved[58:62, 255:266] = 0          # a stub of wall that had come along between the two lines
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{w}x{h}", "-i", "-", "-frames:v", "1", word_out], input=moved.tobytes(), check=True)

# The film
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", film_in, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
out = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-i", film_in,
                        "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", film_out], stdin=subprocess.PIPE)
yy, xx = np.mgrid[0:H, 0:W]
s = STEP * 2
left = lambda a: np.roll(a, -s, 1)
def big(mask):
    m = np.zeros((H, W, 1), np.float32)
    m[36:36 + h * 2, 360:360 + w * 2, 0] = np.repeat(np.repeat(mask, 2, 0), 2, 1)
    return m
stub = (y >= 58) & (y < 62) & (x >= 255) & (x < 266)
solidWord = (word[..., 3] > 40) & ~stub
others = np.clip(blur(big(solidWord & ~cat), 1) * 1.6, 0, 1)   # WEST and the line below stay exactly as they were
catTo = left(np.clip(blur(big(cat), 1), 0, 1))
# Where the wall is made again: from the end of WEST to just short of the ceiling light.
patch = ((xx >= 676) & (xx < 922) & (yy >= 40) & (yy < 160) & ~((xx >= 898) & (yy >= 142))).astype(np.float32)[..., None]
patch = np.clip(blur(patch, 2), 0, 1) * (1 - others)
# The glow is smooth, so it is read only from open wall: not from letters, nor lamps, nor edges.
lamps = ((yy > 56) & (yy < 80) & (((xx > 915) & (xx < 955)) | ((xx > 730) & (xx < 780)))).astype(np.float32)[..., None]
open_ = (1 - np.clip(blur(big(solidWord), 1) * 4, 0, 1)) * (1 - lamps)
near, far = blur(open_, 5), blur(open_, 16)
bare = frames[BARE - 1].astype(np.float32)
for i in range(1, len(frames) + 1):
    f = frames[i - 1].astype(np.float32)
    if i > FIRST:
        M, n, k, e = match(bare, f, [p for p in A if not (340 < p[0] < 1010 and p[1] < 290)], reach=10)
        wall = warp(bare, M)
        light = f - wall
        glow = (blur(light * open_, 5) + .05 * blur(light * open_, 16)) / (near + .05 * far + 1e-4)
        light = light * (1 - lamps) + glow * lamps   # the lamp behind them shows through as a smudge otherwise
        made = wall + left(glow)
        solid = min(1, max(0, (i - FILLING) / (SOLID - FILLING)))
        word_ = left(f) * solid + (wall + left(light)) * (1 - solid)
        new = f * (1 - patch) + made * patch
        f = new * (1 - catTo) + word_ * catTo
        if i % 32 == 0: print(i, n, k, round(e, 2))
    out.stdin.write(np.clip(np.round(f), 0, 255).astype(np.uint8).tobytes())
out.stdin.close(); sys.exit(out.wait())

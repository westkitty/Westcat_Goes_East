#!/usr/bin/env python3
"""Where the walking line and the ends are on each painted ledge. Writes src/game/strip_data.js."""
import json
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SPECS = json.loads((ROOT / "tools" / "third_assets.json").read_text())
# Ledges whose walking line is not the top of the picture: rails and seat backs stand above it.
TOP = {"trestle4": 32, "town6": 27, "town7": 0, "trestle5": 0}
out = {}
for place in ("cedar", "trestle", "mountain", "office", "shore", "town", "river"):
    s = SPECS[f"ss_platforms_{place}"]
    raw = subprocess.check_output(["magick", str(ROOT / s["path"]), "-depth", "8", "rgba:-"])
    w, h = s["cellWidth"], s["cellHeight"]
    a = np.frombuffer(raw, np.uint8).reshape(h * s["rows"], w, 4)[..., 3] > 120
    for r in range(s["rows"]):
        c = a[r * h:(r + 1) * h]
        # The longest run of picture: crumbs from the ledge above or below are not part of it.
        x0, x1, at, gap = 0, 0, None, 0
        for x, n in enumerate([*c.sum(0), *[0] * 9]):
            if n > 5:
                at, gap = x if at is None else at, 0
                if x + 1 - at > x1 - x0:
                    x0, x1 = at, x + 1
            elif at is not None:
                gap += 1
                at = None if gap > 7 else at
        mid = c[:, x0 + (x1 - x0) // 4:x1 - (x1 - x0) // 4]
        top = int(np.median(mid.argmax(0))) + TOP.get(f"{place}{r}", 0)
        out[f"{place}{r}"] = [x0, x1, top]
lines = "".join(f'  {k}: [{v[0]}, {v[1]}, {v[2]}],\n' for k, v in out.items())
(ROOT / "src" / "game" / "strip_data.js").write_text(
    "/** Written by tools/measure_strips.py: [left end, right end, walking line] of each painted ledge. */\nexport const STRIPS = {\n" + lines + "};\n")
print(out)

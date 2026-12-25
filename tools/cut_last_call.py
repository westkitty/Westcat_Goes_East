#!/usr/bin/env python3
"""Cut the last delivery (docs/LAST_CALL_ART.md) into game art. The delivered pictures are never changed.

    python3 tools/cut_last_call.py [name ...]

docs/ART_MAP_5.json says which picture is which. The cutting is cut_third_delivery.py's.
"""
import hashlib
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cut_spark_art as c  # noqa: E402
import cut_third_delivery as t  # noqa: E402

OUT = c.ROOT / "assets" / "last"
SPECS = c.ROOT / "tools" / "last_assets.json"
MAP = c.ROOT / "docs" / "ART_MAP_5.json"
GLASS = (206, 230, 244)


def glass(cells):
    """The pink behind clear plastic and glass becomes pale blue."""
    def fix(sheet, cw, ch):
        for row, col in cells:
            q = sheet[row * ch:(row + 1) * ch, col * cw:(col + 1) * cw]
            r, g, b = q[..., 0], q[..., 1], q[..., 2]
            m = np.clip((np.minimum(r, b) - g - 3) / 14, 0, 1)[..., None]
            v = np.clip(q[..., :3].max(-1, keepdims=True) / 200, 0.45, 1.1)
            q[..., :3] = q[..., :3] * (1 - m) + np.clip(np.array(GLASS, np.float32) * v, 0, 255) * m
    return fix


# `of`: which delivered picture, when it isn't the one of the same name. `crop`: x0, y0, x1, y1 as parts of it.
SHEETS = {
    "billboard": dict(r=1, n=1, wide=236),
    "vend": dict(r=1, n=1, tall=150),
    "vend_flap": dict(of="vend_parts", crop=(0, 0.6, 0.5, 1), r=1, n=3, wide=48),
    "vend_coil": dict(of="vend_parts", crop=(0, 0.2, 1, 0.45), r=1, n=6, wide=18),
    "vend_button": dict(of="vend_parts", crop=(0.52, 0.6, 1, 1), r=1, n=3, wide=6),
    "prizes": dict(r=3, n=4, tall=34, ref=(0, 0), fix=glass([(0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (1, 2), (1, 3)])),
    "prizes_small": dict(of="prizes", r=3, n=4, tall=17, ref=(0, 0), fix=glass([(0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (1, 2), (1, 3)])),
    "smudge_bed": dict(r=3, n=8, tall=44, ref=(0, 0)),
    "yarn_bed": dict(purple=True, r=1, n=1, wide=200),
    "cinema": dict(r=1, n=1, wide=300),
    "little_things": dict(r=3, n=5, tall=26, ref=(1, 0)),
    "trail_signs": dict(r=1, n=4, tall=74),
    "bus_shelter": dict(r=1, n=1, tall=128),
}
SCENES = {"poster_starsilk": 36, "poster_cinnamon": 36}


def delivered(name):
    for e in json.loads(MAP.read_text()):
        if e["name"] == name:
            path = c.SOURCE.parent / e["folder"] / e["file"]
            if hashlib.sha256(path.read_bytes()).hexdigest() != e["sha256"]:
                raise SystemExit(f"{name}: the delivered picture has changed")
            return path
    raise SystemExit(f"{name}: not in {MAP.name}")


def pixels(path, w=0, h=0):
    size = [] if not w else ["-filter", "Box", "-resize", f"{w}x{h}!"]
    raw = subprocess.check_output(["magick", str(path), *size, "-depth", "8", "rgba:-"])
    if not w:
        w, h = map(int, subprocess.check_output(["magick", "identify", "-format", "%w %h", str(path)]).split())
    return np.frombuffer(raw, np.uint8).reshape(h, w, 4).astype(np.float32).copy()


def lay(under, top, x, y):
    h, w = top.shape[:2]
    a = top[..., 3:] / 255
    part = under[y:y + h, x:x + w]
    part[..., :3] = part[..., :3] * (1 - a) + top[..., :3] * a
    part[..., 3:] = np.maximum(part[..., 3:], top[..., 3:])


def frames(icons):
    """Pictures for the office wall: Andrew's own app icons and the game's own Dexter, in a gold frame we have."""
    posters = pixels(c.ROOT / "assets/showstoppers/office_posters.png")
    gold = posters[0:54, 162:216]
    inside = (slice(7, 48), slice(10, 45))
    out = np.zeros((54, 54 * 4, 4), np.float32)
    dexter = pixels(c.ROOT / "assets/sprites/cast_dexter.png")[33:64, 17:52]
    for i in range(3):
        cell = gold.copy()
        cell[inside] = [(34, 52, 82, 255), (164, 190, 204, 255), (0, 0, 0, 255)][i]
        if i == 0:
            lay(cell, pixels(icons / "dexdictate_icon.png", 33, 33), 11, 11)
        elif i == 1:
            lay(cell, dexter, 10, 17)
        else:
            view = pixels(c.ROOT / "assets/third/valley_summer.png")
            h, w = view.shape[:2]
            with tempfile.TemporaryDirectory() as tmp:
                c.save(view[:, w // 2 - int(h * 35 / 82):w // 2 + int(h * 35 / 82)], Path(tmp) / "v.png")
                lay(cell, pixels(Path(tmp) / "v.png", 35, 41), 10, 7)
        out[:, i * 54:(i + 1) * 54] = cell
    lay(out[:, 162:], pixels(icons / "reach_icon.png", 20, 20), 17, 33)
    c.save(out, OUT / "wall_frames.png")
    return dict(path="assets/last/wall_frames.png", kind="spritesheet", cellWidth=54, cellHeight=54, columns=4, rows=1)


def bed_front():
    """The near side of the nest, so he can lie down in it instead of on it."""
    a = pixels(OUT / "yarn_bed.png")
    w = a.shape[1]
    low = a[-28:]  # its shadow came out pink
    pink = (np.minimum(low[..., 0], low[..., 2]) - low[..., 1] > 14) & (low[..., 2] > low[..., 0] * 0.8)
    low[pink] = (28, 22, 38, 150)
    c.save(a, OUT / "yarn_bed.png", 256)
    for x in range(w):
        out = abs(x - w / 2) / (w / 2)
        rim = 98 - 24 * min(1, max(0, (out - 0.12) / 0.8)) ** 1.25
        a[:int(rim), x, 3] = 0
    c.save(a, OUT / "yarn_bed_front.png")


def rack(spec):
    """The game's own postcards, in the wire rack."""
    a = pixels(OUT / "trail_signs.png")
    w, h = spec["cellWidth"], spec["cellHeight"]
    cards = [pixels(c.ROOT / f"assets/showstoppers/postcard_{i}.png", 13, 9) for i in (2, 3, 4, 5, 7, 3, 5, 2)]
    for i, card in enumerate(cards):
        card[[0, -1]] = card[:, [0, -1]] = (250, 243, 223, 255)
        lay(a, card, w * 3 + w // 2 + (-14 if i % 2 == 0 else 2), h - 58 + (i // 2) * 13)
    c.save(a, OUT / "trail_signs.png", 256)


def main():
    wanted = set(sys.argv[1:])
    specs = json.loads(SPECS.read_text()) if SPECS.exists() else {}
    t.OUT = OUT
    with tempfile.TemporaryDirectory() as tmp:
        for name, spec in SHEETS.items():
            if wanted and name not in wanted:
                continue
            path = delivered(spec.get("of", name))
            if "crop" in spec:
                a = c.load(path)
                h, w = a.shape[:2]
                x0, y0, x1, y1 = spec["crop"]
                part = Path(tmp) / f"{name}.png"
                c.save(a[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)], part)
                path = part
            if "fix" in spec:
                t.FIXES[name] = spec["fix"]
                spec = {**spec, "purple": True}
            s, n = t.cut(name, spec, path)
            s["path"] = f"assets/last/{name}.png"
            specs[f"ss_{name}"] = s
            print(name, s["cellWidth"], s["cellHeight"], n)
            if name == "yarn_bed":
                bed_front()
                specs["ss_yarn_bed_front"] = {**s, "path": "assets/last/yarn_bed_front.png"}
            if name == "trail_signs":
                rack(s)
        for name, width in SCENES.items():
            if not wanted or name in wanted:
                s = t.scene(name, width, delivered(name))
                s["path"] = f"assets/last/{name}.png"
                specs[f"ss_{name}"] = s
                print(name, width)
    icons = Path(os.environ["ICONS"]) if "ICONS" in os.environ else None
    if icons:  # ICONS=folder with dexdictate_icon.png and reach_icon.png
        specs["ss_wall_frames"] = frames(icons)
    SPECS.write_text(json.dumps(dict(sorted(specs.items())), indent=1) + "\n")


if __name__ == "__main__":
    main()

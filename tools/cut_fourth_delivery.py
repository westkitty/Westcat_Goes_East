#!/usr/bin/env python3
"""Cut the fourth delivery (Andrew, Bryan, the Bigfoots, Squirtle and Totodile) into game art.

    python3 tools/cut_fourth_delivery.py [name ...]

docs/ART_MAP_4.json says which picture is which. Every sheet is an even eight by six. The delivered
pictures are never changed, and nobody is redrawn: they are cut out and made game size, that is all.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cut_spark_art as c  # noqa: E402

OUT = c.ROOT / "assets" / "fourth"
SPECS = c.ROOT / "tools" / "fourth_assets.json"
MAP = c.ROOT / "docs" / "ART_MAP_4.json"
COLS, ROWS = 8, 6
# How tall the first drawing in the third row (standing still) is in the game.
TALL = {"andrew": 60, "bryan": 62, "bigfoot": 88, "squirtle": 44, "totodile": 48}


def open_picture(path: Path) -> tuple[np.ndarray, np.ndarray]:
    """Colour, and how solid it is. Some came with the background already gone, a little roughly."""
    if path.suffix != ".png":
        return c.key(c.load(path), None)
    w, h = map(int, subprocess.check_output(["magick", "identify", "-format", "%w %h", str(path)]).split())
    raw = subprocess.check_output(["magick", str(path), "-depth", "8", "rgba:-"])
    a = np.frombuffer(raw, np.uint8).reshape(h, w, 4).astype(np.float32)
    rgb, solid = a[..., :3], a[..., 3] / 255
    solid = np.where(solid > 0.5, 1.0, 0.0)
    # Pale crumbs of the old background still stuck round the outside.
    grey = (rgb.min(-1) > 84) & (rgb.max(-1) - rgb.min(-1) < 62)
    for _ in range(5):
        solid = np.where(c.spread(solid == 0, 4) & grey, 0.0, solid)
    return rgb, solid


def biggest(ink: np.ndarray, least: int) -> np.ndarray:
    """Only what belongs to somebody: loose specks go."""
    n = 4
    H, W = ink.shape
    pad = np.pad(ink, ((0, -H % n), (0, -W % n)))
    small = pad.reshape(pad.shape[0] // n, n, pad.shape[1] // n, n).mean((1, 3)) > 0.3
    label = np.arange(1, small.size + 1).reshape(small.shape) * small
    while True:
        p = np.pad(label, 1)
        up = np.max([p[i:i + small.shape[0], j:j + small.shape[1]] for i in range(3) for j in range(3)], 0) * small
        if (up == label).all():
            break
        label = up
    ids, count = np.unique(label[label > 0], return_counts=True)
    keep = np.isin(label, ids[count >= least])
    return np.repeat(np.repeat(c.spread(keep, 1), n, 0), n, 1)[:H, :W] & ink


def cut(name: str, path: Path) -> dict:
    rgb, solid = open_picture(path)
    H, W = solid.shape
    rough = path.suffix == ".png"
    boxes = []
    for r in range(ROWS):
        for i in range(COLS):
            y0, y1, x0, x1 = H * r // ROWS, H * (r + 1) // ROWS, W * i // COLS, W * (i + 1) // COLS
            part = solid[y0:y1, x0:x1]
            ink = biggest(part > 0.35, 40 if rough else 3)
            part = np.where(c.spread(ink, 1), part, 0)
            yy, xx = np.flatnonzero(ink.any(1)), np.flatnonzero(ink.any(0))
            a, b, d, e = int(yy[0]), int(yy[-1]) + 1, int(xx[0]), int(xx[-1]) + 1
            weight = part[a:b, d:e].sum(0)
            boxes.append((rgb[y0:y1, x0:x1][a:b, d:e], part[a:b, d:e], b, (weight * np.arange(e - d)).sum() / weight.sum()))
    k = TALL[name.split("_")[0]] / boxes[16][1].shape[0]
    placed = []
    for i, (col, part, foot, mid) in enumerate(boxes):
        ground = max(b[2] for b in boxes[i // COLS * COLS:i // COLS * COLS + COLS])
        h, w = max(1, round(part.shape[0] * k)), max(1, round(part.shape[1] * k))
        up = round((ground - foot) * k)
        placed.append((c.shrink(col, part, w, h, True), round(mid * k), up if up > 3 else 0))
    half = max(max(m, p.shape[1] - m) for p, m, _ in placed) + 1
    ch = max(p.shape[0] + up for p, _, up in placed) + 2
    cw = half * 2
    sheet = np.zeros((ch * ROWS, cw * COLS, 4), np.float32)
    for i, (p, m, up) in enumerate(placed):
        x, y = i % COLS * cw + half - m, i // COLS * ch + ch - 1 - up - p.shape[0]
        sheet[y:y + p.shape[0], x:x + p.shape[1]] = p
    if not name.endswith("skater"):  # the last of the pink; his jumper is meant to be purple
        r, g, b = sheet[..., 0], sheet[..., 1], sheet[..., 2]
        left = np.clip((np.minimum(r, b) - g - 16) / 14, 0, 1) * (np.abs(r - b) < 80)
        for i in (0, 2):
            sheet[..., i] = sheet[..., i] * (1 - left) + g * 1.05 * left
    c.save(sheet, OUT / f"{name}.png", 256)
    return dict(path=f"assets/fourth/{name}.png", kind="spritesheet", cellWidth=cw, cellHeight=ch, columns=COLS, rows=ROWS)


def main() -> None:
    wanted = set(sys.argv[1:])
    specs = json.loads(SPECS.read_text()) if SPECS.exists() else {}
    for e in json.loads(MAP.read_text()):
        if wanted and e["name"] not in wanted:
            continue
        path = c.SOURCE.parent / e["folder"] / e["file"]
        if hashlib.sha256(path.read_bytes()).hexdigest() != e["sha256"]:
            raise SystemExit(f"{e['name']}: the delivered picture has changed")
        s = specs[f"ss_{e['name']}"] = cut(e["name"], path)
        print(e["name"], s["cellWidth"], s["cellHeight"], (c.ROOT / s["path"]).stat().st_size // 1024, "KB", flush=True)
    SPECS.write_text(json.dumps(dict(sorted(specs.items())), indent=1) + "\n")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Cut the third delivery (asset list 4) into game art. The delivered pictures are never changed.

    python3 tools/cut_third_delivery.py [name ...]

docs/ART_MAP_3.json says which picture is which. These sheets are looser than the earlier ones,
so each row finds its own drawings and two that touch are parted where they are thinnest.
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cut_spark_art as c  # noqa: E402

OUT = c.ROOT / "assets" / "third"
SPECS = c.ROOT / "tools" / "third_assets.json"
MAP = c.ROOT / "docs" / "ART_MAP_3.json"

# r: rows. n: drawings in each row (a number, or one per row; 0 = work it out).
# tall: height in game pixels of the drawing at `ref` (row, column), or of the tallest one.
# green: cut from green instead of pink. grid: even grid. air: centred, not standing on a line.
SHEETS = {
    "night_wings": dict(purple=True, r=3, n=6, tall=16, rows=[(60, 262), (300, 450), (550, 700)], air=True),
    "crow": dict(r=4, n=8, tall=26, ref=(0, 0)),
    "fx_paws": dict(r=5, n=6, tall=30, grid=True, soft=(226, 214, 196)),
    "smudge_faces": dict(r=4, n=4, tall=58, grid=True),
    "smudge_carried": dict(r=2, n=6, tall=58, ref=(0, 0)),
    "smudge_life": dict(r=6, n=8, tall=34, ref=(0, 0)),
    "smudge_air": dict(r=4, n=6, tall=40, ref=(0, 0)),
    "smudge_riding": dict(r=3, n=6, tall=40, ref=(0, 0)),
    "smudge_wet": dict(r=3, n=6, tall=40, rows=[(20, 230), (275, 490), (505, 768)], ref=(0, 0)),
    "smudge_run": dict(r=4, n=6, tall=36),
    "outfits": dict(purple=True, r=4, n=6, tall=40),
    "toys": dict(purple=True, r=3, n=6, tall=26),
    "ember_work": dict(r=4, n=8, tall=44, ref=(0, 0)),
    "dexter_work": dict(r=4, n=8, tall=40, ref=(0, 0)),
    "timbit_whale": dict(r=4, n=6, tall=46, green=True),
    "reunion": dict(least=300, r=3, n=0, tall=70),
    "raincoats": dict(r=3, n=6, tall=46, ref=(0, 0)),
    "fireworks": dict(purple=True, r=4, n=6, k=0.42, grid=True, soft=(255, 222, 150)),
    "meters": dict(r=0, n=0, tall=20),
    "band": dict(r=4, n=4, tall=62),
    "dancers": dict(purple=True, r=4, n=0, tall=62),
    "pier_crowd": dict(purple=True, r=6, n=8, tall=60),
    "heron": dict(least=90, r=3, n=0, tall=56),
    "office_hand": dict(r=2, n=4, tall=96),
    "office_meeting": dict(r=6, n=4, tall=66),
    "owl_giant": dict(r=2, n=2, tall=300),
    "owl_shadow": dict(r=2, n=4, tall=60, air=True),
    "owl_story": dict(r=4, n=6, tall=112),
    "party": dict(least=90, r=4, n=0, tall=36),
    "shopfronts": dict(r=2, n=3, tall=150),
    "shore_animals": dict(least=90, r=4, n=0, tall=34),
    "forest_animals": dict(r=5, n=6, tall=62, ref=(0, 0)),
    "fx_joy": dict(purple=True, r=4, n=7, tall=26, grid=True, soft=(255, 230, 170)),
    "boats": dict(r=5, n=2, tall=0, k=0.34),
    "coworker_1": dict(least=300, r=6, n=0, tall=62, ref=(0, 0)),
    "coworker_2": dict(least=300, widest=250, r=6, n=0, tall=62, ref=(0, 0)),
    "coworker_3": dict(least=300, r=6, n=0, tall=62, ref=(0, 0)),
    "coworker_4": dict(least=300, r=6, n=0, tall=62, ref=(0, 0)),
    "coworker_1_feel": dict(least=300, r=4, n=8, tall=62, ref=(0, 0)),
    "coworker_2_feel": dict(least=300, r=4, n=0, tall=62, ref=(0, 0)),
    "coworker_3_feel": dict(least=300, r=4, n=8, tall=62, ref=(0, 0)),
    "coworker_4_feel": dict(least=300, r=4, n=0, tall=62, ref=(0, 0)),
    "coworkers_far": dict(r=4, n=8, tall=36, ref=(0, 0)),
    "coworkers_together": dict(least=300, r=4, n=0, tall=64),
    "family_faces": dict(r=4, n=6, tall=58, grid=True, green=True),
    "coworker_faces": dict(r=4, n=6, tall=58, grid=True),
    "shopkeepers": dict(least=300, r=4, n=6, tall=62),
    "walls": dict(r=1, n=8, tall=360),
    "fx_feather": dict(r=4, n=6, tall=40, grid=True, soft=(150, 240, 236)),
    "badges": dict(purple=True, r=5, n=8, tall=40),
    "food": dict(purple=True, r=4, n=6, tall=22),
    "gull": dict(r=4, n=8, tall=26, ref=(0, 0)),
    "stall": dict(r=2, n=2, tall=92),
    "sea_giants": dict(r=4, n=2, k=0.5),
    "otter_after": dict(purple=True, least=300, r=3, n=0, tall=76, ref=(0, 0)),
    "squirrel_after": dict(least=300, r=3, n=0, tall=66, ref=(0, 0)),
    "owl_stone": dict(least=300, r=3, n=0, tall=76),
    "lanterns": dict(purple=True, r=3, n=6, tall=40),
    "pets": dict(r=4, n=6, tall=40),
    "pier_kit": dict(least=90, r=4, n=0, tall=58),
    "raft": dict(r=3, n=3, tall=70),
    "treasures": dict(purple=True, r=4, n=6, tall=26),
    "paper_things": dict(r=3, n=6, tall=30),
    "small_animals": dict(r=6, n=8, tall=14, rows=[(20, 120), (138, 252), (282, 383), (406, 506), (524, 634), (664, 758)]),
    "lifts": dict(least=300, r=3, n=0, tall=90),
    "bubbles": dict(r=3, n=4, tall=60),
    "signals": dict(r=3, n=4, tall=66),
    "machinery": dict(r=4, n=4, tall=66),
    "doors_signs": dict(least=300, r=4, n=0, tall=80),
    "fairy_home": dict(purple=True, r=3, n=0, tall=36),
    "whale_splash": dict(r=2, n=3, tall=250, soft=(222, 240, 248)),
    "owl_carry": dict(r=3, n=4, tall=150, ref=(0, 0)),
    "whale_wall": dict(r=1, n=4, tall=280, soft=(214, 236, 246)),
    "water": dict(r=6, n=1, wide=688, rows=[(30, 132), (146, 260), (270, 390), (393, 518), (540, 648), (672, 768)]),
    "weather": dict(purple=True, r=3, n=6, k=0.5, grid=True, soft=(214, 226, 236)),
    "whale_swimming": dict(r=3, n=4, tall=100),
    "whale_cloud": dict(purple=True, r=3, n=4, tall=130, soft=(248, 246, 252)),
    "whale_burst": dict(r=1, n=1, tall=330, soft=(214, 236, 246)),
    "whale_crash": dict(r=1, n=1, tall=300, soft=(214, 236, 246)),
    "whale_airborne": dict(r=1, n=1, tall=300),
    "whale_tail": dict(r=1, n=1, tall=220, soft=(214, 236, 246)),
    "wordmark": dict(r=1, n=1, wide=560),
    **{f"platforms_{k}": dict(r=r, n=1, wide=688) for k, r in
       dict(cedar=8, trestle=8, mountain=8, office=8, shore=8, town=8, river=8).items()},
}
SCENES = {n: 840 for n in ("break_room", "bookshop", "bay_after", "stilts", "inside_cedar", "copy_room", "boardroom",
                           "rain_hollow", "counting_house", "rooftops", "mountain_storm", "alley", "valley_autumn",
                           "valley_snow", "valley_spring", "valley_summer", "trestle_far")}
SCENES |= {n: 640 for n in ("credit_ember", "credit_window", "credit_cafe", "credit_boat", "credit_otter", "credit_owl",
                            "credit_timbit", "credit_squirrel", "enter_otter", "enter_owl", "enter_squirrel",
                            "menu_cedar", "menu_desk", "menu_pier", "menu_station", "key_art")}
SCENES |= {"lift_shaft": 640, "pier_far": 1280}
FIXES = {}


def rows_of(ink, spec):
    if spec.get("rows"):
        return [list(q) for q in spec["rows"]]
    H, R = ink.shape[0], spec["r"]
    if spec.get("grid"):
        return [[H * i // R, H * (i + 1) // R] for i in range(R)]
    if not R:
        return c.runs(ink.sum(1), 3, 99)
    out = c.runs(ink.sum(1), 3, R, True)
    # Rows that touch are parted at their thinnest line near where an even split would fall.
    return out


def cols_of(ink, y0, y1, n, grid):
    W = ink.shape[1]
    count = ink[y0:y1].sum(0)
    if grid:
        return [[W * i // n, W * (i + 1) // n] for i in range(n)]
    if n:
        return c.runs(count, 1, n, True)
    parts = [p for p in c.runs(count, 1, 99) if p[1] - p[0] > 8]
    usual = float(np.median([b - a for a, b in parts]))
    out = []
    for a, b in parts:
        k = max(1, round((b - a) / usual / 1.15)) if b - a > usual * 1.75 else 1
        out += c.runs(count[a:b], 1, k, True) if k == 1 else [[p + 0, q + 0] for p, q in c.runs(count[a:b], 1, k, True)]
        for q in out[-k:]:
            if q[1] <= b - a and a:
                q[0] += a
                q[1] += a
    return out


def figures(ink, R, least, tries=6):
    """Rows of whole drawings by what touches what. Crumbs go with the drawing they are nearest."""
    from collections import deque
    H, W = ink.shape
    small = ink[:H // 2 * 2, :W // 2 * 2].reshape(H // 2, 2, W // 2, 2).any((1, 3))
    h, w = small.shape
    label = np.zeros((h, w), np.int32)
    boxes = []
    for y, x in zip(*np.nonzero(small)):
        if label[y, x]:
            continue
        me = len(boxes) + 1
        label[y, x] = me
        todo, n = deque([(int(y), int(x))]), 0
        a0, b0, a1, b1 = y, x, y, x
        while todo:
            a, b = todo.popleft()
            n += 1
            a0, a1, b0, b1 = min(a0, a), max(a1, a), min(b0, b), max(b1, b)
            for c1 in range(max(0, a - 1), min(h, a + 2)):
                for d in range(max(0, b - 1), min(w, b + 2)):
                    if small[c1, d] and not label[c1, d]:
                        label[c1, d] = me
                        todo.append((c1, d))
        boxes.append([n, me, int(b0), int(a0), int(b1) + 1, int(a1) + 1])
    big = [q for q in boxes if q[0] >= least and q[5] - q[3] > 7]
    # A head that touches the feet above it, or two side by side: part them at the thinnest place.
    tall = float(np.median([q[5] - q[3] for q in big]))
    wide = float(np.median([q[4] - q[2] for q in big]))
    parted = False
    ink = ink.copy()
    for q in big if tries else []:
        x0, y0, x1, y1 = [v * 2 for v in q[2:]]
        up = np.repeat(np.repeat(label[q[3]:q[5], q[2]:q[4]] == q[1], 2, 0), 2, 1)
        if q[5] - q[3] > tall * 1.42:
            count, n = up.sum(1), y1 - y0
            at = n // 4 + int(np.argmin(count[n // 4:n - n // 4]))
            ink[y0 + at:y0 + at + 2, x0:x1] &= ~up[at:at + 2]
            parted = True
        elif q[4] - q[2] > wide * 2.8:
            count, n = up.sum(0), x1 - x0
            at = n // 4 + int(np.argmin(count[n // 4:n - n // 4]))
            ink[y0:y1, x0 + at:x0 + at + 2] &= ~up[:, at:at + 2]
            parted = True
    if parted:
        return figures(ink, R, least, tries - 1)
    for q in boxes:
        if q in big or q[0] < 3 or q[5] - q[3] < 2 and q[4] - q[2] > 12:
            continue
        far = [max(k[2] - q[4], q[2] - k[4], 0) + max(k[3] - q[5], q[3] - k[5], 0) for k in big]
        i = int(np.argmin(far))
        if far[i] < 6:
            label[label == q[1]] = big[i][1]
            k = big[i]
            k[2:] = [min(k[2], q[2]), min(k[3], q[3]), max(k[4], q[4]), max(k[5], q[5])]
    big.sort(key=lambda k: k[5])
    gaps = sorted(range(1, len(big)), key=lambda i: big[i - 1][5] - big[i][5])[:R - 1]
    rows, at = [], 0
    for g in [*sorted(gaps), len(big)]:
        row = []
        for k in sorted(big[at:g], key=lambda k: k[2] + k[4]):
            up = np.zeros((H, W), bool)
            up[:h * 2, :w * 2] = np.repeat(np.repeat(label == k[1], 2, 0), 2, 1)
            up &= ink
            yy, xx = np.flatnonzero(up.any(1)), np.flatnonzero(up.any(0))
            row.append((int(xx[0]), int(yy[0]), int(xx[-1]) + 1, int(yy[-1]) + 1, int(xx[0]), int(xx[-1]) + 1, up))
        rows.append(row)
        at = g
    return rows


def cut(name, spec, path):
    a = c.load(path)
    soft = spec.get("soft")
    if spec.get("green"):
        rgb, solid = c.key(255 - a, None)
        rgb = 255 - rgb
    else:
        rgb, solid = c.key(a, soft)
    ink = solid > 0.35
    rows = rows_of(ink, spec) if not spec.get("least") else []
    cells = figures(ink, spec["r"], spec["least"]) if spec.get("least") else []
    if spec.get("widest"):
        cells = [[q for q in row if q[2] - q[0] < spec["widest"]] for row in cells]
    if cells:
        rows = [[min(q[1] for q in row), max(q[3] for q in row)] for row in cells]
    for i, (y0, y1) in enumerate(rows if not cells else []):
        n = spec["n"][i] if isinstance(spec["n"], (list, tuple)) else spec["n"]
        row = []
        for x0, x1 in cols_of(ink, y0, y1, n, spec.get("grid")):
            box = ink[y0:y1, x0:x1]
            yy, xx = np.flatnonzero(box.any(1)), np.flatnonzero(box.any(0))
            if len(yy) < 3:
                yy, xx = np.array([0, 2]), np.array([0, 2])
            row.append((x0 + int(xx[0]), y0 + int(yy[0]), x0 + int(xx[-1]) + 1, y0 + int(yy[-1]) + 1, x0, x1, None))
        cells.append(row)
    R, C = len(cells), max(map(len, cells))
    flat = [q for row in cells for q in row]
    ref = [cells[spec["ref"][0]][spec["ref"][1]]] if spec.get("ref") else flat
    k = spec["k"] if "k" in spec else spec["wide"] / max(q[2] - q[0] for q in ref) if "wide" in spec else spec["tall"] / max(q[3] - q[1] for q in ref)
    placed = []
    for ri, row in enumerate(cells):
        ground = max(q[3] for q in row)
        for ci, (x0, y0, x1, y1, gx0, gx1, mine) in enumerate(row):
            if spec.get("grid"):
                mid, base = (gx0 + gx1) / 2, rows[ri][1]
            else:
                weight = solid[y0:y1, x0:x1].sum(0)
                mid = x0 + float((weight * np.arange(len(weight))).sum() / max(1, weight.sum()))
                # Every pose stands on its own feet unless it is clearly off the ground.
                base = y1 if ground - y1 < (ground - rows[ri][0]) * 0.12 else ground
            w, h = max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k))
            part = solid[y0:y1, x0:x1] if mine is None else np.where(c.spread(mine[y0:y1, x0:x1], 1), solid[y0:y1, x0:x1], 0)
            pic = c.shrink(rgb[y0:y1, x0:x1], part, w, h, not soft)
            dy = round((y1 - base) * k)
            if spec.get("air"):
                dy = -round((rows[ri][1] - rows[ri][0]) * k / 2 - h / 2)
            placed.append((ri * C + ci, pic, round((x0 - mid) * k), dy))
    half = max(max(-dx, dx + p.shape[1]) for _, p, dx, _ in placed) + 1
    high = max(p.shape[0] - dy for _, p, _, dy in placed) + 1
    cw, ch = half * 2, high + 1
    sheet = np.zeros((ch * R, cw * C, 4), np.float32)
    for i, p, dx, dy in placed:
        x = (i % C) * cw + half + dx
        y = (i // C) * ch + high + dy - p.shape[0]
        sheet[y:y + p.shape[0], x:x + p.shape[1]] = p
    # The last of the pink, where it shows through hair and leaves.
    if not spec.get("green") and not spec.get("purple"):
        r, g, b = sheet[..., 0], sheet[..., 1], sheet[..., 2]
        left = np.clip((np.minimum(r, b) - g - 16) / 14, 0, 1) * (np.abs(r - b) < 80)
        for i in (0, 2):
            sheet[..., i] = sheet[..., i] * (1 - left) + g * 1.05 * left
    if spec.get("purple"):  # real purple stays; only the shouting pink goes
        r, g, b = sheet[..., 0], sheet[..., 1], sheet[..., 2]
        low = np.minimum(r, b)
        left = np.clip((low - g - 60) / 40, 0, 1) * (low > 130) * (np.abs(r - b) < 60)
        for i in (0, 2):
            sheet[..., i] = sheet[..., i] * (1 - left) + (g + 40) * left
    if name in FIXES:
        FIXES[name](sheet, cw, ch)
    c.save(sheet, OUT / f"{name}.png", spec.get("colors", 256))
    return dict(path=f"assets/third/{name}.png", kind="spritesheet", cellWidth=cw, cellHeight=ch, columns=C, rows=R), list(map(len, cells))


def scene(name, width, path):
    a = c.load(path)
    h = round(a.shape[0] * width / a.shape[1])
    h = 360 if abs(h - 360) <= 5 else h
    c.save(c.shrink(a, np.ones(a.shape[:2], np.float32), width, h, True)[..., :3], OUT / f"{name}.png", 256)
    return dict(path=f"assets/third/{name}.png", kind="still")


def main():
    wanted = set(sys.argv[1:])
    specs = json.loads(SPECS.read_text()) if SPECS.exists() else {}
    for e in json.loads(MAP.read_text()):
        name = e["name"]
        if (wanted and name not in wanted) or (name not in SHEETS and name not in SCENES):
            continue
        path = c.SOURCE.parent / e["folder"] / e["file"]
        if hashlib.sha256(path.read_bytes()).hexdigest() != e["sha256"]:
            raise SystemExit(f"{name}: the delivered picture has changed")
        if name in SHEETS:
            s, n = cut(name, SHEETS[name], path)
        else:
            s, n = scene(name, SCENES[name], path), ""
        specs[f"ss_{name}"] = s
        print(name, s.get("cellWidth", ""), s.get("cellHeight", ""), n, (c.ROOT / s["path"]).stat().st_size // 1024, "KB", flush=True)
    SPECS.write_text(json.dumps(dict(sorted(specs.items())), indent=1) + "\n")


if __name__ == "__main__":
    main()

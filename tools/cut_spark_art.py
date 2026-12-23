#!/usr/bin/env python3
"""Turn the delivered showstopper pictures into game art, the same way every time.

    python3 tools/cut_spark_art.py [name ...]

Reads docs/ART_MAP.json for which picture is which, takes off the magenta, finds each
drawing on its sheet, shrinks it to game size and lays the poses out on an even grid with
their feet on one line. Writes assets/showstoppers/ and tools/showstopper_assets.json.
Needs ImageMagick and numpy. The delivered pictures are never changed.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path.home() / "Downloads" / "WestCat_Showstoppers" / "Dec 23 - 04_16"
OUT = ROOT / "assets" / "showstoppers"
SPECS = ROOT / "tools" / "showstopper_assets.json"

# rows, cols, then how big: tall = game pixels for the tallest pose of row `ref`, or k = scale.
# grid: cut on an even grid (for effects that fade to crumbs) instead of round each drawing.
# soft: see-through things (fog, glass, glow) where pink shows through everywhere.
SHEETS = {
    "otter_moves": dict(r=4, c=4, tall=76),
    "otter_attacks": dict(r=4, c=4, tall=76),
    "squirrel_moves": dict(r=4, c=4, tall=66),
    "squirrel_attacks": dict(r=4, c=4, tall=66),
    "owl_flight": dict(r=4, c=4, tall=112),
    "owl_attacks": dict(r=4, c=4, tall=112),
    "owl_ground": dict(r=4, c=4, tall=112),
    "owl_from_below": dict(r=2, c=4, tall=84),
    "office_cubicles": dict(r=2, c=4, tall=92),
    "caboose": dict(r=3, c=1, tall=124),
    "salmon_leap": dict(r=2, c=4, tall=62),
    "syrup_flood": dict(r=2, c=4, tall=110),
    "cedar_tap": dict(r=1, c=3, tall=190),
    "fog_train": dict(r=2, c=1, tall=150, soft=(214, 232, 246)),
    "whale_breach": dict(r=2, c=4, tall=170),
    "sea_glow": dict(r=2, c=4, k=0.13, grid=True, soft=(96, 240, 236)),
    "otter_props": dict(r=2, c=4, tall=66, soft=(226, 240, 246)),
    "squirrel_props": dict(r=2, c=4, tall=40),
    "owl_props": dict(r=2, c=4, tall=54, soft=(140, 236, 226)),
    "secrets_first": dict(r=7, c=4, tall=36),
    "secrets_second": dict(r=7, c=4, tall=36, soft=(226, 240, 246)),
    "secrets_third": dict(r=7, c=4, tall=36),
    "camera_and_flash": dict(r=2, c=4, tall=96, soft=(250, 246, 220)),
    "stamps": dict(r=2, c=4, tall=52),
    "fx_dust_smoke": dict(r=4, c=6, k=0.15, grid=True, soft=(222, 214, 200)),
    "fx_water": dict(r=4, c=6, k=0.15, grid=True, soft=(170, 226, 240)),
    "fx_impacts": dict(r=4, c=6, k=0.15, grid=True, soft=(255, 214, 130)),
    "fx_glow": dict(r=4, c=6, k=0.15, grid=True, soft=(180, 236, 220)),
    "details_wild": dict(r=4, c=8, tall=30),
    "details_town_office": dict(r=4, c=8, tall=26),
    "wild_far": dict(r=6, c=4, tall=44),
    "clouds": dict(r=4, c=3, tall=34, soft=(236, 242, 248)),
    "street_traffic": dict(r=5, c=2, tall=58),
    "street_people": dict(r=5, c=6, tall=62),
    "windows": dict(r=4, c=4, tall=44),
    "yarn": dict(r=2, c=4, tall=20),
    "duckling": dict(r=4, c=4, tall=22),
    "dreams": dict(r=3, c=3, tall=62),
    "thoughts": dict(r=4, c=6, tall=16),
    "terrible_transport": dict(r=6, c=4, tall=40, few={0: 2}),
    "hats": dict(r=4, c=6, tall=16),
    "office_posters": dict(r=2, c=4, tall=52),
    "boss_clues": dict(r=3, c=4, tall=44, bands=[  # the broom stands taller than its row
        (0.0, 0.31, (0.925, 0, 1, 1)), (0.23, 0.655, (0, 0, 0.925, 0.318)), (0.655, 1.0, None)]),
    "lost_things": dict(r=4, c=4, tall=24),
    "breakables": dict(r=4, c=6, tall=22),
    "souvenirs": dict(r=2, c=4, tall=40, soft=(196, 232, 236)),
    "stickers": dict(r=5, c=6, tall=40),
    "nameplates": dict(r=4, c=1, wide=300),
    "ui_pieces": dict(r=3, c=4, tall=36, extra=True),
    "notice_board": dict(r=2, c=4, tall=84),
    # The second delivery, for the three Meanwhile parts. `pick`: only these rows of the sheet.
    "mw_logs": dict(r=3, c=4, tall=36),
    "mw_supports": dict(r=3, c=4, tall=72),
    "mw_machines": dict(r=4, c=4, tall=96),
    "mw_cedar": dict(r=4, c=4, tall=176, grid=True, pick=(0, 1)),
    "mw_obstacles": dict(r=4, c=4, tall=62, grid=True, pick=(1, 4)),
    "mw_shapes": dict(r=6, c=3, tall=62),
    "mw_face": dict(r=3, c=4, tall=212),
    "mw_breath": dict(r=4, c=6, k=0.42, grid=True, soft=(240, 236, 252)),
    "mw_sky_things": dict(r=5, c=6, tall=44),
    "mw_rising": dict(r=2, c=6, tall=96, soft=(250, 226, 170)),
    "mw_leftovers": dict(r=3, c=4, tall=44, bands=[  # the feather pokes up into the row above
        (0.0, 0.333, None), (0.333, 0.667, [(0.25, 0.6, 0.5, 0.667)]), (0.6, 1.0, [(0, 0.6, 0.25, 0.667), (0.5, 0.6, 1, 0.667)])]),
    "mw_first_desk": dict(r=3, c=4, tall=96),
    "mw_crowd_a": dict(r=6, c=4, tall=62),
    "mw_crowd_b": dict(r=6, c=4, tall=62),
    "mw_controls": dict(r=4, c=4, tall=34),
    "mw_traps": dict(r=6, c=4, tall=54),
    "mw_goose": dict(r=4, c=8, tall=44, whole=(8, 8, 7, 6)),
}
SCENES = {n: 640 for n in ("otter_closeup", "squirrel_closeup", "owl_closeup_day", "owl_closeup_storm", "river_falls",
                           "eclipse_sky", "bay_night", "home_squirrel", "lookout_dusk", "lookout_night", "lookout_snow",
                           "valley_map", "cover_background", *(f"postcard_{i}" for i in range(1, 8)))}
SCENES |= {n: 840 for n in ("office_floor_wide", "home_otter", "home_owl", "mural",
                            *(f"view_{i}" for i in range(1, 8)), *(f"sky_{i}" for i in range(1, 9)))}
SCENES["cover_background_tall"] = 480
SCENES |= {f"mw_{n}": 840 for n in ("bank", "gully", "roads", "slope", "bright", "deep", "storm")}


def load(path):
    w, h = map(int, subprocess.check_output(["magick", "identify", "-format", "%w %h", str(path)]).split())
    raw = subprocess.check_output(["magick", str(path), "-depth", "8", "rgb:-"])
    return np.frombuffer(raw, np.uint8).reshape(h, w, 3).astype(np.float32)


def save(rgba, path, colors=0):
    path.parent.mkdir(parents=True, exist_ok=True)
    a = np.clip(np.rint(rgba), 0, 255).astype(np.uint8)
    kind = "rgba" if a.shape[2] == 4 else "rgb"
    cmd = ["magick", "-size", f"{a.shape[1]}x{a.shape[0]}", "-depth", "8", f"{kind}:-"]
    if colors:
        cmd += ["-dither", "None", "-colors", str(colors)]
    subprocess.run([*cmd, "-strip", "-define", "png:exclude-chunks=date,time", str(path)], input=a.tobytes(), check=True)


def spread(mask, n):
    out = mask.copy()
    for _ in range(n):
        g = out.copy()
        g[1:] |= out[:-1]
        g[:-1] |= out[1:]
        g[:, 1:] |= out[:, :-1]
        g[:, :-1] |= out[:, 1:]
        out = g
    return out


def key(a, soft):
    """Colour and how solid it is. Purple things inside a drawing are left purple."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    pink = np.clip((np.minimum(r, b) - g) / 255, 0, 1)
    empty = pink > 0.72
    m = np.where(pink < 0.12, 0, pink)
    if not soft:
        m = np.where(spread(empty, 5), m, 0)
    m = np.where(empty, 1, m)
    solid = 1 - m
    s = np.maximum(solid, 0.05)
    out = np.stack([np.clip((a[..., i] - m * k) / s, 0, 255) for i, k in enumerate((255, 0, 255))], -1)
    if soft:
        tint = np.array(soft, np.float32)
        t = np.clip(m * 1.6, 0, 1)[..., None]
        grey = out.mean(-1, keepdims=True) / max(1.0, float(tint.mean()))
        out = out * (1 - t) + np.clip(tint * np.clip(grey * 1.1, 0.55, 1.15), 0, 255) * t
    return out, solid


def shrink(rgb, solid, w, h, hard):
    H, W = solid.shape
    ys = (np.arange(h) * H / h).astype(int)
    xs = (np.arange(w) * W / w).astype(int)
    p = np.dstack([rgb * solid[..., None], solid])
    p = np.add.reduceat(np.add.reduceat(p, ys, 0), xs, 1)
    n = np.outer(np.diff(np.append(ys, H)), np.diff(np.append(xs, W)))[..., None]
    p = p / n
    al = p[..., 3]
    out = p[..., :3] / np.maximum(al, 1e-3)[..., None]
    al = np.where(al > 0.5, 1, np.where(al < 0.3, 0, 0.55)) if hard else np.where(al < 0.06, 0, al)
    return np.dstack([out, al * 255])


def runs(count, least, want, split=False):
    """The `want` stretches of a line that have something in them, joined across the smallest gaps."""
    filled = count > least
    idx = np.flatnonzero(np.diff(np.concatenate([[0], filled.astype(int), [0]])))
    parts = [[int(a), int(b)] for a, b in zip(idx[::2], idx[1::2]) if b - a > 2]
    while len(parts) > want:
        i = min(range(len(parts) - 1), key=lambda j: parts[j + 1][0] - parts[j][1])
        parts[i][1] = parts.pop(i + 1)[1]
    while split and parts and len(parts) < want:  # two of them touch: part them where they are thinnest
        i = max(range(len(parts)), key=lambda j: parts[j][1] - parts[j][0])
        a, b = parts[i]
        n = max(2, round((b - a) / max(1, (parts[-1][1] - parts[0][0]) / want)))
        mid, reach = a + (b - a) // n, (b - a) // (n * 4)
        at = mid - reach + int(np.argmin(count[mid - reach:mid + reach + 1]))
        parts[i:i + 1] = [[a, at], [at, b]]
    return parts


def pieces(ink, counts):
    """Rows of whole drawings, found by what touches what, for poses that reach over each other."""
    from collections import deque
    H, W = ink.shape
    n = 2
    small = ink[:H // n * n, :W // n * n].reshape(H // n, n, W // n, n).any((1, 3))
    label = np.zeros(small.shape, np.int32)
    found = []
    for y, x in zip(*np.nonzero(small)):
        if label[y, x]:
            continue
        me = len(found) + 1
        label[y, x] = me
        todo, size = deque([(y, x)]), 0
        while todo:
            a, b = todo.popleft()
            size += 1
            for c in range(max(0, a - 1), min(small.shape[0], a + 2)):
                for d in range(max(0, b - 1), min(small.shape[1], b + 2)) if c == a else [b]:
                    if small[c, d] and not label[c, d]:
                        label[c, d] = me
                        todo.append((c, d))
        found.append((size, me))
    big = [m for _, m in sorted(found)[-sum(counts):]]
    out = []
    for m in big:
        mask = np.zeros(ink.shape, bool)
        up = np.repeat(np.repeat(label == m, n, 0), n, 1)
        mask[:up.shape[0], :up.shape[1]] = up
        mask &= ink
        yy, xx = np.flatnonzero(mask.any(1)), np.flatnonzero(mask.any(0))
        out.append((int(xx[0]), int(yy[0]), int(xx[-1]) + 1, int(yy[-1]) + 1, int(xx[0]), int(xx[-1]) + 1, mask))
    out.sort(key=lambda c: c[3])
    rows, most = [], max(counts)
    for k in counts:
        row, out = sorted(out[:k], key=lambda c: c[0]), out[k:]
        rows.append([row[i % k] for i in range(most)])
    return rows


def cut_sheet(name, spec, path):
    soft = spec.get("soft")
    rgb, solid = key(load(path), soft)
    H, W = solid.shape
    R, C = spec["r"], spec["c"]
    whole = ink = solid > 0.35
    if spec.get("whole"):
        rows = []
    elif spec.get("grid"):
        rows = [[H * i // R, H * (i + 1) // R] for i in range(R)]
    elif spec.get("bands"):
        rows = [[int(H * a), int(H * b)] for a, b, _ in spec["bands"]]
    else:
        rows = runs(ink.sum(1), 3, R, name == "stickers")
        if len(rows) != R:
            raise SystemExit(f"{name}: found {len(rows)} rows, wanted {R}")
    cells = []
    for ri, (y0, y1) in enumerate(rows):
        ink = whole
        if spec.get("bands") and spec["bands"][ri][2]:
            out = spec["bands"][ri][2]
            ink = whole.copy()
            for a, b, c2, d in out if isinstance(out, list) else [out]:
                ink[int(H * b):int(H * d), int(W * a):int(W * c2)] = False
        if spec.get("grid"):
            cols = [[W * i // C, W * (i + 1) // C] for i in range(C)]
        else:
            n = spec.get("few", {}).get(len(cells), C)
            cols = runs(ink[y0:y1].sum(0), 2, n + (1 if spec.get("extra") else 0), name == "stickers")[:n]
            cols = [cols[i % len(cols)] for i in range(C)] if len(cols) == n else cols
            if len(cols) != C:
                raise SystemExit(f"{name}: found {len(cols)} drawings in a row, wanted {C}")
        row = []
        for x0, x1 in cols:
            box = ink[y0:y1, x0:x1]
            yy = np.flatnonzero(box.any(1))
            xx = np.flatnonzero(box.any(0))
            if not len(yy):
                yy, xx = np.array([0, 1]), np.array([0, 1])
            row.append((x0 + int(xx[0]), y0 + int(yy[0]), x0 + int(xx[-1]) + 1, y0 + int(yy[-1]) + 1, x0, x1, ink))
        cells.append(row)
    if spec.get("whole"):
        cells = pieces(whole, spec["whole"])
    if spec.get("pick"):
        cells = cells[slice(*spec["pick"])]
        rows = rows[slice(*spec["pick"])]
        R = len(cells)
    if "k" in spec:
        k = spec["k"]
    elif "wide" in spec:
        k = spec["wide"] / max(c[2] - c[0] for row in cells for c in row)
    else:
        k = spec["tall"] / max(c[3] - c[1] for row in cells for c in row)
    placed = []
    for ri, row in enumerate(cells):
        ground = max(c[3] for c in row)
        for c in row:
            x0, y0, x1, y1, gx0, gx1, mine = c
            if spec.get("grid"):
                mid = (gx0 + gx1) / 2
                ground = rows[ri][1]
            else:
                weight = solid[y0:y1, x0:x1].sum(0)
                mid = x0 + float((weight * np.arange(len(weight))).sum() / max(1, weight.sum()))
            w, h = max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k))
            part = solid[y0:y1, x0:x1] if mine is whole else np.where(mine[y0:y1, x0:x1], solid[y0:y1, x0:x1], 0)
            pic = shrink(rgb[y0:y1, x0:x1], part, w, h, not soft)
            placed.append((pic, round((x0 - mid) * k), round((y1 - ground) * k)))
    half = max(max(-dx, dx + p.shape[1]) for p, dx, _ in placed) + 1
    high = max(p.shape[0] - dy for p, _, dy in placed) + 1
    cw, ch = half * 2, high + 1
    sheet = np.zeros((ch * R, cw * C, 4), np.float32)
    for i, (p, dx, dy) in enumerate(placed):
        x = (i % C) * cw + half + dx
        y = (i // C) * ch + high + dy - p.shape[0]
        sheet[y:y + p.shape[0], x:x + p.shape[1]] = p
    fix = FIXES.get(name)
    if fix:
        fix(sheet, cw, ch)
    save(sheet, OUT / f"{name}.png")
    return dict(path=f"assets/showstoppers/{name}.png", kind="spritesheet", cellWidth=cw, cellHeight=ch, columns=C, rows=R)


def unpink(to):
    """See-through parts (glass, mesh, glow) let the pink in. Give them the colour they should be."""
    def fix(sheet, cw, ch, cells=None):
        for (row, col) in cells or [(None, None)]:
            c = sheet if row is None else sheet[row * ch:(row + 1) * ch, col * cw:(col + 1) * cw]
            r, g, b = c[..., 0], c[..., 1], c[..., 2]
            m = np.clip((np.minimum(r, b) - g - 14) / 60, 0, 1)[..., None]
            v = np.clip(c[..., :3].max(-1, keepdims=True) / 210, 0.35, 1.1)
            c[..., :3] = c[..., :3] * (1 - m) + np.clip(np.array(to, np.float32) * v, 0, 255) * m
    return fix


def fix_first(sheet, cw, ch):
    unpink((255, 206, 92))(sheet, cw, ch, [(6, 3)])


def fix_train(sheet, cw, ch):
    unpink((196, 220, 242))(sheet, cw, ch)
    lamp = sheet[:, :int(cw * 0.12)]
    warm = (lamp[..., 0] > lamp[..., 2] + 12)[..., None]
    lamp[..., :3] = np.where(warm, np.array([255, 226, 150]), lamp[..., :3])


def fix_stamps(sheet, cw, ch):
    sheet[..., :3] = np.array([150, 36, 44])  # one ink, like a real stamp pad


def fix_stickers(sheet, cw, ch):
    """The cat on the sticker is Smudge: cream, with dark ears."""
    unpink((255, 214, 96))(sheet, cw, ch, [(4, 5)])
    c = sheet[0:ch, cw:cw * 2]
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    fur = (r > b + 22) & (r > 60) & (c[..., 3] > 200)
    v = np.clip((c[..., :3].mean(-1) - 40) / 110, 0, 1)[..., None]
    cream = np.array([110, 84, 70]) * (1 - v) + np.array([244, 228, 200]) * v
    yy = np.arange(ch)[:, None] / ch
    ears = (yy < 0.30)[..., None]
    dark = np.array([52, 38, 36]) * (1 - v) + np.array([104, 78, 68]) * v
    c[..., :3] = np.where(fur[..., None], np.where(ears, dark, cream), c[..., :3])


def fix_notice(sheet, cw, ch):
    """The hero poster came with letters that say nothing. Plain bars instead."""
    c = sheet[ch:ch * 2, cw * 2:cw * 3]
    ys, xs = np.nonzero(c[..., 3] > 200)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    h, w = y1 - y0, x1 - x0
    for a, b, l, r, col in ((0.05, 0.13, 0.08, 0.92, (38, 50, 74)), (0.76, 0.96, 0.08, 0.92, (38, 50, 74)),
                            (0.80, 0.84, 0.16, 0.84, (244, 198, 74)), (0.88, 0.91, 0.24, 0.76, (110, 200, 220))):
        c[y0 + int(h * a):y0 + int(h * b), x0 + int(w * l):x0 + int(w * r), :3] = col


FIXES = {
    "stickers": fix_stickers,
    "notice_board": fix_notice,
    "secrets_first": fix_first,
    "secrets_third": lambda s, w, h: unpink((70, 52, 40))(s, w, h, [(6, 0), (6, 1)]),
    "street_traffic": unpink((120, 150, 176)),
    "terrible_transport": lambda s, w, h: unpink((104, 116, 128))(s, w, h, [(1, i) for i in range(4)]),
    "breakables": lambda s, w, h: unpink((62, 76, 104))(s, w, h, [(1, 1)]),
    "souvenirs": unpink((190, 226, 236)),
    "sea_glow": unpink((70, 226, 232)),
    "fog_train": fix_train,
    "stamps": fix_stamps,
    # Pink that shows through twigs, bars, wheels and glass
    "mw_machines": unpink((58, 46, 42)),
    "mw_cedar": unpink((84, 74, 66)),
    "mw_obstacles": unpink((66, 52, 44)),
    "mw_traps": unpink((70, 54, 46)),
    "mw_crowd_a": lambda s, w, h: unpink((90, 96, 108))(s, w, h, [(4, i) for i in range(4)]),
    "mw_crowd_b": lambda s, w, h: unpink((90, 96, 108))(s, w, h, [(4, i) for i in range(4)]),
    "mw_leftovers": lambda s, w, h: unpink((214, 220, 226))(s, w, h, [(1, 0)]),
}


def cut_scene(name, width, path):
    a = load(path)
    h = round(a.shape[0] * width / a.shape[1])
    if abs(h - 360) <= 3:
        h = 360
    if name == "mw_storm":
        a = a[:, ::-1]  # the light has to be where he is going, which is left
    p = shrink(a, np.ones(a.shape[:2], np.float32), width, h, True)[..., :3]
    save(p, OUT / f"{name}.png", 256)
    return dict(path=f"assets/showstoppers/{name}.png", kind="still")


def left_behind():
    """The three lookouts came as three different places. Ember and Dexter have to be in the same one,
    so night and winter are made from the dusk picture: same ledge, same pine, same valley."""
    path = next(SOURCE / e["file"] for e in json.loads((ROOT / "docs" / "ART_MAP.json").read_text()) if e["name"] == "lookout_dusk")
    a = load(path)
    p = shrink(a, np.ones(a.shape[:2], np.float32), 640, 360, True)[..., :3]
    lum = p.mean(-1, keepdims=True) / 255
    v = lum[..., 0]
    rng = np.random.default_rng(7)
    yy, xx = np.mgrid[0:360, 0:640]
    top = np.interp(np.arange(640), [0, 34, 60, 110, 180, 245, 330, 372, 430, 470, 505, 560, 582, 583, 640],
                    [184, 196, 214, 206, 222, 258, 264, 252, 236, 234, 244, 240, 250, 500, 500])
    ledge = (yy > top) & (xx < 583 - np.clip(yy - 252, 0, None) * 0.36)
    pine = (xx > 14) & (xx < 168) & (yy > 52) & (yy < 216) & ~ledge & (v < 0.34) & ((yy < 150) | ((xx > 57) & (xx < 80)))
    # Night. The sky goes dark smoothly from the top down to the hills.
    air = np.clip((150 - yy) / 90, 0, 1)
    flat = np.where(pine | ledge, v * 0.8, v * (1 - air) * 0.86 + (0.26 + yy / 360 * 0.55 + (v - 0.6) * 0.16) * air)
    night = np.dstack([flat * 78 + 4, flat * 104 + 8, flat * 168 + 22])
    for _ in range(130):
        x, y = int(rng.integers(0, 640)), int(rng.integers(0, 92))
        if not pine[y, x]:
            night[y, x] = (214, 226, 255) if rng.random() < 0.35 else (130, 150, 200)
    d = np.hypot(xx - 470, yy - 52)
    night += (np.clip(1 - d / 150, 0, 1) ** 2)[..., None] * np.array([46, 56, 76])
    night = np.where((d < 25)[..., None], np.array([238, 240, 226]), night)
    for cx, cy, rr in ((462, 44, 5), (478, 58, 7), (470, 66, 3)):
        night = np.where((np.hypot(xx - cx, yy - cy) < rr)[..., None], np.array([212, 214, 204]), night)
    for _ in range(46):
        x, y = int(rng.normal(352, 34)), int(rng.normal(207, 7))
        if 270 < x < 440 and 186 < y < 224:
            night[y, x] = (255, 206, 112)
    save(night, OUT / "left_night.png", 256)
    # Winter. Snow lies along the top of the ledge, on every step below it, and on the pine.
    grey = np.clip(v * 0.5 + 0.36, 0, 1)
    snow = np.dstack([grey * 208, grey * 220, grey * 234])
    snow = np.where((ledge | pine)[..., None], p * np.array([0.52, 0.60, 0.76]) + 20, snow)
    wave = 9 + 4 * np.sin(np.arange(640) / 17) + 3 * np.sin(np.arange(640) / 6.3)
    deep = ledge & (yy < top + wave)
    step = np.zeros_like(ledge)
    step[2:-3] = (v[2:-3] > 0.44) & (v[2:-3] > v[5:] + 0.02)
    step &= ledge & (yy < top + 74)
    cap = pine.copy()
    cap[3:] &= ~pine[:-3]
    white = np.array([240, 246, 252]) - np.clip(0.55 - v, 0, 1)[..., None] * 60
    snow = np.where((deep | cap)[..., None], white, np.where(step[..., None], white - 14, snow))
    save(snow, OUT / "left_snow.png", 256)
    return {f"ss_left_{n}": dict(path=f"assets/showstoppers/left_{n}.png", kind="still") for n in ("night", "snow")}


def main():
    wanted = set(sys.argv[1:])
    specs = json.loads(SPECS.read_text()) if SPECS.exists() else {}
    for entry in json.loads((ROOT / "docs" / "ART_MAP.json").read_text()):
        name = entry["name"]
        if wanted and name not in wanted:
            continue
        path = SOURCE.parent / entry.get("folder", SOURCE.name) / entry["file"]
        if hashlib.sha256(path.read_bytes()).hexdigest() != entry["sha256"]:
            raise SystemExit(f"{name}: the delivered picture has changed")
        if name in SHEETS:
            specs[f"ss_{name}"] = cut_sheet(name, SHEETS[name], path)
        else:
            specs[f"ss_{name}"] = cut_scene(name, SCENES[name], path)
        s = specs[f"ss_{name}"]
        print(name, s.get("cellWidth", ""), s.get("cellHeight", ""), (ROOT / s["path"]).stat().st_size // 1024, "KB")
    if not wanted or "left" in wanted:
        specs.update(left_behind())
    SPECS.write_text(json.dumps(dict(sorted(specs.items())), indent=1) + "\n")


if __name__ == "__main__":
    main()

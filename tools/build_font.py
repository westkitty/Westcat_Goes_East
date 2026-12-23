#!/usr/bin/env python3
"""Draws the game's own lettering and writes it as a font: python3 tools/build_font.py

Twelve pixels to the line: capitals are 8 high, small letters 6, tails hang 2 below. Use it at
12, 24, 36... and every pixel lands on a pixel. No outside library, only the shapes below.
"""

from __future__ import annotations

import struct
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "font" / "smudge.ttf"
UNIT = 100  # font units to a pixel
EM = 12
ASCENT, DESCENT, CAP = 10, 3, 8

GLYPHS = """
A ..XX.. .XXXX. XX..XX XX..XX XXXXXX XXXXXX XX..XX XX..XX
B XXXXX. XX..XX XX..XX XXXXX. XXXXX. XX..XX XX..XX XXXXX.
C .XXXX. XXXXXX XX..XX XX.... XX.... XX..XX XXXXXX .XXXX.
D XXXXX. XXXXXX XX..XX XX..XX XX..XX XX..XX XXXXXX XXXXX.
E XXXXXX XXXXXX XX.... XXXXX. XXXXX. XX.... XXXXXX XXXXXX
F XXXXXX XXXXXX XX.... XXXXX. XXXXX. XX.... XX.... XX....
G .XXXX. XXXXXX XX.... XX.XXX XX.XXX XX..XX XXXXXX .XXXX.
H XX..XX XX..XX XX..XX XXXXXX XXXXXX XX..XX XX..XX XX..XX
I XXXX XXXX .XX. .XX. .XX. .XX. XXXX XXXX
J ...XXX ...XXX ....XX ....XX ....XX XX..XX XXXXXX .XXXX.
K XX..XX XX..XX XX.XX. XXXX.. XXXX.. XX.XX. XX..XX XX..XX
L XX.... XX.... XX.... XX.... XX.... XX.... XXXXXX XXXXXX
M XX...XX XXX.XXX XXXXXXX XXXXXXX XX.X.XX XX...XX XX...XX XX...XX
N XX..XX XXX.XX XXX.XX XXXXXX XXXXXX XX.XXX XX.XXX XX..XX
O .XXXX. XXXXXX XX..XX XX..XX XX..XX XX..XX XXXXXX .XXXX.
P XXXXX. XXXXXX XX..XX XX..XX XXXXXX XXXXX. XX.... XX....
Q .XXXX. XXXXXX XX..XX XX..XX XX..XX XX.XXX XXXXX. .XXX.X
R XXXXX. XXXXXX XX..XX XX..XX XXXXX. XXXXX. XX.XXX XX..XX
S .XXXXX XXXXXX XX.... XXXXX. .XXXXX ....XX XXXXXX XXXXX.
T XXXXXX XXXXXX ..XX.. ..XX.. ..XX.. ..XX.. ..XX.. ..XX..
U XX..XX XX..XX XX..XX XX..XX XX..XX XX..XX XXXXXX .XXXX.
V XX..XX XX..XX XX..XX XX..XX XX..XX XX..XX .XXXX. ..XX..
W XX...XX XX...XX XX...XX XX.X.XX XXXXXXX XXXXXXX XXX.XXX XX...XX
X XX..XX XX..XX .XXXX. ..XX.. ..XX.. .XXXX. XX..XX XX..XX
Y XX..XX XX..XX XX..XX .XXXX. ..XX.. ..XX.. ..XX.. ..XX..
Z XXXXXX XXXXXX ...XX. ..XX.. .XX... XX.... XXXXXX XXXXXX
a ...... ...... .XXXX. ....XX .XXXXX XX..XX XX..XX .XXXXX
b XX.... XX.... XXXXX. XX..XX XX..XX XX..XX XX..XX XXXXX.
c ..... ..... .XXXX XX... XX... XX... XX... .XXXX
d ....XX ....XX .XXXXX XX..XX XX..XX XX..XX XX..XX .XXXXX
e ...... ...... .XXXX. XX..XX XXXXXX XX.... XX.... .XXXX.
f ..XXX .XX.. XXXXX .XX.. .XX.. .XX.. .XX.. .XX..
g ...... ...... .XXXXX XX..XX XX..XX XX..XX .XXXXX ....XX ....XX .XXXX.
h XX.... XX.... XXXXX. XX..XX XX..XX XX..XX XX..XX XX..XX
i XX .. XX XX XX XX XX XX
j ..XX .... ..XX ..XX ..XX ..XX ..XX ..XX ..XX XXX.
k XX.... XX.... XX..XX XX.XX. XXXX.. XXXX.. XX.XX. XX..XX
l XX. XX. XX. XX. XX. XX. XX. .XX
m ........ ........ XXXXXXX. XX.XX.XX XX.XX.XX XX.XX.XX XX.XX.XX XX.XX.XX
n ...... ...... XXXXX. XX..XX XX..XX XX..XX XX..XX XX..XX
o ...... ...... .XXXX. XX..XX XX..XX XX..XX XX..XX .XXXX.
p ...... ...... XXXXX. XX..XX XX..XX XX..XX XX..XX XXXXX. XX.... XX....
q ...... ...... .XXXXX XX..XX XX..XX XX..XX XX..XX .XXXXX ....XX ....XX
r ..... ..... XX.XX XXXXX XX... XX... XX... XX...
s ..... ..... .XXXX XX... XXXX. .XXXX ...XX XXXX.
t .XX.. .XX.. XXXXX .XX.. .XX.. .XX.. .XX.. ..XXX
u ...... ...... XX..XX XX..XX XX..XX XX..XX XX..XX .XXXXX
v ...... ...... XX..XX XX..XX XX..XX XX..XX .XXXX. ..XX..
w ........ ........ XX.XX.XX XX.XX.XX XX.XX.XX XX.XX.XX XXXXXXXX .XX..XX.
x ...... ...... XX..XX XX..XX .XXXX. .XXXX. XX..XX XX..XX
y ...... ...... XX..XX XX..XX XX..XX XX..XX .XXXXX ....XX ....XX .XXXX.
z ...... ...... XXXXXX ...XX. ..XX.. .XX... XX.... XXXXXX
0 .XXXX. XXXXXX XX..XX XX.XXX XXX.XX XX..XX XXXXXX .XXXX.
1 ..XX .XXX XXXX ..XX ..XX ..XX ..XX ..XX
2 .XXXX. XXXXXX XX..XX ...XX. ..XX.. .XX... XXXXXX XXXXXX
3 XXXXX. XXXXXX ....XX ..XXX. ..XXX. ....XX XXXXXX XXXXX.
4 ...XXX ..XXXX .XX.XX XX..XX XXXXXX XXXXXX ....XX ....XX
5 XXXXXX XXXXXX XX.... XXXXX. XXXXXX ....XX XXXXXX XXXXX.
6 .XXXX. XXXXX. XX.... XXXXX. XXXXXX XX..XX XXXXXX .XXXX.
7 XXXXXX XXXXXX ....XX ...XX. ...XX. ..XX.. ..XX.. ..XX..
8 .XXXX. XXXXXX XX..XX .XXXX. .XXXX. XX..XX XXXXXX .XXXX.
9 .XXXX. XXXXXX XX..XX XXXXXX .XXXXX ....XX .XXXXX .XXXX.
. .. .. .. .. .. .. XX XX
, .. .. .. .. .. .. XX XX .X X.
: .. .. XX XX .. .. XX XX
; .. .. XX XX .. .. XX XX .X X.
! XX XX XX XX XX .. XX XX
? .XXXX. XXXXXX XX..XX ...XX. ..XX.. ...... ..XX.. ..XX..
' XX XX .X X.
" XX.XX XX.XX X..X. .....
- .... .... .... XXXX XXXX ....
+ ...... ...... ..XX.. ..XX.. XXXXXX XXXXXX ..XX.. ..XX..
= ..... ..... XXXXX XXXXX ..... XXXXX XXXXX
/ ....XX ....XX ...XX. ...XX. ..XX.. ..XX.. .XX... .XX...
% XX...X XX..XX ...XX. ..XX.. ..XX.. .XX... XX..XX X...XX
& .XXX.. XX.XX. XX.XX. .XXX.. XXXX.X XX.XXX XX..X. .XXX.X
( .XX XX. XX. XX. XX. XX. XX. .XX
) XX. .XX .XX .XX .XX .XX .XX XX.
# .X..X. XXXXXX .X..X. .X..X. .X..X. XXXXXX .X..X.
* ..... X.X.X .XXX. XXXXX .XXX. X.X.X
_ ...... ...... ...... ...... ...... ...... ...... XXXXXX
< ...X ..XX .XX. XX.. .XX. ..XX ...X
> X... XX.. .XX. ..XX .XX. XX.. X...
$ ..X.. .XXXX X.X.. .XXX. ..X.X XXXX. ..X..
"""
# By number: things that would trip over the plain list above.
MORE = {
    0x00D7: "..... ..... XX.XX .XXX. ..X.. .XXX. XX.XX",  # ×
    0x2019: "XX XX .X X.",
    0x2018: ".X X. XX XX",
    0x201C: ".X..X X..X. XX.XX XX.XX",
    0x201D: "XX.XX XX.XX .X..X X..X.",
    0x2014: "........ ........ ........ XXXXXXXX XXXXXXXX",
    0x2013: "...... ...... ...... XXXXXX XXXXXX",
    0x2026: "........ ........ ........ ........ ........ ........ XX.XX.XX XX.XX.XX",
    0x00B7: ".. .. .. XX XX",
    0x2022: "........ ..XX.XX. ..XX.XX. XX.....X XX.XXX.X ..XXXXX. ..XXXXX. ...X.X..",  # a paw
    0x00E9: "...XX. ..XX.. .XXXX. XX..XX XXXXXX XX.... XX.... .XXXX.",
    0x266A: "...XX. ...XXX ...X.X ...X.. ...X.. .XXX.. XXXX.. .XX...",  # a note
}


def rows_of(text: str) -> list[str]:
    rows = text.split()
    width = len(rows[0])
    assert all(len(r) == width for r in rows), rows
    return rows


def outlines(rows: list[str]) -> list[list[tuple[int, int]]]:
    """Walks round the edge of the filled pixels. Outsides go clockwise, holes the other way."""
    on = {(x, CAP - 1 - y) for y, r in enumerate(rows) for x, c in enumerate(r) if c == "X"}
    edges: dict[tuple[int, int], list[tuple[int, int]]] = {}
    for x, y in on:
        for near, a, b in (
            ((x, y + 1), (x, y + 1), (x + 1, y + 1)),
            ((x + 1, y), (x + 1, y + 1), (x + 1, y)),
            ((x, y - 1), (x + 1, y), (x, y)),
            ((x - 1, y), (x, y), (x, y + 1)),
        ):
            if near not in on:
                edges.setdefault(a, []).append(b)
    loops = []
    while edges:
        start = here = min(edges)
        came = None
        loop = []
        while True:
            nexts = edges[here]
            pick = nexts[0]
            if len(nexts) > 1 and came:  # two corners touch: turn right, so they stay two shapes
                pick = next(n for n in nexts if (n[0] - here[0], n[1] - here[1]) == (came[1], -came[0]))
            nexts.remove(pick)
            if not nexts:
                del edges[here]
            way = (pick[0] - here[0], pick[1] - here[1])
            if way != came:
                loop.append(here)
            came, here = way, pick
            if here == start:
                break
        if len(loop) > 2 and (loop[0][0] - loop[-1][0], loop[0][1] - loop[-1][1]) and (
            (loop[0][0] == loop[-1][0] == loop[1][0]) or (loop[0][1] == loop[-1][1] == loop[1][1])
        ):
            loop.pop(0)
        loops.append(loop)
    return loops


def glyph(rows: list[str]) -> bytes:
    loops = outlines(rows)
    if not loops:
        return b""
    points = [(x * UNIT, y * UNIT) for loop in loops for x, y in loop]
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    out = struct.pack(">hhhhh", len(loops), min(xs), min(ys), max(xs), max(ys))
    end = -1
    for loop in loops:
        end += len(loop)
        out += struct.pack(">H", end)
    out += struct.pack(">H", 0) + b"\x01" * len(points)
    for i in (0, 1):
        before = 0
        for p in points:
            out += struct.pack(">h", p[i] - before)
            before = p[i]
    return out + b"\0" * (-len(out) % 4)


def cmap(codes: list[int]) -> bytes:
    """One segment a letter: plenty for a font this small."""
    n = len(codes) + 1
    span = 2 ** (n.bit_length() - 1) * 2
    ends = [*codes, 0xFFFF]
    deltas = [(i + 1 - c) & 0xFFFF for i, c in enumerate(codes)] + [1]
    body = struct.pack(">HHHH", n * 2, span, span.bit_length() - 2, n * 2 - span)
    body += struct.pack(f">{n}H", *ends) + b"\0\0" + struct.pack(f">{n}H", *ends)
    body += struct.pack(f">{n}H", *deltas) + b"\0\0" * n
    table = struct.pack(">HHH", 4, len(body) + 6, 0) + body
    return struct.pack(">HHHHLHHL", 0, 2, 0, 3, 20, 3, 1, 20) + table


def name_table() -> bytes:
    words = {1: "Smudge", 2: "Regular", 3: "Smudge 1", 4: "Smudge", 5: "Version 1.0", 6: "Smudge-Regular"}
    records, store = b"", b""
    for key, text in words.items():
        raw = text.encode("utf-16-be")
        records += struct.pack(">HHHHHH", 3, 1, 0x409, key, len(raw), len(store))
        store += raw
    return struct.pack(">HHH", 0, len(words), 6 + len(records)) + records + store


def build() -> bytes:
    shapes = {0x20: ["...."]}
    for line in GLYPHS.strip().splitlines():
        letter, art = line[0], line[2:]
        shapes[ord(letter)] = rows_of(art)
    shapes.update({code: rows_of(art) for code, art in MORE.items()})
    codes = sorted(shapes)
    box = rows_of("XXXXXX X....X X....X X....X X....X X....X X....X XXXXXX")
    all_rows = [box, *(shapes[c] for c in codes)]
    glyf, loca, hmtx = b"", [0], b""
    widest = most = loops_most = 0
    for rows in all_rows:
        g = glyph(rows)
        glyf += g
        loca.append(len(glyf))
        loops = outlines(rows)
        left = min((x for lp in loops for x, _ in lp), default=0)
        hmtx += struct.pack(">Hh", (len(rows[0]) + 1) * UNIT, left * UNIT)
        widest = max(widest, len(rows[0]) + 1)
        most = max(most, sum(map(len, loops)))
        loops_most = max(loops_most, len(loops))
    n = len(all_rows)
    up, down = ASCENT * UNIT, DESCENT * UNIT
    now = int(time.mktime((2026, 12, 23, 0, 0, 0, 0, 0, 0))) + 2082844800
    tables = {
        b"OS/2": struct.pack(">HhHHH11h", 4, 7 * UNIT, 700, 5, 0, *([0] * 11))[:32]
        + b"\0" * 10 + struct.pack(">4L", 3, 0, 0, 0) + b"SWEC"
        + struct.pack(">HHHhhhHH", 0x20, codes[0], codes[-1], up, -down, 0, up, down)
        + struct.pack(">LLhhHHH", 1, 0, 6 * UNIT, CAP * UNIT, 0, 0x20, 1),
        b"cmap": cmap(codes),
        b"glyf": glyf,
        b"head": struct.pack(">LLLLHHQQhhhhHHhhh", 0x10000, 0x10000, 0, 0x5F0F3CF5, 3, EM * UNIT, now, now, 0, -down, widest * UNIT, up, 1, 8, 2, 1, 0),
        b"hhea": struct.pack(">LhhhHhhhhhhhhhhhH", 0x10000, up, -down, 0, widest * UNIT, 0, 0, widest * UNIT, 1, 0, 0, 0, 0, 0, 0, 0, n),
        b"hmtx": hmtx,
        b"loca": struct.pack(f">{len(loca)}L", *loca),
        b"maxp": struct.pack(">LHHHHHHHHHHHHHH", 0x10000, n, most, loops_most, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0),
        b"name": name_table(),
        b"post": struct.pack(">LLhhLLLLL", 0x30000, 0, -UNIT, UNIT, 0, 0, 0, 0, 0),
    }
    count = len(tables)
    power = 2 ** (count.bit_length() - 1)
    head = struct.pack(">LHHHH", 0x10000, count, power * 16, count.bit_length() - 1, (count - power) * 16)
    at = 12 + count * 16
    directory, body = b"", b""

    def add_up(data: bytes) -> int:
        data += b"\0" * (-len(data) % 4)
        return sum(struct.unpack(f">{len(data) // 4}L", data)) & 0xFFFFFFFF

    head_at = 0
    for tag in sorted(tables):
        data = tables[tag]
        if tag == b"head":
            head_at = at + len(body)
        directory += tag + struct.pack(">LLL", add_up(data), at + len(body), len(data))
        body += data + b"\0" * (-len(data) % 4)
    font = head + directory + body
    fix = (0xB1B0AFBA - add_up(font)) & 0xFFFFFFFF
    return font[: head_at + 8] + struct.pack(">L", fix) + font[head_at + 12 :]


if __name__ == "__main__":
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(build())
    print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")

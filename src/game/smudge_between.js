/**
 * The pictures in between his painted ones. Each painted pose has a skeleton marked on it: where the
 * tail, back, head and four paws are. To get from one to the next the marks are moved part of the way
 * and his own pixels are carried along with them. One picture is bent, never two mixed, so there is
 * never a fifth leg. Plain arrays in and out; no canvas in here.
 */
const N = 64;
// tail: tip, middle, root. back: hips, middle, shoulders. head: middle, crown. Then hip or shoulder and paw of each leg.
export const BONES = {
  0: { tail: [[5, 30], [12, 33], [20, 41]], back: [[20, 46], [32, 46], [44, 46]], head: [[52, 39], [52, 33]], h1: [[16, 52], [12, 61]], h2: [[27, 53], [29, 61]], f1: [[43, 53], [48, 61]], f2: [[51, 51], [57, 58]] },
  1: { tail: [[5, 33], [12, 35], [19, 43]], back: [[18, 48], [30, 48], [43, 48]], head: [[51, 41], [51, 35]], h1: [[14, 53], [8, 60]], h2: [[20, 55], [16, 61]], f1: [[45, 54], [52, 58]], f2: [[51, 52], [58, 54]] },
  2: { tail: [[5, 24], [12, 27], [19, 37]], back: [[19, 43], [30, 43], [41, 45]], head: [[52, 41], [52, 34]], h1: [[15, 49], [10, 56]], h2: [[21, 52], [18, 57]], f1: [[38, 53], [41, 61]], f2: [[48, 53], [54, 61]] },
  3: { tail: [[3, 38], [8, 45], [18, 42]], back: [[23, 43], [31, 42], [41, 44]], head: [[52, 41], [52, 34]], h1: [[24, 52], [27, 57]], h2: [[28, 53], [30, 61]], f1: [[33, 54], [34, 58]], f2: [[40, 53], [37, 59]] },
  4: { tail: [[7, 36], [10, 45], [18, 43]], back: [[24, 43], [32, 43], [42, 45]], head: [[52, 41], [52, 34]], h1: [[25, 53], [28, 58]], h2: [[31, 54], [34, 61]], f1: [[37, 54], [38, 58]], f2: [[43, 53], [42, 59]] },
  5: { tail: [[5, 27], [12, 30], [19, 39]], back: [[19, 45], [31, 43], [43, 42]], head: [[51, 34], [51, 27]], h1: [[16, 52], [12, 61]], h2: [[24, 54], [28, 61]], f1: [[45, 49], [50, 55]], f2: [[51, 47], [58, 53]] },
  6: { tail: [[5, 40], [12, 41], [20, 44]], back: [[21, 48], [32, 48], [42, 49]], head: [[52, 44], [52, 38]], h1: [[16, 54], [9, 58]], h2: [[21, 56], [16, 60]], f1: [[45, 57], [54, 62]], f2: [[50, 55], [58, 58]] },
  7: { tail: [[5, 28], [11, 32], [18, 38]], back: [[23, 43], [31, 42], [41, 42]], head: [[52, 38], [52, 31]], h1: [[20, 52], [24, 59]], h2: [[24, 53], [27, 57]], f1: [[34, 52], [35, 62]], f2: [[41, 51], [43, 61]] },
  10: { tail: [[5, 36], [12, 38], [19, 45]], back: [[21, 48], [30, 45], [40, 40]], head: [[48, 30], [47, 24]], h1: [[17, 54], [13, 62]], h2: [[23, 55], [21, 61]], f1: [[43, 46], [49, 49]], f2: [[48, 42], [57, 40]] },
  11: { tail: [[5, 18], [11, 24], [18, 34]], back: [[20, 40], [29, 39], [39, 44]], head: [[51, 45], [50, 38]], h1: [[15, 49], [16, 57]], h2: [[23, 50], [26, 56]], f1: [[36, 54], [40, 61]], f2: [[43, 53], [47, 60]] },
};
/** Every picture made this way: bend this cell, so far towards that one. The numbers were picked by eye. */
export const BETWEEN = {
  run01: [0, 1, 0.5], run12: [2, 1, 0.5], run23: [2, 3, 0.5], run34: [3, 4, 0.5], run45: [5, 4, 0.5], run56: [5, 6, 0.5], run67: [6, 7, 0.35], run70: [0, 7, 0.5],
  walk02: [0, 2, 0.5], walk27: [2, 7, 0.5], strut52: [5, 2, 0.5],
  leap: [5, 10, 0.5], over1: [10, 1, 0.35], over2: [1, 10, 0.35], dip1: [1, 11, 0.35], dip2: [11, 1, 0.35],
};
/** How far the head has gone, for whatever he is wearing on it. */
export const headShift = ([a, b, u]) => [0, 1].map((i) => (BONES[b].head[0][i] - BONES[a].head[0][i]) * u);

/** Bending leaves the odd burr along an edge. Off with it, and with anything no longer joined on. */
function trim(d) {
  const full = (x, y) => x >= 0 && y >= 0 && x < N && y < N && d[(y * N + x) * 4 + 3] > 0;
  for (let pass = 0; pass < 2; pass++) {
    const fill = [];
    const drop = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const near = [[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]].filter(([p, q]) => full(p, q));
      if (full(x, y) ? near.length < 2 : near.length > 2) (full(x, y) ? drop : fill).push([x, y, near[0]]);
    }
    for (const [x, y, [p, q]] of fill) d.copyWithin((y * N + x) * 4, (q * N + p) * 4, (q * N + p) * 4 + 4);
    for (const [x, y] of drop) d[(y * N + x) * 4 + 3] = 0;
  }
  const seen = new Uint8Array(N * N);
  let best = [];
  for (let at = 0; at < N * N; at++) {
    if (seen[at] || !d[at * 4 + 3]) continue;
    const part = [at];
    seen[at] = 1;
    for (let n = 0; n < part.length; n++) {
      const [x, y] = [part[n] % N, Math.floor(part[n] / N)];
      for (const [p, q] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (full(p, q) && !seen[q * N + p]) seen[q * N + p] = 1, part.push(q * N + p);
    }
    if (part.length > best.length) best = part;
  }
  const keep = new Set(best);
  for (let at = 0; at < N * N; at++) if (!keep.has(at)) d[at * 4 + 3] = 0;
  return d;
}

/** A mark every two pixels along each bone, so a leg bends like a leg and not like a rubber band. */
function marks(a, b, u) {
  const from = [];
  const to = [];
  for (const k of Object.keys(a)) for (let i = 1; i < a[k].length; i++) {
    const [p, q, r, s] = [a[k][i - 1], a[k][i], b[k][i - 1], b[k][i]];
    const n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2));
    for (let j = i > 1 ? 1 : 0; j <= n; j++) {
      const v = j / n;
      const x = p[0] + (q[0] - p[0]) * v;
      const y = p[1] + (q[1] - p[1]) * v;
      from.push([x, y]);
      to.push([x + (r[0] + (s[0] - r[0]) * v - x) * u, y + (r[1] + (s[1] - r[1]) * v - y) * u]);
    }
  }
  // A head moves; it doesn't stretch.
  const [hx, hy] = a.head[0];
  const by = [0, 1].map((i) => (b.head[0][i] - a.head[0][i]) * u);
  for (const [dx, dy] of [[-6, 0], [6, 0], [0, 6], [5, 4], [-5, 4], [-6, -8], [5, -8], [0, -5], [-3, 6]]) {
    from.push([hx + dx, hy + dy]);
    to.push([hx + dx + by[0], hy + dy + by[1]]);
  }
  return [from, to];
}
/** `d` is the picture of cell `a`; back comes the same cat, `u` of the way to cell `b`. */
export function between(d, a, b, u) {
  const [from, to] = marks(BONES[a], BONES[b], u);
  const out = new Uint8ClampedArray(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    // Which of his pixels ends up here: every mark has a say, and the nearest say it loudest.
    let [w, px, py, qx, qy] = [0, 0, 0, 0, 0];
    const say = to.map(([tx, ty], i) => {
      const k = 1 / ((tx - x) ** 2 + (ty - y) ** 2 + 0.3) ** 2.6;
      w += k;
      px += k * tx; py += k * ty;
      qx += k * from[i][0]; qy += k * from[i][1];
      return k;
    });
    px /= w; py /= w; qx /= w; qy /= w;
    let [c, s] = [0, 0];
    say.forEach((k, i) => {
      const [ax, ay, bx, by] = [to[i][0] - px, to[i][1] - py, from[i][0] - qx, from[i][1] - qy];
      c += k * (ax * bx + ay * by);
      s += k * (ax * by - ay * bx);
    });
    const r = Math.hypot(c, s) || 1;
    c /= r; s /= r;
    const sx = Math.round(qx + c * (x - px) - s * (y - py));
    const sy = Math.round(qy + s * (x - px) + c * (y - py));
    if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
    const i = (sy * N + sx) * 4;
    if (d[i + 3]) out.set(d.subarray(i, i + 4), (y * N + x) * 4);
  }
  return trim(out);
}

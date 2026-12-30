/**
 * Compatibility for the game’s data-only saves, authored-level data, and
 * simulation snapshots. Native implementations are never replaced.
 */
function cloneGameData(value, seen = new Map()) {
  if (value === null || typeof value !== "object") {
    if (typeof value === "function" || typeof value === "symbol") throw new TypeError("Game data cannot be cloned");
    return value;
  }
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date || value instanceof RegExp || value instanceof ArrayBuffer) {
    const out = value instanceof Date ? new Date(value.getTime()) : value instanceof RegExp ? new RegExp(value.source, value.flags) : value.slice(0);
    seen.set(value, out); return out;
  }
  if (ArrayBuffer.isView(value)) {
    const buffer = cloneGameData(value.buffer, seen);
    const out = value instanceof DataView ? new DataView(buffer, value.byteOffset, value.byteLength) : new value.constructor(buffer, value.byteOffset, value.length);
    seen.set(value, out); return out;
  }
  if (value instanceof Map) {
    const out = new Map(); seen.set(value, out);
    for (const [k, v] of value) out.set(cloneGameData(k, seen), cloneGameData(v, seen));
    return out;
  }
  if (value instanceof Set) {
    const out = new Set(); seen.set(value, out);
    for (const v of value) out.add(cloneGameData(v, seen));
    return out;
  }
  const proto = Object.getPrototypeOf(value);
  if (!Array.isArray(value) && proto !== Object.prototype && proto !== null) throw new TypeError("Unsupported game data");
  const out = Array.isArray(value) ? new Array(value.length) : {};
  seen.set(value, out);
  for (const key of Object.keys(value)) Object.defineProperty(out, key, {value:cloneGameData(value[key], seen), writable:true, enumerable:true, configurable:true});
  return out;
}
function relativeAt(i) {
  const n = Math.trunc(Number(i)) || 0;
  const index = n < 0 ? this.length + n : n;
  return index < 0 || index >= this.length ? undefined : this[index];
}
function findLastIndex(predicate, thisArg) {
  if (typeof predicate !== "function") throw new TypeError("Predicate must be a function");
  for (let i = this.length - 1; i >= 0; i--) if (predicate.call(thisArg, this[i], i, this)) return i;
  return -1;
}
export function ensureBrowserCompatibility(target = globalThis) {
  const define = (object, name, implementation) => {
    if (typeof object[name] !== "function") Object.defineProperty(object, name, { value: implementation, writable: true, configurable: true });
  };
  define(target, "structuredClone", cloneGameData);
  define(target.Array.prototype, "at", relativeAt);
  define(target.String.prototype, "at", relativeAt);
  define(target.Array.prototype, "findLastIndex", findLastIndex);
}
ensureBrowserCompatibility();

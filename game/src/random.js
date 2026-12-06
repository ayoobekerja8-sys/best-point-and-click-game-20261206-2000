// A small seeded generator (mulberry32): the same seed paints the same sky, the same wave glints
// and the same gull hops, which is what lets the screenshot scenes repeat pixel for pixel.

export function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float in [lo, hi) drawn from `random`. */
export function between(random, lo, hi) {
  return lo + random() * (hi - lo);
}

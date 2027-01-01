/** Seeded RNG (mulberry32) — reproducible scares, never Math.random. */
/** Create rng from integer seed. next()->[0,1), range(a,b), pick(arr). */
export function createRng(seed = 1221) {
  let state = seed >>> 0;
  function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    /** Float in [a,b). */ range(a, b) { return a + next() * (b - a); },
    /** Random element (seeded). */ pick(arr) { return arr[Math.floor(next() * arr.length)]; },
  };
}

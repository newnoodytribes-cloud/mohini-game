/** Tiny emitter. on() returns unsubscribe. */
export function createEmitter() {
  const map = new Map();
  return {
    /** Subscribe; returns unsubscribe fn. */
    on(name, fn) {
      if (!map.has(name)) map.set(name, new Set());
      map.get(name).add(fn);
      return () => this.off(name, fn);
    },
    /** Unsubscribe. */
    off(name, fn) { map.get(name)?.delete(fn); },
    /** Emit to a copy of listeners (safe unsubscribe during emit). */
    emit(name, payload) {
      const set = map.get(name);
      if (!set) return;
      for (const fn of [...set]) fn(payload);
    },
  };
}

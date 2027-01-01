const KEY = /^[a-z][a-z0-9_]*$/;
/** Typed story-flag store. Values: boolean|number|string only. */
export function createFlags(initial = {}) {
  const values = new Map();
  const listeners = new Map();
  const anyListeners = new Set();
  const check = (key, value) => {
    if (!KEY.test(key)) throw new RangeError(`Bad flag key: ${key}`);
    if (!["boolean", "number", "string"].includes(typeof value))
      throw new TypeError(`Flag ${key} must be boolean|number|string`);
  };
  const api = {
    /** Get value or undefined. */ get(key) { return values.get(key); },
    /** Has key? */ has(key) { return values.has(key); },
    /** Sorted keys. */ keys() { return [...values.keys()].sort(); },
    /** Set; emits onChange only on real change. */
    set(key, value) {
      check(key, value);
      const old = values.get(key);
      if (old === value) return;
      values.set(key, value);
      const set = listeners.get(key);
      if (set) for (const fn of [...set]) fn(value, old);
      for (const fn of [...anyListeners]) fn(key, value, old);
    },
    /** Subscribe to one key; returns unsubscribe. */
    onChange(key, fn) {
      if (!listeners.has(key)) listeners.set(key, new Set());
      listeners.get(key).add(fn);
      return () => listeners.get(key)?.delete(fn);
    },
    /** Subscribe to any change; returns unsubscribe. */
    onAny(fn) { anyListeners.add(fn); return () => anyListeners.delete(fn); },
    /** Plain-object copy. */ toJSON() { return Object.fromEntries(values); },
    /** Replace all; emits only for changed keys. */
    fromJSON(obj) {
      for (const [k, v] of Object.entries(obj)) check(k, v);
      const oldKeys = [...values.keys()];
      for (const k of oldKeys) if (!(k in obj)) {
        const old = values.get(k); values.delete(k);
        const set = listeners.get(k);
        if (set) for (const fn of [...set]) fn(undefined, old);
      }
      for (const [k, v] of Object.entries(obj)) api.set(k, v);
    },
  };
  for (const [k, v] of Object.entries(initial)) api.set(k, v);
  return api;
}

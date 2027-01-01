import { inBox } from "../config/world.js";
/** Rejection used when a chapter is disposed mid-wait. */
export class CancelledError extends Error {
  constructor() { super("chapter cancelled"); this.name = "CancelledError"; }
}
/** Beat runner: cancellable waits. getPlayerPosition()->[x,y,z];
 * pollMs injectable for tests. */
export function createBeatRunner({ flags, getPlayerPosition, pollMs = 120 }) {
  let disposed = false;
  const pending = new Set();
  function cancellable(setup) {
    return new Promise((resolve, reject) => {
      if (disposed) return reject(new CancelledError());
      const entry = { reject, cleanup: null };
      entry.cleanup = setup(() => { pending.delete(entry); resolve(); }) || null;
      pending.add(entry);
    });
  }
  return {
    /** Resolve when flag equals value (immediately if already). */
    waitFlag(key, value = true) {
      if (flags.get(key) === value) return Promise.resolve();
      return cancellable(done => flags.onChange(key, v => { if (v === value) done(); }));
    },
    /** Cancellable sleep. */
    waitSeconds(s) {
      return cancellable(done => { const id = setTimeout(done, s * 1000);
        return () => clearTimeout(id); });
    },
    /** Resolve when player inside AABB (checks current pos first). */
    waitInBox(box) {
      if (inBox(getPlayerPosition(), box)) return Promise.resolve();
      return cancellable(done => {
        const id = setInterval(() => {
          if (inBox(getPlayerPosition(), box)) { clearInterval(id); done(); }
        }, pollMs);
        return () => clearInterval(id);
      });
    },
    /** Resolve when player leaves AABB. */
    waitOutBox(box) {
      if (!inBox(getPlayerPosition(), box)) return Promise.resolve();
      return cancellable(done => {
        const id = setInterval(() => {
          if (!inBox(getPlayerPosition(), box)) { clearInterval(id); done(); }
        }, pollMs);
        return () => clearInterval(id);
      });
    },
    /** Resolve after player travels >= metres from current pos (XZ). */
    waitTravelled(metres) {
      let last = getPlayerPosition(), travelled = 0;
      return cancellable(done => {
        const id = setInterval(() => {
          const p = getPlayerPosition();
          travelled += Math.hypot(p[0] - last[0], p[2] - last[2]); last = p;
          if (travelled >= metres) { clearInterval(id); done(); }
        }, pollMs);
        return () => clearInterval(id);
      });
    },
    /** Resolve when predicate(playerPos) true (poll, checks now). */
    waitUntil(predicate) {
      if (predicate(getPlayerPosition())) return Promise.resolve();
      return cancellable(done => {
        const id = setInterval(() => {
          if (predicate(getPlayerPosition())) { clearInterval(id); done(); }
        }, pollMs);
        return () => clearInterval(id);
      });
    },
    /** Run beats sequentially. */
    async run(beats, ctx) { for (const beat of beats) await beat(ctx); },
    /** Cancel all pending waits. */
    dispose() {
      disposed = true;
      for (const e of [...pending]) { e.cleanup?.(); e.reject(new CancelledError()); }
      pending.clear();
    },
  };
}

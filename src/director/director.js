import { createRng } from "../util/rng.js";
/** Scare director: tension 0..1, budget max 1 scare / cooldownS (45s),
 * telegraph gate (no scare while player looks at target / in dialogue).
 * Pure logic — clock injected via update(dt)/now params, testable. */
export function createDirector({ cooldownS = 45, seed = 1221, emitter = null } = {}) {
  const rng = createRng(seed);
  let tension = 0, time = 0, lastScareAt = -Infinity, scaresFired = 0;
  const scares = new Map();
  return {
    /** Register a scare fn(ctx) under a name (Task 11 set). */
    register(name, fn) { scares.set(name, fn); },
    /** Registered scare names. */ get names() { return [...scares.keys()]; },
    /** Current tension 0..1. */ get tension() { return tension; },
    /** Director clock seconds. */ get time() { return time; },
    /** Scares fired so far. */ get scaresFired() { return scaresFired; },
    /** Advance clock; tension drifts toward target (dark/near Mohini high). */
    update(dt, { darkness = 0.5, mohiniDist = 30, possession = 0 } = {}) {
      time += dt;
      const proximity = Math.max(0, 1 - mohiniDist / 30);
      const target = Math.min(1, darkness * 0.35 + proximity * 0.45 + possession * 0.4);
      tension += (target - tension) * Math.min(1, dt * 0.25);
      return tension;
    },
    /** Budget+gate check. blocked=true during dialogue/choice/cutscene. */
    canScare({ blocked = false, minTension = 0.25 } = {}) {
      return !blocked && tension >= minTension && time - lastScareAt >= cooldownS;
    },
    /** Fire a named scare if budget allows; returns true if fired.
     * Telegraph: caller passes telegraph() run 1-2s before via delayS in ctx. */
    fire(name, ctx = {}) {
      const fn = scares.get(name);
      if (!fn) throw new Error(`director: unknown scare ${name}`);
      if (!this.canScare(ctx)) return false;
      lastScareAt = time; scaresFired++;
      tension = Math.max(0, tension - 0.45); // release after scare
      emitter?.emit("director:scare", { name, time, tension });
      fn({ ...ctx, rng, tension });
      return true;
    },
    /** Pick+fire a random registered scare (seeded). */
    fireRandom(ctx = {}) {
      if (!scares.size || !this.canScare(ctx)) return false;
      return this.fire(rng.pick([...scares.keys()]), ctx);
    },
    /** Force tension (chapter beats). */ setTension(v) { tension = Math.max(0, Math.min(1, v)); },
  };
}

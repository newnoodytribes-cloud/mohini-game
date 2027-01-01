/** Possession meter: one float 0..1, thresholds with one-shot events.
 * Pure logic (no Babylon) — camera/effects via hooks, testable in Node. */
export const POSSESSION_THRESHOLDS = [0.3, 0.6, 0.85];
const CHOICE_DELTA = { help: 0.35, refuse: 0.15, question: 0.25 };
/** Create possession state. emitter optional; onThreshold(level,value). */
export function createPossession({ emitter = null, onThreshold = null } = {}) {
  let value = 0;
  const fired = new Set();
  function set(v) {
    const next = Math.max(0, Math.min(1, v));
    for (const t of POSSESSION_THRESHOLDS) {
      if (value < t && next >= t && !fired.has(t)) {
        fired.add(t);
        emitter?.emit("possession:threshold", { level: t, value: next });
        onThreshold?.(t, next);
      }
    }
    value = next;
    emitter?.emit("possession:changed", { value });
    return value;
  }
  let shakeT = 0;
  return {
    /** Current value 0..1. */ get value() { return value; },
    /** Thresholds already crossed. */ get thresholdsFired() { return [...fired]; },
    /** Set clamped value, firing threshold events once each. */ set,
    /** Add delta (can be negative for cleansing beats). */
    add(delta) { return set(value + delta); },
    /** Choice consequence: meter + Kasun trust flag + visible effect hook.
     * effects = { torchFlicker(), lampOut(), bell() } all optional. */
    applyChoice(choice, flags, effects = {}) {
      const delta = CHOICE_DELTA[choice];
      if (delta === undefined) throw new Error(`possession: unknown choice ${choice}`);
      const trust = (flags.get("kasun_trust") ?? 2) + (choice === "help" ? -1 : 1);
      flags.set("kasun_trust", trust);
      if (choice === "help") effects.torchFlicker?.();
      if (choice === "refuse") effects.lampOut?.();
      if (choice === "question") effects.bell?.();
      const v = set(value + delta);
      flags.set("possession_value", Math.round(v * 100) / 100);
      return v;
    },
    /** Camera hook: FOV widens + tiny shake as possession grows.
     * camera needs only fov + rotation.z (FreeCamera compatible). */
    updateCamera(dt, camera, baseFov = 0.8) {
      shakeT += dt;
      camera.fov = baseFov + value * 0.14;
      camera.rotation.z = value > 0.05
        ? Math.sin(shakeT * 23) * 0.004 * value : 0;
    },
    /** Reset for new game. */
    reset() { value = 0; fired.clear(); },
  };
}

/** Adaptive quality: FPS monitor -> pixel-ratio steps + shadow toggle. */
export const QUALITY_SCALES = [1, 1.3, 1.7, 2.2]; // hardwareScaling multipliers
/** Next tier (0 best..3 lowest) with hysteresis. Pure. */
export function decideTier(fps, tier, target = 50) {
  if (fps < target - 12 && tier < 3) return tier + 1;
  if (fps > target + 8 && tier > 0) return tier - 1;
  return tier;
}
/** Wire to Babylon engine/scene. moon = shadow-casting light (optional). */
export function createQuality({ engine, scene, moon = null, targetFps = 50,
  baseScaling = 1 / Math.min(globalThis.devicePixelRatio || 1, 2) }) {
  let tier = 0, acc = 0, frames = 0, fps = 60, sinceChange = 0;
  const apply = () => {
    engine.setHardwareScalingLevel(baseScaling * QUALITY_SCALES[tier]);
    if (moon) moon.shadowEnabled = tier < 3;
  };
  apply();
  return {
    get tier() { return tier; }, get fps() { return fps; },
    /** Draw-call proxy: active meshes this frame. */
    drawCalls: () => scene.getActiveMeshes().length,
    stats() { return { fps: Math.round(fps), tier, drawCalls: this.drawCalls() }; },
    /** Call per frame with dt seconds; re-evaluates every ~2s. */
    update(dt) {
      if (!(dt > 0) || dt > 0.5) return;
      acc += dt; frames++; sinceChange += dt;
      if (acc >= 2) {
        fps = frames / acc; acc = 0; frames = 0;
        const next = decideTier(fps, tier, targetFps);
        if (next !== tier && sinceChange > 4) { tier = next; sinceChange = 0; apply(); }
      }
    },
    setTier(t) { tier = Math.max(0, Math.min(3, t)); apply(); },
    dispose() { engine.setHardwareScalingLevel(baseScaling); if (moon) moon.shadowEnabled = true; },
  };
}

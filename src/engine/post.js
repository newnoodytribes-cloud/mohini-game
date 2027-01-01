import { DefaultRenderingPipeline } from "@babylonjs/core";
/** Post settings from possession (0..1) + quality tier (0 best..3 lowest).
 * Pure. Grain/chromatic/vignette grow with possession; tiers shed cost. */
export function postSettings(possession = 0, tier = 0) {
  const p = Math.max(0, Math.min(1, possession || 0));
  const t = Math.max(0, Math.min(3, tier | 0));
  return {
    fxaa: t < 3,
    bloom: t < 2,
    bloomWeight: 0.25,
    bloomThreshold: 0.75,
    grain: t < 2,
    grainIntensity: 6 + p * 34,
    chromatic: t < 2 && p > 0.05,
    aberrationAmount: p * 55,
    radialIntensity: 0.4 + p * 0.9,
    vignetteWeight: 2.0 + p * 2.2,
  };
}
/** DefaultRenderingPipeline: FXAA, subtle bloom, vignette, grain +
 * chromatic aberration tied to possession. ACES stays on the scene
 * imageProcessingConfiguration (fog.js) — pipeline image processing
 * reads that same config, so tone mapping is preserved. */
export function createPost({ scene, camera, enabled = false }) {
  // Default OFF: HDR DefaultRenderingPipeline can blank the canvas on
  // some GPUs/iframes (solid clear-color). Opt in with ?post.
  if (!enabled) return { pipeline: null, enabled: false, update() {}, dispose() {} };
  const pipeline = new DefaultRenderingPipeline("tld-post", true, scene, [camera]);
  pipeline.samples = 1;
  const ip = scene.imageProcessingConfiguration;
  ip.vignetteEnabled = true;
  ip.vignetteStretch = 0.5;
  let lastKey = "";
  /** Call per frame; cheap — only toggles when the tier bucket changes. */
  function update(possession = 0, tier = 0) {
    const s = postSettings(possession, tier);
    pipeline.grain.intensity = s.grainIntensity;
    pipeline.grain.animated = true;
    pipeline.chromaticAberration.aberrationAmount = s.aberrationAmount;
    pipeline.chromaticAberration.radialIntensity = s.radialIntensity;
    ip.vignetteWeight = s.vignetteWeight;
    const key = `${s.fxaa}|${s.bloom}|${s.grain}|${s.chromatic}`;
    if (key !== lastKey) {
      lastKey = key;
      pipeline.fxaaEnabled = s.fxaa;
      pipeline.bloomEnabled = s.bloom;
      pipeline.bloomWeight = s.bloomWeight;
      pipeline.bloomThreshold = s.bloomThreshold;
      pipeline.bloomScale = 0.5;
      pipeline.grainEnabled = s.grain;
      pipeline.chromaticAberrationEnabled = s.chromatic;
    }
  }
  update(0, 0);
  return {
    pipeline, enabled: true, update,
    /** Remove pipeline + vignette. */
    dispose() { ip.vignetteEnabled = false; pipeline.dispose(); },
  };
}

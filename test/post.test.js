import { test } from "node:test";
import assert from "node:assert/strict";
import { postSettings } from "../src/engine/post.js";

test("grain/chromatic/vignette grow with possession", () => {
  const calm = postSettings(0, 0), possessed = postSettings(1, 0);
  assert.ok(possessed.grainIntensity > calm.grainIntensity);
  assert.ok(possessed.aberrationAmount > calm.aberrationAmount);
  assert.ok(possessed.vignetteWeight > calm.vignetteWeight);
  assert.equal(calm.chromatic, false);
  assert.equal(possessed.chromatic, true);
});

test("quality tiers shed post cost", () => {
  assert.deepEqual(
    [0, 1, 2, 3].map(t => postSettings(0.8, t).bloom),
    [true, true, false, false]);
  assert.equal(postSettings(0.8, 3).fxaa, false);
  assert.equal(postSettings(0.8, 2).grain, false);
});

test("inputs clamped", () => {
  assert.equal(postSettings(9, 0).grainIntensity, postSettings(1, 0).grainIntensity);
  assert.equal(postSettings(-1, 99).fxaa, false);
});
import { createPost } from "../src/engine/post.js";
test("post disabled by default (no pipeline, safe stub)", () => {
  const p = createPost({ scene: null, camera: null });
  assert.equal(p.enabled, false); assert.equal(p.pipeline, null);
  p.update(1, 0); p.dispose();
});

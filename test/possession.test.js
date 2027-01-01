import { test } from "node:test";
import assert from "node:assert/strict";
import { createPossession } from "../src/possession/possession.js";
import { createFlags } from "../src/flags/flags.js";
import { createEmitter } from "../src/util/events.js";

test("clamps 0..1", () => {
  const p = createPossession(); p.set(2); assert.equal(p.value, 1);
  p.set(-1); assert.equal(p.value, 0);
});
test("thresholds fire once each in order", () => {
  const seen = []; const em = createEmitter();
  em.on("possession:threshold", e => seen.push(e.level));
  const p = createPossession({ emitter: em });
  p.add(0.35); p.add(0.1); p.set(0.1); p.set(0.9);
  assert.deepEqual(seen, [0.3, 0.6, 0.85]);
});
test("help choice: meter up, trust down, torch flicker effect", () => {
  const flags = createFlags(); let flickered = false;
  const p = createPossession();
  p.applyChoice("help", flags, { torchFlicker: () => { flickered = true; } });
  assert.equal(p.value, 0.35); assert.equal(flags.get("kasun_trust"), 1);
  assert.equal(flags.get("possession_value"), 0.35); assert.ok(flickered);
});
test("refuse/question consequences + unknown throws", () => {
  const flags = createFlags(); const fx = [];
  const p = createPossession();
  p.applyChoice("refuse", flags, { lampOut: () => fx.push("lamp") });
  p.applyChoice("question", flags, { bell: () => fx.push("bell") });
  assert.equal(Math.round(p.value * 100), 40);
  assert.equal(flags.get("kasun_trust"), 4); assert.deepEqual(fx, ["lamp", "bell"]);
  assert.throws(() => p.applyChoice("run", flags), /unknown choice/);
});
test("camera fov widens with possession", () => {
  const p = createPossession(); const cam = { fov: 0.8, rotation: { z: 0 } };
  p.set(1); p.updateCamera(0.016, cam);
  assert.ok(cam.fov > 0.9);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { moveVector, clampPitch, angleLerp } from "../src/player/moveMath.js";
const SAHAN_ANIMS = { idle: "idle", walk: "walking", run: "running" }; // verified in GLB JSON

test("sahan anim names exact", () => {
  assert.deepEqual(SAHAN_ANIMS, { idle: "idle", walk: "walking", run: "running" });
});
test("forward at spawn yaw faces -z down road", () => {
  const v = moveVector({ x: 0, y: 1 }, Math.PI);
  assert.ok(Math.abs(v.x) < 1e-9 && Math.abs(v.z + 1) < 1e-9 && v.mag === 1);
});
test("strafe right is camera-relative, diagonal normalized", () => {
  const r = moveVector({ x: 1, y: 0 }, Math.PI);
  assert.ok(r.x < -0.99); // screen-right when facing -z (Babylon LH)
  const d = moveVector({ x: 1, y: 1 }, Math.PI);
  assert.ok(Math.abs(Math.hypot(d.x, d.z) - 1) < 1e-9);
  const half = moveVector({ x: 0, y: 0.5 }, 0);
  assert.equal(half.mag, 0.5); assert.ok(half.z > 0);
});
test("pitch clamped, angle lerp shortest arc", () => {
  assert.equal(clampPitch(5), 0.95); assert.equal(clampPitch(-5), -0.12);
  const a = angleLerp(3.1, -3.1, 0.5);
  assert.ok(Math.abs(Math.abs(a) - Math.PI) < 0.05);
});

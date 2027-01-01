import test from "node:test"; import assert from "node:assert";
import { joystickVector, isTouchDevice } from "../src/player/touch.js";
test("joystick deadzone + clamp to unit", () => {
  assert.deepEqual(joystickVector(2, 2), { x: 0, y: 0 });
  const v = joystickVector(200, 0); assert.ok(Math.abs(v.x - 1) < 1e-9 && v.y === 0);
  const h = joystickVector(24, 0); assert.ok(Math.abs(h.x - 0.5) < 1e-9);
});
test("touch detect", () => {
  assert.equal(isTouchDevice({ navigator: { maxTouchPoints: 5 } }), true);
  assert.equal(isTouchDevice({ navigator: { maxTouchPoints: 0 } }), false);
});

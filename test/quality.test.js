import test from "node:test"; import assert from "node:assert";
import { decideTier } from "../src/engine/quality.js";
test("tier drops when slow, rises when fast, hysteresis band holds", () => {
  assert.equal(decideTier(20, 0), 1);
  assert.equal(decideTier(20, 3), 3);
  assert.equal(decideTier(60, 2), 1);
  assert.equal(decideTier(60, 0), 0);
  assert.equal(decideTier(48, 1), 1);
  assert.equal(decideTier(25, 0, 30), 0); // mobile target 30: 25 ok-ish
  assert.equal(decideTier(15, 0, 30), 1);
});

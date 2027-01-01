import { test } from "node:test";
import assert from "node:assert/strict";
import { createDirector } from "../src/director/director.js";
import { createRng } from "../src/util/rng.js";

test("budget: max 1 scare per 45s", () => {
  const d = createDirector({ cooldownS: 45 });
  let n = 0; d.register("sting", () => n++);
  d.setTension(0.9);
  assert.equal(d.fire("sting"), true);
  d.setTension(0.9);
  assert.equal(d.fire("sting"), false);
  d.update(44, { darkness: 1, mohiniDist: 0 }); d.setTension(0.9);
  assert.equal(d.fire("sting"), false);
  d.update(1.1, { darkness: 1, mohiniDist: 0 }); d.setTension(0.9);
  assert.equal(d.fire("sting"), true);
  assert.equal(n, 2);
});
test("blocked and low tension gate scares", () => {
  const d = createDirector(); d.register("x", () => {});
  assert.equal(d.fire("x"), false); // tension 0
  d.setTension(0.9);
  assert.equal(d.fire("x", { blocked: true }), false);
  assert.equal(d.fire("x"), true);
});
test("tension rises near Mohini in dark, releases after scare", () => {
  const d = createDirector(); d.register("x", () => {});
  for (let i = 0; i < 40; i++) d.update(0.5, { darkness: 1, mohiniDist: 2, possession: 0.5 });
  assert.ok(d.tension > 0.7, `tension ${d.tension}`);
  const before = d.tension;
  assert.equal(d.fire("x"), true);
  assert.ok(d.tension < before);
});
test("seeded rng reproducible; unknown scare throws", () => {
  const a = createRng(42), b = createRng(42);
  assert.deepEqual([a.next(), a.next(), a.next()], [b.next(), b.next(), b.next()]);
  const d = createDirector();
  assert.throws(() => d.fire("nope"), /unknown scare/);
});
test("fireRandom uses seeded pick", () => {
  const run = () => { const d = createDirector({ seed: 7 }); const got = [];
    d.register("a", () => got.push("a")); d.register("b", () => got.push("b"));
    d.setTension(1); d.fireRandom(); return got; };
  assert.deepEqual(run(), run());
});

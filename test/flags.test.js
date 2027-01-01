import { test } from "node:test";
import assert from "node:assert/strict";
import { createFlags } from "../src/flags/flags.js";
import { createEmitter } from "../src/util/events.js";

test("set/get round trip each type", () => {
  const f = createFlags();
  f.set("a_bool", true); f.set("b_num", 3.5); f.set("c_str", "follow");
  assert.equal(f.get("a_bool"), true);
  assert.equal(f.get("b_num"), 3.5);
  assert.equal(f.get("c_str"), "follow");
  assert.equal(f.get("missing"), undefined);
  assert.deepEqual(f.keys(), ["a_bool", "b_num", "c_str"]);
});
test("type and key validation", () => {
  const f = createFlags();
  assert.throws(() => f.set("x", {}), TypeError);
  assert.throws(() => f.set("Bad Key", true), RangeError);
});
test("onChange only on real change; unsubscribe works", () => {
  const f = createFlags(); let n = 0;
  const off = f.onChange("k", () => n++);
  f.set("k", 1); f.set("k", 1); f.set("k", 2);
  assert.equal(n, 2);
  off(); f.set("k", 3); assert.equal(n, 2);
});
test("fromJSON emits only changed; toJSON is a copy", () => {
  const f = createFlags({ a: 1, b: 2 }); const seen = [];
  f.onChange("a", v => seen.push(["a", v]));
  f.onChange("b", v => seen.push(["b", v]));
  f.fromJSON({ a: 1, b: 9 });
  assert.deepEqual(seen, [["b", 9]]);
  const copy = f.toJSON(); copy.a = 99;
  assert.equal(f.get("a"), 1);
});
test("emitter unsubscribe during emit is safe", () => {
  const e = createEmitter(); let n = 0;
  const off = e.on("x", () => { n++; off(); });
  e.on("x", () => n++);
  e.emit("x"); e.emit("x");
  assert.equal(n, 3);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { createFlags } from "../src/flags/flags.js";
import { createBeatRunner, CancelledError } from "../src/chapters/chapter.js";
import { TRIGGERS, inBox } from "../src/config/world.js";

test("waitFlag immediate + later", async () => {
  const flags = createFlags({ a: true });
  const r = createBeatRunner({ flags, getPlayerPosition: () => [0, 1.65, 14] });
  await r.waitFlag("a");
  const p = r.waitFlag("b");
  flags.set("b", true);
  await p;
});
test("waitInBox current + movement; inBox math", async () => {
  assert.equal(inBox([0, 1, 14], TRIGGERS.busStop), true);
  assert.equal(inBox([0, 1, -10], TRIGGERS.roadEnd), true);
  let pos = [0, 1.65, 14];
  const r = createBeatRunner({ flags: createFlags(),
    getPlayerPosition: () => pos, pollMs: 5 });
  await r.waitInBox(TRIGGERS.busStop);
  const p = r.waitInBox(TRIGGERS.roadEnd);
  pos = [0, 1.65, -10];
  await p;
});
test("dispose rejects pending wait with CancelledError", async () => {
  const r = createBeatRunner({ flags: createFlags(),
    getPlayerPosition: () => [0, 1, 14] });
  const p = r.waitSeconds(60);
  const check = assert.rejects(p, CancelledError);
  r.dispose();
  await check;
});
test("waitTravelled resolves after distance", async () => {
  let pos = [0, 0, 0];
  const r = createBeatRunner({ flags: createFlags(), getPlayerPosition: () => pos, pollMs: 5 });
  const p = r.waitTravelled(40);
  pos = [0, 0, -25]; await new Promise(r2 => setTimeout(r2, 30));
  pos = [0, 0, -45]; await p;
});
test("waitUntil resolves on z threshold (chapter end guarantee)", async () => {
  let pos = [0, 0, -13];
  const r = createBeatRunner({ flags: createFlags(), getPlayerPosition: () => pos, pollMs: 5 });
  const p = r.waitUntil((q) => q[2] <= -34);
  pos = [0, 0, -35]; await p;
});

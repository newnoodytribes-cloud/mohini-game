import test from "node:test"; import assert from "node:assert";
import { createNavGrid } from "../src/world/navgrid.js";
import { decideKasunState, createKasunBrain } from "../src/npcs/kasunBrain.js";
test("A* routes around obstacle, endpoints near goal", () => {
  const g = createNavGrid({ minX: -5, maxX: 5, minZ: -5, maxZ: 5,
    obstacles: [{ min: [-1, -1], max: [1, 1] }] });
  const p = g.findPath([-4, 0], [4, 0]);
  assert.ok(p.length > 2);
  assert.ok(p.every(([x, z]) => !(x >= -1 && x <= 1 && z >= -1 && z <= 1)));
  assert.deepEqual(p[p.length - 1], [4, 0]);
});
test("blocked goal snaps to nearest walkable", () => {
  const g = createNavGrid({ obstacles: [{ min: [-1, -1], max: [1, 1] }] });
  assert.ok(g.findPath([5, 5], [0, 0]).length > 0);
});
test("brain states: wait near, follow far, flee threat, help down", () => {
  assert.equal(decideKasunState({ distToPlayer: 1, distToThreat: 99 }), "wait");
  assert.equal(decideKasunState({ distToPlayer: 9, distToThreat: 99 }), "follow");
  assert.equal(decideKasunState({ distToPlayer: 1, distToThreat: 1 }), "flee");
  assert.equal(decideKasunState({ distToPlayer: 6, distToThreat: 99, playerDown: true }), "help");
});
test("brain commands kasun toward player / away from threat", () => {
  const cmds = [];
  const kasun = { position: () => [0, 0, 0], command: (p, m) => cmds.push([p, m]), stop() {} };
  const brain = createKasunBrain({ kasun });
  assert.equal(brain.update({ playerPos: [8, 0] }), "follow");
  assert.equal(brain.update({ playerPos: [1, 0], threatPos: [1, 0] }), "flee");
  assert.ok(cmds.length >= 2);
});

import test from "node:test";
import assert from "node:assert/strict";
import { createNpc } from "../src/npcs/npc.js";
// Mock Babylon AnimationGroup semantics: start() no-op if started,
// pause() keeps started, play() restarts a paused group.
function group(name) {
  return { name, from: 0, to: 30, speedRatio: 1, weight: 0,
    _started: false, _paused: false,
    get isPlaying() { return this._started && !this._paused; },
    start() { if (this._started) return; this._started = true; this._paused = false; },
    pause() { if (this._started) this._paused = true; },
    play() { this._started = true; this._paused = false; },
    stop() { this._started = false; this._paused = false; },
    goToFrame() {}, setWeightForAllAnimatables(w) { this.weight = w; },
    dispose() {} };
}
function npc() {
  const groups = [group("idle"), group("walking"), group("running")];
  const root = { position: { y: 0 } };
  return { groups, npc: createNpc({ root, meshes: [], animationGroups: groups,
    anims: { idle: "idle", walk: "walking", run: "running" } }) };
}
test("idle (paused walk) -> walk resumes legs", () => {
  const { groups, npc: n } = npc();
  n.play("idle"); assert.equal(groups[1].isPlaying, false);
  n.play("walk"); assert.equal(groups[1].isPlaying, true);
  assert.equal(groups[1].weight, 1);
  n.setSpeed(1.7); assert.equal(groups[1].speedRatio, 1.7);
});
test("walk -> idle -> run resumes", () => {
  const { groups, npc: n } = npc();
  n.play("walk"); n.play("idle"); assert.equal(groups[1].isPlaying, false);
  n.play("run"); assert.equal(groups[2].isPlaying, true);
});
test("re-play same walk unpauses", () => {
  const { groups, npc: n } = npc();
  n.play("walk"); groups[1].pause();
  n.play("walk"); assert.equal(groups[1].isPlaying, true);
});

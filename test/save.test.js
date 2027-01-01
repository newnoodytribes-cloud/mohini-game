import test from "node:test"; import assert from "node:assert";
import { createFlags } from "../src/flags/flags.js";
import { createSave } from "../src/save/save.js";
const fake = () => { const m = new Map(); return {
  getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v),
  removeItem: k => m.delete(k) }; };
test("save/load round trip flags+position+chapter", () => {
  const flags = createFlags({ ch1_done: true, kasun_trust: 2 });
  const s = createSave({ storage: fake(), flags,
    getPosition: () => [1, 1.65, -9], getChapter: () => 1 });
  assert.equal(s.has(), false); assert.equal(s.save(), true);
  const d = s.load();
  assert.equal(d.version, 1); assert.equal(d.flags.kasun_trust, 2);
  assert.deepEqual(d.position, [1, 1.65, -9]);
});
test("apply restores flags; corrupt/wrong version ignored; clear works", () => {
  const storage = fake(); const flags = createFlags();
  const s = createSave({ storage, flags, getPosition: () => [0,0,0], getChapter: () => 1 });
  storage.setItem("the-last-drum-save", "{broken");
  assert.equal(s.load(), null);
  storage.setItem("the-last-drum-save", JSON.stringify({ version: 99, flags: {}, position: [0,0,0] }));
  assert.equal(s.load(), null);
  flags.set("ch1_mohini_choice", "help"); s.save();
  const flags2 = createFlags();
  const s2 = createSave({ storage, flags: flags2, getPosition: () => [0,0,0], getChapter: () => 1 });
  s2.apply(); assert.equal(flags2.get("ch1_mohini_choice"), "help");
  s2.clear(); assert.equal(s2.has(), false);
});
test("autosave debounces flag changes", async () => {
  const flags = createFlags();
  const s = createSave({ storage: fake(), flags, debounceMs: 10,
    getPosition: () => [0,0,0], getChapter: () => 1 });
  s.startAutosave(); flags.set("ch1_done", true);
  assert.equal(s.has(), false);
  await new Promise(r => setTimeout(r, 30));
  assert.equal(s.load().flags.ch1_done, true); s.dispose();
});

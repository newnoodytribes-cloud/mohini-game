import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createFlags } from "../src/flags/flags.js";
import { createEmitter } from "../src/util/events.js";
import { createDialogue } from "../src/dialogue/dialogue.js";

const lines = JSON.parse(readFileSync(new URL("../data/dialogue.json", import.meta.url)));
function setup(voiceSeconds = 0.01) {
  const flags = createFlags(), emitter = createEmitter(), shown = [];
  emitter.on("subtitle:show", e => shown.push(e));
  const fast = Object.fromEntries(Object.entries(lines).map(([k, v]) =>
    [k, { ...v, minDuration: 0.01 }]));
  const dlg = createDialogue({ flags, emitter, lines: fast,
    voice: async () => voiceSeconds });
  return { flags, dlg, shown };
}
test("dialogue.json has si+en for every line", () => {
  for (const [id, l] of Object.entries(lines)) {
    assert.ok(l.lang.si && l.lang.en, id);
    assert.ok(/[\u0D80-\u0DFF]/.test(l.lang.si), id + " sinhala script");
  }
});
test("playLine shows Sinhala, applies setFlags", async () => {
  const { flags, dlg, shown } = setup();
  await dlg.playLine("ch1_road_01");
  assert.equal(shown[0].speaker, "kasun");
  assert.ok(/[\u0D80-\u0DFF]/.test(shown[0].text));
  assert.equal(flags.get("ch1_heard_cry"), true);
});
test("queue: second line waits for first; lang switch; unknown resolves", async () => {
  const { dlg, shown } = setup();
  dlg.setLang("en");
  const order = [];
  const p1 = dlg.playLine("ch1_bus_01").then(() => order.push(1));
  const p2 = dlg.playLine("ch1_bus_02").then(() => order.push(2));
  await Promise.all([p1, p2]);
  assert.deepEqual(order, [1, 2]);
  assert.match(shown[0].text, /last bus/);
  await dlg.playLine("nope_missing");
});

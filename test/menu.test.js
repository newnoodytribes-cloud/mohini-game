import { test } from "node:test";
import assert from "node:assert/strict";
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from "../src/ui/menu.js";

const fake = () => { const m = new Map(); return {
  getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test("settings default, roundtrip, clamp, corrupt", () => {
  const s = fake();
  assert.deepEqual(loadSettings(s), DEFAULT_SETTINGS);
  saveSettings(s, { lang: "en", volume: 0.4, subtitles: false });
  assert.deepEqual(loadSettings(s), { lang: "en", volume: 0.4, subtitles: false });
  saveSettings(s, { lang: "xx", volume: 7, subtitles: true });
  assert.deepEqual(loadSettings(s), { lang: "si", volume: 1, subtitles: true });
  s.setItem("the-last-drum-settings", "{broken");
  assert.deepEqual(loadSettings(s), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(null), DEFAULT_SETTINGS);
});

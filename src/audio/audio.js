import { createBank } from "./bank.js";
/** Raw Web Audio engine: buses master/sfx/amb/music/voice/scare.
 * Context is created ONLY inside unlock() (user gesture) — iOS rule. */
export const BUS_NAMES = ["sfx", "amb", "music", "voice", "scare"];
const BUS_LEVEL = { sfx: 0.9, amb: 0.5, music: 0.55, voice: 1, scare: 0.9 };
/** Create engine. Nothing audible until unlock() resolves. */
export function createAudio() {
  let ctx = null, master = null, masterVolume = 0.9;
  const buses = {};
  const bank = createBank(() => ctx);
  const active = new Set();
  /** Create context+buses and resume. Call from a user gesture. */
  async function unlock() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = masterVolume;
      master.connect(ctx.destination);
      for (const name of BUS_NAMES) {
        const g = ctx.createGain(); g.gain.value = BUS_LEVEL[name];
        g.connect(master); buses[name] = g;
      }
    }
    if (ctx.state === "suspended") await ctx.resume();
    return ctx;
  }
  /** Attach one-shot gesture listeners that unlock; returns detach fn. */
  function unlockOnGesture(target = window, onUnlock = null) {
    const handler = () => { unlock().then(() => onUnlock?.()).catch(e => console.error(e)); detach(); };
    const detach = () => { for (const ev of ["pointerdown", "keydown", "touchend"]) target.removeEventListener(ev, handler); };
    for (const ev of ["pointerdown", "keydown", "touchend"]) target.addEventListener(ev, handler);
    return detach;
  }
  /** Play manifest key on a bus. Resolves {source,gain,stop,duration} or null pre-unlock/unknown. */
  async function play(key, { bus = "sfx", loop = false, volume = 1, rate = 1 } = {}) {
    if (!ctx || !bank.has(key)) return null;
    const buffer = await bank.load(key);
    const source = ctx.createBufferSource();
    source.buffer = buffer; source.loop = loop; source.playbackRate.value = rate;
    const gain = ctx.createGain(); gain.gain.value = volume;
    source.connect(gain); gain.connect(buses[bus] ?? buses.sfx);
    const handle = { source, gain, duration: buffer.duration,
      stop() { try { source.stop(); } catch { /* already stopped */ } } };
    active.add(handle);
    source.onended = () => { active.delete(handle); source.disconnect(); gain.disconnect(); };
    source.start();
    return handle;
  }
  /** Set bus level 0..1 with short ramp (no clicks). */
  function setBusVolume(name, value, rampS = 0.15) {
    if (!ctx || !buses[name]) return;
    buses[name].gain.linearRampToValueAtTime(Math.max(0, Math.min(1, value)), ctx.currentTime + rampS);
  }
  /** Duck a bus by factor for holdS then restore (dialogue over ambience). */
  function duck(name, factor = 0.35, holdS = 2.5) {
    if (!ctx || !buses[name]) return;
    const base = BUS_LEVEL[name], now = ctx.currentTime;
    const g = buses[name].gain;
    g.cancelScheduledValues(now);
    g.linearRampToValueAtTime(base * factor, now + 0.12);
    g.linearRampToValueAtTime(base * factor, now + holdS);
    g.linearRampToValueAtTime(base, now + holdS + 0.4);
  }
  function setMasterVolume(value) {
    masterVolume = Math.max(0, Math.min(1, value));
    if (ctx && master) master.gain.linearRampToValueAtTime(masterVolume, ctx.currentTime + 0.1);
  }
  return {
    unlock, unlockOnGesture, play, setBusVolume, setMasterVolume, duck, bank,
    /** Live context or null before unlock. */ get ctx() { return ctx; },
    /** Bus gain nodes (spatial.js connects here). */ get buses() { return buses; },
    /** True after unlock. */ get ready() { return !!ctx; },
    /** Stop everything and close the context. */
    dispose() { for (const h of [...active]) h.stop(); bank.dispose(); ctx?.close(); ctx = null; },
  };
}

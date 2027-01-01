/** Looping ambience bed with crossfade + voice ducking via emitter. */
export function createAmbience(audio, emitter = null) {
  let current = null, currentKey = null;
  const unsubs = [];
  if (emitter) {
    unsubs.push(emitter.on("subtitle:show", () => { audio.duck("amb", 0.35, 3); audio.duck("music", 0.4, 3); }));
  }
  return {
    /** Start (or crossfade to) a looping bed key, e.g. amb_night/drone. */
    async start(key, volume = 0.8) {
      if (key === currentKey) return current;
      const next = await audio.play(key, { bus: "amb", loop: true, volume: 0 });
      if (!next) return null;
      const now = audio.ctx.currentTime;
      next.gain.gain.linearRampToValueAtTime(volume, now + 2);
      if (current) {
        const old = current;
        old.gain.gain.linearRampToValueAtTime(0, now + 2);
        setTimeout(() => old.stop(), 2200);
      }
      current = next; currentKey = key;
      return current;
    },
    /** Fade out and stop the bed. */
    stop() {
      if (!current) return;
      const old = current; current = null; currentKey = null;
      old.gain.gain.linearRampToValueAtTime(0, audio.ctx.currentTime + 1);
      setTimeout(() => old.stop(), 1200);
    },
    /** Current bed key or null. */ get key() { return currentKey; },
    /** Unsubscribe + stop. */
    dispose() { for (const u of unsubs) u(); this.stop(); },
  };
}

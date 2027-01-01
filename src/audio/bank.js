/** Lazy decode bank: manifest key -> url, cached AudioBuffers. */
export const AUDIO_MANIFEST = {
  bell: "audio/copper-bell.mp3",
  door_creak: "audio/ghost-wooden-door-creak.mp3",
  sting: "audio/ghost-horror-sting.mp3",
  footsteps_wet: "audio/bodilima-wet-footsteps.mp3",
  baby_cry: "audio/mohini-baby-cry-echoing.mp3",
  amb_night: "audio/negombo-sri-lanka-night-rain-crickets.mp3",
  drone: "audio/horror-pulsating-drone-loop.mp3",
  intro: "audio/intro.mp3",
};
/** Create bank bound to a context getter (ctx exists only after unlock). */
export function createBank(getCtx, manifest = AUDIO_MANIFEST) {
  const cache = new Map();
  return {
    /** True if key is in the manifest. */
    has(key) { return key in manifest; },
    /** Manifest keys. */
    keys() { return Object.keys(manifest); },
    /** Fetch+decode once; concurrent calls share the promise. */
    load(key) {
      if (!(key in manifest)) return Promise.reject(new Error(`bank: unknown key ${key}`));
      if (!cache.has(key)) {
        cache.set(key, fetch(manifest[key])
          .then(r => { if (!r.ok) throw new Error(`bank: ${key} HTTP ${r.status}`); return r.arrayBuffer(); })
          .then(buf => getCtx().decodeAudioData(buf)));
      }
      return cache.get(key);
    },
    /** Drop cached buffers. */
    dispose() { cache.clear(); },
  };
}

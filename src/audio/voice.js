/** Voice playback: real file if in manifest, else stub fallback duration.
 * Voice lines (voice_*.mp3) are not generated yet — stub keeps dialogue
 * timing honest until ElevenLabs lines land in the manifest. */
export function playVoice(key, stubSeconds = 0.1) {
  void key;
  return new Promise(resolve => setTimeout(() => resolve(stubSeconds), 0));
}
/** Bind to audio engine: plays manifest voice keys on voice bus. */
export function createVoicePlayer(audio) {
  return async function playVoiceReal(key) {
    if (audio.ready && audio.bank.has(key)) {
      const handle = await audio.play(key, { bus: "voice" });
      if (handle) return handle.duration;
    }
    return playVoice(key);
  };
}

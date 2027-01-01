/** Dialogue player: lines are data, queued, subtitle events via emitter. */
export function createDialogue({ flags, emitter, lines, voice, lang = "si" }) {
  let currentLang = lang;
  let queue = Promise.resolve();
  let disposed = false;
  const wait = s => new Promise(r => setTimeout(r, s * 1000));
  async function playNow(id) {
    const line = lines[id];
    if (!line) { console.warn("dialogue: unknown line", id); return; }
    const text = (line.lang[currentLang] || line.lang.en || "").normalize("NFC");
    emitter.emit("subtitle:show", { id, speaker: line.speaker, text, lang: currentLang });
    const duration = await voice(line.audio);
    await wait(Math.max(line.minDuration || 0, duration || 0));
    emitter.emit("subtitle:hide", { id });
    if (line.setFlags) for (const [k, v] of Object.entries(line.setFlags)) flags.set(k, v);
  }
  return {
    /** Queue a line; resolves when it finishes. */
    playLine(id) {
      if (disposed) return Promise.resolve();
      queue = queue.then(() => playNow(id));
      return queue;
    },
    /** Set language 'si'|'en'. */ setLang(code) { currentLang = code; },
    /** Current language. */ getLang() { return currentLang; },
    /** Stop accepting lines. */ dispose() { disposed = true; },
  };
}

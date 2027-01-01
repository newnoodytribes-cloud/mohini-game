/** Versioned localStorage save: flags + player position + chapter. */
export const SAVE_KEY = "the-last-drum-save";
export const SAVE_VERSION = 1;
/** storage = localStorage-like {getItem,setItem,removeItem}. */
export function createSave({ storage, flags, getPosition, getChapter,
  key = SAVE_KEY, debounceMs = 800 }) {
  let timer = null, unsub = null;
  const snapshot = () => ({ version: SAVE_VERSION, savedAt: Date.now(),
    flags: flags.toJSON(), position: getPosition(), chapter: getChapter() });
  function save() {
    try { storage.setItem(key, JSON.stringify(snapshot())); return true; }
    catch { return false; } // quota/private mode: game continues unsaved
  }
  function load() {
    try {
      const raw = storage.getItem(key); if (!raw) return null;
      const data = JSON.parse(raw);
      if (data.version !== SAVE_VERSION || typeof data.flags !== "object" ||
        !Array.isArray(data.position) || data.position.length !== 3) return null;
      return data;
    } catch { return null; }
  }
  return {
    save, load,
    has: () => load() !== null,
    clear() { try { storage.removeItem(key); } catch { /* ignore */ } },
    /** Apply loaded save to flags; returns data or null. */
    apply() { const d = load(); if (d) flags.fromJSON(d.flags); return d; },
    /** Debounced autosave on any flag change. */
    startAutosave() {
      if (unsub || !flags.onAny) return;
      unsub = flags.onAny(() => { clearTimeout(timer);
        timer = setTimeout(save, debounceMs); });
    },
    dispose() { clearTimeout(timer); unsub?.(); unsub = null; },
  };
}

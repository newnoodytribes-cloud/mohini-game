/** Title menu + pause overlay + persisted settings (lang/volume/subtitles). */
export const SETTINGS_KEY = "the-last-drum-settings";
export const DEFAULT_SETTINGS = { lang: "si", volume: 0.9, subtitles: true };
/** Load settings from storage-like {getItem,setItem}; corrupt -> defaults. Pure-ish. */
export function loadSettings(storage) {
  try {
    const raw = storage?.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const s = JSON.parse(raw);
    return {
      lang: s.lang === "en" ? "en" : "si",
      volume: Math.max(0, Math.min(1, Number(s.volume ?? 0.9) || 0)),
      subtitles: s.subtitles !== false,
    };
  } catch { return { ...DEFAULT_SETTINGS }; }
}
/** Persist settings; quota errors swallowed. */
export function saveSettings(storage, settings) {
  try { storage?.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* ignore */ }
}
const LABELS = {
  si: { sub: "අවසාන බෙරය · 12:21 AM", cont: "ඉදිරියට යන්න", fresh: "අලුත් ක්‍රීඩාව",
    lang: "English", vol: "ශබ්දය", subs: "උපසිරැසි", paused: "නැවතුණා", resume: "ආපසු යන්න",
    hint: "Click = බලන්න · WASD = යන්න · Shift = දුවන්න · F = පන්දම · Esc = නවත්වන්න" },
  en: { sub: "THE LAST DRUM · 12:21 AM", cont: "Continue", fresh: "New Game",
    lang: "සිංහල", vol: "Volume", subs: "Subtitles", paused: "Paused", resume: "Resume",
    hint: "Click to look · WASD move · Shift run · F torch · Esc pause" },
};
/** Menu overlay. onStart(mode:'continue'|'new'), onSettings(settings),
 * onPauseChange(paused). ESC / pause button toggles pause after start. */
export function createMenu(container, { hasSave = false, settings, onStart, onSettings, onPauseChange, onReturnToMenu }) {
  const style = document.createElement("style");
  style.textContent = `.tld-menu{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;
    align-items:center;justify-content:center;gap:14px;background:radial-gradient(ellipse at 50% 60%,rgba(10,16,28,.26),rgba(3,5,10,.88) 78%);
    color:#e8e0cf;font-family:Georgia,"Noto Sans Sinhala",serif;text-align:center;padding:20px}
    .tld-menu h1{margin:0;font-size:clamp(30px,7vw,58px);letter-spacing:.28em;font-weight:400;color:#f2ead8;text-shadow:0 0 24px rgba(168,217,229,.35)}
    .tld-menu .sub{letter-spacing:.3em;font-size:13px;color:#c9a86a}
    .tld-menu button{pointer-events:auto;min-width:min(320px,82vw);padding:13px 20px;font-size:17px;cursor:pointer;
    color:#f2ead8;background:rgba(8,12,20,.85);border:1px solid #8a6d3b;border-radius:8px;font-family:inherit}
    .tld-menu button:hover:not(:disabled),.tld-menu button:focus{background:rgba(60,40,14,.92)}
    .tld-menu button:disabled{opacity:.35;cursor:default}
    .tld-menu .row{display:flex;gap:18px;align-items:center;font-size:15px;flex-wrap:wrap;justify-content:center}
    .tld-menu .hint{font-size:13px;opacity:.65}
    .tld-pausebtn{position:fixed;top:12px;right:12px;z-index:35;width:42px;height:42px;border-radius:8px;
    background:rgba(8,12,20,.7);color:#e8e0cf;border:1px solid #8a6d3b;font-size:17px;cursor:pointer;display:none}`;
  document.head.appendChild(style);
  const root = document.createElement("div"); root.className = "tld-menu";
  const pauseBtn = document.createElement("button");
  pauseBtn.className = "tld-pausebtn"; pauseBtn.textContent = "❚❚";
  pauseBtn.setAttribute("aria-label", "Pause");
  container.append(root, pauseBtn);
  let started = false, paused = false;
  const el = (tag, text, cls) => { const n = document.createElement(tag);
    if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  function render() {
    const L = LABELS[settings.lang];
    root.replaceChildren();
    root.append(el("h1", paused ? L.paused : "THE LAST DRUM"), el("div", L.sub, "sub"));
    if (paused) {
      const resume = el("button", L.resume);
      resume.addEventListener("click", () => setPaused(false));
      root.append(resume);
    } else {
      const cont = el("button", L.cont); cont.disabled = !hasSave;
      cont.addEventListener("click", () => start("continue"));
      const fresh = el("button", L.fresh);
      fresh.addEventListener("click", () => start("new"));
      root.append(cont, fresh);
    }
    const row = el("div", null, "row");
    const langBtn = el("button", L.lang); langBtn.style.minWidth = "auto";
    langBtn.addEventListener("click", () => {
      settings.lang = settings.lang === "si" ? "en" : "si";
      onSettings?.(settings); render();
    });
    const volWrap = el("label", `${L.vol} `);
    const vol = document.createElement("input");
    vol.type = "range"; vol.min = "0"; vol.max = "1"; vol.step = "0.05";
    vol.value = String(settings.volume);
    vol.addEventListener("input", () => { settings.volume = Number(vol.value); onSettings?.(settings); });
    volWrap.append(vol);
    const subWrap = el("label", `${L.subs} `);
    const subs = document.createElement("input");
    subs.type = "checkbox"; subs.checked = settings.subtitles;
    subs.addEventListener("change", () => { settings.subtitles = subs.checked; onSettings?.(settings); });
    subWrap.append(subs);
    row.append(langBtn, volWrap, subWrap);
    root.append(row, el("div", L.hint, "hint"));
    root.querySelector("button:not(:disabled)")?.focus();
  }
  function start(mode) {
    started = true; root.style.display = "none"; pauseBtn.style.display = "block";
    onStart?.(mode);
  }
  function setPaused(value) {
    if (!started || paused === value) return;
    paused = value;
    root.style.display = paused ? "flex" : "none";
    if (paused) { document.exitPointerLock?.(); render(); }
    onPauseChange?.(paused);
  }
  const onKey = e => { if (e.code === "Escape" && started) setPaused(!paused); };
  addEventListener("keydown", onKey);
  pauseBtn.addEventListener("click", () => setPaused(!paused));
  render();
  return {
    get started() { return started; }, get paused() { return paused; },
    setPaused,
    /** Back to title menu (chapter end). Refreshes Continue availability. */
    returnToMenu(saveExists) {
      if (typeof saveExists === "boolean") hasSave = saveExists;
      started = false; paused = false;
      document.exitPointerLock?.();
      pauseBtn.style.display = "none"; root.style.display = "flex";
      onPauseChange?.(false); onReturnToMenu?.(); render();
    },
    /** Remove menu + listeners. */
    dispose() { removeEventListener("keydown", onKey); root.remove(); pauseBtn.remove(); style.remove(); },
  };
}

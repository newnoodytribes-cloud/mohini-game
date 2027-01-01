/** HTML subtitle overlay. Sinhala shaping by browser; font stack prefers
 * bundled Noto Sans Sinhala if present in public/fonts, else system fonts
 * (most Android/Windows ship a Sinhala font). No innerHTML with line text. */
export function createSubtitles(container, emitter) {
  const style = document.createElement("style");
  style.textContent = `
    @font-face{font-family:"Noto Sans Sinhala";src:url("fonts/NotoSansSinhala-Regular.woff2") format("woff2");font-display:swap}
    .tld-sub{position:fixed;left:0;right:0;bottom:7%;text-align:center;pointer-events:none;
      opacity:0;transition:opacity .25s;font-family:"Noto Sans Sinhala","Iskoola Pota",system-ui,sans-serif;z-index:20}
    .tld-sub .who{display:block;font-size:12px;letter-spacing:.25em;text-transform:uppercase;color:#c9a86a}
    .tld-sub .line{display:inline-block;max-width:86%;font-size:clamp(17px,2.6vw,24px);line-height:1.55;
      color:#f2ead8;text-shadow:0 2px 10px #000,0 0 2px #000}`;
  document.head.appendChild(style);
  const root = document.createElement("div");
  root.className = "tld-sub"; root.setAttribute("aria-live", "polite");
  const who = document.createElement("span"); who.className = "who";
  const line = document.createElement("span"); line.className = "line";
  root.append(who, line); container.appendChild(root);
  let enabled = true;
  const offShow = emitter.on("subtitle:show", ({ speaker, text, lang }) => {
    if (!enabled) return;
    who.textContent = speaker; line.textContent = text;
    line.lang = lang || "si"; root.style.opacity = "1";
  });
  const offHide = emitter.on("subtitle:hide", () => { root.style.opacity = "0"; });
  return { /** Toggle subtitles on/off (settings). */
    setEnabled(v) { enabled = !!v; if (!enabled) root.style.opacity = "0"; },
    /** Remove overlay + listeners. */
    dispose() { offShow(); offHide(); root.remove(); style.remove(); } };
}

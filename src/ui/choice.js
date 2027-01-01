/** Choice prompt UI: buttons (touch/mouse) + number keys.
 * options = [{id, label}] labels already localized by caller. */
export function createChoice(container) {
  const style = document.createElement("style");
  style.textContent = `.tld-choice{position:fixed;left:0;right:0;bottom:0;pointer-events:auto;
    display:none;flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:flex-end;
    gap:10px;z-index:90;padding:64px 14px 18px;
    background:linear-gradient(to bottom,rgba(3,5,10,0),rgba(3,5,10,.88) 55%);
    font-family:"Noto Sans Sinhala","Iskoola Pota",system-ui,sans-serif}
    .tld-choice button{pointer-events:auto;min-width:min(300px,84vw);padding:12px 16px;
    font-size:16px;color:#f2ead8;background:rgba(8,12,20,.88);border:1px solid #8a6d3b;
    border-radius:8px;cursor:pointer;text-align:left}
    .tld-choice button:hover,.tld-choice button:focus{background:rgba(60,40,14,.92)}`;
  document.head.appendChild(style);
  const root = document.createElement("div");
  root.className = "tld-choice"; root.setAttribute("role", "menu");
  container.appendChild(root);
  let cleanup = null;
  return {
    /** Show options; resolves chosen id. */
    ask(options) {
      return new Promise(resolve => {
        root.replaceChildren();
        const done = id => { cleanup?.(); cleanup = null;
          root.style.display = "none"; resolve(id); };
        options.forEach((opt, i) => {
          const b = document.createElement("button");
          b.textContent = `${i + 1}. ${opt.label}`;
          b.addEventListener("click", e => { e.stopPropagation(); done(opt.id); });
          b.addEventListener("touchend", e => { e.preventDefault(); e.stopPropagation(); done(opt.id); }, { passive: false });
          root.appendChild(b);
        });
        const kd = e => { const n = Number(e.key);
          if (n >= 1 && n <= options.length) done(options[n - 1].id); };
        addEventListener("keydown", kd);
        cleanup = () => removeEventListener("keydown", kd);
        document.exitPointerLock?.(); root.style.display = "flex";
        root.querySelector("button")?.focus();
      });
    },
    /** Remove UI. */
    dispose() { cleanup?.(); root.remove(); style.remove(); },
  };
}

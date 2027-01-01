/** Mobile touch: left virtual joystick, right-half look drag, buttons. */
/** Clamp joystick offset to unit vector. Pure. */
export function joystickVector(dx, dy, radius = 48) {
  const d = Math.hypot(dx, dy);
  if (d < 6) return { x: 0, y: 0 };
  const s = Math.min(1, d / radius) / d;
  return { x: dx * s, y: dy * s };
}
/** Touch-capable device? */
export function isTouchDevice(win = globalThis) {
  return "ontouchstart" in win || (win.navigator?.maxTouchPoints ?? 0) > 0;
}
const css = (el, s) => Object.assign(el.style, s);
/** Create controls; only builds DOM if touch device (force to override). */
export function createTouchControls(container, { onLook, onInteract, onTorch, force = false } = {}) {
  const move = { x: 0, y: 0 };
  if (!force && !isTouchDevice()) return { move, enabled: false, dispose() {} };
  const root = document.createElement("div");
  css(root, { position: "fixed", inset: "0", zIndex: "20", touchAction: "none",
    pointerEvents: "none", fontFamily: "system-ui" });
  const base = document.createElement("div"), knob = document.createElement("div");
  css(base, { position: "absolute", left: "24px", bottom: "28px", width: "120px",
    height: "120px", borderRadius: "50%", border: "2px solid rgba(255,255,255,.35)",
    background: "rgba(0,0,0,.25)", pointerEvents: "auto" });
  css(knob, { position: "absolute", left: "36px", top: "36px", width: "48px",
    height: "48px", borderRadius: "50%", background: "rgba(255,255,255,.45)" });
  base.appendChild(knob); root.appendChild(base);
  const look = document.createElement("div");
  css(look, { position: "absolute", right: "0", top: "0", width: "55%",
    height: "100%", pointerEvents: "auto" });
  root.appendChild(look);
  const mkBtn = (label, bottom, fn) => {
    const b = document.createElement("button"); b.textContent = label;
    css(b, { position: "absolute", right: "24px", bottom, width: "64px", height: "64px",
      borderRadius: "50%", border: "2px solid rgba(255,255,255,.4)",
      background: "rgba(0,0,0,.35)", color: "#fff", fontSize: "22px", pointerEvents: "auto" });
    b.addEventListener("touchstart", e => { e.preventDefault(); fn?.(); }, { passive: false });
    root.appendChild(b); return b;
  };
  mkBtn("E", "110px", onInteract); mkBtn("🔦", "28px", onTorch);
  container.appendChild(root);
  let joyId = null, lookId = null, lx = 0, ly = 0;
  const onStart = e => { for (const t of e.changedTouches) {
    if (t.target === base || t.target === knob) joyId = t.identifier;
    else if (t.target === look) { lookId = t.identifier; lx = t.clientX; ly = t.clientY; } } };
  const onMove = e => { e.preventDefault(); for (const t of e.changedTouches) {
    if (t.identifier === joyId) { const r = base.getBoundingClientRect();
      const v = joystickVector(t.clientX - (r.left + 60), t.clientY - (r.top + 60));
      move.x = v.x; move.y = v.y;
      knob.style.transform = `translate(${v.x * 36}px,${v.y * 36}px)`; }
    else if (t.identifier === lookId) { onLook?.(t.clientX - lx, t.clientY - ly);
      lx = t.clientX; ly = t.clientY; } } };
  const onEnd = e => { for (const t of e.changedTouches) {
    if (t.identifier === joyId) { joyId = null; move.x = 0; move.y = 0;
      knob.style.transform = ""; }
    if (t.identifier === lookId) lookId = null; } };
  root.addEventListener("touchstart", onStart, { passive: true });
  root.addEventListener("touchmove", onMove, { passive: false });
  root.addEventListener("touchend", onEnd); root.addEventListener("touchcancel", onEnd);
  return { move, enabled: true,
    dispose() { root.remove(); } };
}

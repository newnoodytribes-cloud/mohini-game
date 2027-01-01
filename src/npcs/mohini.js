import { PointLight, Vector3, Color3 } from "@babylonjs/core";
import { loadNpcModel } from "../engine/sceneLoader.js";
import { createNpc } from "./npc.js";
/** Exact GLB names verified in mohini-ghost-rigged.glb. */
export const MOHINI_ANIMS = { idle: "idle", walk: "walking" };
/** Mohini, two forms:
 *  - normal (default reveal): beautiful woman, white osariya, holding baby
 *    (static TRELLIS GLB, gentle sway/bob, warm lamp light) — first encounter.
 *  - ghost (revealGhost): rigged scary form, possession/scare beats only. */
export async function createMohini(scene, shadows) {
  const normalModel = await loadNpcModel(scene, shadows, "mohini-normal.glb", 1.65);
  const normal = { root: normalModel.root, meshes: normalModel.meshes };
  normal.root.setEnabled(false);
  // Warm lamp light that follows her (5th and final light in scene).
  const warm = new PointLight("mohiniWarm", new Vector3(0, 2, -16), scene);
  warm.diffuse = new Color3(1, 0.72, 0.42); warm.intensity = 0; warm.range = 9;
  let ghost = null, ghostLoading = null;
  let form = "normal", alpha = 0, targetAlpha = 0, target = null, resolveWalk = null, t = 0, mood = "gentle", cryShake = 0;
  const active = () => (form === "ghost" && ghost ? ghost : normal);
  function applyAlpha() { for (const m of active().meshes) m.visibility = alpha; }
  async function ensureGhost() {
    if (ghost) return ghost;
    if (!ghostLoading) ghostLoading = loadNpcModel(scene, shadows, "mohini-ghost-rigged.glb", 1.65)
      .then(model => { ghost = createNpc({ ...model, anims: MOHINI_ANIMS });
        ghost.root.setEnabled(false); return ghost; });
    return ghostLoading;
  }
  function place(x, z, ry) {
    const a = active();
    a.root.position.x = x; a.root.position.z = z;
    a.root.rotationQuaternion=null; a.root.rotation.y = ry; // GLB front +z (verified screenshot)
    a.root.setEnabled(true); alpha = 0; targetAlpha = 1; applyAlpha();
  }
  return {
    get npc() { return active(); },
    get form() { return form; },
    /** First encounter: normal woman in white osariya holding baby. */
    reveal(x, z, ry = 0) {
      form = "normal"; if (ghost) ghost.root.setEnabled(false);
      place(x, z, ry);
    },
    /** Scary ghost form — possession/scare beats only. */
    async revealGhost(x, z, ry = 0) {
      await ensureGhost();
      form = "ghost"; normal.root.setEnabled(false);
      place(x, z, ry); ghost.play("idle", { blend: 0.01 });
    },
    /** Slow approach to [x,z] (0.8 m/s), then idle/sway. */
    walkTo(point) { target = point;
      if (form === "ghost" && ghost) ghost.play("walk", { speed: 0.6 });
      return new Promise(r => { resolveWalk = r; }); },
    /** Mood: gentle | angry (red light, fast sway, baby shake). */
    setMood(m) { mood = m; cryShake = m === "angry" ? 1 : 0.35; },
    /** Baby cry shake 0..1. */ setCry(v) { cryShake = v; },
    /** Brief ghost flicker at current spot, then back to normal. */
    async flickerGhost(ms = 900) {
      const [x, , z] = this.position(); const ry = active().root.rotation.y;
      await this.revealGhost(x, z, ry); alpha = 1; applyAlpha();
      await new Promise(r => setTimeout(r, ms));
      form = "normal"; if (ghost) ghost.root.setEnabled(false);
      place(x, z, ry); alpha = 1; applyAlpha();
    },
    /** Fade out and disable. */
    vanish() { targetAlpha = 0; },
    /** Position [x,y,z]. */
    position() { const p = active().root.position; return [p.x, p.y, p.z]; },
    /** Fade + sway/glide update. */
    update(dt) {
      t += dt;
      if (form === "ghost" && ghost) ghost.update(dt);
      const a = active();
      if (alpha !== targetAlpha) {
        alpha = Math.max(0, Math.min(1,
          alpha + Math.sign(targetAlpha - alpha) * dt / 2.5));
        applyAlpha();
        if (alpha === 0 && targetAlpha === 0) a.root.setEnabled(false);
      }
      // Warm light follows normal form only, ramps with fade.
      const p = a.root.position;
      warm.position.set(p.x, 2.0, p.z + 0.6);
      warm.diffuse = mood === "angry" ? new Color3(1, 0.25, 0.15) : new Color3(1, 0.72, 0.42);
      warm.intensity = form === "normal" ? (mood === "angry" ? 10 : 7) * alpha : 0;
      if (form === "normal" && a.root.isEnabled()) {
        // Gentle sway, as if rocking the baby.
        const sp = mood === "angry" ? 2.6 : 1.1;
        a.root.rotation.z = Math.sin(t * sp) * 0.022 + Math.sin(t * 31) * 0.012 * cryShake;
        a.root.rotation.x = Math.sin(t * sp * 0.5) * 0.012 + Math.sin(t * 27) * 0.008 * cryShake;
      }
      if (!target) return;
      const dx = target[0] - p.x, dz = target[1] - p.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.4) { target = null;
        if (form === "ghost" && ghost) ghost.play("idle");
        if (resolveWalk) { resolveWalk(); resolveWalk = null; } return; }
      const step = Math.min(dist, 0.8 * dt);
      p.x += dx / dist * step; p.z += dz / dist * step;
      a.root.rotationQuaternion=null; a.root.rotation.y = Math.atan2(dx, dz);
    },
    /** Dispose. */
    dispose() { warm.dispose(); ghost?.dispose();
      for (const m of normal.meshes) m.dispose(); },
  };
}

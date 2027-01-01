import { loadNpcModel } from "../engine/sceneLoader.js";
import { createNpc } from "./npc.js";
/** Exact GLB names verified in mohini-ghost-rigged.glb. */
export const MOHINI_ANIMS = { idle: "idle", walk: "walking" };
/** Mohini ghost: hidden, fade reveal, slow walk, idle sway clip. */
export async function createMohini(scene, shadows) {
  const model = await loadNpcModel(scene, shadows, "mohini-ghost-rigged.glb", 1.65);
  const npc = createNpc({ ...model, anims: MOHINI_ANIMS });
  npc.root.setEnabled(false);
  let alpha = 0, targetAlpha = 0, target = null, resolveWalk = null;
  function applyAlpha() { for (const m of npc.meshes) m.visibility = alpha; }
  return {
    npc,
    /** Fade in at x,z facing ry. */
    reveal(x, z, ry = 0) {
      npc.root.position.x = x; npc.root.position.z = z; npc.root.rotation.y = ry + Math.PI; // GLB forward -z
      npc.root.setEnabled(true); alpha = 0; targetAlpha = 1; applyAlpha();
      npc.play("idle", { blend: 0.01 });
    },
    /** Slow ghost walk to [x,z] (0.8 m/s), then idle. */
    walkTo(point) { target = point; npc.play("walk", { speed: 0.6 });
      return new Promise(r => { resolveWalk = r; }); },
    /** Fade out and disable. */
    vanish() { targetAlpha = 0; },
    /** Position [x,y,z]. */
    position() { const p = npc.root.position; return [p.x, p.y, p.z]; },
    /** Fade + movement update. */
    update(dt) {
      npc.update(dt);
      if (alpha !== targetAlpha) {
        alpha = Math.max(0, Math.min(1,
          alpha + Math.sign(targetAlpha - alpha) * dt / 2.5));
        applyAlpha();
        if (alpha === 0 && targetAlpha === 0) npc.root.setEnabled(false);
      }
      if (!target) return;
      const p = npc.root.position, dx = target[0] - p.x, dz = target[1] - p.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.4) { target = null; npc.play("idle");
        if (resolveWalk) { resolveWalk(); resolveWalk = null; } return; }
      const step = Math.min(dist, 0.8 * dt);
      p.x += dx / dist * step; p.z += dz / dist * step;
      npc.root.rotation.y = Math.atan2(dx, dz) + Math.PI;
    },
    /** Dispose. */
    dispose() { npc.dispose(); },
  };
}

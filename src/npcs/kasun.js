import { loadNpcModel } from "../engine/sceneLoader.js";
import { createNpc } from "./npc.js";
/** Exact GLB animation names verified by parsing kasun-rigged.glb. */
export const KASUN_ANIMS = { idle: "idle", walk: "walking", run: "running" };
export const KASUN_WALK_SPEED = 1.4; // m/s, clip authored near this
/** Kasun guide NPC: straight-line guideTo, walk/idle, no AI yet. */
export async function createKasun(scene, shadows) {
  const model = await loadNpcModel(scene, shadows, "kasun-rigged.glb", 1.72);
  const npc = createNpc({ ...model, anims: KASUN_ANIMS });
  npc.root.setEnabled(false);
  let target = null, resolveGuide = null, queue = [], speed = KASUN_WALK_SPEED;
  let followFn = null, guiding = false, followAnim = "idle";
  return {
    npc,
    /** Place Kasun, visible, idle from first frame (no T-pose). */
    spawn(x, z, ry = Math.PI) {
      npc.root.position.x = x; npc.root.position.z = z; npc.root.rotationQuaternion=null; npc.root.rotation.y = ry; // GLB front +z (verified screenshot)
      npc.root.setEnabled(true); npc.play("idle", { blend: 0.01 });
    },
    /** Walk straight to [x,z]; resolves within 0.5m. */
    /** Companion follow: fn()->[x,z] beside/behind player, kept visible. */
    follow(fn) { followFn = fn; },
    guideTo(point) {
      guiding = true; target = point; npc.play("walk", { speed: 1 });
      return new Promise(r => { resolveGuide = r; });
    },
    /** Stop guiding, idle. */
    /** Follow path points; mode flee=run clip+speed, else walk. */
    command(points, mode = "follow") {
      queue = points.slice(); target = queue.shift() || null; speed = mode === "flee" ? 3.2 : KASUN_WALK_SPEED;
      if (target) npc.play(mode === "flee" ? "run" : "walk", { speed: 1 });
    },
    stop() { target = null; queue = []; guiding = false; npc.play("idle"); followAnim = "idle";
      if (resolveGuide) { resolveGuide(); resolveGuide = null; } },
    /** Position [x,y,z]. */
    position() { const p = npc.root.position; return [p.x, p.y, p.z]; },
    /** Move toward target, face movement, speed-matched clip. */
    update(dt) {
      npc.update(dt);
      if (!target && followFn && !guiding && npc.root.isEnabled()) {
        const p = npc.root.position, fp = followFn();
        const dx = fp[0] - p.x, dz = fp[1] - p.z, dist = Math.hypot(dx, dz);
        if (dist > 18) { p.x = fp[0]; p.z = fp[1]; } // never left behind off-screen
        else if (dist > 0.55) {
          const sp = Math.min(4.8, Math.max(1.5, dist * 1.15)); // catch-up run
          const step = Math.min(dist - 0.45, sp * dt);
          p.x += dx / dist * step; p.z += dz / dist * step;
          npc.root.rotationQuaternion = null; npc.root.rotation.y = Math.atan2(dx, dz);
          const anim = sp > 2.7 ? "run" : "walk";
          if (followAnim !== anim) { followAnim = anim; npc.play(anim, { blend: 0.2 }); }
          npc.setSpeed(sp / 1.4);
        } else if (followAnim !== "idle") { followAnim = "idle"; npc.play("idle", { blend: 0.2 }); }
        return;
      }
      if (!target) return;
      const p = npc.root.position;
      const dx = target[0] - p.x, dz = target[1] - p.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.5) { target = queue.shift() || null;
        if (!target) this.stop(); return; }
      const step = Math.min(dist, speed * dt);
      p.x += dx / dist * step; p.z += dz / dist * step;
      npc.root.rotationQuaternion=null; npc.root.rotation.y = Math.atan2(dx, dz);
      npc.setSpeed(speed / 1.4);
    },
    /** Dispose. */
    dispose() { npc.dispose(); },
  };
}

import { Quaternion, Vector3 } from "@babylonjs/core";
/** Animation crossfade wrapper over Babylon AnimationGroups.
 * anims maps logical name -> exact GLB group name; missing = throw. */
export function createNpc({ root, meshes, animationGroups, anims }) {
  const groups = {};
  for (const [logical, exact] of Object.entries(anims)) {
    const g = animationGroups.find(a => a.name === exact);
    if (!g) throw new Error(`Npc: animation not found: ${exact}`);
    g.stop(); groups[logical] = g;
  }
  let current = null, fading = null, blendT = 1, blendDur = 0.25;
  function setWeight(g, w) { g.setWeightForAllAnimatables(w); }
  // Mixamo idle clip is authored forearms-forward (verified GLB arm
  // quaternions vs walking). Procedurally rotate arms down during idle,
  // after animation evaluation each frame. Preallocated, no loop allocs.
  const armNodes = root.getChildTransformNodes(true,
    n => /:(Left|Right)(Arm|ForeArm)$/.test(n.name));
  const qArm = Quaternion.RotationAxis(Vector3.Right(), 0.65);
  const qFore = Quaternion.RotationAxis(Vector3.Right(), 0.35);
  const scene = root.getScene();
  const armObserver = scene.onAfterAnimationsObservable.add(() => {
    if (!current || current !== groups.idle) return;
    for (const n of armNodes) {
      if (!n.rotationQuaternion) continue;
      const q = /ForeArm$/.test(n.name) ? qFore : qArm;
      n.rotationQuaternion = q.multiply(n.rotationQuaternion);
    }
  });
  return {
    root, meshes,
    /** Crossfade to logical animation. */
    play(name, { loop = true, speed = 1, blend = 0.25 } = {}) {
      const next = groups[name];
      if (!next) throw new Error(`Npc: unknown animation: ${name}`);
      if (current === next) { next.speedRatio = speed; return; }
      for (const g of Object.values(groups)) if (g !== next && g !== current) g.stop();
      fading = current; current = next; blendT = 0; blendDur = Math.max(blend, 0.01);
      next.speedRatio = speed; next.start(loop); setWeight(next, 0);
      if (!fading) { setWeight(next, 1); blendT = 1; }
    },
    /** Current logical animation name or null. */
    current() {
      for (const [k, g] of Object.entries(groups)) if (g === current) return k;
      return null;
    },
    /** Scale current clip speed (foot-slide matching). */
    setSpeed(s) { if (current) current.speedRatio = s; },
    /** Advance crossfade. */
    update(dt) {
      if (blendT >= 1 || !current) return;
      blendT = Math.min(1, blendT + dt / blendDur);
      setWeight(current, blendT);
      if (fading) { setWeight(fading, 1 - blendT);
        if (blendT >= 1) { fading.stop(); fading = null; } }
    },
    /** Dispose groups and meshes. */
    dispose() {
      scene.onAfterAnimationsObservable.remove(armObserver);
      for (const g of Object.values(groups)) g.dispose();
      for (const m of meshes) m.dispose();
    },
  };
}

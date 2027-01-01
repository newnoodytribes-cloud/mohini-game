/** Animation crossfade wrapper over Babylon AnimationGroups.
 * anims maps logical name -> exact GLB group name; missing = throw. */
export function createNpc({ root, meshes, animationGroups, anims }) {
  const groups = {};
  for (const [logical, exact] of Object.entries(anims)) {
    const g = animationGroups.find(a => a.name === exact);
    if (!g) throw new Error(`Npc: animation not found: ${exact}`);
    g.stop(); groups[logical] = g;
  }
  // Mixamo idle clip is authored forearms-forward (verified GLB arm
  // quaternions vs walking) and procedural bone correction did not take
  // effect in-browser. For player/Kasun (anims has run), idle = walking
  // clip paused at its mid frame (arms hang down, legs together) plus a
  // subtle breathing bob. Mohini ghost keeps her real idle clip.
  const pausedIdle = !!(groups.walk && groups.run);
  let current = null, currentName = null, fading = null;
  let blendT = 1, blendDur = 0.25, bobT = 0, lastBob = 0;
  function setWeight(g, w) { g.setWeightForAllAnimatables(w); }
  function startPausedIdle() {
    const g = groups.walk;
    for (const o of Object.values(groups)) if (o !== g) o.stop();
    fading = null; blendT = 1;
    g.start(true); setWeight(g, 1);
    g.goToFrame((g.from + g.to) / 2);
    g.pause();
  }
  return {
    root, meshes,
    /** Crossfade to logical animation. */
    play(name, { loop = true, speed = 1, blend = 0.25 } = {}) {
      const next = groups[name];
      if (!next) throw new Error(`Npc: unknown animation: ${name}`);
      if (name === "idle" && pausedIdle) {
        if (currentName !== "idle") startPausedIdle();
        current = groups.walk; currentName = "idle"; return;
      }
      if (currentName === name && current === next) {
        // Babylon start() is a no-op on an already-started (paused)
        // group; play() restarts it. Never leave walk/run paused.
        if (!next.isPlaying) next.play(loop);
        next.speedRatio = speed; setWeight(next, 1); return;
      }
      for (const g of Object.values(groups)) {
        if (g !== next && g !== current) g.stop();
      }
      fading = current && current !== next ? current : null;
      current = next; currentName = name;
      blendT = 0; blendDur = Math.max(blend, 0.01);
      // idle->walk reuses the paused walking group: start() would be a
      // no-op and legs would never swing. play() resumes a paused group
      // (and stop+starts a stopped one).
      next.play(loop); next.speedRatio = speed;
      if (!fading) { setWeight(next, 1); blendT = 1; }
      else setWeight(next, 0);
    },
    /** Current logical animation name or null. */
    current() { return currentName; },
    /** Scale current clip speed (foot-slide matching). */
    setSpeed(s) {
      if (!current || currentName === "idle") return;
      if (!current.isPlaying) current.play(true); // resume safety net
      current.speedRatio = Math.max(0.1, s);
    },
    /** Advance crossfade + idle breathing bob. */
    update(dt) {
      bobT += dt;
      const bob = currentName === "idle" && pausedIdle
        ? Math.sin(bobT * 1.7) * 0.012 : 0;
      root.position.y += bob - lastBob; lastBob = bob;
      if (blendT >= 1 || !current) return;
      blendT = Math.min(1, blendT + dt / blendDur);
      setWeight(current, blendT);
      if (fading) { setWeight(fading, 1 - blendT);
        if (blendT >= 1) { fading.stop(); fading = null; } }
    },
    /** Dispose groups and meshes. */
    dispose() {
      for (const g of Object.values(groups)) g.dispose();
      for (const m of meshes) m.dispose();
    },
  };
}

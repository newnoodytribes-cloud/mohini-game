/** HRTF spatial audio. Babylon is left-handed, Web Audio right-handed:
 * flip Z for both emitter and listener (SKILLS S4). No per-frame alloc:
 * update() writes AudioParams directly from plain numbers. */
/** Convert Babylon [x,y,z] to Web Audio coords (pure, testable). */
export function toAudioCoords(x, y, z) { return [x, y, -z]; }
/** Create spatial layer bound to the audio engine. */
export function createSpatial(audio) {
  const emitters = new Set();
  /** Sync listener to camera position + forward (Babylon vectors). */
  function syncListener(camera) {
    if (!audio.ready) return;
    const l = audio.ctx.listener, p = camera.position;
    const f = camera.getForwardRay ? camera.getForwardRay().direction : { x: 0, y: 0, z: 1 };
    const t = audio.ctx.currentTime;
    if (l.positionX) {
      l.positionX.setValueAtTime(p.x, t); l.positionY.setValueAtTime(p.y, t);
      l.positionZ.setValueAtTime(-p.z, t);
      l.forwardX.setValueAtTime(f.x, t); l.forwardY.setValueAtTime(f.y, t);
      l.forwardZ.setValueAtTime(-f.z, t);
      l.upX.setValueAtTime(0, t); l.upY.setValueAtTime(1, t); l.upZ.setValueAtTime(0, t);
    } else if (l.setPosition) { l.setPosition(p.x, p.y, -p.z); l.setOrientation(f.x, f.y, -f.z, 0, 1, 0); }
  }
  /** Play key at Babylon position [x,y,z] through an HRTF panner.
   * opts: bus, loop, volume, refDistance, rolloff. Returns handle with
   * setPosition(x,y,z) for moving emitters (Kasun footsteps, Mohini). */
  async function playAt(key, pos, { bus = "sfx", loop = false, volume = 1, refDistance = 1.5, rolloff = 1.2 } = {}) {
    if (!audio.ready || !audio.bank.has(key)) return null;
    const ctx = audio.ctx;
    const buffer = await audio.bank.load(key);
    const source = ctx.createBufferSource();
    source.buffer = buffer; source.loop = loop;
    const gain = ctx.createGain(); gain.gain.value = volume;
    const pan = ctx.createPanner();
    pan.panningModel = "HRTF"; pan.distanceModel = "inverse";
    pan.refDistance = refDistance; pan.rolloffFactor = rolloff; pan.maxDistance = 60;
    const handle = { source, gain, pan, duration: buffer.duration,
      /** Move emitter (Babylon coords). */
      setPosition(x, y, z) {
        const t = ctx.currentTime;
        if (pan.positionX) { pan.positionX.setValueAtTime(x, t); pan.positionY.setValueAtTime(y, t); pan.positionZ.setValueAtTime(-z, t); }
        else if (pan.setPosition) pan.setPosition(x, y, -z);
      },
      stop() { try { source.stop(); } catch { /* stopped */ } } };
    handle.setPosition(pos[0], pos[1], pos[2]);
    source.connect(gain); gain.connect(pan); pan.connect(audio.buses[bus] ?? audio.buses.sfx);
    emitters.add(handle);
    source.onended = () => { emitters.delete(handle); source.disconnect(); gain.disconnect(); pan.disconnect(); };
    source.start();
    return handle;
  }
  return {
    syncListener, playAt,
    /** Copper bell from a world position (choice consequence / shrine). */
    bellAt(pos) { return playAt("bell", pos, { bus: "sfx", refDistance: 2 }); },
    /** Wet footsteps loop following a position getter; call update() per frame. */
    async footsteps(getPos, volume = 0.5) {
      const p = getPos();
      const h = await playAt("footsteps_wet", p, { bus: "sfx", loop: true, volume, refDistance: 1 });
      if (!h) return null;
      return { handle: h,
        update() { const q = getPos(); h.setPosition(q[0], q[1], q[2]); },
        stop() { h.stop(); } };
    },
    /** Stop all emitters. */
    dispose() { for (const h of [...emitters]) h.stop(); },
  };
}

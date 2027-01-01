import { FreeCamera, Vector3, PointLight, Color3 } from "@babylonjs/core";
import { loadNpcModel } from "../engine/sceneLoader.js";
import { createNpc } from "../npcs/npc.js";
import { clampPitch, moveVector, angleLerp } from "./moveMath.js";
export { clampPitch, moveVector, angleLerp } from "./moveMath.js";

/** Exact GLB animation names verified by parsing sahan-rigged.glb. */
export const SAHAN_ANIMS = { idle: "idle", walk: "walking", run: "running" };
export const WALK_SPEED = 2.4, RUN_SPEED = 4.6;
const CLIP_SPEED = 1.4; // walk clip authored near this (same rig family as Kasun)

/** Third-person Sahan: visible rigged character, over-shoulder orbit camera.
 * WASD/arrows camera-relative, Shift run, mouse drag or pointer-lock look. */
export function createPlayer(scene, canvas, shadows) {
  const pos = new Vector3(0, 0, 16); // spawn, facing -z down the road
  let yaw = Math.PI, pitch = 0.28, facing = Math.PI;
  const cam = new FreeCamera("cam", new Vector3(0, 3, 22), scene);
  cam.fov = 1.0; cam.minZ = 0.1; cam.maxZ = 400;
  const camPos = cam.position.clone();
  // Warm rim/fill so Sahan's legs read against the dark road (torch
  // points forward, away from camera, so his back/legs were silhouette).
  const rim = new PointLight("playerRim", new Vector3(0, 2.2, 19), scene);
  rim.diffuse = new Color3(1, 0.82, 0.6); rim.intensity = 6; rim.range = 5;
  let npc = null, baseY = 0, anim = "idle", speedNow = 0, speedScale = 1;
  const ready = loadNpcModel(scene, shadows, "sahan-rigged.glb", 1.74)
    .then(model => {
      npc = createNpc({ ...model, anims: SAHAN_ANIMS });
      baseY = npc.root.position.y;
      npc.root.position.set(pos.x, baseY, pos.z);
      npc.root.rotationQuaternion=null; npc.root.rotation.y = facing; // GLB front +z (verified screenshot)
      npc.play("idle", { blend: 0.01 });
      rim.includedOnlyMeshes = npc.meshes;
      for (const m of npc.meshes) if (m.material?.emissiveColor)
        m.material.emissiveColor.set(0.035, 0.03, 0.028);
      return npc;
    })
    .catch(e => { console.error("Sahan load failed", e); return null; });

  const keys = {};
  const kd = e => { keys[e.code] = true; };
  const ku = e => { keys[e.code] = false; };
  addEventListener("keydown", kd); addEventListener("keyup", ku);

  function look(dx, dy) {
    yaw += dx * 0.0035;
    pitch = clampPitch(pitch + dy * 0.0035);
  }
  let dragging = false, lx = 0, ly = 0, downAt = 0;
  const pd = e => { dragging = true; lx = e.clientX; ly = e.clientY; downAt = performance.now(); };
  const pm = e => {
    if (document.pointerLockElement === canvas) { look(e.movementX, e.movementY); return; }
    if (!dragging) return;
    look(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY;
  };
  const pu = () => {
    dragging = false;
    if (performance.now() - downAt < 250 && document.pointerLockElement !== canvas)
      canvas.requestPointerLock?.();
  };
  canvas.addEventListener("pointerdown", pd);
  addEventListener("pointermove", pm); addEventListener("pointerup", pu);

  function placeCamera(snap = false, dt = 0.016) {
    const dist = 4.6, shoulder = 0.45;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const horiz = Math.cos(pitch) * dist;
    const target = new Vector3(
      pos.x - fx * horiz + rx * shoulder,
      1.6 + Math.sin(pitch) * dist,
      pos.z - fz * horiz + rz * shoulder);
    if (snap) camPos.copyFrom(target);
    else { const k = 1 - Math.exp(-9 * dt);
      camPos.x += (target.x - camPos.x) * k;
      camPos.y += (target.y - camPos.y) * k;
      camPos.z += (target.z - camPos.z) * k; }
    cam.position.copyFrom(camPos);
    rim.position.set(pos.x - fx * 1.6, 2.3, pos.z - fz * 1.6);
    cam.setTarget(new Vector3(pos.x + fx * 1.6, 1.45, pos.z + fz * 1.6));
  }
  placeCamera(true);

  function setAnim(name, speed) {
    if (!npc) return;
    if (anim !== name || npc.current() !== name) { anim = name; npc.play(name, { blend: 0.22 }); }
    npc.setSpeed(name === "idle" ? 1 : Math.max(0.6, Math.min(2.6, speed / CLIP_SPEED)));
  }

  return {
    camera: cam, ready,
    get character() { return npc; },
    position() { return [pos.x, pos.y, pos.z]; },
    setPosition(p) {
      pos.x = Math.max(-14, Math.min(14, p[0] ?? 0));
      pos.z = Math.max(-58, Math.min(24, p[2] ?? 16));
      if (npc) npc.root.position.set(pos.x, baseY, pos.z);
      placeCamera(true);
    },
    forward() { return new Vector3(Math.sin(facing), 0, Math.cos(facing)); },
    chest() { return new Vector3(pos.x, 1.42, pos.z); },
    look, setSpeedScale(v) { speedScale = Math.max(0.3, Math.min(1, v)); },
    /** Reset to spawn + snap camera above ground (menu backdrop / new game). */
    resetSpawn() { pos.set(0, 0, 16); yaw = Math.PI; pitch = 0.28; facing = Math.PI;
      speedNow = 0; speedScale = 1; anim = "idle";
      if (npc) { npc.root.position.set(pos.x, baseY, pos.z);
        npc.root.rotationQuaternion = null; npc.root.rotation.y = facing; npc.play("idle", { blend: 0.01 }); }
      placeCamera(true); },
    snapCamera() { placeCamera(true); },
    idleUpdate(dt) { npc?.update(dt); placeCamera(false, dt); },
    update(dt, touchMove) {
      dt = Math.min(dt, 0.05);
      const input = {
        x: (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0),
        y: (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0),
      };
      if (touchMove && (touchMove.x || touchMove.y)) {
        input.x += touchMove.x; input.y += -touchMove.y;
      }
      const run = keys.ShiftLeft || keys.ShiftRight ||
        (touchMove && Math.hypot(touchMove.x, touchMove.y) > 0.92);
      const mv = moveVector(input, yaw);
      const targetSpeed = mv.mag > 0.05 ? (run ? RUN_SPEED : WALK_SPEED) * speedScale * mv.mag : 0;
      speedNow += (targetSpeed - speedNow) * Math.min(1, dt * 10);
      if (mv.mag > 0.05) {
        pos.x = Math.max(-14, Math.min(14, pos.x + mv.x * speedNow * dt));
        pos.z = Math.max(-58, Math.min(24, pos.z + mv.z * speedNow * dt));
        facing = angleLerp(facing, Math.atan2(mv.x, mv.z), dt * 10);
      }
      if (npc) {
        npc.root.position.set(pos.x, baseY, pos.z);
        npc.root.rotationQuaternion=null; npc.root.rotation.y = facing; // GLB front +z (verified screenshot)
        setAnim(speedNow < 0.25 ? "idle" : run && speedNow > WALK_SPEED + 0.4 ? "run" : "walk", speedNow);
        npc.update(dt);
      }
      placeCamera(false, dt);
    },
    dispose() {
      canvas.removeEventListener("pointerdown", pd);
      removeEventListener("pointermove", pm); removeEventListener("pointerup", pu);
      removeEventListener("keydown", kd); removeEventListener("keyup", ku);
      npc?.dispose(); cam.dispose();
    },
  };
}

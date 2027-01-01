import { createEngine } from "./engine/engine.js";
import { createPlayer } from "./player/player.js";
import { createTorch } from "./player/torch.js";
import { buildWorld } from "./world/world.js";
import { createFlags } from "./flags/flags.js";
import { createEmitter } from "./util/events.js";
import { createDialogue } from "./dialogue/dialogue.js";
import { createSubtitles } from "./ui/subtitles.js";
import { createVoicePlayer } from "./audio/voice.js";
import { createAudio } from "./audio/audio.js";
import { createAmbience } from "./audio/ambience.js";
import { createSpatial } from "./audio/spatial.js";
import { createDirector } from "./director/director.js";
import { registerScares } from "./director/scares.js";
import { createBeatRunner } from "./chapters/chapter.js";
import { runChapter1 } from "./chapters/chapter1.js";
import lines from "../data/dialogue.json";
import { createKasun } from "./npcs/kasun.js";
import { createMohini } from "./npcs/mohini.js";
import { createChoice } from "./ui/choice.js";
import { createPossession } from "./possession/possession.js";
import { createNavGrid } from "./world/navgrid.js";
import { HOUSE_OBSTACLES } from "./config/world.js";
import { createKasunBrain } from "./npcs/kasunBrain.js";
import { createSave } from "./save/save.js";
import { createTouchControls, isTouchDevice } from "./player/touch.js";
import { createQuality } from "./engine/quality.js";
import { createPost } from "./engine/post.js";
import { createMenu, loadSettings, saveSettings } from "./ui/menu.js";
import { MeshBuilder, StandardMaterial, Color3 } from "@babylonjs/core";

const canvas = document.getElementById("c");
const showError=m=>{let d=document.getElementById("err");if(!d){d=document.createElement("div");d.id="err";d.style.cssText="position:fixed;left:8px;bottom:8px;z-index:99;color:#ffb0a0;background:rgba(0,0,0,.75);font:12px monospace;padding:6px;max-width:90vw;white-space:pre-wrap";document.body.appendChild(d);}d.textContent="Error: "+m;};
addEventListener("error",e=>showError(e.message||e.type));
addEventListener("unhandledrejection",e=>showError(e.reason?.message||String(e.reason)));
const { engine, scene, shadows, moon } = createEngine(canvas);
const quality = createQuality({ engine, scene, moon, targetFps: isTouchDevice() ? 30 : 50 });
const player = createPlayer(scene, canvas, shadows);
const post = createPost({ scene, camera: player.camera, enabled: location.search.includes("post") });
scene.activeCamera = player.camera;
const torch = createTorch(scene, player);
const { lampLights, busLights } = buildWorld(scene, shadows);
player.resetSpawn(); // menu backdrop camera snapped above ground

const flags = createFlags();
const emitter = createEmitter();
const audio = createAudio();
const ambience = createAmbience(audio, emitter);
const spatial = createSpatial(audio);
const settings = loadSettings(localStorage);
const dialogue = createDialogue({ flags, emitter, lines, voice: createVoicePlayer(audio), lang: settings.lang });
audio.setMasterVolume(settings.volume);
audio.unlockOnGesture(window, () => { ambience.start("amb_night"); audio.play("intro", { bus: "music", volume: 0.7 }); });
const subtitles = createSubtitles(document.body, emitter);
subtitles.setEnabled(settings.subtitles);
const touch = createTouchControls(document.body, {
  onLook: (dx, dy) => player.look(dx * 1.4, dy * 1.4),
  onInteract: () => emitter.emit("player:interact", {}),
  onTorch: () => torch.toggle?.(),
});
const runner = createBeatRunner({ flags,
  getPlayerPosition: () => player.position() });
let kasun = null, mohini = null, kasunBrain = null, brainT = 0;
const npcReady = Promise.all([
  createKasun(scene, shadows).catch(e => { console.error(e); return null; }),
  createMohini(scene, shadows).catch(e => { console.error(e); return null; }),
]).then(([k, m]) => { kasun = k; mohini = m;
  if (k) { if (!menu.started) k.spawn(1.4, 15.2, Math.PI); // menu backdrop
    k.follow(() => { const p = player.position(), f = player.forward();
      return [p[0] - f.z * 1.5 - f.x * 0.8, p[2] + f.x * 1.5 - f.z * 0.8]; }); }
  kasunBrain = k ? createKasunBrain({ kasun: k, navgrid: createNavGrid({ obstacles: HOUSE_OBSTACLES }) }) : null;
  return [k, m]; });
const choice = createChoice(document.body);
const save = createSave({ storage: localStorage, flags,
  getPosition: () => player.position(),
  getChapter: () => flags.get("ch1_done") ? 2 : 1 });
if (location.search.includes("new")) save.clear();
const possession = createPossession({ emitter });
let t = 0;
let torchFlickerUntil = 0, lampDead = -1, lampFlickerIdx = -1, lampFlickerUntil = 0;
const effects = {
  torchFlicker: () => { torchFlickerUntil = t + 2.5; },
  lampOut: () => { lampDead = 1; },
  bell: () => { torchFlickerUntil = t + 1.2; spatial.bellAt(mohini ? mohini.position() : [0, 1.5, -16]); },
  babyCry: () => audio.play("baby_cry", { volume: 0.9 }),
  sting: () => { audio.duck?.("music", 0.15, 4); torchFlickerUntil = t + 1.2; }, // no stinger: insects/music fade (psychological)
  drone: () => audio.duck?.("music", 0.2, 6), silence: () => audio.duck?.("music", 0.1, 5),
  bundleAt: (x, z) => { // white cloth bundle reappears roadside (refuse)
    const b = MeshBuilder.CreateSphere("clothBundle", { diameter: 0.55, segments: 12 }, scene);
    b.scaling.set(1, 0.72, 1.45); b.position.set(x, 0.22, z);
    const m = new StandardMaterial("bundleMat", scene);
    m.diffuseColor = new Color3(0.82, 0.80, 0.74); m.emissiveColor = new Color3(0.05, 0.05, 0.045);
    b.material = m; b.isPickable = false;
    setTimeout(() => b.dispose(), 30000); },
  saveNow: () => save.save(),
  chapterEnd: async () => { // bus lights on, cry, title card, save, menu option
    try { busLights?.forEach(m => m.setEnabled(true)); } catch { /* ignore */ }
    try { audio.play("baby_cry", { volume: 0.85 }); } catch { /* ignore */ }
    flags.set("ch1_done", true); save.save();
    document.exitPointerLock?.();
    const card = document.createElement("div");
    card.id = "chapter-end-card";
    card.style.cssText = "position:fixed;inset:0;z-index:120;display:flex;flex-direction:column;" +
      "align-items:center;justify-content:center;gap:14px;background:rgba(2,4,8,.86);color:#f2ead8;" +
      "font-family:Georgia,'Noto Sans Sinhala',serif;text-align:center;opacity:0;transition:opacity 1.2s;padding:20px";
    const si = settings.lang === "si";
    card.innerHTML = "<div style='font-size:15px;letter-spacing:.35em;color:#c9a86a'>12:21 AM</div>" +
      "<div style='font-size:clamp(26px,6vw,46px);letter-spacing:.22em'>CHAPTER 1 END</div>" +
      `<div style='font-size:17px;opacity:.85'>${si ? "පළමු පරිච්ඡේදය අවසානයි" : "End of Chapter 1"}</div>`;
    const btnCss = "pointer-events:auto;min-width:min(300px,82vw);padding:13px 20px;font-size:17px;cursor:pointer;" +
      "color:#f2ead8;background:rgba(8,12,20,.9);border:1px solid #8a6d3b;border-radius:8px;font-family:inherit";
    const menuBtn = document.createElement("button");
    menuBtn.textContent = si ? "මෙනුවට ආපසු යන්න" : "Return to menu";
    menuBtn.style.cssText = btnCss;
    const walkBtn = document.createElement("button");
    walkBtn.textContent = si ? "දිගටම ඇවිදින්න" : "Keep walking";
    walkBtn.style.cssText = btnCss;
    card.append(menuBtn, walkBtn);
    document.body.appendChild(card);
    requestAnimationFrame(() => { card.style.opacity = "1"; });
    save.save();
    await new Promise(resolve => {
      const done = (toMenu) => {
        card.style.opacity = "0";
        setTimeout(() => card.remove(), 1300);
        if (toMenu) { player.resetSpawn(); kasun?.spawn(1.4, 15.2, Math.PI);
          menu.returnToMenu(save.has()); }
        resolve();
      };
      menuBtn.addEventListener("click", () => done(true));
      walkBtn.addEventListener("click", () => done(false));
    });
    save.save(); },
};
let paused = false;
function startGame(mode) {
  engine.resize();
  if (mode === "new") { save.clear(); flags.fromJSON({}); player.resetSpawn();
    kasun?.spawn(1.4, 15.2, Math.PI); }
  else { const loaded = save.apply();
    if (loaded) { player.setPosition(loaded.position);
      if (loaded.flags.possession_value) possession.set(loaded.flags.possession_value); } }
  save.startAutosave();
  npcReady.then(([k, m]) =>
      runChapter1({ flags, dialogue, runner, kasun: k, mohini: m, choice, possession, effects, player }))
    .catch(e => { if (e.name !== "CancelledError") console.error(e); });
}
player.resetSpawn(); // menu backdrop: ignore any saved far position on load
const menu = createMenu(document.body, { hasSave: save.has(), settings,
  onStart: startGame,
  onSettings: st => { saveSettings(localStorage, st); dialogue.setLang(st.lang);
    audio.setMasterVolume(st.volume); subtitles.setEnabled(st.subtitles); },
  onPauseChange: v => { paused = v; } });
const director = createDirector({ emitter });
registerScares(director, { spatial,
  getPlayerPos: () => player.position(),
  flickerLamp: i => { lampFlickerIdx = i; lampFlickerUntil = t + 2; },
  apparition: () => { if (!mohini || flags.get("ch1_mohini_seen")) return;
    const p = player.position(); mohini.revealGhost(p[0] + 2.5, p[2] - 13, 0);
    setTimeout(() => { if (!flags.get("ch1_mohini_seen")) mohini.vanish(); }, 2600); },
  doorCreak: () => {}, // door meshes not separate yet (houses.js) — sound carries it
});
if (location.search.includes("debug")) {
  window.__TLD = { flags, dialogue, get kasun() { return kasun; }, get mohini() { return mohini; }, possession, audio, spatial, director, save, quality, post, menu, settings };
  addEventListener("keydown", e => { if (e.code === "F9") dialogue.playLine("ch1_bus_01");
    if (e.code === "F8") { director.setTension(0.9); director.fireRandom(); } });
}

function updateFrame() {
  const dt = engine.getDeltaTime() / 1000; if (paused) return;
  if (!menu.started) { player.idleUpdate(dt); kasun?.update(dt); return; } t += dt;
  quality.update(dt); player.update(dt, touch.move); torch.update(); kasun?.update(dt); mohini?.update(dt);
  // Kasun companion follow() in kasun.update supersedes brain
  possession.updateCamera(dt, player.camera, 1.0); post.update(possession.value, quality.tier); spatial.syncListener(player.camera);
  const mp = mohini ? mohini.position() : null, pp = { x: player.position()[0], z: player.position()[2] };
  director.update(dt, { darkness: 0.85, possession: possession.value,
    mohiniDist: mp ? Math.hypot(mp[0] - pp.x, mp[2] - pp.z) : 30 });
  if (t < torchFlickerUntil) torch.light.intensity = (Math.sin(t * 47) > 0 ? 55 : 6);
  lampLights.forEach((pl, i) => {
    pl.intensity = i === lampDead ? 0 : (i === lampFlickerIdx && t < lampFlickerUntil ? (Math.sin(t * 53 + i) > 0 ? 24 : 2) : 26 * (0.92 + 0.08 * Math.sin(t * 31 + i * 7) * Math.sin(t * 3.7 + i)));
    if (i === 1 && Math.sin(t * 0.9) > 0.985) pl.intensity = 4;
  });
}
let frameErrors = 0;
scene.onBeforeRenderObservable.add(() => {
  try { updateFrame(); }
  catch (e) { if (frameErrors++ < 3) { console.error(e); showError(e.message); } }
});
let renderErrors = 0;
engine.runRenderLoop(() => {
  try { scene.render(); }
  catch (e) {
    if (renderErrors++ < 3) { console.error(e); showError("render: " + e.message); }
    try { post.dispose(); } catch {}
    try { scene.render(); } catch {}
  }
});
const doResize = () => { engine.resize(); };
addEventListener("resize", doResize);
addEventListener("orientationchange", () => setTimeout(doResize, 100));
requestAnimationFrame(doResize); setTimeout(doResize, 500);
if (location.search.includes("debug")) {
  const hud = document.createElement("div");
  hud.style.cssText = "position:fixed;left:8px;top:8px;z-index:99;color:#bfe8ff;background:rgba(0,0,0,.65);font:12px monospace;padding:6px;white-space:pre";
  document.body.appendChild(hud);
  setInterval(() => {
    const c = player.camera.position, p = player.position();
    hud.textContent = `fps ${Math.round(engine.getFps())} meshes ${scene.meshes.length} active ${scene.getActiveMeshes().length} lights ${scene.lights.length}\n` +
      `cam ${c.x.toFixed(1)},${c.y.toFixed(1)},${c.z.toFixed(1)} player ${p[0].toFixed(1)},${p[2].toFixed(1)} started ${menu.started} paused ${paused}\n` +
      `canvas ${canvas.width}x${canvas.height} client ${canvas.clientWidth}x${canvas.clientHeight} post ${post.enabled}`;
  }, 250);
}

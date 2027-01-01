# Contracts (module APIs — update end of every task)
Task1: createEngine(canvas)->{engine,scene,shadows,dispose};
applyFog(scene); loadChar(scene,shadows,file,x,z,ry,anim);
loadProp(scene,shadows,folder,file,x,z,ry,s);
createPlayer(scene,canvas)->{camera,update(dt),dispose};
createTorch(scene,cam)->{light,update(),dispose};
buildWorld(scene,shadows)->{lampLights}; buildRoad(scene,M);
buildHouses(scene,M,mat,shadows); buildProps(scene,M,mat,shadows)->lampLights;
util/time clamp/lerp/damp.
Task2: createEmitter()->{on(name,fn)->unsub,off,emit(name,payload)};
createFlags(initial)->{get,set,has,keys,onChange(key,fn)->unsub,toJSON,fromJSON}
values boolean|number|string, keys /^[a-z][a-z0-9_]*$/.
Task3: data/dialogue.json {id:{speaker,audio,minDuration,lang:{si,en},setFlags}};
createDialogue({flags,emitter,lines,voice,lang})->{playLine(id),setLang,getLang,dispose}
emits subtitle:show {id,speaker,text,lang} / subtitle:hide {id};
createSubtitles(container,emitter)->{dispose}; playVoice(key)->Promise<seconds> STUB.
Font: public/fonts/NotoSansSinhala-Regular.woff2 if bundled else system Sinhala fallback.
Task4: config/world SPAWN/TRIGGERS/inBox(p,box);
createBeatRunner({flags,getPlayerPosition,pollMs})->{waitFlag,waitSeconds,
waitInBox,waitOutBox,run,dispose} CancelledError; runChapter1({flags,dialogue,runner})
flags ch1_bus_intro_done/ch1_road_started/ch1_road_reached/ch1_heard_cry.
Task5: loadNpcModel(scene,shadows,file,heightM)->{root,meshes,animationGroups};
createNpc({root,meshes,animationGroups,anims})->{play(name,{loop,speed,blend}),
current,setSpeed,update(dt),dispose} exact GLB names, missing throws;
createKasun(scene,shadows)->{spawn(x,z,ry),guideTo([x,z]),stop,position,update,dispose}
KASUN_ANIMS idle/walking/running (verified in GLB), flags ch1_kasun_joined/at_marker.
Task6: createMohini(scene,shadows)->{reveal(x,z,ry),walkTo([x,z]),vanish,position,
update,dispose} MOHINI_ANIMS idle/walking; createChoice(container)->{ask([{id,label}])
->Promise<id>,dispose} keys 1-3+touch; flags ch1_mohini_seen/choice(help|refuse|question)/ch1_done.
Task7: createPossession({emitter,onThreshold})->{value,set,add,applyChoice(choice,
flags,effects{torchFlicker,lampOut,bell}),updateCamera(dt,camera,baseFov),reset,
thresholdsFired} thresholds .3/.6/.85 events possession:threshold/changed;
choice deltas help.35/refuse.15/question.25, flags kasun_trust/possession_value.
Task8: createAudio()->{unlock,unlockOnGesture(target,onUnlock),play(key,{bus,loop,
volume,rate}),setBusVolume,duck(name,factor,holdS),bank,ctx,buses,ready,dispose}
buses master/sfx/amb/music/voice/scare, ctx only after gesture;
createBank(getCtx,manifest)->{has,keys,load,dispose} AUDIO_MANIFEST bell/door_creak/
sting/footsteps_wet/baby_cry/amb_night/drone/intro (public/audio, CC0+Flow intro);
createAmbience(audio,emitter)->{start(key,vol),stop,key,dispose} ducks amb+music
on subtitle:show; createVoicePlayer(audio)->playVoice(key) real-or-stub.
Task9: createSpatial(audio)->{syncListener(camera),playAt(key,[x,y,z],{bus,loop,
volume,refDistance,rolloff})->handle{setPosition,stop,duration},bellAt(pos),
footsteps(getPos,vol)->{update,stop},dispose}; toAudioCoords flips Z (HRTF).
Bell effect now spatial at Mohini; listener synced per frame in main.
Task10: createRng(seed)->{next,range,pick} mulberry32;
createDirector({cooldownS=45,seed,emitter})->{register(name,fn),names,tension,time,
scaresFired,update(dt,{darkness,mohiniDist,possession}),canScare({blocked,minTension}),
fire(name,ctx),fireRandom(ctx),setTension} budget 1/45s, tension release -0.45,
event director:scare. Tests test/director.test.js.
Task11: registerScares(director,{spatial,getPlayerPos,flickerLamp,apparition,
doorCreak})->names lamp_flicker/spatial_sting/apparition/door_creak, telegraph
delays, director-only firing. Main: director.update per frame (darkness/
mohiniDist/possession), lamp flicker override, apparition guarded by
ch1_mohini_seen, debug F8 fireRandom. Door mesh hook pending houses split.
Task12: createNavGrid({minX,maxX,minZ,maxZ,cell,obstacles})->{findPath(a,b)->[x,z][],
toCell,toWorld,walkable,isWalkableWorld} A* 8-dir no corner-cut, goal snap;
HOUSE_OBSTACLES in config/world; decideKasunState(ctx)->follow|wait|flee|help;
createKasunBrain({kasun,navgrid})->{state,update(ctx),dispose};
kasun.command(points,mode) path queue, flee=running 3.2m/s. Brain active in
main after ch1_kasun_at_marker until choice, 2Hz.
Task13: flags.onAny(fn)->unsub; createSave({storage,flags,getPosition,
getChapter,debounceMs})->{save,load,has,clear,apply,startAutosave,dispose}
SAVE_VERSION 1 key the-last-drum-save; corrupt/version mismatch ignored;
main restores flags+position+possession, ?new clears, autosave on flag change.
Task14: joystickVector(dx,dy,radius) deadzone+unit clamp; isTouchDevice(win);
createTouchControls(container,{onLook,onInteract,onTorch,force})->{move{x,y},
enabled,dispose} left joystick/right look drag/E+torch buttons, DOM only on
touch devices; player.update(dt,touchMove) yaw-relative move; torch.toggle();
interact emits player:interact. iOS audio unlock via existing gesture unlock.
Task15: decideTier(fps,tier,target) hysteresis; createQuality({engine,scene,
moon,targetFps})->{tier,fps,drawCalls,stats,update(dt),setTier,dispose}
hardwareScaling steps x1/1.3/1.7/2.2 from DPR cap 2, shadows off at tier3,
2s FPS window, 4s min between changes; target 50 desktop/30 touch.
createEngine also returns moon. KTX2: not bundled (needs transcoder assets +
re-encode of GLB textures; deferred, WebP GLBs already used) — revisit if
mobile texture memory becomes the bottleneck.
Task16: postSettings(possession,tier) pure; createPost({scene,camera})->
{pipeline,update(possession,tier),dispose} DefaultRenderingPipeline FXAA +
bloom .25/.75 + vignette, grain/chromatic scale with possession, tier>=2
bloom/grain/chromatic off, tier3 FXAA off; ACES kept via scene ip config.
Task17: loadSettings/saveSettings(storage) {lang si|en,volume,subtitles} key
the-last-drum-settings; createMenu(container,{hasSave,settings,onStart,
onSettings,onPauseChange})->{started,paused,setPaused,dispose} title
Continue/New + lang/volume/subtitles, ESC/pause-button pause overlay;
audio.setMasterVolume(v) pre/post unlock; subtitles.setEnabled(v);
main gates chapter start on menu, pause freezes updates, lang drives
dialogue+choice labels. Save apply deferred to Continue.
Task19 third-person: createPlayer(scene,canvas,shadows)->{camera,ready,
character,position,setPosition,forward,chest,look,idleUpdate,update(dt,
touchMove),dispose} Sahan sahan-rigged.glb idle/walking/running visible,
over-shoulder orbit (drag/pointer-lock, pitch clamp), WASD camera-relative,
Shift run, walk2.4/run4.6 speed-matched crossfade; moveMath pure helpers;
createTorch(scene,player) chest-held; save/triggers/director use
player.position(); Kasun+Mohini preloaded, Kasun visible in menu backdrop.

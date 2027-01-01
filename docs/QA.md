# QA checklist per chapter

## Chapter 1 regression — 2027-01-01 (Tasks 1–18 complete)
Automated (headless, this machine):
- [x] `node --test` — 35/35 pass (flags, dialogue+Sinhala, chapter runner,
      possession, director, navgrid/Kasun AI, save, touch, quality, post, menu)
- [x] `npm run build` — passes (only pre-existing chunk-size warning;
      Babylon single chunk ~4MB+, code-split later if load time hurts)
- [x] `vite preview` smoke — `/`, kasun/mohini GLBs, intro.mp3 all HTTP 200
- [x] Banned patterns grep — no BABYLON.Sound / console.log / TODO / eval /
      innerHTML-with-text in src/
- [x] Files < 250 lines (largest: main.js 128, menu.js 112)
- [x] Menu gates start; Continue only with save; settings persist
      (lang/volume/subtitles, unit-tested); pause freezes updates
- [x] Post: FXAA/bloom/vignette on, grain+chromatic scale with possession,
      quality tier ≥2 sheds bloom/grain/chromatic, tier 3 sheds FXAA

Needs human/device playtest (not verified headless):
- [ ] Walk Ch1: menu → bus stop intro lines → leave stop → cry line →
      Kasun spawns/guides → Mohini reveal → choice (all 3 branches) → end
- [ ] Pointer lock + ESC pause/resume; pause button on touch
- [ ] Phone: joystick/look/interact/torch buttons, 30fps adaptive quality
- [ ] Audio by ear: ambience+intro start on first tap, bell spatial at
      Mohini, subtitle ducking, volume slider
- [ ] Reload mid-chapter → Continue restores position/flags/possession
- [ ] Sinhala subtitles render (bundled font if present, else system)
- [ ] Possession visuals: FOV/grain/chromatic at .35/.6/.85 thresholds

Known gaps (tracked, not regressions):
- Voice lines stub-timed (ElevenLabs pending); bell/door hooks partial
- Kasun guide straight-line scripted beat; brain navgrid after marker
- KTX2 deferred (WebP GLBs); dist/public ~124MB assets — trim before deploy
- Door meshes not separate (door-creak sound only)

## Deploy trim 2027-01-01
public/ 124MB -> 40MB, dist 46MB. Removed unused kasun/mohini-enhanced.glb (originals ../models3d) + Lantern_01 (original ../assets). Textures 2K->1K, audio re-encoded intro 128k/SFX 96k. Tests 35/35 build pass preview 200. Screenshot blocker: headless Chrome Hatch WebGL domain policy; needs user browser/host choice to deploy.

# THE LAST DRUM

Sri Lankan supernatural folk-horror, third-person 3D browser game (Sahan visible).
Babylon.js 8 + Vite 6, GLB characters, Sinhala/English dialogue.
12:21 AM, a rubber-estate road, Mohini asks you to hold her baby.

## Run
```sh
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # serve the build
node --test        # unit tests (35)
```
URL flags: `?new` clears save, `?debug` exposes `window.__TLD`
(F8 fire scare, F9 replay line).

## Play
Title menu: Continue / New Game, language සිංහල/English, volume,
subtitles on/off (persisted). Drag mouse / click for pointer-lock orbit look, WASD move, Shift run,
WASD move, Shift run, F torch, Esc or ❚❚ pause. Touch: left joystick,
right-side drag look, E/torch buttons. Chapter 1: bus stop → estate
road → Kasun → Mohini's choice (help / refuse / question); every
choice feeds the possession meter.

## Layout
`src/{engine,player,world,flags,dialogue,audio,possession,director,
npcs,chapters,ui,save,util}`, `data/dialogue.json`, `test/*.test.js`,
`docs/{PLAN,CONTRACTS,QA,RULES,SKILLS,ASSETS,STORY}.md`, `AGENTS.md`
(coding constraints + read order — read before changing code).
Assets in `public/` (models/audio/textures/env); licences in
`public/audio/LICENSES.md`. Cultural note: fictional, Thovil-inspired;
not an authentic ritual depiction.

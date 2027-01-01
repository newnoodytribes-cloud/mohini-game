# Coding plan (Claude, 2026-12-31) full: https://claude.ai/chat/46a4d3ac-2f29-3a17-8bdd-83e1cf4a95ce
Architecture: src/{config,engine,player,world,flags,dialogue,audio,possession,
director,npcs,chapters,ui,save,util}, data/dialogue.json, test/*.test.js
(node --test), docs/{PLAN,CONTRACTS,QA}.md, AGENTS.md constraints.
No module imports chapters/ except main.js. Raw Web Audio, no BABYLON.Sound.
Tasks (1 OpenCode session each): 1 refactor main.js modules, 2 flag store,
3 dialogue JSON+Sinhala subtitles, 4 chapter framework+Ch1A, 5 Kasun guide,
6 Mohini reveal+choice, 7 possession, 8 audio buses, 9 HRTF spatial,
10 scare director, 11 scare set, 12 Kasun AI navgrid, 13 post pipeline,
14 save, 15 performance, 16 touch+iOS unlock, 17 behaviour polish,
18 Ch1 regression. Ready prompts for tasks 1-5 in Claude chat above.
Weak-model rules: max 4 files/session, CONTRACTS.md source of truth,
branch per task, paste build+test output, grep banned patterns,
fail twice = restart clean, HANDOFF line each session.

## Model routing (user 2026-12-31)
Low/small tasks: OpenCode free flash/lightning (deepseek-v4.1-flash-free,
nemotron-lightning-free). Medium: OpenCode stronger free / NIM nemotron.
High/hard architecture or failed twice: Muse does it directly / Claude plan.
Limit hit: switch NIM coder free models, then other free options.
Verify every task: build+tests paste, git diff check.

CONSTRAINTS: only package.json deps; Babylon @babylonjs/core+loaders only.
node:test only. Desktop 60fps/mobile 30fps; no allocation in update loops.
ES modules, 2-space, semicolons, named exports, JSDoc, max 250 lines/file.
Dispose everything created. No window globals except main.js (__TLD debug).
Do not change CONTRACTS.md signatures unless task says. Do not modify files
outside task list. Do not reformat untouched files. Raw Web Audio only,
never BABYLON.Sound. AudioContext only after user gesture.

READ ORDER every session: AGENTS.md, docs/RULES.md, docs/SKILLS.md (needed
sections), docs/ASSETS.md (if assets), docs/STORY.md (if story), docs/PLAN.md,
docs/CONTRACTS.md. Workflow: restate task, list files, test pure logic first,
smallest change, node --test + npm run build paste output, HANDOFF format:
Task/Changed files/Tests/RULES checked/Open issues/Next step.
STOP if asset/flag/name missing, new dep needed, story conflict, tests fail 3x.

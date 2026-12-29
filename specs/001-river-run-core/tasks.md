# Tasks: River Run Core

**Input**: Design documents from `/specs/001-river-run-core/`

**Prerequisites**: plan.md, spec.md

**Tests**: Unit tests with Vitest for game logic are included (confirmed in d2).

**Status**: Phase 1 done (plan confirmed in Nunc Age Decisions d2).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US5)

Tasks are grouped by roadmap phase. Later phases are outlined and will be refined when their phase starts.

---

## Phase 0: Setup

**Purpose**: Project skeleton, ready before Phase 1

- [x] T001 Initialize the Vite + TypeScript project at the repository root (`package.json`, `index.html`, `tsconfig.json`, `vite.config.ts`, `.gitignore` for `node_modules/` and `dist/`)
- [x] T002 Add Three.js and Vitest dependencies; add `dev`, `build`, `preview`, and `test` scripts
- [x] T003 Create the source layout from plan.md: `src/main.ts`, `src/input/`, `src/game/`, `src/render/`, `src/ui/`, `tests/unit/`, `public/`
- [x] T004 Update `README.md` with what the game is and how to install, run, test, and build it

**Checkpoint**: `npm run dev` serves a blank page and `npm test` runs.

---

## Phase 1: Flight over the river (US1) 🎯 MVP

**Goal**: A playable 3D flight over a winding river, with steering, speed, bank crashes, distance and score, and restart.

**Independent Test**: Open the build, fly through turns, crash into a bank, see the score, restart.

### Tests for Phase 1

- [x] T005 [P] [US1] Unit tests for river generation in `tests/unit/river.test.ts` (continuous path, banks ordered left/right, width within limits)
- [x] T006 [P] [US1] Unit tests for jet movement and speed limits in `tests/unit/jet.test.ts`
- [x] T007 [P] [US1] Unit tests for bank collision in `tests/unit/collision.test.ts`
- [x] T008 [P] [US1] Unit tests for distance and scoring in `tests/unit/scoring.test.ts`

### Implementation for Phase 1

- [x] T009 [US1] Create the Three.js scene, camera, lights, and render loop in `src/render/scene.ts`
- [x] T010 [P] [US1] Add a simple original jet model and place it on screen in `src/render/jet.ts`
- [x] T011 [US1] Implement procedural river path generation in `src/game/river.ts`
- [x] T012 [US1] Render river, banks, and terrain in chunks that scroll and recycle in `src/render/river.ts`
- [x] T013 [US1] Implement keyboard input mapping in `src/input/keyboard.ts`
- [x] T014 [US1] Implement jet steering and speed up/slow down in `src/game/jet.ts`
- [x] T015 [US1] Implement bank collision and crash state in `src/game/collision.ts` and `src/game/state.ts`
- [x] T016 [US1] Implement distance and score in `src/game/scoring.ts` and the HUD in `src/ui/hud.ts`
- [x] T017 [US1] Add crash screen and restart in `src/ui/screens.ts` and `src/game/state.ts`
- [x] T018 [US1] Wire input, simulation, rendering, and HUD in `src/main.ts` with a fixed time step
- [x] T019 [US1] Handle window resize and tab focus loss

### Phase 1 done

- [x] T020 [US1] Run unit tests and a production build; play-test the Phase 1 acceptance scenarios in the browser
- [x] T021 [US1] Update `WEBSITE_BRIEF.md` with Phase 1 features and commit the playable build

**Checkpoint**: Phase 1 is playable and testable in the browser.

---

## Phase 2: Obstacles, shooting, and difficulty (US2)

**Goal**: Static obstacles to dodge or shoot, and difficulty that rises with distance. Fuel pickups are proposed.

- [x] T022 [P] [US2] Unit tests for obstacle collisions, shooting hits, difficulty curve, and fuel in `tests/unit/`
- [x] T023 [US2] Add static obstacles and spawning ahead of the jet in `src/game/spawner.ts`
- [x] T024 [US2] Add jet shooting and projectiles in `src/game/projectile.ts`
- [x] T025 [US2] Add obstacle collision, destruction, and points
- [x] T026 [US2] Implement the difficulty curve by distance in `src/game/difficulty.ts`
- [x] T027 [US2] (proposed) Add fuel drain, fuel depots, fuel HUD, and out-of-fuel crash
- [x] T028 [US2] Render obstacles, shots, and depots with original models
- [x] T029 [US2] Play-test Phase 2 acceptance scenarios, update `WEBSITE_BRIEF.md`, commit

**Checkpoint**: Phase 2 is playable and clearly harder the further you fly.

---

## Phase 3: Moving obstacles (US3)

**Goal**: Moving obstacles that can be avoided or destroyed by shooting.

- [x] T030 [P] [US3] Unit tests for moving obstacle paths and collisions
- [x] T031 [US3] Add moving obstacles with movement patterns, introduced at a set distance
- [x] T032 [US3] Make moving obstacles destructible by shots and award points
- [x] T033 [US3] Render moving obstacles and play-test Phase 3 acceptance scenarios; update `WEBSITE_BRIEF.md`; commit

**Checkpoint**: Phase 3 is playable with moving obstacles.

---

## Phase 4: Enemies that shoot back (US4)

**Goal**: Enemies fire at the jet; the player dodges and shoots back. Decided in d4: the jet has 100 health points, each enemy hit takes 10%, and the flight ends at zero with a SHOT DOWN screen. Other crashes still end the flight immediately. No health pickups.

- [x] T034 [P] [US4] Unit tests for enemy fire timing, enemy projectiles, and hits on the jet
- [x] T035 [US4] Add enemies that appear at a set distance and fire at or toward the jet
- [x] T036 [US4] Add enemy projectiles, hits on the jet, and destroying enemies with shots
- [x] T037 [US4] Render enemies and their fire; play-test Phase 4 acceptance scenarios; update `WEBSITE_BRIEF.md`; commit

**Checkpoint**: Phase 4 is playable with enemies that shoot back.

---

## Phase 5: Polish and release (US5)

**Goal**: Better graphics, sound, menus, high scores, and a web deploy.

- [x] T038 [US5] Improve graphics: lighting, water, terrain, models, and simple effects
- [x] Top-speed steering (p5-4): steering scales from 16 at cruise to 30 at top speed (2395d3a)
- [x] Better graphics (u-4a011355): trees and houses on both banks, shaped boats, ships and enemies, richer lighting, fog, water and banks (d2c8e50)
- [x] T039 [P] [US5] Add original sound effects and music, with mute
- [x] T040 [US5] Add start menu, pause, controls help, and game-over screen
- [x] T041 [US5] Add local high scores in `localStorage`
- [ ] T042 [US5] Check performance (about 60 fps on a mid-range laptop) and test in Chrome, Safari, and Firefox
- [x] T043 [US5] Deploy the static build to the web and record the link: https://diligiteiustitiam.world/river-run/ (intro: https://diligiteiustitiam.world/games/)
- [x] T044 [US5] Update `WEBSITE_BRIEF.md` with release highlights, screenshots, and the link; commit

**Checkpoint**: River Run is released on the web.

---

## Dependencies

- Phase 0 before Phase 1; each later phase builds on the previous one.
- Within Phase 1: tests T005–T008 are written before the matching logic; T011 before T012; T013 before T014; T015–T017 before T018.

## Implementation Strategy

1. Finish Setup and Phase 1, then stop and let Artur play the Phase 1 build.
2. Add one phase at a time, each ending in a playable build.
3. Mark tasks `[X]` as they finish and mirror slice progress on the Nunc Age dashboard.

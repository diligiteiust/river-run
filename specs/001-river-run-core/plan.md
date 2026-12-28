# Implementation Plan: River Run Core

**Branch**: `001-river-run-core` (work stays on `main`; the repo is local only) | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

**Status**: Proposed, pending confirmation in Nunc Age Decisions d2. No game code is written yet.

## Summary

Build River Run, a 3D browser game inspired by River Raid, in five phases: flight over the river; obstacles, shooting, and difficulty; moving obstacles; enemies that shoot back; polish and release. The technical approach is a small TypeScript app built with Vite, rendering with Three.js, with game logic kept in plain TypeScript modules that Vitest can test without a browser.

## Technical Context

**Language/Version**: TypeScript (current stable), ES modules

**Primary Dependencies**: Vite (dev server and build), Three.js (3D rendering)

**Storage**: Browser `localStorage` for high scores and settings (Phase 5, proposed); nothing else

**Testing**: Vitest for unit tests of game logic; manual play in the browser for rendering and feel

**Target Platform**: Desktop web browsers: current Chrome, Safari, and Firefox (proposed), WebGL

**Project Type**: Single-page browser game, static build, no backend

**Performance Goals**: About 60 fps on a mid-range laptop (proposed)

**Constraints**: No install, original assets only, keyboard first (all proposed); keep the code simple

**Scale/Scope**: One player, one endless scrolling level with rising difficulty, a handful of object types

## Constitution Check

*GATE: checked against `.specify/memory/constitution.md`.*

| Principle | Status |
|---|---|
| I. Old-school feel in 3D | Pass: river flight, steering, obstacles, shooting, enemies are all in scope |
| II. Rising difficulty | Pass: difficulty curve by distance in Phase 2, new threats in Phases 3 and 4 |
| III. Web game, no install | Pass: static Vite build |
| IV. Playable at the end of every phase | Pass: each phase ends with a browser build and acceptance checks |
| V. Keep it simple | Pass: three runtime/dev dependencies, no engine or framework beyond Three.js |
| VI. Original work only | Pass: original models and sounds, working title River Run |

Proposed constitution items are pending d2; if Artur changes the stack or phases, this plan is updated.

## Architecture Sketch

Separate simulation from presentation:

- **Input** (`src/input/`): keyboard state mapped to actions (steer left/right, speed up/slow down, shoot, restart, pause).
- **Simulation** (`src/game/`): pure TypeScript, no Three.js imports, advanced by a fixed time step.
  - `river.ts`: procedural river path (center line and width as a function of distance), turns, banks.
  - `jet.ts`: position, speed, movement limits.
  - `collision.ts`: jet against banks, obstacles, and projectiles.
  - `spawner.ts`: places obstacles, fuel depots, moving obstacles, and enemies ahead of the jet.
  - `difficulty.ts`: difficulty level from distance, controlling density, river width, and speed.
  - `scoring.ts`: distance and destruction points.
  - `state.ts`: game states (menu, playing, crashed/game over) and restart.
- **Rendering** (`src/render/`): Three.js scene, camera (chase view behind and above the jet, proposed), lights, river and terrain meshes built from the simulation's river data, jet and object models, simple effects.
- **UI** (`src/ui/`): HUD for distance, score, and fuel; start, pause, and game-over screens.
- **Main loop** (`src/main.ts`): reads input, steps the simulation, syncs the scene, draws the HUD.

The river is generated in chunks ahead of the jet and old chunks are removed, so long flights stay bounded.

Proposed source layout:

```text
index.html
package.json
vite.config.ts
src/
├── main.ts
├── input/
├── game/        # pure logic, unit tested
├── render/      # Three.js
└── ui/          # HUD and screens
tests/
└── unit/        # Vitest tests mirroring src/game
public/          # original assets
```

## Testing

- Unit tests (Vitest) for river generation (continuous, banks ordered, turns within limits), jet movement and speed limits, bank and obstacle collisions, scoring, difficulty curve, fuel drain and refuel, projectile hits, and enemy fire.
- Each phase ends with a manual check of its acceptance scenarios in the browser, and a production build (`vite build`) that loads without errors.
- Performance is spot-checked with the browser's frame counter in Phase 5, and earlier if play feels slow.

## Phasing

See [tasks.md](./tasks.md) for ordered tasks and [../roadmap.md](../roadmap.md) for the phase table. Phase 1 is planned in detail; later phases are outlined and will be refined in their own specs.

## Complexity Tracking

No constitution violations to justify.

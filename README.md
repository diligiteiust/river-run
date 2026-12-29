# River Run

River Run is a 3D browser game inspired by the classic river shooter. You fly a jet over a winding river, steer between the banks, and try to fly as far as you can. The further you fly, the harder it gets.

**Status:** Phase 3 (Moving obstacles) is playable: everything from Phase 2, plus orange boats that appear further along and cross the river. Dodge them or shoot them for points.

## Requirements

- Node.js (developed with Node 26 LTS) and npm
- A desktop browser with WebGL: current Chrome, Safari, or Firefox

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

Then open the local address it prints (usually http://localhost:5173).

## Controls

| Action | Keys |
|---|---|
| Steer left / right | Left / Right arrows, or A / D |
| Speed up / slow down | Up / Down arrows, or W / S |
| Shoot | Space or F |
| Restart after a crash | R, Enter, or Space |

Space shoots while flying and restarts only after a crash. Further along, moving boats cross the river; steer clear or shoot them. Fuel drains over time. Fly over a yellow fuel depot to refuel. Running out of fuel ends the flight. Shooting a depot gives points, but removes it.

The game pauses while the browser tab is hidden.

## Test and build

```bash
npm test        # unit tests for the game logic (Vitest)
npm run build   # type-check and build the static site into dist/
npm run preview # serve the production build locally
```

## Project layout

- `src/game/`: game logic (river, jet, collisions, scoring, state), no Three.js, covered by unit tests
- `src/render/`: Three.js scene, jet model, river rendering
- `src/input/`: keyboard mapping
- `src/ui/`: HUD and crash screen
- `src/main.ts`: main loop with a fixed simulation step
- `tests/unit/`: Vitest tests
- `specs/`, `.specify/`: Spec Kit specs, plans, tasks, and the constitution
- `WEBSITE_BRIEF.md`: product summary for the website

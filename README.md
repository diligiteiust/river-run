# River Run

River Run is a 3D browser game inspired by the classic river shooter. You fly a jet over a winding river, steer between the banks, and try to fly as far as you can. The further you fly, the harder it gets.

**Status:** Phase 4 (Enemies that shoot back) is playable: everything from Phase 3, plus enemies that appear further along, warn before they fire, and shoot at the jet. Dodge their shots or shoot the enemies for points. The jet has 100 health; each enemy hit takes 10%, and at zero the flight ends with SHOT DOWN.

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

Later, dark red enemies appear. An enemy turns yellow just before it fires, and its shot keeps the position the jet was in when the warning started. Steer out of that line to dodge. Each enemy shot that hits removes 10 health from the HEALTH bar. Ten hits end the flight with SHOT DOWN. Hitting a bank, rock, ship, or boat, or running out of fuel, still ends the flight immediately. Health returns to 100 on restart. There are no health pickups.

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

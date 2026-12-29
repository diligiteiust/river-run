# River Run

River Run is a 3D browser game inspired by the classic river shooter. You fly a jet over a winding river, steer between the banks, and try to fly as far as you can. The further you fly, the harder it gets.

[Play online](https://diligiteiustitiam.world/river-run/)

GitHub: [https://github.com/diligiteiust/river-run](https://github.com/diligiteiust/river-run)

<table>
  <tr>
    <td><img src="docs/screenshots/bridge-sunset.png" alt="Jet flying toward a red-and-orange bridge at sunset, with trees and houses on both banks" width="100%"></td>
    <td><img src="docs/screenshots/night-powerup.png" alt="Night flight with a jet headlight approaching a floating green power-up on the river" width="100%"></td>
    <td><img src="docs/screenshots/boss.png" alt="Boss fight against an armored dreadnought warship with a red BOSS health bar" width="100%"></td>
  </tr>
</table>

**Status:** River Run is released and playable online. The game opens on a start menu with controls help and the local top 5 high scores. P or Esc pauses and resumes, and the flight also pauses while the browser tab is hidden. After a crash, the game-over screen shows the distance, the score, and the top 5 high scores, and lets you fly again or return to the menu. Sound effects and music are original, generated with the Web Audio API, and start after the first key press or click. M or the on-screen icon mutes, and the mute choice is remembered. Visual polish adds a sky gradient, water shimmer, explosion particles, and HUD styling. Sideways steering stays the same up to cruise speed and gets faster as the jet speeds up, so at top speed it can follow the sharpest bends. Both banks have low-poly trees (pines, oaks, and poplars) and small houses, and boats, ships, and enemies have shaped hulls.

## Here's how the game was created

This video walks through the whole development of River Run. An AI agent built it from to-do lists in the Nunc Age app instead of from chat.

[![My AI Agent Built a Game From To-Do Lists, Not Chat | Nunc Age](https://i.ytimg.com/vi/WBadPSxN2Lw/maxresdefault.jpg)](https://youtu.be/WBadPSxN2Lw)

Watch on YouTube: https://youtu.be/WBadPSxN2Lw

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
| Start a flight | Enter or Space, or Start flight |
| Pause / resume | P or Esc |
| Mute / unmute | M, or the on-screen sound icon |
| Restart after a crash | R, Enter, or Space |
| Main menu | Main menu button on the pause and game-over screens |

Space shoots while flying and restarts only after a crash. Further along, moving boats cross the river; steer clear or shoot them. Fuel drains over time. To refuel, fly over one of the yellow fuel pads. Each pad covers only part of the river's width and has two bright yellow markers, so steer toward it. Running out of fuel ends the flight. Below 25% fuel, the fuel gauge flashes LOW FUEL and the game beeps, unless sound is muted. Shooting a depot gives 50 points, but removes it so you can no longer refuel there.

Later, dark red enemies appear. An enemy turns yellow just before it fires, and its shot keeps the position the jet was in when the warning started. Steer out of that line to dodge. Each enemy shot that hits removes 10 health from the HEALTH bar. Ten hits end the flight with SHOT DOWN. Hitting a bank, rock, ship, or boat, or running out of fuel, still ends the flight immediately. Health returns to 100 on restart. Floating power-ups appear along the river: a **shield** absorbs one enemy shot or obstacle collision, **spread shot** fires three-way blasts for 10 seconds, and a **repair kit** restores 30 health (up to 100). Player shots pass safely over power-ups.

Sideways steering is 16 units per second at cruise speed and below, and rises steadily to 30 units per second at top speed. That is faster than the river's center moves sideways through the sharpest bends, about 23 units per second, so a fast flight can follow those bends. Low-speed handling is unchanged.

The scenery is original low-poly 3D built in code. Pines, round oaks, tall poplars, and small houses stand on both banks, placed differently along the river and kept off the water. Boats have a shaped hull, a striped side, a cabin with windows, and a small wake. Ships have a shaped hull, containers, and a bridge, and enemies have a shaped hull and deck. The scene uses a hemisphere light and a sun, distance fog that matches the sky, shaded water, and banks with a sandy shore and rolling ground.

## New gameplay features

- **Power-ups:** Shield (absorbs one hit or collision), Spread Shot (3-way shots for 10 seconds), and Repair Kit (+30 health).
- **River islands:** Tree-covered low-poly islands split the river into two flyable channels while widening the banks around them.
- **Bridges:** Span the full river and must be shot down (3 hits, 500 points); each hit flashes the center core.
- **Boss encounters:** Armored dreadnought warships patrol the river and fire telegraphed twin-turret volleys (12 hits, 1500 points). During the fight the jet stays in a fight zone: Up/Down or W/S move it forward and back between the spot where the fight started and just short of the boss, and a short hint says so when the fight starts. Each boss is placed so that, from the start of the fight, straight shots can reach it and its shots can reach the jet, even around river bends. Fuel drain and the speed checkpoint timer pause during the fight, and moving inside the zone does not change the distance or score. Normal flight resumes on defeat.
- **Changing time of day:** Smooth cycle through day, sunset, moonlit night, and dawn as distance increases, with a forward jet headlight keeping the river readable at night.

## Scoring

Distance gives 1 point per 4 units flown. Destroying objects is worth more than flying past them: a rock gives 100 points, a ship 200, a moving boat 300, an enemy 400, a bridge 500, and a boss dreadnought 1500. Destroying a fuel depot gives 50 points.

Destroying objects in a row builds a combo. If the next object, other than a fuel depot, is destroyed within 4 seconds of flight, the combo grows: the second kill in a row adds 25 bonus points, the third adds 50, and so on. Destroying a fuel depot does not start, extend, or break the combo.

Speed checkpoints come every 1000 distance. Reaching the next mark within 30 seconds of flight awards 250 points. Cruise speed would need about 42 seconds, so the bonus needs faster flying, but it is reachable below top speed. The HUD shows the next mark and the time left. Time spent paused or with the tab hidden does not count.

Each award shows a short popup, and the game-over screen shows a breakdown of distance, destroyed, combo, and speed points.

The game pauses while the browser tab is hidden. High scores keep the best 5 flights, with distance and score, in localStorage under river-run-high-scores-v2. Scores from before the scoring change used the old scale, so they are kept under the old key but no longer shown. The new high scores appear on the start menu and the game-over screen. Mute is remembered under river-run-muted.

## Test and build

```bash
npm test        # unit tests for the game logic (Vitest)
npm run build   # type-check and build the static site into dist/
npm run preview # serve the production build locally
```

## Project layout

- `src/game/`: game logic (river, jet, collisions, scoring, state), no Three.js, covered by unit tests
- `src/render/`: Three.js scene, jet model, river rendering, and explosion particles
- `src/input/`: keyboard mapping
- `src/ui/`: HUD, start menu, pause, and game-over screens
- `src/audio/`: procedural sound effects, music, and mute
- `src/main.ts`: main loop with a fixed simulation step
- `tests/unit/`: Vitest tests
- `specs/`, `.specify/`: Spec Kit specs, plans, tasks, and the constitution
- `WEBSITE_BRIEF.md`: product summary for the website

# Website Brief

## Product name

River Run (working title)

## Tagline

Fly the river. Dodge, shoot, and survive as far as you can. (draft)

## Platform / requirements

Web browser game, no install. Target: current desktop Chrome, Safari, and Firefox, with keyboard controls. Built with TypeScript, Vite, and Three.js.

## Key features

Built (Phase 5 in progress, playable locally, not released):

- 3D flight in a jet over a winding river with turns and banks
- Steer left and right, and speed up or slow down, with the keyboard
- Crash into the banks, then restart and fly again
- Distance and score shown while flying and after a crash
- Static rocks and ships to dodge, which crash the jet on contact
- Shoot obstacles with Space or F to destroy them and add points
- Difficulty rises with distance: obstacles appear more often and the river narrows, with a way through always left
- Fuel gauge that drains over time; steer over a small yellow fuel pad to refuel; below 25% fuel the gauge flashes and a short beep sounds; running out ends the flight with an OUT OF FUEL screen
- Shooting a fuel depot gives 80 points, but the depot is then gone
- Moving boats appear further along, from about distance 2000, and cross the river; dodge them or shoot them for points
- Enemies appear further along, from about distance 3700, flash yellow before firing, and shoot toward where the jet was when the warning started
- Health bar starts at 100; each enemy hit takes 10%, and zero health ends the flight with SHOT DOWN. Bank, obstacle, and fuel crashes still end the flight immediately. Health resets on restart; there are no health pickups
- Shoot enemies to destroy them and add points
- Start menu with controls help and the local top 5 high scores
- Pause and resume with P or Esc; the flight also pauses while the tab is hidden
- Game-over screen with distance, score, the top 5 high scores, Fly again, and Main menu
- Local high scores saved in the browser, top 5 by score, with distance and score
- Original sound effects and music generated in the browser; M or the sound icon mutes, and mute is remembered
- Modest visual polish: sky gradient, water shimmer, explosion particles when an object is destroyed or the jet crashes, and HUD styling

Planned:

- Top-speed steering, if that change is chosen
- Web release, once a host is chosen

## Pricing / links

TBD

## Screenshots / assets

No screenshots saved in the repo yet. All visuals are original, built from simple 3D shapes (jet, river, banks, terrain).

## Latest release highlights

No public release yet. Phase 5 polish built so far (2026-12-28): start menu, pause, game-over screen, local top 5 high scores, original procedural sound and music with mute, and modest visual polish. The earlier flight, obstacles, fuel, boats, enemies, and health are unchanged. Top-speed steering and publishing are still open.

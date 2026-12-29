# Website Brief

## Product name

River Run (working title)

## Tagline

Fly the river. Dodge, shoot, and survive as far as you can. (draft)

## Platform / requirements

Web browser game, no install. Target: current desktop Chrome, Safari, and Firefox, with keyboard controls. Built with TypeScript, Vite, and Three.js.

## Key features

Built (first public release):

- 3D flight in a jet over a winding river with turns and banks
- Steer left and right, and speed up or slow down, with the keyboard
- Crash into the banks, then restart and fly again
- Distance and score shown while flying and after a crash
- Static rocks and ships to dodge, which crash the jet on contact
- Shoot obstacles with Space or F to destroy them and add points
- Difficulty rises with distance: obstacles appear more often and the river narrows, with a way through always left
- Fuel gauge that drains over time; steer over a small yellow fuel pad to refuel; below 25% fuel the gauge flashes and a short beep sounds; running out ends the flight with an OUT OF FUEL screen
- Shooting a fuel depot gives 50 points, but the depot is then gone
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
- Sideways steering stays at 16 units per second up to cruise speed and rises to 30 at top speed, so the jet can follow the sharpest bends at top speed
- Low-poly trees (pines, oaks, and poplars) and small houses on both banks, placed with variety and kept off the water
- Boats with a shaped hull, cabin, color stripes, and a small wake; ships and enemies also have shaped hulls and extra detail
- Hemisphere light plus a sun, distance fog matched to the sky, shaded water, and banks with a sandy shore and rolling ground

- Scoring update, built locally and not yet on the live website: distance gives 1 point per 4 units; destroying a rock, ship, boat, or enemy gives 100, 200, 300, or 400 points; destroying objects in a row adds a combo bonus; speed checkpoints every 1000 distance award 250 points when reached within 30 seconds of flight
- The HUD shows the next checkpoint and the time left, each award shows a short popup, and the game-over screen shows a score breakdown

Released on the Diligite Iustitiam website (repo diligiteiust/mainwebsite), with source in the public GitHub repo diligiteiust/river-run.

## Pricing / links

- Play online: https://diligiteiustitiam.world/river-run/
- Intro page: https://diligiteiustitiam.world/games/
- GitHub: https://github.com/diligiteiust/river-run
- How the game was created: https://youtu.be/WBadPSxN2Lw

## Screenshots / assets

All visuals are original, built from simple 3D shapes in code (jet, river, banks, terrain, trees, houses, boats).

- docs/screenshots/menu.png: start menu
- docs/screenshots/river-start.png: early flight, trees and houses on both banks
- docs/screenshots/river-ship.png: a ship on the river
- docs/screenshots/river-boat.png: a boat with cabin and wake
- docs/screenshots/river-enemy.png: an enemy boat. Enemies normally appear later; this shot moved their start earlier only for the picture.
- docs/screenshots/bridge-sunset.png: bridge at sunset
- docs/screenshots/night-powerup.png: night flight with a power-up
- docs/screenshots/boss.png: boss fight

## Latest release highlights

**Phase 6 gameplay features (2026-12-29, not yet on the live website):** Added five new features to make flights more varied: floating power-ups (shield, spread shot, and repair kit), tree-covered islands that split the river into two channels, multi-hit bridges that span the river and must be shot down (500 points), armored boss dreadnought encounters with telegraphed twin-turret volleys (1500 points, pausing fuel drain and the speed checkpoint timer while active), and a smooth day-to-sunset-to-night-to-dawn cycle with a jet headlight for night readability.

**Scoring update (2026-12-29, not yet on the live website):** Distance now gives 1 point per 4 units, so destroying objects is worth clearly more than passing them. Destroying objects in a row adds a combo bonus, and reaching each 1000-distance checkpoint within 30 seconds of flight awards 250 points. Award popups, a checkpoint timer, and a game-over breakdown were added. High scores start fresh on the new scale; older scores are kept but no longer shown.


**First public release (2026-12-28):** River Run is playable at https://diligiteiustitiam.world/river-run/, and its source is public on GitHub.

- **Phase 1:** Fly a 3D jet over a winding river, control speed, avoid the banks, and score by distance.
- **Phase 2:** Dodge or shoot rocks and ships. The river narrows and obstacles become more frequent further on, and fuel must be refilled at depots.
- **Phase 3:** Moving boats cross the river further along; dodge them or shoot them for points.
- **Phase 4:** Enemies warn before firing and can be destroyed. Each hit removes 10% health, and ten hits shoot the jet down.
- **Phase 5:** Start menu, pause, game-over screen, local top 5 high scores, original sound effects and music with mute, and steering that gets faster above cruise speed.
- **Graphics upgrade:** Trees and houses line both banks, boats, ships, and enemies have more detailed models, and lighting, fog, water, and terrain are improved.
- **Fixes:** Widened the river, matched bank collisions to the drawn wings, stopped development updates from ending flights mid-flight, made fuel depots smaller marked pads, and added a low-fuel warning.

**Boss fix (2026-12-29, not yet on the live website):** Every boss is placed so it can be reached by straight shots from the start of the fight, and during a boss fight the speed keys move the jet forward and back inside the fight zone, so a boss behind a river bend can still be hit.

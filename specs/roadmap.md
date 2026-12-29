# River Run Roadmap

High-level phases for River Run, a 3D browser game inspired by River Raid. Status values: proposed, planned, in progress, done.

The phases were confirmed by Artur in Nunc Age Decisions d2 (2026-12-28).

| ID | Intent | Scope | Dependencies | Status |
|---|---|---|---|---|
| 000 | Define the game | Constitution, roadmap, and spec 001 from Artur's description | Artur's game description | done |
| 001 | Phase 1, Flight over the river | 3D scene, scrolling river with turns and banks, jet steering and speed up/slow down, crashing into banks, distance and score, restart | 000, plan confirmation (d2) | done |
| 002 | Phase 2, Obstacles and difficulty | Static obstacles, shooting, difficulty curve rising with distance, fuel gauge and fuel depots like the original | 001, fuel confirmed (d3) | done |
| 003 | Phase 3, Moving obstacles | Moving boats that cross the river further along; dodge them or destroy them by shooting | 002 | done |
| 004 | Phase 4, Enemies that shoot back | Enemies that fire at the jet, dodging enemy fire, destroying enemies by shooting; health points, each enemy hit takes 10% (d4) | 003 | done |
| 005 | Phase 5, Polish and release | Better graphics, sound, menus, high scores, web deploy | 004 | done |

| 006 | More points | Speed checkpoints, higher destruction points, combos, award popups, and score breakdown | 005 | done |
| 007 | Phase 6, New gameplay features | Power-ups, river islands, bridges, boss encounters, and changing time of day | 006 | in progress |
Details for the core game: [001-river-run-core/spec.md](./001-river-run-core/spec.md), [plan](./001-river-run-core/plan.md), [tasks](./001-river-run-core/tasks.md).

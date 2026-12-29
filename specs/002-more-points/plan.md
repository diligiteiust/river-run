# Implementation Plan: More points

**Spec**: [spec.md](./spec.md)

## Summary

Rebalance scoring so destroying objects matters more than distance, add combos and timed speed checkpoints, and show awards in the HUD, popups, and game-over breakdown.

## Technical Context

TypeScript, Vite, Three.js, Vitest. Game logic stays in `src/game/` without Three.js or DOM.

## Design

- `src/game/scoring.ts`: distance points (1 per 4 units), destroy values, combo and checkpoint constants.
- `src/game/awards.ts`: combo state, checkpoint timer and marks, popups, breakdown.
- `src/game/state.ts`: calls the awards logic each flight step and on each destroyed object.
- HUD shows next mark and time left, plus popups. Game-over screen shows the breakdown.
- High scores move to a new storage key so old-scale scores are not compared with new ones.

## Slices

1. Scoring balance, combos, and speed checkpoints in game logic, with tests.
2. HUD checkpoint readout, popups, and game-over breakdown.
3. High score handling, docs.

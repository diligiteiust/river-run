# Implementation Plan: New Gameplay Features

**Spec**: [spec.md](./spec.md)

## Summary

Add five modular features in `src/game/`, `src/render/`, `src/ui/`, and `src/audio/`, spaced deterministically along the river so layouts never overlap into impossible situations.

## Spacing Layout (mod 3400)

- Depots: 800, 1650, 2500, 3350 (every 850)
- Power-ups: 980, 1830, 2680, 3530 (every 850; 170+ from islands, 180 from depots)
- Islands: 1150, 2850 (every 1700; half-length 55, smooth widening +/-100)
- Bridges: 1450, 3150 (every 1700; 300 from islands, 200 from depots)
- Bosses: 2250, 5650 (every 3400; 250+ from depots, 600+ from islands, 800+ from bridges)

## Slices

1. Power-ups (shield, spread shot, repair kit)
2. Islands that split the river into two channels
3. Bridges that must be shot down
4. Boss encounter with fair timer/fuel pause
5. Changing time of day (day, sunset, night, dawn)
6. Playtest, screenshots, and docs

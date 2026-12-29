# Feature Specification: New Gameplay Features

**Feature Branch**: `003-new-features`

**Created**: 2026-12-29

**Status**: In progress

**Input**: Add five features to make River Run more interesting: power-ups (shield, spread shot, repair kit), islands that split the river into two channels, bridges that must be shot down, a boss encounter, and changing time of day.

## User Scenarios & Testing

### User Story 1 - Power-ups (Priority: P1)
Floating pickups appear on the river: shield (absorbs one enemy shot or obstacle collision), spread shot (fires three shots for 10 seconds), and repair kit (restores 30 health). Flying over a pickup collects it; player shots do not destroy pickups.

### User Story 2 - Islands (Priority: P1)
Islands split the river into left and right channels. The river widens smoothly around each island so both channels comfortably fit the jet. Touching an island crashes the jet; obstacles, depots, boats, and enemies stay clear of islands.

### User Story 3 - Bridges (Priority: P1)
Bridges span the river from bank to bank and must be shot down before the jet reaches them. Bridges are visible early, take 3 hits (destroyable even at top speed), award 500 points (counting in combos), and crash the jet if hit intact.

### User Story 4 - Boss encounter (Priority: P1)
Every 3400 distance starting at 2250, a large armored boss ship engages the jet. During the fight, forward river travel, fuel drain, and the speed checkpoint timer pause so the encounter stays fair. The boss patrols sideways and fires telegraphed volleys. Destroying it (12 hits) awards 1500 points and resumes flight.

### User Story 5 - Changing time of day (Priority: P2)
As distance increases, the sky, fog, and lighting cycle smoothly through day, sunset, night, and dawn. Night stays readable with moonlight and a jet glow.

## Requirements

- **FR-001**: Power-ups appear at deterministic intervals (starting at 980, every 850) clear of depots, islands, bridges, and bosses.
- **FR-002**: Islands appear at deterministic intervals (starting at 1150, every 1700); river widens around each island so both channels exceed 2x jet width.
- **FR-003**: Bridges appear at deterministic intervals (starting at 1450, every 1700), take 3 hits, and award 500 points.
- **FR-004**: Bosses appear every 3400 starting at 2250, take 12 hits, pause fuel drain and speed checkpoint timer while active, and award 1500 points.
- **FR-005**: Time of day cycles over 4500 distance units with readable night lighting.
- **FR-006**: All logic lives in `src/game/` with unit tests; all visuals are original low-poly 3D and all audio is procedural.

# Feature Specification: More points

**Feature Branch**: `002-more-points`

**Created**: 2026-12-29

**Status**: Built locally, not yet on the live website

**Input**: "Update the game to award points for specific achievements: 1. Speed - reaching certain marks, like distance within specific time limits 2. Award points for destroying objects instead of just passing by them"

## User Scenarios & Testing

### User Story 1 - Speed checkpoints (Priority: P1)

Every 1000 distance, the player earns bonus points for reaching the next mark within a time limit. The HUD shows the next mark and the seconds left.

**Acceptance Scenarios**:

1. **Given** a flight, **When** the jet reaches the next 1000-distance mark within 30 seconds of flight, **Then** 250 bonus points are awarded and a popup says so.
2. **Given** a flight, **When** the mark is reached after 30 seconds, **Then** no bonus is awarded and the next segment starts.
3. **Given** the game is paused or the tab is hidden, **When** time passes, **Then** the checkpoint timer does not advance.

### User Story 2 - Destruction and combos (Priority: P1)

Destroying objects is worth clearly more than passing them, and destroying several in a row adds a combo bonus.

**Acceptance Scenarios**:

1. **Given** the new scoring, **When** the score is computed, **Then** distance gives 1 point per 4 units, and destroyed objects give rock 100, ship 200, boat 300, enemy 400, depot 50.
2. **Given** a kill, **When** another object other than a depot is destroyed within 4 seconds, **Then** the combo grows and adds 25 points times the number of earlier kills in the combo.
3. **Given** a depot is destroyed, **Then** it gives its points but does not start, extend, or break the combo.

### User Story 3 - Feedback (Priority: P2)

Each award shows a brief popup, and the game-over screen shows a short breakdown.

## Requirements

- **FR-001**: Distance points are floor(distance / 4).
- **FR-002**: Checkpoints every 1000 distance, 30 second limit, 250 points.
- **FR-003**: Combo window 4 seconds, +25 per combo step.
- **FR-004**: Popup for each award; breakdown on game over.
- **FR-005**: Old high scores from the old scale are not mixed with new scores.
- **FR-006**: Scoring logic lives in `src/game/` with unit tests.

# Feature Specification: River Run Core

**Feature Branch**: `001-river-run-core`

**Created**: 2026-12-28

**Status**: Confirmed in Nunc Age Decisions d2 (2026-12-28); Phase 1 done

**Input**: Artur's description: "Create an old school game based on the River ride game. It will be a web game. And our version would be a 3d game with better graphics. The player flights a jet over the river, which has some turns and obstacles and the further you fly, the more difficult it gets. At some point, there would be moving obstacles that the jet has to either avoid or destroy by shooting at them. Finally there would be enemies shooting at the jet, so the player has to avoid being shoot and can shoot back to destroy enemies."

## Overview

**What**: River Run is a 3D browser game in the spirit of the classic river shooter. The player flies a jet over a winding river, steers between the banks, and flies as far as possible. The further the flight goes, the harder it gets: first static obstacles, then moving obstacles that can be dodged or shot, then enemies that shoot back.

**Why**: Artur wants an old-school game he can play in a web browser, with a 3D look and better graphics than the original. This spec covers the whole game at a high level and defines Phase 1 in detail. Later phases get their own specs when they start.

**Scope of this spec**: the core game loop across all five roadmap phases (see [../roadmap.md](../roadmap.md)). Implementation starts with Phase 1 only; d2 is confirmed.

Items marked "(proposed)" are agent suggestions, not stated by Artur. The plan, stack, and phases were confirmed in Decisions d2; fuel (FR-012) is still open.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Fly the jet over the river (Priority: P1) — Phase 1

The player opens the game in a browser and sees a 3D jet flying over a river. The river scrolls toward the player and bends left and right between its banks. The player steers left and right and speeds up or slows down. Touching a bank crashes the jet. The game shows distance flown and score, and the player can restart after a crash.

**Why this priority**: This is the core of the game. Without flight, the river, and crashing, nothing else can be built or tested.

**Independent Test**: Open the build in a browser, fly through several turns, steer into a bank on purpose, see the crash and the score, and restart.

**Acceptance Scenarios**:

1. **Given** the game is loaded, **When** the player starts, **Then** a 3D scene shows the jet above a river with visible banks, and the river scrolls forward.
2. **Given** the jet is flying, **When** the player presses left or right, **Then** the jet moves sideways smoothly, and the river ahead shows turns.
3. **Given** the jet is flying, **When** the player speeds up or slows down, **Then** the river scrolls faster or slower, within a minimum and maximum speed.
4. **Given** the jet is flying, **When** the jet touches a river bank, **Then** the jet crashes, the flight ends, and the final distance and score are shown.
5. **Given** the flight has ended, **When** the player chooses restart, **Then** a new flight starts from the beginning with distance and score reset to zero.
6. **Given** the jet is flying, **When** distance increases, **Then** the distance and score shown on screen increase.

---

### User Story 2 - Dodge or shoot static obstacles as difficulty rises (Priority: P2) — Phase 2

As the player flies further, static obstacles (for example rocks, bridges, or ships) appear in the river. The player can steer around them or shoot them to destroy them. Obstacles become more frequent and the river narrower as distance grows. Fuel pickups like the original are proposed: fuel drains over time, and flying over a fuel depot refills it.

**Why this priority**: Obstacles and rising difficulty are the heart of the challenge Artur described.

**Independent Test**: Fly far enough to meet obstacles, crash into one, restart, shoot one, and watch obstacles get denser further along.

**Acceptance Scenarios**:

1. **Given** the jet has flown some distance, **When** a static obstacle appears ahead, **Then** the player can steer around it or shoot it.
2. **Given** an obstacle is ahead, **When** the jet hits it, **Then** the jet crashes and the flight ends.
3. **Given** an obstacle is ahead, **When** the player's shot hits it, **Then** the obstacle is destroyed, the jet can fly through, and points are added.
4. **Given** the flight continues, **When** distance grows, **Then** obstacles appear more often and the path gets harder, following a defined difficulty curve.
5. **(proposed)** **Given** fuel is draining, **When** the jet flies over a fuel depot, **Then** fuel is refilled; **When** fuel reaches zero, **Then** the flight ends.

---

### User Story 3 - Handle moving obstacles (Priority: P3) — Phase 3

At some point further along, obstacles start to move (for example boats or drifting objects crossing the river). The jet must either avoid them or destroy them by shooting.

**Why this priority**: Artur named moving obstacles as the next step after static obstacles.

**Independent Test**: Reach the distance where moving obstacles appear, dodge one, and shoot another.

**Acceptance Scenarios**:

1. **Given** the jet reaches the moving-obstacle distance, **When** play continues, **Then** moving obstacles appear and move across or along the river.
2. **Given** a moving obstacle is on a collision path, **When** the player steers clear, **Then** the jet passes safely.
3. **Given** a moving obstacle is ahead, **When** the player shoots and hits it, **Then** it is destroyed and points are added.
4. **Given** a moving obstacle is on a collision path, **When** the jet hits it, **Then** the jet crashes.

---

### User Story 4 - Fight enemies that shoot back (Priority: P4) — Phase 4

Finally, enemies appear that shoot at the jet. The player has to avoid being shot and can shoot back to destroy the enemies.

**Why this priority**: Artur described this as the final stage of difficulty.

**Independent Test**: Reach the distance where enemies appear, get hit by enemy fire, restart, dodge enemy fire, and destroy an enemy by shooting it.

**Acceptance Scenarios**:

1. **Given** the jet reaches the enemy distance, **When** play continues, **Then** enemies appear and fire projectiles at or toward the jet.
2. **Given** an enemy projectile is heading for the jet, **When** the player steers out of its path, **Then** the jet is not hit.
3. **Given** an enemy projectile reaches the jet, **When** it hits, **Then** the jet loses 10% of its maximum health; **When** health reaches zero, **Then** the flight ends with a SHOT DOWN screen. Decided by Artur in d4: health points, each hit takes 10% of health points.
4. **Given** an enemy is ahead, **When** the player shoots and hits it, **Then** the enemy is destroyed and points are added.

---

### User Story 5 - Enjoy a polished game and keep high scores (Priority: P5) — Phase 5

The player gets better graphics, sound and music, a start menu and pause, a game-over screen, and local high scores, and can play the game from a public web link.

**Why this priority**: Polish and release come after the gameplay works.

**Independent Test**: Play from the deployed link, from the menu through a flight to game over, and see the high score saved after reloading the page.

**Acceptance Scenarios**:

1. **Given** the deployed game, **When** the player opens the link, **Then** a start menu appears and the game runs in current desktop Chrome, Safari, and Firefox.
2. **Given** a flight ends with a new best score, **When** the game-over screen shows, **Then** the high score is saved in the browser and shown on the next visit.
3. **Given** the game is running, **When** the player pauses, **Then** the game stops until resumed, and sound can be muted.

### Edge Cases

- The browser window is resized or is narrow: the view should adapt without hiding the jet or the banks.
- The tab loses focus: the game should pause (proposed) so the player does not crash unseen.
- Keys are held down or several keys are pressed at once: movement stays within limits and does not jump.
- Very long flights: the river keeps generating ahead without gaps, and memory stays bounded.
- The jet flies at minimum speed: it still moves forward, so the game cannot stall forever (proposed).
- WebGL is unavailable: show a short message instead of a blank page (proposed).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The game MUST run in a desktop web browser with no install.
- **FR-002**: The game MUST show a 3D scene with a jet flying over a river that has banks and turns.
- **FR-003**: The river MUST scroll forward continuously and be generated ahead of the jet without visible gaps.
- **FR-004**: The player MUST be able to steer the jet left and right.
- **FR-005**: The player MUST be able to speed up and slow down the jet, within a minimum and maximum speed.
- **FR-006**: The jet MUST crash when it touches a river bank, ending the flight.
- **FR-007**: The game MUST show distance flown and score during the flight and at the end.
- **FR-008**: The player MUST be able to restart after a crash.
- **FR-009**: The game MUST add static obstacles that the jet crashes into on contact.
- **FR-010**: The player MUST be able to shoot forward and destroy obstacles that can be destroyed.
- **FR-011**: Difficulty MUST increase with distance flown (more obstacles, tighter river, faster pace, or a mix).
- **FR-012** (proposed): The jet MUST use fuel over time, refuel at fuel depots, and crash when fuel runs out.
- **FR-013**: The game MUST add moving obstacles that the player can avoid or destroy by shooting.
- **FR-014**: The game MUST add enemies that shoot at the jet; the player MUST be able to dodge enemy fire and destroy enemies by shooting.
- **FR-015** (proposed): Controls are keyboard first.
- **FR-016** (proposed): The game keeps a local high score in the browser.
- **FR-017** (proposed): All art, sound, and names are original; the working title is "River Run".

### Key Entities

- **Jet**: the player's aircraft; position, speed, state (flying, crashed), fuel (proposed).
- **River**: the winding path ahead; center line, width, banks, turns, generated by distance.
- **Obstacle**: static or moving object in the river; position, movement, destructible or not, points.
- **Projectile**: a shot from the jet or from an enemy; position, direction, owner.
- **Enemy**: an object that shoots at the jet; position, movement, fire timing, points.
- **Fuel depot** (proposed): a pickup that refills fuel.
- **Score**: distance points plus points for destroyed objects; best score.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time player can start flying and steer within 10 seconds of opening the page, with no instructions beyond on-screen controls.
- **SC-002**: Phase 1 can be played from start to crash and restart in current desktop Chrome, Safari, and Firefox.
- **SC-003** (proposed): The game holds about 60 fps on a mid-range laptop during normal play.
- **SC-004**: In playtests, the first minute is easy to survive and later stretches are clearly harder, matching the rising difficulty.
- **SC-005**: Each phase ends with a build Artur can open and test against that phase's acceptance scenarios.

## Open Questions

These can be answered later in Nunc Age Decisions; none blocks Phase 1 except the plan confirmation (d2).

1. Confirm the proposed stack (TypeScript, Vite, Three.js), keyboard-first controls, and the five phases (d2). Answered: confirmed, "Looks good, start Phase 1".
2. Fuel: should the game include fuel and fuel depots like the original? (proposed for Phase 2)
3. Lives: one crash ends the game, or does the player have several lives? Answered in d4: add health points (100); each enemy hit takes 10% of health points, so ten hits end the flight. Bank, obstacle, and fuel crashes still end the flight immediately. No health pickups for now.
4. Camera: behind and above the jet (chase view), or a higher top-down-like 3D view?
5. Controls: which keys, and should touch or gamepad be supported later?
6. Sound: wanted from the start, or only in Phase 5?
7. Release: where should the web version be hosted?

## Assumptions

- Desktop browsers are the target; mobile and touch are out of scope for now (proposed).
- The game is single-player and needs no server or accounts; high scores are stored locally (proposed).
- "River ride" in the description means the classic River Raid; the remake uses original assets and the name River Run (proposed).
- The river scrolls toward the player while the jet stays near the bottom of the view, as in the classic game (proposed).

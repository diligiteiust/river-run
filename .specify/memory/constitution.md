# River Run Constitution

River Run is an old-school, 3D web game inspired by River Raid. The player flies a jet over a winding river with turns and obstacles. The further the jet flies, the more difficult the game gets. Later, moving obstacles must be avoided or destroyed by shooting, and enemies shoot at the jet, so the player must dodge their fire and can shoot back to destroy them.

Items marked "(proposed, pending confirmation in Decisions d2)" are defaults suggested by the agent, not rules Artur has stated. They become binding once d2 is answered.

## Core Principles

### I. Faithful old-school feel, in 3D
The game keeps the simple, fast, score-chasing feel of the classic river shooter: fly forward, steer through a winding river, dodge or shoot what is in the way, and survive as far as possible. Our version presents this in 3D with better graphics than the original.

### II. Rising difficulty
Difficulty increases with distance flown. Static obstacles come first, then moving obstacles that can be avoided or destroyed, then enemies that shoot back. Each step should be introduced gradually so the game stays fair and readable.

### III. Web game, no install
The game is a web game that runs in the browser. (proposed, pending confirmation in Decisions d2) It targets current desktop Chrome, Safari, and Firefox, with no install and no backend.

### IV. Playable at the end of every phase
(proposed, pending confirmation in Decisions d2) Every phase ends in a playable, testable build that Artur can open in a browser and try. Work is split into rough, testable slices tracked on the Nunc Age dashboard.

### V. Keep it simple
(proposed, pending confirmation in Decisions d2) Prefer the smallest design that works. Avoid over-engineering, extra frameworks, and features nobody asked for. Artur has not made a game before, so the project, its commands, and its explanations should stay easy to follow.

### VI. Original work only
(proposed, pending confirmation in Decisions d2) Use original assets only: no copied Activision River Raid art, sound, names, or level layouts. The working title is "River Run".

## Technology and Quality Standards

- (proposed, pending confirmation in Decisions d2) Stack: TypeScript, Vite, and Three.js.
- (proposed, pending confirmation in Decisions d2) Controls: keyboard first (arrow keys or WASD to steer and change speed, a key to shoot).
- (proposed, pending confirmation in Decisions d2) Testing: unit tests with Vitest for game logic (river generation, collisions, scoring, difficulty, fuel). Rendering is checked by playing the build.
- (proposed, pending confirmation in Decisions d2) Performance: target 60 fps on a mid-range laptop.
- Game logic is kept separate from rendering so it can be tested without a browser.

## Development Workflow

- Specs, plans, and tasks live in git under `.specify/` and `specs/`. The Nunc Age dashboard (Decisions, Phases, Current Phase, Fixes) is the shared control panel.
- Before building a phase, break it into rough slices in Current Phase. If scope or trade-offs are unclear, add a Decisions item and wait for the answer.
- Mark each finished slice done in Nunc Age and check off the matching tasks in `tasks.md`.
- Update `WEBSITE_BRIEF.md` whenever user-facing features or releases change.
- Commit small, working steps with clear messages.

## Governance

This constitution guides all specs, plans, and code for River Run. Proposed items are confirmed or changed by Artur through Decisions on the Nunc Age dashboard. Amendments are recorded here with a version bump and date.

**Version**: 1.0.0 | **Ratified**: 2026-12-28 (proposed items pending d2) | **Last Amended**: 2026-12-28

import { riverCenter } from "./river";
import { createJetState, updateJet, type Controls, type Jet } from "./jet";
import { hitsBank, overlapsObject } from "./collision";
import { obstaclesBetween, type RiverObject } from "./spawner";

export type Phase = "flying" | "crashed";
export type CrashCause = "bank" | "obstacle";

export interface GameState {
  phase: Phase;
  jet: Jet;
  distance: number;
  crashCause: CrashCause | null;
  /** Obstacles near the jet; destroyed ones stay in the list until they scroll away. */
  objects: RiverObject[];
}

export function newGame(): GameState {
  return { phase: "flying", jet: createJetState(riverCenter(0)), distance: 0, crashCause: null, objects: [] };
}

/** Advance one simulation step. Nothing moves once crashed. */
export function stepGame(state: GameState, controls: Controls, dt: number): void {
  if (state.phase !== "flying") return;
  state.distance += updateJet(state.jet, controls, dt);
  if (hitsBank(state.jet.x, state.distance)) {
    state.phase = "crashed";
    state.crashCause = "bank";
    return;
  }
  updateObjects(state);
  for (const o of state.objects) {
    if (!o.destroyed && overlapsObject(state.jet.x, state.distance, o)) {
      state.phase = "crashed";
      state.crashCause = "obstacle";
      return;
    }
  }
}

const AHEAD = 260;
const BEHIND = 30;

/** Bring in obstacles ahead of the jet and drop the ones far behind. */
function updateObjects(state: GameState): void {
  const known = new Set(state.objects.map((o) => o.id));
  for (const o of obstaclesBetween(state.distance - BEHIND, state.distance + AHEAD)) {
    if (!known.has(o.id)) state.objects.push(o);
  }
  state.objects = state.objects.filter((o) => o.d >= state.distance - BEHIND);
}

/** Restart after a crash: a fresh flight from the beginning. */
export function restart(state: GameState): GameState {
  return state.phase === "crashed" ? newGame() : state;
}

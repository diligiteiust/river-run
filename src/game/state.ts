import { riverCenter } from "./river";
import { createJetState, updateJet, type Controls, type Jet } from "./jet";
import { hitsBank } from "./collision";

export type Phase = "flying" | "crashed";

export interface GameState {
  phase: Phase;
  jet: Jet;
  distance: number;
}

export function newGame(): GameState {
  return { phase: "flying", jet: createJetState(riverCenter(0)), distance: 0 };
}

/** Advance one simulation step. Nothing moves once crashed. */
export function stepGame(state: GameState, controls: Controls, dt: number): void {
  if (state.phase !== "flying") return;
  state.distance += updateJet(state.jet, controls, dt);
  if (hitsBank(state.jet.x, state.distance)) state.phase = "crashed";
}

/** Restart after a crash: a fresh flight from the beginning. */
export function restart(state: GameState): GameState {
  return state.phase === "crashed" ? newGame() : state;
}

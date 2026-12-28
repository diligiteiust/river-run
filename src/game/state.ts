import { riverCenter } from "./river";
import { createJetState, updateJet, type Controls, type Jet } from "./jet";
import { hitsBank, overlapsObject } from "./collision";
import { obstaclesBetween, type RiverObject } from "./spawner";
import { FIRE_COOLDOWN, SHOT_RANGE, SHOT_SPEED, shotHits, type Shot } from "./projectile";

export type Phase = "flying" | "crashed";
export type CrashCause = "bank" | "obstacle";

export interface GameState {
  phase: Phase;
  jet: Jet;
  distance: number;
  crashCause: CrashCause | null;
  /** Obstacles near the jet; destroyed ones stay in the list until they scroll away. */
  objects: RiverObject[];
  shots: Shot[];
  fireCooldown: number;
  /** Points from destroyed objects. */
  bonus: number;
}

export function newGame(): GameState {
  return { phase: "flying", jet: createJetState(riverCenter(0)), distance: 0, crashCause: null, objects: [], shots: [], fireCooldown: 0, bonus: 0 };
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
  updateShots(state, controls.fire, dt);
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

/** Fire if the trigger is held and the cooldown is over, move shots forward, and destroy obstacles they hit. */
function updateShots(state: GameState, fire: boolean, dt: number): void {
  state.fireCooldown = Math.max(0, state.fireCooldown - dt);
  if (fire && state.fireCooldown === 0) {
    state.shots.push({ x: state.jet.x, d: state.distance + 3 });
    state.fireCooldown = FIRE_COOLDOWN;
  }
  for (const shot of state.shots) {
    shot.d += SHOT_SPEED * dt;
    for (const o of state.objects) {
      if (!o.destroyed && shotHits(shot, o)) {
        o.destroyed = true;
        state.bonus += o.points;
        shot.d = Infinity; // mark the shot as spent
        break;
      }
    }
  }
  state.shots = state.shots.filter((shot) => shot.d !== Infinity && shot.d < state.distance + SHOT_RANGE);
}

import { riverCenter } from "./river";
import { createJetState, updateJet, type Controls, type Jet } from "./jet";
import { hitsBank, overlapsObject } from "./collision";
import { depotsBetween, obstaclesBetween, type RiverObject } from "./spawner";
import { boatsBetween, moveBoats } from "./moving";
import { ENEMY_FIRE_INTERVAL, ENEMY_FIRE_RANGE, ENEMY_SHOT_SPEED, ENEMY_TELEGRAPH, enemiesBetween, enemyShotHitsJet, type EnemyShot } from "./enemies";
import { FUEL_MAX, drainFuel, refuel } from "./fuel";
import { bonusPoints, newAwards, recordDestroy, updateAwards, type Awards } from "./awards";

export const HEALTH_MAX = 100;
export const ENEMY_HIT_DAMAGE = 10;
import { FIRE_COOLDOWN, SHOT_RANGE, SHOT_SPEED, shotHits, type Shot } from "./projectile";

export type Phase = "flying" | "crashed";
export type CrashCause = "bank" | "obstacle" | "fuel" | "shot";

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
  /** Fuel left, from 0 to FUEL_MAX. */
  fuel: number;
  /** Shots fired by enemies, moving toward the jet. */
  enemyShots: EnemyShot[];
  /** Health points, from 0 to HEALTH_MAX. */
  health: number;
  /** Combo, speed checkpoint, and popup state. */
  awards: Awards;
}

export function newGame(): GameState {
  return { phase: "flying", jet: createJetState(riverCenter(0)), distance: 0, crashCause: null, objects: [], shots: [], fireCooldown: 0, bonus: 0, fuel: FUEL_MAX, enemyShots: [], health: HEALTH_MAX, awards: newAwards() };
}

/** Advance one simulation step. Nothing moves once crashed. */
export function stepGame(state: GameState, controls: Controls, dt: number): void {
  if (state.phase !== "flying") return;
  state.distance += updateJet(state.jet, controls, dt);
  updateAwards(state.awards, state.distance, dt);
  state.bonus = bonusPoints(state.awards);
  if (hitsBank(state.jet.x, state.distance)) {
    state.phase = "crashed";
    state.crashCause = "bank";
    return;
  }
  updateObjects(state);
  moveBoats(state.objects, dt);
  updateShots(state, controls.fire, dt);
  updateEnemyFire(state, dt);
  applyEnemyHits(state);
  if (state.phase !== "flying") return;
  updateFuel(state, dt);
  if (state.crashCause === "fuel") return;
  for (const o of state.objects) {
    if (o.kind !== "depot" && !o.destroyed && overlapsObject(state.jet.x, state.distance, o)) {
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
  for (const o of depotsBetween(state.distance - BEHIND, state.distance + AHEAD)) {
    if (!known.has(o.id)) state.objects.push(o);
  }
  for (const o of boatsBetween(state.distance - BEHIND, state.distance + AHEAD)) {
    if (!known.has(o.id)) state.objects.push(o);
  }
  for (const o of enemiesBetween(state.distance - BEHIND, state.distance + AHEAD)) {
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
        recordDestroy(state.awards, o.kind);
        state.bonus = bonusPoints(state.awards);
        shot.d = Infinity; // mark the shot as spent
        break;
      }
    }
  }
  state.shots = state.shots.filter((shot) => shot.d !== Infinity && shot.d < state.distance + SHOT_RANGE);
}

/** Fuel drains over time; flying over a depot refuels; running out ends the flight. */
function updateFuel(state: GameState, dt: number): void {
  state.fuel = drainFuel(state.fuel, dt);
  for (const o of state.objects) {
    if (o.kind === "depot" && !o.destroyed && overlapsObject(state.jet.x, state.distance, o)) {
      state.fuel = refuel(state.fuel, dt);
    }
  }
  if (state.fuel <= 0) {
    state.phase = "crashed";
    state.crashCause = "fuel";
  }
}

/** Enemies ahead warn, lock their aim, then fire. Shots fly straight toward that locked position. */
function updateEnemyFire(state: GameState, dt: number): void {
  for (const o of state.objects) {
    if (o.kind !== "enemy" || o.destroyed) {
      if (o.kind === "enemy") o.telegraphing = false;
      continue;
    }
    o.fireCooldown = (o.fireCooldown ?? 0) - dt;
    const gap = o.d - state.distance;
    const inRange = gap > 25 && gap < ENEMY_FIRE_RANGE;
    if (!inRange) {
      o.telegraphing = false;
      continue;
    }
    if (o.fireCooldown <= ENEMY_TELEGRAPH && o.fireCooldown > 0 && !o.telegraphing) {
      o.telegraphing = true;
      o.aimX = state.jet.x;
    }
    if (o.fireCooldown <= 0) {
      const aim = o.aimX ?? state.jet.x;
      state.enemyShots.push({ x: aim, d: o.d - o.halfLength - 1 });
      o.fireCooldown = ENEMY_FIRE_INTERVAL;
      o.telegraphing = false;
      o.aimX = undefined;
    }
  }
  for (const shot of state.enemyShots) shot.d -= ENEMY_SHOT_SPEED * dt;
  state.enemyShots = state.enemyShots.filter((shot) => shot.d > state.distance - 20);
}

/** Each enemy shot that hits the jet removes 10 health. At zero the flight ends. */
function applyEnemyHits(state: GameState): void {
  const kept: EnemyShot[] = [];
  for (const shot of state.enemyShots) {
    if (enemyShotHitsJet(shot, state.jet.x, state.distance)) {
      state.health = Math.max(0, state.health - ENEMY_HIT_DAMAGE);
      if (state.health <= 0) {
        state.phase = "crashed";
        state.crashCause = "shot";
      }
    } else kept.push(shot);
  }
  state.enemyShots = kept;
}

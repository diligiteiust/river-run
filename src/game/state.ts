import { riverCenter } from "./river";
import { hitsIsland } from "./islands";
import { createJetState, updateJet, type Controls, type Jet } from "./jet";
import { hitsBank, overlapsObject } from "./collision";
import { depotsBetween, obstaclesBetween, type RiverObject } from "./spawner";
import { bridgesBetween } from "./bridges";
import { BOSS_ENGAGE_DISTANCE, BOSS_FRONT_GAP, BOSS_HALF_LENGTH, BOSS_HP, bossesBetween, updateBoss } from "./boss";
import { JET_HALF_LENGTH } from "./jet";
import { boatsBetween, moveBoats } from "./moving";
import { ENEMY_FIRE_INTERVAL, ENEMY_FIRE_RANGE, ENEMY_SHOT_SPEED, ENEMY_TELEGRAPH, enemiesBetween, enemyShotHitsJet, type EnemyShot } from "./enemies";
import { FUEL_MAX, drainFuel, refuel } from "./fuel";
import { addPopup, bonusPoints, newAwards, recordDestroy, updateAwards, type Awards } from "./awards";
import { REPAIR_AMOUNT, SHIELD_INVULN, SPREAD_DURATION, SPREAD_VX, overlapsPowerUp, powerUpsBetween, type PowerUp } from "./powerups";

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
  powerUps: PowerUp[];
  shield: boolean;
  shieldInvuln: number;
  spreadTime: number;
  bossActive: boolean;
  bossHp: number;
  bossMaxHp: number;
  /** Back limit of the boss fight zone (where the fight started), or null outside a fight. */
  bossAnchor: number | null;
  /** Furthest distance reached; boss-zone moves do not change it, so score and distance stay steady. */
  progress: number;
}

export function newGame(): GameState {
  return { phase: "flying", jet: createJetState(riverCenter(0)), distance: 0, crashCause: null, objects: [], shots: [], fireCooldown: 0, bonus: 0, fuel: FUEL_MAX, enemyShots: [], health: HEALTH_MAX, awards: newAwards(), powerUps: [], shield: false, shieldInvuln: 0, spreadTime: 0, bossActive: false, bossHp: 0, bossMaxHp: 0, bossAnchor: null, progress: 0 };
}

/** Advance one simulation step. Nothing moves once crashed. */
export function stepGame(state: GameState, controls: Controls, dt: number): void {
  if (state.phase !== "flying") return;
  state.spreadTime = Math.max(0, state.spreadTime - dt);
  state.shieldInvuln = Math.max(0, state.shieldInvuln - dt);
  const activeBoss = state.objects.find((o) => o.kind === "boss" && !o.destroyed && state.distance >= o.d - BOSS_ENGAGE_DISTANCE);
  state.bossActive = Boolean(activeBoss);
  const speedBefore = state.jet.speed;
  const fwd = updateJet(state.jet, controls, dt);
  if (activeBoss) {
    // Speed keys move the jet inside the fight zone; the flight speed itself is kept for after the fight.
    state.jet.speed = speedBefore;
    if (state.bossAnchor === null) {
      state.bossAnchor = state.distance;
      addPopup(state.awards, "BOSS! UP/DOWN OR W/S: MOVE FORWARD/BACK");
    }
    const dir = (controls.faster ? 1 : 0) - (controls.slower ? 1 : 0);
    const front = activeBoss.d - BOSS_HALF_LENGTH - JET_HALF_LENGTH - BOSS_FRONT_GAP;
    state.distance = Math.max(state.bossAnchor, Math.min(front, state.distance + dir * speedBefore * dt));
  } else {
    state.bossAnchor = null;
    state.distance += fwd;
  }
  if (!activeBoss) state.progress = Math.max(state.progress, state.distance);
  updateAwards(state.awards, state.progress, dt, Boolean(activeBoss));
  state.bonus = bonusPoints(state.awards);
  if (hitsBank(state.jet.x, state.distance) || hitsIsland(state.jet.x, state.distance, riverCenter(state.distance))) {
    state.phase = "crashed";
    state.crashCause = "bank";
    return;
  }
  updateObjects(state);
  updatePowerUps(state);
  moveBoats(state.objects, dt);
  if (activeBoss && !activeBoss.destroyed) updateBoss(activeBoss, state.enemyShots, dt);
  updateShots(state, controls.fire, dt);
  updateEnemyFire(state, dt);
  applyEnemyHits(state);
  if (state.phase !== "flying") return;
  updateFuel(state, dt);
  if (state.crashCause === "fuel") return;
  for (const o of state.objects) {
    if (o.kind !== "depot" && !o.destroyed && overlapsObject(state.jet.x, state.distance, o)) {
      if (state.shieldInvuln > 0) {
        o.destroyed = true;
        continue;
      }
      if (state.shield) {
        state.shield = false;
        state.shieldInvuln = SHIELD_INVULN;
        o.destroyed = true;
        addPopup(state.awards, "SHIELD SAVED!");
        continue;
      }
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
  // During a boss fight the spawn window follows the furthest point reached, not zone moves.
  const ref = state.bossAnchor ?? state.distance;
  const known = new Set(state.objects.map((o) => o.id));
  for (const o of obstaclesBetween(ref - BEHIND, ref + AHEAD)) {
    if (!known.has(o.id)) state.objects.push(o);
  }
  for (const o of depotsBetween(ref - BEHIND, ref + AHEAD)) {
    if (!known.has(o.id)) state.objects.push(o);
  }
  for (const o of boatsBetween(ref - BEHIND, ref + AHEAD)) {
    if (!known.has(o.id)) state.objects.push(o);
  }
  for (const o of enemiesBetween(ref - BEHIND, ref + AHEAD)) {
    if (!known.has(o.id)) state.objects.push(o);
  }
  for (const o of bridgesBetween(ref - BEHIND, ref + AHEAD)) {
    if (!known.has(o.id)) state.objects.push(o);
  }
  for (const o of bossesBetween(ref - BEHIND, ref + AHEAD)) {
    if (!known.has(o.id)) state.objects.push(o);
  }
  state.objects = state.objects.filter((o) => o.d >= ref - BEHIND);
}

/** Restart after a crash: a fresh flight from the beginning. */
export function restart(state: GameState): GameState {
  return state.phase === "crashed" ? newGame() : state;
}

/** Fire if the trigger is held and the cooldown is over, move shots forward, and destroy obstacles they hit. */
function updateShots(state: GameState, fire: boolean, dt: number): void {
  state.fireCooldown = Math.max(0, state.fireCooldown - dt);
  if (fire && state.fireCooldown === 0) {
    state.shots.push({ x: state.jet.x, d: state.distance + 3, vx: 0 });
    if (state.spreadTime > 0) {
      state.shots.push({ x: state.jet.x - 0.8, d: state.distance + 2.5, vx: -SPREAD_VX });
      state.shots.push({ x: state.jet.x + 0.8, d: state.distance + 2.5, vx: SPREAD_VX });
    }
    state.fireCooldown = FIRE_COOLDOWN;
  }
  for (const shot of state.shots) {
    shot.d += SHOT_SPEED * dt;
    if (shot.vx) shot.x += shot.vx * dt;
    for (const o of state.objects) {
      if (!o.destroyed && shotHits(shot, o)) {
        shot.d = Infinity; // mark the shot as spent
        if (o.hp !== undefined && o.hp > 1) {
          o.hp -= 1;
          o.hitFlash = 0.14;
        } else {
          o.destroyed = true;
          recordDestroy(state.awards, o.kind);
          if (o.kind === "boss") addPopup(state.awards, "BOSS DEFEATED +1500");
          state.bonus = bonusPoints(state.awards);
        }
        break;
      }
    }
  }
  for (const o of state.objects) if (o.hitFlash && o.hitFlash > 0) o.hitFlash = Math.max(0, o.hitFlash - dt);
  state.shots = state.shots.filter((shot) => shot.d !== Infinity && shot.d < state.distance + SHOT_RANGE);
  const bossNow = state.objects.find((o) => o.kind === "boss" && !o.destroyed && state.distance >= o.d - BOSS_ENGAGE_DISTANCE);
  state.bossActive = Boolean(bossNow);
  state.bossHp = bossNow ? (bossNow.hp ?? 0) : 0;
  state.bossMaxHp = bossNow ? (bossNow.maxHp ?? BOSS_HP) : 0;
}

/** Fuel drains over time; flying over a depot refuels; running out ends the flight. */
function updateFuel(state: GameState, dt: number): void {
  if (!state.bossActive) state.fuel = drainFuel(state.fuel, dt);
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
      if (state.shieldInvuln > 0) continue;
      if (state.shield) {
        state.shield = false;
        state.shieldInvuln = SHIELD_INVULN;
        addPopup(state.awards, "SHIELD BLOCKED");
        continue;
      }
      state.health = Math.max(0, state.health - ENEMY_HIT_DAMAGE);
      if (state.health <= 0) {
        state.phase = "crashed";
        state.crashCause = "shot";
      }
    } else kept.push(shot);
  }
  state.enemyShots = kept;
}

function updatePowerUps(state: GameState): void {
  const ref = state.bossAnchor ?? state.distance;
  const known = new Set(state.powerUps.map((p) => p.id));
  for (const p of powerUpsBetween(ref - BEHIND, ref + AHEAD)) {
    if (!known.has(p.id)) state.powerUps.push(p);
  }
  for (const p of state.powerUps) {
    if (!p.collected && overlapsPowerUp(state.jet.x, state.distance, p)) {
      p.collected = true;
      if (p.kind === "shield") {
        state.shield = true;
        addPopup(state.awards, "SHIELD ACTIVE");
      } else if (p.kind === "spread") {
        state.spreadTime = SPREAD_DURATION;
        addPopup(state.awards, "SPREAD SHOT");
      } else {
        const healed = Math.min(HEALTH_MAX - state.health, REPAIR_AMOUNT);
        state.health += healed;
        addPopup(state.awards, healed > 0 ? "REPAIR +" + healed : "HEALTH FULL");
      }
    }
  }
  state.powerUps = state.powerUps.filter((p) => p.d >= ref - BEHIND);
}

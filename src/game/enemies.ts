/** Enemies that appear further along and fire at the jet. Pure logic, no Three.js. */

import { riverSlice } from "./river";
import { hash01 } from "./random";
import { nearIsland } from "./islands";
import { nearBridge } from "./bridges";
import { nearBoss } from "./boss";
import { depotsBetween, type RiverObject } from "./spawner";
import { JET_HALF_LENGTH, JET_HALF_WIDTH } from "./jet";

export const FIRST_ENEMY = 3687.5; // midway between static slots, well away from moving boats
export const ENEMY_SPACING = 450; // keeps later enemies away from boats too
export const ENEMY_POINTS = 120;
export const ENEMY_FIRE_RANGE = 150;
export const ENEMY_FIRE_INTERVAL = 2.8;
export const ENEMY_SHOT_SPEED = 22; // toward the jet, along the river
export const ENEMY_TELEGRAPH = 0.85; // seconds of warning before a shot, aim locked
export const ENEMY_SHOT_HALF = 0.7;

export interface EnemyShot {
  x: number;
  d: number;
}

/** Enemy number n, or null if too close to a fuel depot. Placed to one side so a path stays open. */
export function enemyAt(n: number): RiverObject | null {
  if (n < 0) return null;
  const d = FIRST_ENEMY + n * ENEMY_SPACING;
  if (nearIsland(d) || nearBridge(d) || nearBoss(d)) return null;
  if (depotsBetween(d - 40, d + 40).length) return null;
  const s = riverSlice(d);
  const halfWidth = 2.8;
  const halfLength = 3.0;
  const side = hash01(n, 21) < 0.5 ? -1 : 1;
  const x = side < 0 ? s.left + halfWidth + 0.6 : s.right - halfWidth - 0.6;
  return { id: 300000 + n, kind: "enemy", d, x, halfWidth, halfLength, points: ENEMY_POINTS, destroyed: false, fireCooldown: 0.4 + hash01(n, 22) };
}

export function enemiesBetween(from: number, to: number): RiverObject[] {
  const out: RiverObject[] = [];
  const n0 = Math.max(0, Math.floor((from - FIRST_ENEMY) / ENEMY_SPACING));
  for (let n = n0; ; n++) {
    const d = FIRST_ENEMY + n * ENEMY_SPACING;
    if (d > to) break;
    const enemy = enemyAt(n);
    if (enemy && enemy.d >= from && enemy.d <= to) out.push(enemy);
  }
  return out;
}

/** True when an enemy shot overlaps the jet. */
export function enemyShotHitsJet(shot: EnemyShot, jetX: number, jetD: number): boolean {
  return Math.abs(shot.x - jetX) < JET_HALF_WIDTH + ENEMY_SHOT_HALF && Math.abs(shot.d - jetD) < JET_HALF_LENGTH + ENEMY_SHOT_HALF;
}

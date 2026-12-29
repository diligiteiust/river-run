/** Boss dreadnought encounter: patrols the river, fires volleys, and holds the jet until defeated. */

import { riverSlice } from "./river";
import { nearIsland } from "./islands";
import { nearBridge } from "./bridges";
import type { RiverObject } from "./spawner";
import type { EnemyShot } from "./enemies";

export const FIRST_BOSS = 4900;
export const BOSS_SPACING = 3800;
export const BOSS_HP = 12;
export const BOSS_HALF_WIDTH = 4.6;
export const BOSS_HALF_LENGTH = 4.2;
export const BOSS_ENGAGE_DISTANCE = 54;
export const BOSS_PATROL_SPEED = 7.5;
export const BOSS_FIRE_INTERVAL = 1.45;
export const BOSS_TELEGRAPH = 0.45;
export const BOSS_POINTS = 1500;

function nearDepot(d: number, margin = 85): boolean {
  const m = Math.round((d - 800) / 850);
  return m >= 0 && Math.abs(d - (800 + m * 850)) < margin;
}

export function bossDistance(n: number): number {
  let d = FIRST_BOSS + n * BOSS_SPACING;
  if (nearIsland(d, 70) || nearBridge(d, 70) || nearDepot(d, 85)) d -= 140;
  return d;
}

export function bossAt(n: number): RiverObject | null {
  if (n < 0) return null;
  const d = bossDistance(n);
  const s = riverSlice(d);
  return {
    id: 500000 + n,
    kind: "boss",
    d,
    x: s.center,
    halfWidth: BOSS_HALF_WIDTH,
    halfLength: BOSS_HALF_LENGTH,
    points: BOSS_POINTS,
    destroyed: false,
    hp: BOSS_HP,
    maxHp: BOSS_HP,
    hitFlash: 0,
    fireCooldown: 0.9,
    vx: BOSS_PATROL_SPEED,
  };
}

export function bossesBetween(fromD: number, toD: number): RiverObject[] {
  const out: RiverObject[] = [];
  const first = Math.max(0, Math.floor((fromD - FIRST_BOSS) / BOSS_SPACING) - 1);
  const last = Math.floor((toD - FIRST_BOSS) / BOSS_SPACING) + 1;
  for (let n = first; n <= last; n++) {
    const b = bossAt(n);
    if (b && b.d >= fromD && b.d <= toD) out.push(b);
  }
  return out;
}

export function nearBoss(d: number, margin = 75): boolean {
  const n = Math.round((d - FIRST_BOSS) / BOSS_SPACING);
  for (let k = Math.max(0, n - 1); k <= n + 1; k++) {
    if (Math.abs(d - bossDistance(k)) < margin) return true;
  }
  return false;
}

/** Patrol sideways within the river banks and fire telegraphed twin-turret volleys. */
export function updateBoss(boss: RiverObject, enemyShots: EnemyShot[], dt: number): void {
  const s = riverSlice(boss.d);
  const minX = s.left + boss.halfWidth + 1.8;
  const maxX = s.right - boss.halfWidth - 1.8;
  const vx = boss.vx ?? BOSS_PATROL_SPEED;
  boss.x += vx * dt;
  if (boss.x <= minX) {
    boss.x = minX;
    boss.vx = Math.abs(vx);
  } else if (boss.x >= maxX) {
    boss.x = maxX;
    boss.vx = -Math.abs(vx);
  }
  boss.fireCooldown = (boss.fireCooldown ?? BOSS_FIRE_INTERVAL) - dt;
  boss.telegraphing = boss.fireCooldown > 0 && boss.fireCooldown <= BOSS_TELEGRAPH;
  if (boss.fireCooldown <= 0) {
    enemyShots.push({ x: boss.x - 2.6, d: boss.d - boss.halfLength });
    enemyShots.push({ x: boss.x + 2.6, d: boss.d - boss.halfLength });
    boss.fireCooldown = BOSS_FIRE_INTERVAL;
    boss.telegraphing = false;
  }
}

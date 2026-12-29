/** Boss dreadnought encounter: patrols the river, fires volleys, and holds the jet until defeated. */

import { riverSlice } from "./river";
import { JET_HALF_WIDTH } from "./jet";
import { SHOT_HALF_WIDTH } from "./projectile";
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
export const BOSS_FRONT_GAP = 1.5; // gap kept between the jet's nose and the boss at the front limit
const BOSS_SEARCH_STEP = 10;
const BOSS_SEARCH_RANGE = 900;
const REACH_MARGIN = 1.0; // a line of fire must stay this far inside both banks

function nearDepot(d: number, margin = 85): boolean {
  const m = Math.round((d - 800) / 850);
  return m >= 0 && Math.abs(d - (800 + m * 850)) < margin;
}

function preferredBossDistance(n: number): number {
  let d = FIRST_BOSS + n * BOSS_SPACING;
  if (nearIsland(d, 70) || nearBridge(d, 70) || nearDepot(d, 85)) d -= 140;
  return d;
}

/** Boss and its fight zone stay clear of islands, bridges, and fuel depots. */
function bossSpotClear(d: number): boolean {
  if (nearIsland(d, 70) || nearBridge(d, 70) || nearDepot(d, 85)) return false;
  const back = d - BOSS_ENGAGE_DISTANCE;
  return !nearIsland(back, 60) && !nearBridge(back, 20) && !nearDepot(back, 20);
}

/** Largest bank clearance of the straight line at x between the fight start and the boss. */
function lineClearance(x: number, from: number, to: number): number {
  let m = Infinity;
  for (let d = from; d <= to; d += 2) {
    const s = riverSlice(d);
    m = Math.min(m, x - s.left, s.right - x);
  }
  return m;
}

/**
 * True if, from the fight's starting distance, a safe jet position has a straight line of fire
 * (over water) to the boss somewhere in its patrol, and a boss turret shot can reach a safe jet position.
 */
export function bossReachable(d: number): boolean {
  const jd = d - BOSS_ENGAGE_DISTANCE;
  const js = riverSlice(jd);
  const bs = riverSlice(d);
  const safeL = js.left + JET_HALF_WIDTH + 0.3;
  const safeR = js.right - JET_HALF_WIDTH - 0.3;
  const pL = bs.left + BOSS_HALF_WIDTH + 1.8;
  const pR = bs.right - BOSS_HALF_WIDTH - 1.8;
  const hitR = BOSS_HALF_WIDTH + SHOT_HALF_WIDTH;
  const jetHit = JET_HALF_WIDTH + 0.7;
  let canHit = false;
  let canBeHit = false;
  for (let x = safeL; x <= safeR; x += 0.25) {
    const hitsBoss = x > pL - hitR && x < pR + hitR;
    const hitByBoss = x > pL - 2.6 - jetHit && x < pR + 2.6 + jetHit;
    if ((!hitsBoss || canHit) && (!hitByBoss || canBeHit)) continue;
    if (lineClearance(x, jd, d - BOSS_HALF_LENGTH) < REACH_MARGIN) continue;
    if (hitsBoss) canHit = true;
    if (hitByBoss) canBeHit = true;
    if (canHit && canBeHit) return true;
  }
  return false;
}

const bossDistances = new Map<number, number>();

/** Deterministic boss position: the preferred spot, or the nearest clear spot where the boss is reachable. */
export function bossDistance(n: number): number {
  const cached = bossDistances.get(n);
  if (cached !== undefined) return cached;
  const base = preferredBossDistance(n);
  let d = base;
  if (!(bossSpotClear(base) && bossReachable(base))) {
    for (let off = BOSS_SEARCH_STEP; off <= BOSS_SEARCH_RANGE; off += BOSS_SEARCH_STEP) {
      const back = base - off;
      const fwd = base + off;
      if (back > 0 && bossSpotClear(back) && bossReachable(back)) { d = back; break; }
      if (bossSpotClear(fwd) && bossReachable(fwd)) { d = fwd; break; }
    }
  }
  bossDistances.set(n, d);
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

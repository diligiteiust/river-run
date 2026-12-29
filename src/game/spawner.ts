import { obstacleChanceAt } from "./difficulty";
import { riverSlice } from "./river";
import { JET_HALF_LENGTH, JET_HALF_WIDTH } from "./jet";

import { hash01 } from "./random";
import { nearIsland } from "./islands";
import { nearBridge } from "./bridges";
import { nearBoss } from "./boss";

export type ObjectKind = "rock" | "ship" | "depot" | "boat" | "enemy" | "bridge" | "boss";

export interface RiverObject {
  id: number;
  kind: ObjectKind;
  /** Distance along the river of the object's center. */
  d: number;
  x: number;
  halfWidth: number;
  halfLength: number;
  points: number;
  destroyed: boolean;
  /** Lateral speed, used by moving boats. */
  vx?: number;
  /** Seconds until this enemy can fire again. */
  fireCooldown?: number;
  /** True while the enemy is warning that it is about to fire. */
  telegraphing?: boolean;
  /** Lateral aim locked when the warning starts. */
  aimX?: number;
  /** Hit points for multi-hit objects like bridges and bosses. */
  hp?: number;
  maxHp?: number;
  hitFlash?: number;
}

export const FIRST_OBSTACLE = 350; // clear river at the start of a flight
export const SLOT = 75; // distance between possible obstacle positions
export const FIRST_DEPOT = 800;
export const DEPOT_SPACING = 850;
export const DEPOT_POINTS = 80;
const SIZES: Record<"rock" | "ship", { halfWidth: number; halfLength: number; points: number }> = {
  rock: { halfWidth: 2.4, halfLength: 2.2, points: 30 },
  ship: { halfWidth: 3.2, halfLength: 4.5, points: 60 },
};

/** Chance that a slot holds an obstacle. Grows with difficulty. */
export function obstacleChance(d: number): number {
  return obstacleChanceAt(d);
}

/** The obstacle in slot k, or null if the slot is empty. Always leaves room for the jet on at least one side. */
export function obstacleInSlot(k: number): RiverObject | null {
  const d = FIRST_OBSTACLE + k * SLOT;
  if (k < 0 || hash01(k, 1) >= obstacleChance(d)) return null;
  if (nearIsland(d) || nearBridge(d) || nearBoss(d)) return null;
  const kind: ObjectKind = hash01(k, 2) < 0.7 ? "rock" : "ship";
  const size = SIZES[kind];
  const s = riverSlice(d);
  // Keep the obstacle inside the banks. Because the river bends, check the gap on each side
  // over the whole stretch where the jet passes the obstacle, not just at its center.
  const lo = s.left + size.halfWidth;
  const hi = s.right - size.halfWidth;
  let x = lo + hash01(k, 3) * (hi - lo);
  const gap = 2 * JET_HALF_WIDTH + 1.2;
  const span = size.halfLength + JET_HALF_LENGTH;
  const gaps = (cx: number) => {
    let left = Infinity;
    let right = Infinity;
    let inside = Infinity; // distance from the obstacle edge to the nearest bank
    for (let dd = -span; dd <= span; dd += 1) {
      const t = riverSlice(d + dd);
      left = Math.min(left, cx - size.halfWidth - t.left);
      right = Math.min(right, t.right - (cx + size.halfWidth));
      inside = Math.min(inside, cx - size.halfWidth - t.left, t.right - (cx + size.halfWidth));
    }
    return { left, right, inside };
  };
  let g = gaps(x);
  if (g.left < gap && g.right < gap) {
    // Slide it toward the nearer bank so the other side opens up.
    const dir = g.left < g.right ? -1 : 1;
    for (let i = 0; i < 40 && g.left < gap && g.right < gap; i++) {
      x += dir * 0.5;
      g = gaps(x);
    }
    if (g.left < gap && g.right < gap) return null; // no safe spot: leave the slot empty
  }
  if (g.inside < 0) {
    // Slide back inside the banks if a bend would push the obstacle into one.
    for (let i = 0; i < 40 && g.inside < 0; i++) {
      x += g.left < g.right ? 0.5 : -0.5;
      g = gaps(x);
    }
    if (g.inside < 0 || (g.left < gap && g.right < gap)) return null;
  }
  return { id: k, kind, d, x, ...size, destroyed: false };
}

/** Obstacles with centers in [from, to]. */
export function obstaclesBetween(from: number, to: number): RiverObject[] {
  const out: RiverObject[] = [];
  const k0 = Math.max(0, Math.floor((from - FIRST_OBSTACLE) / SLOT));
  const k1 = Math.floor((to - FIRST_OBSTACLE) / SLOT);
  for (let k = k0; k <= k1; k++) {
    const o = obstacleInSlot(k);
    if (o && o.d >= from && o.d <= to) out.push(o);
  }
  return out;
}

export const DEPOT_HALF_WIDTH = 3.5;

/** Fuel depot number n: a small pad beside the river center, away from shots aimed at nearby obstacles. */
const depotPositions = new Map<number, number>();
export function depotAt(n: number): RiverObject {
  const d = FIRST_DEPOT + n * DEPOT_SPACING;
  let x = depotPositions.get(n);
  if (x === undefined) {
    const s = riverSlice(d);
    const nearby = obstaclesBetween(d - 110, d + 110);
    let best = Infinity;
    const preferred = n % 2 === 0 ? -1 : 1;
    for (const offset of [0, -2, 2, -4, 4, -6, 6]) {
      const cx = s.center + offset;
      let safe = true;
      for (let dd = -20; dd <= 20; dd += 5) {
        const t = riverSlice(d + dd);
        if (cx - JET_HALF_WIDTH - 0.6 <= t.left || cx + JET_HALF_WIDTH + 0.6 >= t.right) safe = false;
      }
      if (!safe) continue;
      let cost = Math.abs(offset) * 0.1 + (offset * preferred < 0 ? 0.05 : 0);
      for (const o of nearby) {
        const gap = Math.abs(cx - o.x);
        if (gap < DEPOT_HALF_WIDTH + o.halfWidth + 1) cost += 3;
        if (Math.abs(o.d - d) < 24 + o.halfLength && gap < JET_HALF_WIDTH + o.halfWidth + 1) cost += 20;
      }
      if (cost < best) { best = cost; x = cx; }
    }
    if (x === undefined) x = s.center;
    depotPositions.set(n, x);
  }
  return { id: 100000 + n, kind: "depot", d, x, halfWidth: DEPOT_HALF_WIDTH, halfLength: 14, points: DEPOT_POINTS, destroyed: false };
}

/** Fuel depots with centers in [from, to]. */
export function depotsBetween(from: number, to: number): RiverObject[] {
  const out: RiverObject[] = [];
  const n0 = Math.max(0, Math.ceil((from - FIRST_DEPOT) / DEPOT_SPACING));
  for (let n = n0; ; n++) {
    const depot = depotAt(n);
    if (depot.d > to) break;
    out.push(depot);
  }
  return out;
}

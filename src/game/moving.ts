/** Moving obstacles: boats that cross the river, introduced further along. Pure logic, no Three.js. */

import { riverSlice } from "./river";
import { hash01 } from "./random";
import { depotsBetween, type RiverObject } from "./spawner";
import { nearIsland } from "./islands";
import { nearBridge } from "./bridges";
import { nearBoss } from "./boss";

export const FIRST_MOVING = 2037.5; // halfway between static obstacle slots
export const MOVING_SPACING = 225; // multiple of the static slot, so boats stay between slots
export const BOAT_SPEED = 7; // lateral units per second
export const BOAT_POINTS = 90;

/** Moving boat number n, or null before the moving-obstacle distance or too close to a fuel depot. */
export function boatAt(n: number): RiverObject | null {
  if (n < 0) return null;
  const d = FIRST_MOVING + n * MOVING_SPACING;
  if (depotsBetween(d - 40, d + 40).length) return null;
  if (nearIsland(d) || nearBridge(d) || nearBoss(d)) return null;
  const s = riverSlice(d);
  const halfWidth = 3.0;
  const halfLength = 3.6;
  const lo = s.left + halfWidth;
  const hi = s.right - halfWidth;
  const x = lo + hash01(n, 11) * (hi - lo);
  const vx = (hash01(n, 12) < 0.5 ? -1 : 1) * BOAT_SPEED;
  return { id: 200000 + n, kind: "boat", d, x, halfWidth, halfLength, points: BOAT_POINTS, destroyed: false, vx };
}

/** Moving boats with centers in [from, to]. */
export function boatsBetween(from: number, to: number): RiverObject[] {
  const out: RiverObject[] = [];
  const n0 = Math.max(0, Math.floor((from - FIRST_MOVING) / MOVING_SPACING));
  for (let n = n0; ; n++) {
    const boat = boatAt(n);
    const d = FIRST_MOVING + n * MOVING_SPACING;
    if (d > to) break;
    if (boat && boat.d >= from && boat.d <= to) out.push(boat);
  }
  return out;
}

/** Move boats sideways and bounce them off the banks. */
export function moveBoats(objects: RiverObject[], dt: number): void {
  for (const o of objects) {
    if (o.kind !== "boat" || o.destroyed) continue;
    o.x += (o.vx ?? 0) * dt;
    const s = riverSlice(o.d);
    const lo = s.left + o.halfWidth;
    const hi = s.right - o.halfWidth;
    if (o.x < lo) {
      o.x = lo;
      o.vx = Math.abs(o.vx ?? BOAT_SPEED);
    } else if (o.x > hi) {
      o.x = hi;
      o.vx = -Math.abs(o.vx ?? BOAT_SPEED);
    }
  }
}

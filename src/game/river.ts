/** Procedural river path. Pure logic, no Three.js. Distances are in world units along the flight. */

import { RIVER_WIDTH_START, riverWidthAt } from "./difficulty";
import { islandWideningAt } from "./islands";

export const RIVER_WIDTH = RIVER_WIDTH_START;

/** Lateral position of the river center line at distance d. Smooth and continuous by construction. */
export function riverCenter(d: number): number {
  return 14 * Math.sin(d * 0.012) + 7 * Math.sin(d * 0.027 + 1.7) + 3 * Math.sin(d * 0.051 + 0.4);
}

/** Half width of the river at distance d. Narrows as difficulty rises. */
export function riverHalfWidth(d: number): number {
  return riverWidthAt(d) / 2 + islandWideningAt(d);
}

export interface RiverSlice {
  d: number;
  center: number;
  left: number;
  right: number;
}

export function riverSlice(d: number): RiverSlice {
  const center = riverCenter(d);
  const half = riverHalfWidth(d);
  return { d, center, left: center - half, right: center + half };
}

/** Procedural river path. Pure logic, no Three.js. Distances are in world units along the flight. */

export const RIVER_WIDTH = 22;

/** Lateral position of the river center line at distance d. Smooth and continuous by construction. */
export function riverCenter(d: number): number {
  return 14 * Math.sin(d * 0.012) + 7 * Math.sin(d * 0.027 + 1.7) + 3 * Math.sin(d * 0.051 + 0.4);
}

/** Half width of the river at distance d. Constant in Phase 1; later phases narrow it with difficulty. */
export function riverHalfWidth(_d: number): number {
  return RIVER_WIDTH / 2;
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

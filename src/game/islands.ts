/** River islands that split the river into left and right channels. Pure logic, no Three.js. */
import { JET_HALF_WIDTH } from "./jet";

export const FIRST_ISLAND = 1200;
export const ISLAND_SPACING = 2000;
export const ISLAND_HALF_LENGTH = 55;
export const ISLAND_MAX_HALF_WIDTH = 4.2;
export const ISLAND_WIDENING = 6.5; // added to each side of the river around an island
export const ISLAND_TAPER = 45; // smooth widening distance beyond each island tip

export interface Island {
  id: number;
  d: number;
  halfLength: number;
  maxHalfWidth: number;
}

export function islandAt(n: number): Island | null {
  if (n < 0) return null;
  const d = FIRST_ISLAND + n * ISLAND_SPACING;
  // Stay clear of fuel depots (800 + m * 850) without importing spawner.
  const m = Math.round((d - 800) / 850);
  if (m >= 0 && Math.abs(d - (800 + m * 850)) < 95) return null;
  return { id: 500000 + n, d, halfLength: ISLAND_HALF_LENGTH, maxHalfWidth: ISLAND_MAX_HALF_WIDTH };
}

/** Nearest island center to distance d, if n >= 0. */
function nearestIsland(d: number): Island | null {
  const n = Math.round((d - FIRST_ISLAND) / ISLAND_SPACING);
  return islandAt(Math.max(0, n));
}

/** Smooth extra half-width added to each bank so both channels around an island comfortably fit the jet. */
export function islandWideningAt(d: number): number {
  const isl = nearestIsland(d);
  if (!isl) return 0;
  const span = isl.halfLength + ISLAND_TAPER;
  const dist = Math.abs(d - isl.d);
  if (dist >= span) return 0;
  return ISLAND_WIDENING * 0.5 * (1 + Math.cos((Math.PI * dist) / span));
}

/** Island half-width at distance d (0 outside any island). Tapered smoothly at both tips. */
export function islandHalfWidthAt(d: number): number {
  const isl = nearestIsland(d);
  if (!isl) return 0;
  const dist = Math.abs(d - isl.d);
  if (dist >= isl.halfLength) return 0;
  const u = (dist / isl.halfLength);
  return isl.maxHalfWidth * Math.cos((Math.PI * u) / 2);
}

/** True when d is inside or close to an island (used to keep obstacles, boats, and enemies clear). */
export function nearIsland(d: number, margin = 25): boolean {
  const isl = nearestIsland(d);
  return !!isl && Math.abs(d - isl.d) < isl.halfLength + margin;
}

/** True when the jet at (x, d) overlaps an island centered at riverCenter(d). */
export function hitsIsland(x: number, d: number, center: number, halfWidth = JET_HALF_WIDTH): boolean {
  const hw = islandHalfWidthAt(d);
  if (hw <= 0.1) return false;
  return Math.abs(x - center) < hw + halfWidth;
}

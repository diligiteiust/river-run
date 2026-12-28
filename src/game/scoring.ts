/** Distance and score. In Phase 1 the score comes from distance only; destroyed objects add points later. */

export const POINTS_PER_UNIT = 1;

export function scoreFor(distance: number, bonusPoints = 0): number {
  return Math.floor(distance * POINTS_PER_UNIT) + bonusPoints;
}

/** Whole units flown, for the HUD. */
export function displayDistance(distance: number): number {
  return Math.floor(distance);
}

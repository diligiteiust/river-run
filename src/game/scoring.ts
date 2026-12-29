/** Distance and score. Distance gives 1 point per 4 units; destroyed objects, combos, and speed checkpoints add bonus points. */

export const DISTANCE_UNITS_PER_POINT = 4;

export function distancePoints(distance: number): number {
  return Math.floor(distance / DISTANCE_UNITS_PER_POINT);
}

export function scoreFor(distance: number, bonusPoints = 0): number {
  return distancePoints(distance) + bonusPoints;
}

/** Whole units flown, for the HUD. */
export function displayDistance(distance: number): number {
  return Math.floor(distance);
}

/** Points for destroying each kind of object. */
export const DESTROY_POINTS = { rock: 100, ship: 200, boat: 300, enemy: 400, depot: 50, bridge: 500, boss: 1500 } as const;

/** Combo: destroying objects in a row. The second kill in a row adds 25, the third 50, and so on. */
export const COMBO_STEP = 25;
export const COMBO_WINDOW = 4; // seconds of flight between kills to keep the combo going

export function comboBonus(combo: number): number {
  return Math.max(0, combo - 1) * COMBO_STEP;
}

/** Speed checkpoints: every 1000 distance, reach the next mark within 30 s of flight to earn 250. */
export const CHECKPOINT_SPACING = 1000;
export const CHECKPOINT_LIMIT = 30; // seconds; cruise speed needs about 41.7 s, top speed about 20.8 s
export const CHECKPOINT_BONUS = 250;

export interface ScoreBreakdown {
  distance: number;
  destroyed: number;
  combo: number;
  speed: number;
  total: number;
}

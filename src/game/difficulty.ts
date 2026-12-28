/** Difficulty rises with distance flown, from 0 at the start to 1 at full difficulty. */
export const FULL_DIFFICULTY_DISTANCE = 6000;

export function difficultyAt(d: number): number {
  return Math.min(1, Math.max(0, d / FULL_DIFFICULTY_DISTANCE));
}

export const RIVER_WIDTH_START = 22;
export const RIVER_WIDTH_MIN = 16;

/** The river narrows as difficulty rises. */
export function riverWidthAt(d: number): number {
  return RIVER_WIDTH_START - (RIVER_WIDTH_START - RIVER_WIDTH_MIN) * difficultyAt(d);
}

/** Share of slots that hold an obstacle: grows with difficulty. */
export function obstacleChanceAt(d: number): number {
  return 0.45 + 0.45 * difficultyAt(d);
}

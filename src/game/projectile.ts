import type { RiverObject } from "./spawner";

export interface Shot {
  x: number;
  d: number;
  /** Optional lateral speed for spread shot. */
  vx?: number;
}

export const SHOT_SPEED = 90; // units per second, faster than the jet
export const SHOT_RANGE = 110; // shots disappear this far ahead of the jet
export const FIRE_COOLDOWN = 0.22; // seconds between shots
export const SHOT_HALF_WIDTH = 0.4;

export function shotHits(shot: Shot, o: RiverObject): boolean {
  return Math.abs(shot.x - o.x) < SHOT_HALF_WIDTH + o.halfWidth && Math.abs(shot.d - o.d) < o.halfLength + 0.6;
}

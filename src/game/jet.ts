/** Jet movement: sideways steering and forward speed. Pure logic, no Three.js. */

export const MIN_SPEED = 12;
export const MAX_SPEED = 48;
export const CRUISE_SPEED = 24;
export const STEER_SPEED = 16; // lateral units per second at cruise speed and below
export const STEER_AT_TOP = 30; // lateral units per second at top speed, above the river sideways drift of about 23
export const SPEED_CHANGE = 18; // forward speed change per second while a key is held
/** Half the wingspan; the wings, not the center, decide bank contact. */
export const JET_HALF_WIDTH = 3.2;
/** Half the length of each wingtip, which is centered on the jet for bank collisions. */
export const JET_WINGTIP_HALF_LENGTH = 0.25;
/** Half the jet's length, used for hitting objects ahead. */
export const JET_HALF_LENGTH = 2.6;

export interface Controls {
  left: boolean;
  right: boolean;
  faster: boolean;
  slower: boolean;
  fire: boolean;
}

export interface Jet {
  x: number;
  speed: number;
}

export function createJetState(x: number): Jet {
  return { x, speed: CRUISE_SPEED };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Advance the jet by dt seconds. Returns the distance flown forward. */
export function updateJet(jet: Jet, controls: Controls, dt: number): number {
  const steer = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
  jet.x += steer * steerRate(jet.speed) * dt;

  const throttle = (controls.faster ? 1 : 0) - (controls.slower ? 1 : 0);
  jet.speed = clamp(jet.speed + throttle * SPEED_CHANGE * dt, MIN_SPEED, MAX_SPEED);

  return jet.speed * dt;
}

/** Sideways steering rate. Unchanged up to cruise speed, then rises linearly to STEER_AT_TOP at top speed. */
export function steerRate(speed: number): number {
  if (speed <= CRUISE_SPEED) return STEER_SPEED;
  const t = Math.min(1, (speed - CRUISE_SPEED) / (MAX_SPEED - CRUISE_SPEED));
  return STEER_SPEED + (STEER_AT_TOP - STEER_SPEED) * t;
}

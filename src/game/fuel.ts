/** Fuel, River Raid style: drains over time and is refilled by flying over a depot. */

export const FUEL_MAX = 100;
export const FUEL_DRAIN = 1.2; // per second, so a full tank lasts about 83 seconds, enough to reach the next depot even at minimum speed
export const LOW_FUEL = 25; // warn below 25%
export const FUEL_REFILL = 120; // per second while over a depot

export function drainFuel(fuel: number, dt: number): number {
  return Math.max(0, fuel - FUEL_DRAIN * dt);
}

export function refuel(fuel: number, dt: number): number {
  return Math.min(FUEL_MAX, fuel + FUEL_REFILL * dt);
}

export function isLowFuel(fuel: number): boolean {
  return fuel > 0 && fuel < LOW_FUEL;
}

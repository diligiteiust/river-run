/** Floating power-ups on the river: shield, spread shot, and repair kit. Pure logic, no Three.js. */
import { riverSlice } from "./river";
import { hash01 } from "./random";
import { JET_HALF_LENGTH, JET_HALF_WIDTH } from "./jet";

export type PowerUpKind = "shield" | "spread" | "repair";

export interface PowerUp {
  id: number;
  kind: PowerUpKind;
  d: number;
  x: number;
  halfWidth: number;
  halfLength: number;
  collected: boolean;
}

export const FIRST_POWERUP = 980;
export const POWERUP_SPACING = 850;
export const POWERUP_HALF = 2.0;
export const SPREAD_DURATION = 10; // seconds of 3-way spread shot
export const SPREAD_VX = 14; // lateral speed of side spread shots
export const REPAIR_AMOUNT = 30;
export const SHIELD_INVULN = 1.2; // brief grace window after shield triggers

const KINDS: PowerUpKind[] = ["spread", "shield", "repair"];

/** Deterministic power-up number n. Spaced away from depots, islands, bridges, and bosses. */
export function powerUpAt(n: number): PowerUp | null {
  if (n < 0) return null;
  const d = FIRST_POWERUP + n * POWERUP_SPACING;
  const s = riverSlice(d);
  const kind = KINDS[n % KINDS.length];
  const margin = POWERUP_HALF + 2.5;
  const lo = s.left + margin;
  const hi = s.right - margin;
  const span = Math.max(0, hi - lo);
  const x = lo + (0.25 + hash01(n, 31) * 0.5) * span;
  return { id: 400000 + n, kind, d, x, halfWidth: POWERUP_HALF, halfLength: POWERUP_HALF, collected: false };
}

export function powerUpsBetween(from: number, to: number): PowerUp[] {
  const out: PowerUp[] = [];
  const n0 = Math.max(0, Math.floor((from - FIRST_POWERUP) / POWERUP_SPACING));
  const n1 = Math.floor((to - FIRST_POWERUP) / POWERUP_SPACING);
  for (let n = n0; n <= n1; n++) {
    const p = powerUpAt(n);
    if (p && p.d >= from && p.d <= to) out.push(p);
  }
  return out;
}

export function overlapsPowerUp(x: number, d: number, p: PowerUp): boolean {
  return Math.abs(x - p.x) < JET_HALF_WIDTH + p.halfWidth && Math.abs(d - p.d) < JET_HALF_LENGTH + p.halfLength;
}

/** River-spanning bridges that must be shot down before the jet reaches them. Pure logic, no Three.js. */
import { riverSlice } from "./river";
import type { RiverObject } from "./spawner";
import { DESTROY_POINTS } from "./scoring";

export const FIRST_BRIDGE = 1550;
export const BRIDGE_SPACING = 2000; // stays 350+ units clear of islands (1200 + n*2000)
export const BRIDGE_HALF_LENGTH = 3.5;
export const BRIDGE_HP = 3;

function bridgeDistance(n: number): number {
  let d = FIRST_BRIDGE + n * BRIDGE_SPACING;
  // Stay clear of fuel depots (800 + m * 850) by shifting slightly if needed.
  const m = Math.round((d - 800) / 850);
  if (m >= 0 && Math.abs(d - (800 + m * 850)) < 80) d -= 110;
  return d;
}

export function bridgeAt(n: number): RiverObject | null {
  if (n < 0) return null;
  const d = bridgeDistance(n);
  const s = riverSlice(d);
  const halfWidth = (s.right - s.left) / 2;
  return {
    id: 600000 + n,
    kind: "bridge",
    d,
    x: s.center,
    halfWidth,
    halfLength: BRIDGE_HALF_LENGTH,
    points: DESTROY_POINTS.bridge,
    destroyed: false,
    hp: BRIDGE_HP,
    maxHp: BRIDGE_HP,
    hitFlash: 0,
  };
}

export function bridgesBetween(from: number, to: number): RiverObject[] {
  const out: RiverObject[] = [];
  const n0 = Math.max(0, Math.floor((from - FIRST_BRIDGE) / BRIDGE_SPACING) - 1);
  const n1 = Math.floor((to - FIRST_BRIDGE) / BRIDGE_SPACING) + 1;
  for (let n = n0; n <= n1; n++) {
    const b = bridgeAt(n);
    if (b && b.d >= from && b.d <= to) out.push(b);
  }
  return out;
}

export function nearBridge(d: number, margin = 45): boolean {
  const n = Math.round((d - FIRST_BRIDGE) / BRIDGE_SPACING);
  for (let k = Math.max(0, n - 1); k <= n + 1; k++) {
    if (Math.abs(d - bridgeDistance(k)) < BRIDGE_HALF_LENGTH + margin) return true;
  }
  return false;
}

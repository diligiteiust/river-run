import { riverSlice } from "./river";
import { JET_HALF_LENGTH, JET_HALF_WIDTH } from "./jet";
import type { RiverObject } from "./spawner";

/** True when either wing of the jet at lateral position x and distance d touches a bank. */
export { JET_HALF_LENGTH };

export function hitsBank(x: number, d: number, halfWidth = JET_HALF_WIDTH): boolean {
  const s = riverSlice(d);
  return x - halfWidth <= s.left || x + halfWidth >= s.right;
}

/** True when the jet overlaps a river object (axis-aligned boxes). */
export function overlapsObject(x: number, d: number, o: RiverObject): boolean {
  return Math.abs(x - o.x) < JET_HALF_WIDTH + o.halfWidth && Math.abs(d - o.d) < JET_HALF_LENGTH + o.halfLength;
}

import { riverSlice } from "./river";
import { JET_HALF_WIDTH } from "./jet";

/** True when either wing of the jet at lateral position x and distance d touches a bank. */
export function hitsBank(x: number, d: number, halfWidth = JET_HALF_WIDTH): boolean {
  const s = riverSlice(d);
  return x - halfWidth <= s.left || x + halfWidth >= s.right;
}

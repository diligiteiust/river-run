import { riverSlice } from "../../src/game/river";
import { JET_HALF_WIDTH, type Controls } from "../../src/game/jet";
import type { GameState } from "../../src/game/state";
import type { RiverObject } from "../../src/game/spawner";

const none: Controls = { left: false, right: false, faster: false, slower: false, fire: false };

function sideGaps(o: RiverObject) {
  let left = Infinity;
  let right = Infinity;
  for (let dd = -o.halfLength - 3; dd <= o.halfLength + 3; dd += 1) {
    const s = riverSlice(o.d + dd);
    left = Math.min(left, o.x - o.halfWidth - s.left);
    right = Math.min(right, s.right - (o.x + o.halfWidth));
  }
  return { left, right };
}

/** Test pilot: follow the river center, and pass each upcoming obstacle on its wider side. */
export function pilot(g: GameState): Controls {
  let target = riverSlice(g.distance + 8).center;
  const upcoming = g.objects
    .filter((o) => !o.destroyed && o.kind !== "depot" && o.d + o.halfLength + 3 > g.distance && o.d - g.distance < 80)
    .sort((a, b) => a.d - b.d);
  if (upcoming.length) {
    const o = upcoming[0];
    const gaps = sideGaps(o);
    const s = riverSlice(Math.max(g.distance, o.d - o.halfLength - 3));
    if (gaps.left >= gaps.right) target = (s.left + o.x - o.halfWidth) / 2;
    else target = (s.right + o.x + o.halfWidth) / 2;
    // If the next obstacle needs the other side, start moving there once past the first.
    const next = upcoming[1];
    if (next && g.distance > o.d + o.halfLength + 3) {
      const ng = sideGaps(next);
      const ns = riverSlice(next.d);
      target = ng.left >= ng.right ? (ns.left + next.x - next.halfWidth) / 2 : (ns.right + next.x + next.halfWidth) / 2;
    }
  }
  const here = riverSlice(g.distance);
  target = Math.max(here.left + JET_HALF_WIDTH + 0.4, Math.min(here.right - JET_HALF_WIDTH - 0.4, target));
  const diff = target - g.jet.x;
  return { ...none, left: diff < -0.25, right: diff > 0.25 };
}

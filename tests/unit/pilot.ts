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


/** Step sideways away from an incoming enemy shot, staying inside the banks. */
function avoidShots(g: GameState, target: number): number {
  const shot = g.enemyShots
    .filter((shot) => shot.d > g.distance - 2 && shot.d - g.distance < 36)
    .sort((a, b) => a.d - b.d)[0];
  if (!shot || Math.abs(shot.x - target) > 5.5) return target;
  if (g.objects.some((o) => !o.destroyed && o.kind !== "depot" && o.d > g.distance - 4 && o.d - g.distance < 45)) return target;
  const here = riverSlice(g.distance);
  const left = shot.x - 6.5;
  const right = shot.x + 6.5;
  const leftOk = left >= here.left + JET_HALF_WIDTH + 0.4;
  const rightOk = right <= here.right - JET_HALF_WIDTH - 0.4;
  const clear = (x: number) => !g.objects.some((o) => !o.destroyed && o.kind !== "depot" && Math.abs(o.d - g.distance) < o.halfLength + 8 && Math.abs(o.x - x) < o.halfWidth + JET_HALF_WIDTH + 0.6);
  const options = [];
  if (leftOk && clear(left)) options.push(left);
  if (rightOk && clear(right)) options.push(right);
  if (!options.length) return target;
  options.sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
  return options[0];
}

/** Test pilot: follow the river center, and pass each upcoming obstacle on its wider side. */
export function pilot(g: GameState): Controls {
  let target = riverSlice(g.distance + 8).center;
  const upcoming = g.objects
    .filter((o) => !o.destroyed && o.kind !== "depot" && o.d + o.halfLength + 3 > g.distance && o.d - g.distance < 80)
    .sort((a, b) => a.d - b.d);
  if (upcoming.length) {
    const o = upcoming[0];
    // A boat crosses the river, so aim for the side that is open now, with a little lead for its motion.
    if (o.kind === "boat") {
      const depotAhead = g.objects.some((q) => q.kind === "depot" && !q.destroyed && q.d > g.distance && q.d < o.d);
      const s = riverSlice(g.distance);
      const aim = Math.max(s.left + JET_HALF_WIDTH + 0.5, Math.min(s.right - JET_HALF_WIDTH - 0.5, o.x));
      const diff = aim - g.jet.x;
      const aim2 = avoidShots(g, aim);
      const diff2 = aim2 - g.jet.x;
      return { ...none, left: diff2 < -0.25, right: diff2 > 0.25, fire: !depotAhead && Math.abs(o.x - g.jet.x) < o.halfWidth + 1.2 };
    }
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
  target = avoidShots(g, target);
  const diff = target - g.jet.x;
  const boat = g.objects
    .filter((o) => o.kind === "boat" && !o.destroyed && o.d > g.distance + 6 && o.d - g.distance < 80)
    .sort((a, b) => a.d - b.d)[0];
  const depotBlocks = boat ? g.objects.some((q) => q.kind === "depot" && !q.destroyed && q.d > g.distance && q.d < boat.d) : false;
  const enemy = g.objects
    .filter((o) => o.kind === "enemy" && !o.destroyed && o.d > g.distance + 6 && o.d - g.distance < 90)
    .sort((a, b) => a.d - b.d)[0];
  const fireBoat = !!boat && !depotBlocks && Math.abs(boat.x - g.jet.x) < boat.halfWidth + 0.8;
  const fireEnemy = !!enemy && Math.abs(enemy.x - g.jet.x) < enemy.halfWidth + 1.0;
  const fire = fireBoat || fireEnemy;
  return { ...none, left: diff < -0.25, right: diff > 0.25, fire };
}

import { riverSlice } from "../../src/game/river";
import { islandHalfWidthAt } from "../../src/game/islands";
import { JET_HALF_WIDTH, type Controls } from "../../src/game/jet";
import type { GameState } from "../../src/game/state";
import type { RiverObject } from "../../src/game/spawner";
import { moveBoats } from "../../src/game/moving";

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
  if (g.bossActive) {
    const boss = g.objects.find((o) => o.kind === "boss" && !o.destroyed);
    const here = riverSlice(g.distance);
    let target = boss ? boss.x : here.center;
    target = Math.max(here.left + JET_HALF_WIDTH + 0.6, Math.min(here.right - JET_HALF_WIDTH - 0.6, target));
    const shot = g.enemyShots
      .filter((sh) => sh.d > g.distance - 2 && sh.d - g.distance < 42)
      .sort((a, b) => a.d - b.d)[0];
    if (shot && Math.abs(shot.x - g.jet.x) < 4.5) {
      const left = shot.x - 5.5;
      const right = shot.x + 5.5;
      const opts = [left, right].filter((x) => x >= here.left + JET_HALF_WIDTH + 0.5 && x <= here.right - JET_HALF_WIDTH - 0.5);
      if (opts.length) {
        opts.sort((a, b) => Math.abs(a - g.jet.x) - Math.abs(b - g.jet.x));
        target = opts[0];
      }
    }
    const diff = target - g.jet.x;
    return { ...none, left: diff < -0.3, right: diff > 0.3, fire: true };
  }
  let target = riverSlice(g.distance + 8).center;
  const upcoming = g.objects
    .filter((o) => !o.destroyed && o.kind !== "depot" && o.d + o.halfLength + 3 > g.distance && o.d - g.distance < 120)
    .sort((a, b) => a.d - b.d);
  if (upcoming.length) {
    let o = upcoming[0];
    if (o.kind === "boat") {
      // Predict where the crossing boat will be when the jet reaches it.
      const b = { ...o };
      const steps = Math.ceil(Math.max(0, o.d - g.distance) / g.jet.speed * 20);
      for (let i = 0; i < steps; i++) moveBoats([b], 1 / 20);
      o = b;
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
  const depot = g.objects.find((o) => o.kind === "depot" && !o.destroyed && o.d + 4 > g.distance && o.d - g.distance < 120);
  if (depot) {
    const blocking = g.objects.some((o) => !o.destroyed && o.kind !== "depot" &&
      o.d + o.halfLength + 3 > g.distance && o.d - o.halfLength < depot.d + depot.halfLength &&
      Math.abs(o.x - depot.x) < o.halfWidth + JET_HALF_WIDTH + 0.4);
    const immediate = upcoming[0];
    const dodgeFirst = !!immediate && immediate.d < depot.d && immediate.d - g.distance < 40 &&
      Math.abs(immediate.x - depot.x) < immediate.halfWidth + Math.abs(g.jet.x - depot.x) + JET_HALF_WIDTH;
    if (!blocking && !dodgeFirst) target = depot.x;
  }
  const here = riverSlice(g.distance);
  target = Math.max(here.left + JET_HALF_WIDTH + 0.4, Math.min(here.right - JET_HALF_WIDTH - 0.4, target));
  target = avoidShots(g, target);
  let maxIsl = 0;
  for (let dd = -2; dd <= 44; dd += 4) maxIsl = Math.max(maxIsl, islandHalfWidthAt(g.distance + dd));
  if (maxIsl > 0.1) {
    const sNext = riverSlice(g.distance + 6);
    const minRight = sNext.center + maxIsl + JET_HALF_WIDTH + 1.0;
    const maxLeft = sNext.center - maxIsl - JET_HALF_WIDTH - 1.0;
    const useRight = islandHalfWidthAt(g.distance) > 0.1 ? g.jet.x >= here.center : true;
    target = useRight
      ? Math.max(minRight, Math.min(sNext.right - JET_HALF_WIDTH - 0.8, (minRight + sNext.right - JET_HALF_WIDTH) / 2))
      : Math.min(maxLeft, Math.max(sNext.left + JET_HALF_WIDTH + 0.8, (maxLeft + sNext.left + JET_HALF_WIDTH) / 2));
  }
  const diff = target - g.jet.x;
  const boat = g.objects
    .filter((o) => o.kind === "boat" && !o.destroyed && o.d > g.distance + 6 && o.d - g.distance < 120)
    .sort((a, b) => a.d - b.d)[0];
  const depotBlocks = boat ? g.objects.some((q) => q.kind === "depot" && !q.destroyed && q.d > g.distance && q.d < boat.d && Math.abs(q.x - g.jet.x) < q.halfWidth + 1) : false;
  const enemy = g.objects
    .filter((o) => o.kind === "enemy" && !o.destroyed && o.d > g.distance + 6 && o.d - g.distance < 90)
    .sort((a, b) => a.d - b.d)[0];
  const fireBoat = !!boat && !depotBlocks && Math.abs(boat.x - g.jet.x) < boat.halfWidth + 0.8;
  const fireEnemy = !!enemy && Math.abs(enemy.x - g.jet.x) < enemy.halfWidth + 1.0;
  const bridge = g.objects.find((o) => o.kind === "bridge" && !o.destroyed && o.d > g.distance && o.d - g.distance < 115);
  const fire = fireBoat || fireEnemy || !!bridge;
  return { ...none, left: diff < -0.25, right: diff > 0.25, fire };
}

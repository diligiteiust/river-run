import { describe, expect, it } from "vitest";
import { BOSS_ENGAGE_DISTANCE, BOSS_FRONT_GAP, BOSS_HALF_LENGTH, bossAt, bossDistance, bossReachable } from "../../src/game/boss";
import { nearIsland } from "../../src/game/islands";
import { nearBridge } from "../../src/game/bridges";
import { newGame, stepGame, type GameState } from "../../src/game/state";
import { riverSlice } from "../../src/game/river";
import { JET_HALF_LENGTH } from "../../src/game/jet";

const idle = { left: false, right: false, faster: false, slower: false, fire: false };

function startFight(n: number): { g: GameState; boss: NonNullable<ReturnType<typeof bossAt>> } {
  const boss = bossAt(n)!;
  const g = newGame();
  g.distance = boss.d - BOSS_ENGAGE_DISTANCE - 0.5;
  g.progress = g.distance;
  g.jet.x = riverSlice(g.distance).center;
  for (let i = 0; i < 5 && !g.bossActive; i++) stepGame(g, idle, 1 / 60);
  stepGame(g, idle, 1 / 60);
  return { g, boss: g.objects.find((o) => o.kind === "boss")! };
}

describe("boss reachability", () => {
  it("reproduces the old second boss as unreachable and places it where it can be reached", () => {
    expect(bossReachable(8700)).toBe(false);
    expect(bossDistance(1)).not.toBe(8700);
    expect(bossReachable(bossDistance(1))).toBe(true);
  });

  it("makes the first several bosses reachable and keeps them clear of islands and bridges", () => {
    for (let n = 0; n < 12; n++) {
      const d = bossDistance(n);
      expect(bossReachable(d), "boss " + n).toBe(true);
      expect(nearIsland(d, 70)).toBe(false);
      expect(nearBridge(d, 70)).toBe(false);
      expect(bossDistance(n)).toBe(d);
      expect(bossAt(n)!.d).toBe(d);
    }
  });
});


/** Hold a speed key while steering toward the river center so the banks are not hit. */
function hold(g: GameState, key: "faster" | "slower", steps: number): void {
  for (let i = 0; i < steps; i++) {
    const c = riverSlice(g.distance).center;
    stepGame(g, { ...idle, [key]: true, left: g.jet.x > c + 0.5, right: g.jet.x < c - 0.5 }, 1 / 60);
  }
}

describe("boss fight zone movement", () => {
  it("shows a hint when the fight starts and lets speed keys move inside the zone", () => {
    const { g, boss } = startFight(1);
    expect(g.bossActive).toBe(true);
    expect(g.awards.popups.some((p) => p.text.startsWith("BOSS!"))).toBe(true);
    const anchor = g.bossAnchor!;
    const front = boss.d - BOSS_HALF_LENGTH - JET_HALF_LENGTH - BOSS_FRONT_GAP;
    const speed = g.jet.speed;
    hold(g, "faster", 600);
    expect(g.distance).toBeCloseTo(front, 5);
    expect(g.distance).toBeLessThan(boss.d - BOSS_HALF_LENGTH - JET_HALF_LENGTH);
    hold(g, "slower", 600);
    expect(g.distance).toBeCloseTo(anchor, 5);
    expect(g.jet.speed).toBe(speed);
    expect(g.phase).toBe("flying");
  });

  it("keeps score, progress, fuel, and checkpoints steady while moving in the zone", () => {
    const { g } = startFight(1);
    hold(g, "faster", 60);
    const progress = g.progress;
    const fuel = g.fuel;
    const seg = g.awards.segmentTime;
    const ids = g.objects.map((o) => o.id).sort();
    hold(g, "slower", 40);
    hold(g, "faster", 40);
    expect(g.progress).toBe(progress);
    expect(g.fuel).toBe(fuel);
    expect(g.awards.segmentTime).toBe(seg);
    expect(g.objects.map((o) => o.id).sort()).toEqual(ids);
  });

  it("resumes normal flight from the jet's zone position after the boss is beaten", () => {
    const { g, boss } = startFight(0);
    hold(g, "faster", 30);
    const inZone = g.distance;
    expect(inZone).toBeGreaterThan(g.bossAnchor!);
    boss.destroyed = true;
    stepGame(g, idle, 1 / 60);
    expect(g.bossActive).toBe(false);
    expect(g.bossAnchor).toBeNull();
    expect(g.distance).toBeGreaterThan(inZone);
    expect(g.progress).toBe(g.distance);
  });
});

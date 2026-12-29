import { describe, expect, it } from "vitest";
import { BOSS_ENGAGE_DISTANCE, BOSS_HP, bossAt, bossesBetween } from "../../src/game/boss";
import { nearIsland } from "../../src/game/islands";
import { nearBridge } from "../../src/game/bridges";
import { depotsBetween } from "../../src/game/spawner";
import { newGame, stepGame } from "../../src/game/state";
import { riverCenter, riverSlice } from "../../src/game/river";

const idle = { left: false, right: false, faster: false, slower: false, fire: false };

describe("boss encounter", () => {
  it("places bosses clear of islands, bridges, and depots", () => {
    for (let n = 0; n < 5; n++) {
      const b = bossAt(n)!;
      expect(b.kind).toBe("boss");
      expect(b.hp).toBe(BOSS_HP);
      expect(nearIsland(b.d, 55)).toBe(false);
      expect(nearBridge(b.d, 45)).toBe(false);
      expect(depotsBetween(b.d - 60, b.d + 60)).toEqual([]);
    }
  });

  it("holds distance, pauses fuel drain and speed checkpoint timer while active", () => {
    const b = bossAt(0)!;
    const g = newGame();
    g.distance = b.d - BOSS_ENGAGE_DISTANCE - 1;
    g.jet.x = riverCenter(g.distance);
    stepGame(g, idle, 0.1);
    expect(g.bossActive).toBe(true);
    const d0 = g.distance;
    const f0 = g.fuel;
    const seg0 = g.awards.segmentTime;
    for (let i = 0; i < 10; i++) stepGame(g, idle, 0.05);
    expect(g.distance).toBe(d0);
    expect(g.fuel).toBe(f0);
    expect(g.awards.segmentTime).toBe(seg0);
    expect(bossesBetween(b.d - 10, b.d + 10).length).toBe(1);
  });

  it("fires telegraphed volleys, takes BOSS_HP hits, awards 1500 points, and resumes flight", () => {
    const b = bossAt(0)!;
    const g = newGame();
    g.distance = b.d - BOSS_ENGAGE_DISTANCE;
    const here = riverSlice(g.distance);
    g.jet.x = here.center;
    g.objects.push(b);
    let sawEnemyShots = false;
    for (let i = 0; i < 240 && !b.destroyed; i++) {
      g.jet.x = Math.max(here.left + 3.8, Math.min(here.right - 3.8, b.x));
      g.health = 100;
      stepGame(g, { ...idle, fire: true }, 1 / 30);
      if (g.enemyShots.length > 0) sawEnemyShots = true;
    }
    expect(sawEnemyShots).toBe(true);
    expect(b.destroyed).toBe(true);
    expect(g.bossActive).toBe(false);
    expect(g.awards.destroyedPoints).toBeGreaterThanOrEqual(1500);
    const dAfter = g.distance;
    stepGame(g, idle, 0.1);
    expect(g.distance).toBeGreaterThan(dAfter);
  });
});

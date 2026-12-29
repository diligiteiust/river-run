import { describe, expect, it } from "vitest";
import { FIRST_POWERUP, POWERUP_SPACING, REPAIR_AMOUNT, SPREAD_DURATION, powerUpAt, powerUpsBetween } from "../../src/game/powerups";
import { riverSlice } from "../../src/game/river";
import { HEALTH_MAX, newGame, stepGame } from "../../src/game/state";

const none = { left: false, right: false, faster: false, slower: false, fire: false };

describe("power-ups", () => {
  it("spawns deterministic shield, spread, and repair pickups inside the river", () => {
    const list = powerUpsBetween(0, FIRST_POWERUP + POWERUP_SPACING * 5);
    expect(list.length).toBeGreaterThanOrEqual(3);
    expect(new Set(list.map((p) => p.kind))).toEqual(new Set(["shield", "spread", "repair"]));
    for (const p of list) {
      const s = riverSlice(p.d);
      expect(p.x - p.halfWidth).toBeGreaterThan(s.left);
      expect(p.x + p.halfWidth).toBeLessThan(s.right);
    }
  });

  it("collects spread shot and fires 3 projectiles", () => {
    const g = newGame();
    const p = { ...powerUpAt(0)!, kind: "spread" as const, d: 20, x: g.jet.x };
    g.powerUps = [p];
    g.distance = 19;
    stepGame(g, { ...none, fire: true }, 1 / 60);
    expect(p.collected).toBe(true);
    expect(g.spreadTime).toBeCloseTo(SPREAD_DURATION, 1);
    g.fireCooldown = 0;
    g.shots = [];
    stepGame(g, { ...none, fire: true }, 1 / 60);
    expect(g.shots.length).toBe(3);
    expect(g.shots.some((s) => (s.vx ?? 0) < 0)).toBe(true);
    expect(g.shots.some((s) => (s.vx ?? 0) > 0)).toBe(true);
  });

  it("repair kit restores health up to HEALTH_MAX", () => {
    const g = newGame();
    g.health = 50;
    const p = { ...powerUpAt(2)!, kind: "repair" as const, d: 20, x: g.jet.x };
    g.powerUps = [p];
    g.distance = 19;
    stepGame(g, none, 1 / 60);
    expect(p.collected).toBe(true);
    expect(g.health).toBe(50 + REPAIR_AMOUNT);

    g.health = 90;
    const p2 = { ...powerUpAt(2)!, id: 999, kind: "repair" as const, d: g.distance + 0.5, x: g.jet.x };
    g.powerUps = [p2];
    stepGame(g, none, 1 / 60);
    expect(g.health).toBe(HEALTH_MAX);
  });

  it("shield blocks an enemy shot and an obstacle hit without ending the flight", () => {
    const g = newGame();
    g.shield = true;
    g.enemyShots = [{ x: g.jet.x, d: g.distance + 0.2 }];
    stepGame(g, none, 1 / 60);
    expect(g.shield).toBe(false);
    expect(g.health).toBe(HEALTH_MAX);
    expect(g.phase).toBe("flying");

    g.shield = true;
    g.shieldInvuln = 0;
    const rock = { id: 9991, kind: "rock" as const, d: g.distance + 1, x: g.jet.x, halfWidth: 2, halfLength: 2, points: 100, destroyed: false };
    g.objects = [rock];
    stepGame(g, none, 1 / 60);
    expect(g.phase).toBe("flying");
    expect(g.shield).toBe(false);
    expect(rock.destroyed).toBe(true);
  });

  it("player shots do not destroy power-ups", () => {
    const g = newGame();
    const p = { ...powerUpAt(0)!, d: 25, x: g.jet.x };
    g.powerUps = [p];
    g.distance = 10;
    stepGame(g, { ...none, fire: true }, 1 / 60);
    for (let i = 0; i < 20; i++) stepGame(g, none, 1 / 60);
    expect(p.collected).toBe(false);
  });
});

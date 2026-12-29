import { describe, expect, it } from "vitest";
import { ENEMY_POINTS, FIRST_ENEMY, enemiesBetween, enemyAt } from "../../src/game/enemies";
import { FIRST_MOVING } from "../../src/game/moving";
import { ENEMY_HIT_DAMAGE, HEALTH_MAX, newGame, restart, stepGame } from "../../src/game/state";
import { riverSlice } from "../../src/game/river";
import { pilot } from "./pilot";
import { JET_HALF_WIDTH } from "../../src/game/jet";

describe("enemies", () => {
  it("appear only after the moving boats, further along", () => {
    expect(FIRST_ENEMY).toBeGreaterThan(FIRST_MOVING + 1000);
    expect(enemiesBetween(0, FIRST_ENEMY - 1)).toEqual([]);
    expect(enemiesBetween(FIRST_ENEMY, FIRST_ENEMY + 2000).length).toBeGreaterThan(3);
  });

  it("leave room for the jet on the open side", () => {
    for (const e of enemiesBetween(FIRST_ENEMY, FIRST_ENEMY + 4000)) {
      const s = riverSlice(e.d);
      const left = e.x - e.halfWidth - s.left;
      const right = s.right - (e.x + e.halfWidth);
      expect(Math.max(left, right)).toBeGreaterThanOrEqual(2 * JET_HALF_WIDTH);
    }
    expect(enemyAt(0)?.kind).toBe("enemy");
  });

  it("shows enemies during a flight past the enemy distance", () => {
    const g = newGame();
    let seen = false;
    for (let i = 0; i < 60 * 260 && g.phase === "flying"; i++) {
      stepGame(g, pilot(g), 1 / 60);
      if (g.distance < FIRST_ENEMY - 280) expect(g.objects.some((o) => o.kind === "enemy")).toBe(false);
      if (g.objects.some((o) => o.kind === "enemy")) seen = true;
    }
    expect(seen).toBe(true);
  });
});

describe("enemy fire", () => {
  it("fires shots toward the jet once enemies are in range", () => {
    const g = newGame();
    let fired = false;
    let movedToward = false;
    let prevD = Infinity;
    for (let i = 0; i < 60 * 280 && g.phase === "flying"; i++) {
      stepGame(g, pilot(g), 1 / 60);
      if (g.distance < FIRST_ENEMY - 280) expect(g.enemyShots.length).toBe(0);
      if (g.enemyShots.length) {
        fired = true;
        const shot = g.enemyShots[0];
        if (shot.d < prevD - 0.01) movedToward = true;
        prevD = shot.d;
      }
    }
    expect(fired).toBe(true);
    expect(movedToward).toBe(true);
  });
});

describe("health", () => {
  it("starts full and loses 10% when an enemy shot hits", () => {
    const g = newGame();
    expect(g.health).toBe(HEALTH_MAX);
    g.enemyShots.push({ x: g.jet.x, d: g.distance });
    stepGame(g, pilot(g), 1 / 60);
    expect(g.health).toBe(HEALTH_MAX - ENEMY_HIT_DAMAGE);
    expect(g.phase).toBe("flying");
  });

  it("does not lose health when the jet steers out of the shot's path", () => {
    const g = newGame();
    g.enemyShots.push({ x: g.jet.x + 12, d: g.distance });
    stepGame(g, pilot(g), 1 / 60);
    expect(g.health).toBe(HEALTH_MAX);
    expect(g.phase).toBe("flying");
  });

  it("ends the flight with SHOT DOWN after ten hits", () => {
    const g = newGame();
    for (let i = 0; i < 10; i++) {
      g.enemyShots.push({ x: g.jet.x, d: g.distance });
      stepGame(g, { left: false, right: false, faster: false, slower: false, fire: false }, 1 / 60);
    }
    expect(g.health).toBe(0);
    expect(g.phase).toBe("crashed");
    expect(g.crashCause).toBe("shot");
  });

  it("resets health on restart", () => {
    const g = newGame();
    g.health = 20;
    g.phase = "crashed";
    expect(restart(g).health).toBe(HEALTH_MAX);
  });

  it("still ends the flight immediately on a bank crash", () => {
    const g = newGame();
    for (let i = 0; i < 600 && g.phase === "flying"; i++) {
      stepGame(g, { left: true, right: false, faster: false, slower: false, fire: false }, 1 / 60);
    }
    expect(g.crashCause).toBe("bank");
    expect(g.health).toBe(HEALTH_MAX);
  });
});

describe("shooting enemies", () => {
  it("destroys an enemy and adds its points", () => {
    const g = newGame();
    const enemy = enemyAt(0)!;
    g.distance = enemy.d - 6.2;
    const lane = riverSlice(g.distance);
    g.jet.x = lane.right - 3.4;
    g.objects = [enemy];
    for (let i = 0; i < 60 * 3 && !enemy.destroyed && g.phase === "flying"; i++) {
      const diff = enemy.x - g.jet.x;
      stepGame(g, { left: diff < -0.15, right: diff > 0.15, faster: false, slower: false, fire: true }, 1 / 60);
    }
    expect(enemy.destroyed).toBe(true);
    expect(g.bonus).toBeGreaterThanOrEqual(ENEMY_POINTS);
  });

  it("stops an enemy from firing after it is destroyed", () => {
    const g = newGame();
    const enemy = enemyAt(0)!;
    enemy.destroyed = true;
    g.distance = enemy.d - 80;
    g.jet.x = riverSlice(g.distance).center;
    g.objects = [enemy];
    for (let i = 0; i < 60 * 2; i++) stepGame(g, pilot(g), 1 / 60);
    expect(g.enemyShots.length).toBe(0);
  });
});

describe("enemy shot timing", () => {
  const idle = { left: false, right: false, faster: false, slower: false, fire: false };

  function enemyAhead(gap: number, cooldown: number) {
    const enemy = { ...enemyAt(0)!, d: gap, fireCooldown: cooldown, telegraphing: false };
    return enemy;
  }

  function follow(g: ReturnType<typeof newGame>, offset: number) {
    const target = riverSlice(g.distance + 6).center + offset;
    const diff = target - g.jet.x;
    return { ...idle, left: diff < -0.2, right: diff > 0.2 };
  }

  it("warns before firing and locks the aim during the warning", () => {
    const g = newGame();
    const enemy = enemyAhead(100, 1.2);
    g.objects = [enemy];
    let warned = false;
    let locked = 0;
    for (let i = 0; i < 60 * 3 && g.enemyShots.length === 0 && g.phase === "flying"; i++) {
      stepGame(g, follow(g, 0), 1 / 60);
      if (enemy.telegraphing) {
        warned = true;
        expect(g.enemyShots.length).toBe(0);
        if (!locked) locked = enemy.aimX ?? 0;
        expect(enemy.aimX).toBeCloseTo(locked, 5);
      }
    }
    expect(g.phase).toBe("flying");
    expect(warned).toBe(true);
    expect(g.enemyShots.length).toBe(1);
    expect(g.enemyShots[0].x).toBeCloseTo(locked, 5);
  });

  it("moves enemy shots toward the jet and drops them after they pass", () => {
    const g = newGame();
    g.enemyShots.push({ x: g.jet.x + 14, d: g.distance + 30 });
    const before = g.enemyShots[0].d;
    stepGame(g, idle, 1 / 60);
    expect(g.enemyShots[0].d).toBeLessThan(before);
    for (let i = 0; i < 60 * 4 && g.phase === "flying"; i++) stepGame(g, follow(g, 0), 1 / 60);
    expect(g.enemyShots.length).toBe(0);
    expect(g.health).toBe(HEALTH_MAX);
  });

  it("lets the jet dodge a telegraphed shot at normal speed", () => {
    const g = newGame();
    const enemy = enemyAhead(75, 1.0);
    g.objects = [enemy];
    let dodging = false;
    let sawShot = false;
    let escapeX = 0;
    for (let i = 0; i < 60 * 8 && g.phase === "flying"; i++) {
      if (enemy.telegraphing && !dodging) {
        dodging = true;
        const aim = enemy.aimX ?? g.jet.x;
        const lane = riverSlice(g.distance);
        const left = aim - 8;
        const right = aim + 8;
        const margin = JET_HALF_WIDTH + 1.2;
        const leftOk = left > lane.left + margin && left > riverSlice(g.distance + 40).left + margin;
        const rightOk = right < lane.right - margin && right < riverSlice(g.distance + 40).right - margin;
        escapeX = rightOk ? right : leftOk ? left : lane.right - margin;
      }
      if (g.enemyShots.length) sawShot = true;
      const laneNow = riverSlice(g.distance);
      const safeLo = laneNow.left + JET_HALF_WIDTH + 0.8;
      const safeHi = laneNow.right - JET_HALF_WIDTH - 0.8;
      const target = dodging ? Math.max(safeLo, Math.min(safeHi, escapeX)) : riverSlice(g.distance + 6).center;
      const diff = target - g.jet.x;
      stepGame(g, { ...idle, left: diff < -0.2, right: diff > 0.2 }, 1 / 60);
      if (sawShot && g.enemyShots.length === 0) break;
    }
    expect(sawShot).toBe(true);
    expect(g.health).toBe(HEALTH_MAX);
    expect(g.phase).toBe("flying");
  });
});

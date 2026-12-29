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

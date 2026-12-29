import { describe, expect, it } from "vitest";
import { FIRST_ENEMY, enemiesBetween, enemyAt } from "../../src/game/enemies";
import { FIRST_MOVING } from "../../src/game/moving";
import { newGame, stepGame } from "../../src/game/state";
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

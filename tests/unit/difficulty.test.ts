import { describe, expect, it } from "vitest";
import { difficultyAt, obstacleChanceAt, riverWidthAt, RIVER_WIDTH_MIN, RIVER_WIDTH_START } from "../../src/game/difficulty";
import { riverSlice } from "../../src/game/river";
import { obstacleInSlot, FIRST_OBSTACLE, SLOT } from "../../src/game/spawner";
import { JET_HALF_WIDTH } from "../../src/game/jet";
import { newGame, stepGame } from "../../src/game/state";
import { pilot } from "./pilot";

describe("difficulty curve", () => {
  it("starts at 0, rises, and caps at 1", () => {
    expect(difficultyAt(0)).toBe(0);
    expect(difficultyAt(3000)).toBeGreaterThan(difficultyAt(1000));
    expect(difficultyAt(100000)).toBe(1);
  });

  it("narrows the river but never below the minimum", () => {
    expect(riverWidthAt(0)).toBe(RIVER_WIDTH_START);
    expect(riverWidthAt(3000)).toBeLessThan(riverWidthAt(0));
    expect(riverWidthAt(100000)).toBe(RIVER_WIDTH_MIN);
    expect(RIVER_WIDTH_MIN).toBeGreaterThan(2 * JET_HALF_WIDTH + 6);
  });

  it("makes obstacles more frequent", () => {
    expect(obstacleChanceAt(5000)).toBeGreaterThan(obstacleChanceAt(500));
    const count = (from: number, to: number) => {
      let n = 0;
      for (let k = Math.ceil((from - FIRST_OBSTACLE) / SLOT); FIRST_OBSTACLE + k * SLOT < to; k++) if (obstacleInSlot(k)) n++;
      return n;
    };
    expect(count(6000, 12000)).toBeGreaterThan(count(350, 6350) * 0.9);
  });

  it("keeps a way through every obstacle even in the narrow river", () => {
    for (let k = 0; k < 600; k++) {
      const o = obstacleInSlot(k);
      if (!o) continue;
      let left = Infinity, right = Infinity;
      for (let dd = -o.halfLength - 3; dd <= o.halfLength + 3; dd += 1) {
        const s = riverSlice(o.d + dd);
        left = Math.min(left, o.x - o.halfWidth - s.left);
        right = Math.min(right, s.right - (o.x + o.halfWidth));
      }
      expect(Math.max(left, right)).toBeGreaterThanOrEqual(2 * JET_HALF_WIDTH);
    }
  });

  it("lets a careful pilot fly far into the harder stretch", () => {
    const g = newGame();
    for (let i = 0; i < 60 * 400 && g.phase === "flying"; i++) stepGame(g, pilot(g), 1 / 60);
    expect(g.crashCause).toBe(null);
    expect(g.distance).toBeGreaterThan(7000);
  });
});

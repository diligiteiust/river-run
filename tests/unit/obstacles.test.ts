import { describe, expect, it } from "vitest";
import { FIRST_OBSTACLE, SLOT, obstacleInSlot, obstaclesBetween } from "../../src/game/spawner";
import { riverSlice } from "../../src/game/river";
import { JET_HALF_WIDTH } from "../../src/game/jet";
import { overlapsObject } from "../../src/game/collision";
import { newGame, restart, stepGame } from "../../src/game/state";
import type { Controls } from "../../src/game/jet";

const none: Controls = { left: false, right: false, faster: false, slower: false, fire: false };

import { pilot } from "./pilot";

describe("obstacle spawning", () => {
  it("leaves the start of the river clear", () => {
    expect(obstaclesBetween(0, FIRST_OBSTACLE - 1)).toHaveLength(0);
  });

  it("places obstacles inside the banks", () => {
    for (let k = 0; k < 400; k++) {
      const o = obstacleInSlot(k);
      if (!o) continue;
      const s = riverSlice(o.d);
      expect(o.x - o.halfWidth).toBeGreaterThanOrEqual(s.left - 1e-9);
      expect(o.x + o.halfWidth).toBeLessThanOrEqual(s.right + 1e-9);
    }
  });

  it("always leaves a gap wide enough for the jet on one side", () => {
    let count = 0;
    for (let k = 0; k < 400; k++) {
      const o = obstacleInSlot(k);
      if (!o) continue;
      count++;
      const s = riverSlice(o.d);
      const gap = Math.max(o.x - o.halfWidth - s.left, s.right - (o.x + o.halfWidth));
      expect(gap).toBeGreaterThanOrEqual(2 * JET_HALF_WIDTH);
    }
    expect(count).toBeGreaterThan(100);
  });

  it("is deterministic", () => {
    expect(obstacleInSlot(7)).toEqual(obstacleInSlot(7));
    expect(obstaclesBetween(0, 3000)).toEqual(obstaclesBetween(0, 3000));
  });

  it("spaces slots evenly", () => {
    expect(FIRST_OBSTACLE + 3 * SLOT).toBe(575);
  });
});

describe("obstacle collisions", () => {
  const o = { id: 0, kind: "rock" as const, d: 500, x: 0, halfWidth: 2.4, halfLength: 2.2, points: 30, destroyed: false };

  it("hits when the jet overlaps the obstacle", () => {
    expect(overlapsObject(0, 500, o)).toBe(true);
    expect(overlapsObject(2, 503, o)).toBe(true);
  });

  it("misses when the jet passes beside or is far along the river", () => {
    expect(overlapsObject(o.halfWidth + JET_HALF_WIDTH + 0.1, 500, o)).toBe(false);
    expect(overlapsObject(0, 510, o)).toBe(false);
  });

  it("crashes the jet when it flies straight into an obstacle", () => {
    const g = newGame();
    for (let i = 0; i < 60 * 120 && g.phase === "flying"; i++) {
      const next = g.objects.filter((q) => !q.destroyed && q.d > g.distance && q.d - g.distance < 40).sort((a, b) => a.d - b.d)[0];
      const target = next ? next.x : riverSlice(g.distance + 4).center;
      const diff = target - g.jet.x;
      stepGame(g, { ...none, left: diff < -0.3, right: diff > 0.3 }, 1 / 60);
    }
    expect(g.phase).toBe("crashed");
    expect(g.crashCause).toBe("obstacle");
  });

  it("lets a careful pilot dodge obstacles for a long flight", () => {
    const g = newGame();
    for (let i = 0; i < 60 * 150 && g.phase === "flying"; i++) stepGame(g, pilot(g), 1 / 60);
    expect(g.crashCause).toBe(null);
    expect(g.distance).toBeGreaterThan(2500);
  });

  it("clears obstacles on restart", () => {
    const g = newGame();
    for (let i = 0; i < 60 * 120 && g.phase === "flying"; i++) stepGame(g, none, 1 / 60);
    expect(g.phase).toBe("crashed");
    expect(restart(g).objects).toHaveLength(0);
  });
});

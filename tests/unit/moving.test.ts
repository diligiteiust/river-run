import { describe, expect, it } from "vitest";
import { FIRST_MOVING, boatAt, boatsBetween, moveBoats } from "../../src/game/moving";
import { newGame, stepGame } from "../../src/game/state";
import { riverSlice } from "../../src/game/river";
import { pilot } from "./pilot";

describe("moving obstacles", () => {
  it("does not place boats before the moving-obstacle distance", () => {
    expect(boatsBetween(0, FIRST_MOVING - 1)).toEqual([]);
    expect(boatsBetween(FIRST_MOVING, FIRST_MOVING + 2000).length).toBeGreaterThan(3);
  });

  it("moves boats sideways and keeps them inside the banks", () => {
    const boat = boatAt(0)!;
    const start = boat.x;
    for (let i = 0; i < 60 * 8; i++) moveBoats([boat], 1 / 60);
    expect(boat.x).not.toBeCloseTo(start, 1);
    for (let i = 0; i < 60 * 30; i++) {
      moveBoats([boat], 1 / 60);
      const s = riverSlice(boat.d);
      expect(boat.x - boat.halfWidth).toBeGreaterThanOrEqual(s.left - 1e-6);
      expect(boat.x + boat.halfWidth).toBeLessThanOrEqual(s.right + 1e-6);
    }
  });

  it("shows moving boats during a flight past the moving-obstacle distance", () => {
    const g = newGame();
    let seen = false;
    let moved = false;
    let firstX = 0;
    for (let i = 0; i < 60 * 200 && g.phase === "flying"; i++) {
      stepGame(g, pilot(g), 1 / 60);
      const boat = g.objects.find((o) => o.kind === "boat" && !o.destroyed);
      if (boat && !seen) {
        seen = true;
        firstX = boat.x;
        expect(boat.d).toBeGreaterThanOrEqual(FIRST_MOVING);
      } else if (boat && Math.abs(boat.x - firstX) > 1) moved = true;
      if (g.distance < FIRST_MOVING - 300) expect(g.objects.some((o) => o.kind === "boat")).toBe(false);
    }
    expect(seen).toBe(true);
    expect(moved).toBe(true);
  });
});

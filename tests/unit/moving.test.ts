import { DESTROY_POINTS } from "../../src/game/scoring";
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
    moveBoats([boat], 0.5);
    expect(Math.abs(boat.x - start)).toBeGreaterThan(1);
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

describe("moving obstacle collisions", () => {
  function withBoat() {
    const g = newGame();
    const boat = boatAt(0)!;
    g.distance = boat.d - 18;
    g.jet.x = boat.x;
    g.objects = [boat];
    return { g, boat };
  }

  it("crashes when the jet hits a moving boat", () => {
    const { g, boat } = withBoat();
    for (let i = 0; i < 60 * 4 && g.phase === "flying"; i++) {
      const diff = boat.x - g.jet.x;
      stepGame(g, { left: diff < -0.15, right: diff > 0.15, faster: false, slower: false, fire: false }, 1 / 60);
    }
    expect(g.phase).toBe("crashed");
    expect(g.crashCause).toBe("obstacle");
    expect(Math.abs(g.distance - boat.d)).toBeLessThan(boat.halfLength + 4);
  });

  it("lets the jet pass when it steers clear of a moving boat", () => {
    const { g, boat } = withBoat();
    const startSlice = riverSlice(g.distance);
    g.jet.x = startSlice.center;
    for (let i = 0; i < 60 * 5 && g.phase === "flying"; i++) {
      const s = riverSlice(g.distance);
      // This boat starts on the left and moves right, so the left bank is the side it leaves.
      const target = s.left + 3.8;
      const diff = target - g.jet.x;
      stepGame(g, { left: diff < -0.2, right: diff > 0.2, faster: false, slower: true, fire: false }, 1 / 60);
      if (g.distance > boat.d + boat.halfLength + 4) break;
    }
    expect(g.phase).toBe("flying");
    expect(g.distance).toBeGreaterThan(boat.d);
  });
});

describe("shooting moving boats", () => {
  it("destroys a moving boat and adds its points", () => {
    const g = newGame();
    const boat = boatAt(0)!;
    g.distance = boat.d - 30;
    g.jet.x = boat.x;
    g.objects = [boat];
    for (let i = 0; i < 60 * 4 && g.phase === "flying" && !boat.destroyed; i++) {
      const diff = boat.x - g.jet.x;
      stepGame(g, { left: diff < -0.15, right: diff > 0.15, faster: false, slower: false, fire: true }, 1 / 60);
    }
    expect(boat.destroyed).toBe(true);
    expect(g.bonus - g.awards.speedPoints).toBe(DESTROY_POINTS.boat);
    expect(g.phase).toBe("flying");
  });
});

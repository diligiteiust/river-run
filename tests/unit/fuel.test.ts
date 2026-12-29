import { DESTROY_POINTS } from "../../src/game/scoring";
import { describe, expect, it } from "vitest";
import { FUEL_DRAIN, FUEL_MAX, drainFuel, refuel } from "../../src/game/fuel";
import { depotAt, depotsBetween } from "../../src/game/spawner";
import { newGame, restart, stepGame } from "../../src/game/state";
import { pilot } from "./pilot";
import type { Controls } from "../../src/game/jet";

const none: Controls = { left: false, right: false, faster: false, slower: false, fire: false };

describe("fuel", () => {
  it("starts full and drains over time", () => {
    const g = newGame();
    expect(g.fuel).toBe(FUEL_MAX);
    stepGame(g, none, 1);
    expect(g.fuel).toBeCloseTo(FUEL_MAX - FUEL_DRAIN, 5);
    expect(drainFuel(1, 10)).toBe(0);
  });

  it("refills up to the maximum", () => {
    expect(refuel(50, 0.1)).toBeGreaterThan(50);
    expect(refuel(99, 10)).toBe(FUEL_MAX);
  });

  it("ends the flight when fuel runs out and depots are gone", () => {
    const g = newGame();
    for (let i = 0; i < 60 * 120 && g.phase === "flying"; i++) {
      stepGame(g, pilot(g), 1 / 60);
      for (const o of g.objects) if (o.kind === "depot") o.destroyed = true;
    }
    expect(g.phase).toBe("crashed");
    expect(g.crashCause).toBe("fuel");
  });

  it("refuels when flying over a depot", () => {
    const g = newGame();
    let minBefore = FUEL_MAX;
    let sawDepot = false;
    let after = 0;
    for (let i = 0; i < 60 * 60 && g.phase === "flying"; i++) {
      stepGame(g, pilot(g), 1 / 60);
      const depot = g.objects.find((o) => o.kind === "depot" && Math.abs(o.d - g.distance) < 20);
      if (depot) sawDepot = true;
      if (!sawDepot) minBefore = Math.min(minBefore, g.fuel);
      if (sawDepot) after = Math.max(after, g.fuel);
    }
    expect(sawDepot).toBe(true);
    expect(minBefore).toBeLessThan(FUEL_MAX);
    expect(after).toBeGreaterThan(minBefore + 20);
  });

  it("spaces depots along the river", () => {
    const depots = depotsBetween(0, 5000);
    expect(depots.length).toBeGreaterThanOrEqual(4);
    expect(depots[0].d).toBe(depotAt(0).d);
    expect(depots[1].d - depots[0].d).toBe(850);
  });

  it("lets a shot destroy a depot for points", () => {
    const g = newGame();
    for (let i = 0; i < 60 * 80 && g.phase === "flying"; i++) {
      const c = pilot(g);
      const depot = g.objects.find((o) => o.kind === "depot" && !o.destroyed && o.d > g.distance && o.d - g.distance < 80);
      if (depot) c.fire = true;
      stepGame(g, c, 1 / 60);
      if (g.objects.some((o) => o.kind === "depot" && o.destroyed)) break;
    }
    expect(g.objects.some((o) => o.kind === "depot" && o.destroyed)).toBe(true);
    expect(g.bonus - g.awards.speedPoints).toBeGreaterThanOrEqual(DESTROY_POINTS.depot);
  });

  it("resets fuel on restart", () => {
    const g = newGame();
    g.phase = "crashed";
    g.fuel = 0;
    expect(restart(g).fuel).toBe(FUEL_MAX);
  });
});

describe("fuel tuning", () => {
  it("lets a slow flight reach the first depot and refuel", () => {
    const g = newGame();
    let refueled = false;
    let sawDepot = false;
    for (let i = 0; i < 60 * 200 && g.phase === "flying"; i++) {
      const c = pilot(g);
      c.slower = true;
      stepGame(g, c, 1 / 60);
      if (g.objects.some((o) => o.kind === "depot" && Math.abs(o.d - g.distance) < 16)) sawDepot = true;
      if (sawDepot && g.fuel > 90) refueled = true;
      if (sawDepot && g.distance > 900) break;
    }
    expect(g.crashCause).not.toBe("fuel");
    expect(sawDepot).toBe(true);
    expect(refueled).toBe(true);
  });
});

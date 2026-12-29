import { DESTROY_POINTS } from "../../src/game/scoring";
import { describe, expect, it } from "vitest";
import { newGame, stepGame, type GameState } from "../../src/game/state";
import { depotAt, type RiverObject } from "../../src/game/spawner";
import { riverSlice } from "../../src/game/river";
import { hitsBank } from "../../src/game/collision";
import { isLowFuel, LOW_FUEL } from "../../src/game/fuel";
import type { Controls } from "../../src/game/jet";
import { pilot } from "./pilot";
import { FIRST_ENEMY } from "../../src/game/enemies";

const none: Controls = { left: false, right: false, faster: false, slower: false, fire: false };

function setup(offset = 0): { g: GameState; depot: RiverObject } {
  const g = newGame();
  // Use the same pad on a short stretch near the start, clear of the river banks.
  const d = 50;
  const depot = { ...depotAt(0), d, x: riverSlice(d).center };
  g.distance = d - 30;
  g.objects.push(depot);
  g.jet.x = depot.x + offset;
  g.fuel = 40;
  return { g, depot };
}

function run(g: GameState, keep: RiverObject[], controls: Controls, steps: number, until: () => boolean): void {
  for (let i = 0; i < steps && g.phase === "flying" && !until(); i++) {
    for (const o of g.objects) if (!keep.includes(o)) o.destroyed = true;
    stepGame(g, controls, 1 / 60);
  }
}

describe("smaller fuel depots and low-fuel warning", () => {
  it("places depots inside the river where the jet can reach them", () => {
    for (let n = 0; n < 30; n++) {
      const d = depotAt(n);
      const s = riverSlice(d.d);
      expect(hitsBank(d.x, d.d)).toBe(false);
      expect(d.halfWidth * 2).toBeLessThan((s.right - s.left) / 2);
    }
  });

  it("does not destroy a depot elsewhere when a shot is aimed at an obstacle", () => {
    const { g, depot } = setup(-8);
    const x = g.jet.x;
    const rock: RiverObject = { id: 900000, kind: "rock", d: depot.d - 25, x, halfWidth: 2, halfLength: 2, points: 30, destroyed: false };
    g.objects.push(rock);
    run(g, [depot, rock], { ...none, fire: true }, 100, () => g.distance > depot.d - 18);
    expect(rock.destroyed).toBe(true);
    expect(depot.destroyed).toBe(false);
    expect(g.bonus - g.awards.speedPoints).toBe(100);
  });

  it("destroys a depot with an aimed shot and awards 80 points", () => {
    const { g, depot } = setup();
    stepGame(g, { ...none, fire: true }, 1 / 60);
    run(g, [depot], none, 100, () => depot.destroyed);
    expect(depot.destroyed).toBe(true);
    expect(g.bonus - g.awards.speedPoints).toBe(DESTROY_POINTS.depot);
    expect(DESTROY_POINTS.depot).toBe(50);
  });

  it("refuels only when flying over the pad", () => {
    const over = setup();
    run(over.g, [over.depot], none, 240, () => over.g.distance > over.depot.d + 20);
    expect(over.g.phase).toBe("flying");
    expect(over.g.fuel).toBeGreaterThan(90);

    const miss = setup(-8);
    run(miss.g, [miss.depot], none, 240, () => miss.g.distance > miss.depot.d + 20);
    expect(miss.g.phase).toBe("flying");
    expect(miss.g.fuel).toBeLessThan(40);
  });

  it("warns only below 25% fuel while fuel remains", () => {
    expect(LOW_FUEL).toBe(25);
    expect(isLowFuel(100)).toBe(false);
    expect(isLowFuel(25)).toBe(false);
    expect(isLowFuel(24.9)).toBe(true);
    expect(isLowFuel(1)).toBe(true);
    expect(isLowFuel(0)).toBe(false);
  });

  it.each([
    ["cruise", none],
    ["fast", { ...none, faster: true }],
    ["slow", { ...none, slower: true }],
  ] as [string, Controls][])("reaches the enemies on fuel at %s speed without shooting depots", (_name, speed) => {
    const g = newGame();
    let destroyedDepot = false;
    for (let i = 0; i < 60 * 400 && g.distance < FIRST_ENEMY; i++) {
      const c = { ...pilot(g), faster: speed.faster, slower: speed.slower, fire: false };
      stepGame(g, c, 1 / 60);
      // Isolate fuel from combat and obstacle crashes on the fast route.
      if (g.phase === "crashed" && g.crashCause !== "fuel") {
        g.phase = "flying";
        g.crashCause = null;
        g.health = 100;
        g.jet.x = riverSlice(g.distance).center;
      }
      if (g.crashCause === "fuel") break;
      destroyedDepot ||= g.objects.some((o) => o.kind === "depot" && o.destroyed);
    }
    expect(destroyedDepot).toBe(false);
    expect(g.crashCause).not.toBe("fuel");
    expect(g.distance).toBeGreaterThanOrEqual(FIRST_ENEMY);
    expect(g.fuel).toBeGreaterThan(0);
  });
});

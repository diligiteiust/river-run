import { describe, expect, it } from "vitest";
import { newGame, stepGame } from "../../src/game/state";
import { shotHits } from "../../src/game/projectile";
import { scoreFor } from "../../src/game/scoring";
import { pilot } from "./pilot";
import { JET_HALF_WIDTH, type Controls } from "../../src/game/jet";
import { riverSlice } from "../../src/game/river";

const none: Controls = { left: false, right: false, faster: false, slower: false, fire: false };

describe("shooting", () => {
  it("fires a shot ahead of the jet when the trigger is held", () => {
    const g = newGame();
    stepGame(g, { ...none, fire: true }, 1 / 60);
    expect(g.shots).toHaveLength(1);
    expect(g.shots[0].d).toBeGreaterThan(g.distance);
  });

  it("limits the firing rate", () => {
    const g = newGame();
    for (let i = 0; i < 6; i++) stepGame(g, { ...none, fire: true }, 1 / 60);
    expect(g.shots.length).toBeLessThanOrEqual(2);
  });

  it("detects shot hits on obstacles", () => {
    const o = { id: 0, kind: "rock" as const, d: 100, x: 0, halfWidth: 2.4, halfLength: 2.2, points: 30, destroyed: false };
    expect(shotHits({ x: 0.5, d: 99 }, o)).toBe(true);
    expect(shotHits({ x: 4, d: 100 }, o)).toBe(false);
    expect(shotHits({ x: 0, d: 90 }, o)).toBe(false);
  });

  it("destroys obstacles that are shot and adds their points", () => {
    const g = newGame();
    let destroyed = 0;
    for (let i = 0; i < 60 * 150 && g.phase === "flying"; i++) {
      const target = g.objects
        .filter((o) => !o.destroyed && o.d > g.distance + 5 && o.d - g.distance < 80)
        .sort((a, b) => a.d - b.d)[0];
      let c = pilot(g);
      if (target && target.d - g.distance < 60) {
        c = { ...none };
        const bank = riverSlice(g.distance);
        const aim = Math.max(bank.left + JET_HALF_WIDTH + 0.5, Math.min(bank.right - JET_HALF_WIDTH - 0.5, target.x));
        const diff = aim - g.jet.x;
        c.left = diff < -0.25;
        c.right = diff > 0.25;
        c.fire = Math.abs(target.x - g.jet.x) < 1.5;
      }
      stepGame(g, c, 1 / 60);
      destroyed = Math.max(destroyed, g.objects.filter((o) => o.destroyed).length);
      if (destroyed >= 2) break;
    }
    expect(destroyed).toBeGreaterThanOrEqual(2);
    expect(g.bonus).toBeGreaterThanOrEqual(60);
    expect(scoreFor(g.distance, g.bonus)).toBeGreaterThan(scoreFor(g.distance));
  });

  it("lets the jet fly through a destroyed obstacle", () => {
    const g = newGame();
    let passedDestroyed = false;
    for (let i = 0; i < 60 * 150 && g.phase === "flying"; i++) {
      const target = g.objects
        .filter((o) => !o.destroyed && o.d > g.distance + 5 && o.d - g.distance < 80)
        .sort((a, b) => a.d - b.d)[0];
      let c = pilot(g);
      if (target && target.d - g.distance < 70) {
        c = { ...none };
        const bank = riverSlice(g.distance);
        const aim = Math.max(bank.left + JET_HALF_WIDTH + 0.5, Math.min(bank.right - JET_HALF_WIDTH - 0.5, target.x));
        const diff = aim - g.jet.x;
        c.left = diff < -0.25;
        c.right = diff > 0.25;
        c.fire = Math.abs(target.x - g.jet.x) < 1.5;
      }
      stepGame(g, c, 1 / 60);
      if (g.objects.some((o) => o.destroyed && o.d < g.distance - 5)) passedDestroyed = true;
    }
    expect(passedDestroyed).toBe(true);
  });
});

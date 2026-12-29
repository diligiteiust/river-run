import { describe, expect, it } from "vitest";
import { displayDistance, scoreFor } from "../../src/game/scoring";
import { newGame, restart, stepGame } from "../../src/game/state";

const none = { left: false, right: false, faster: false, slower: false, fire: false };

describe("distance and scoring", () => {
  it("starts at zero", () => {
    expect(scoreFor(0)).toBe(0);
    expect(displayDistance(0)).toBe(0);
  });

  it("increases with distance and never decreases", () => {
    let prev = 0;
    for (let d = 0; d < 1000; d += 0.37) {
      const s = scoreFor(d);
      expect(s).toBeGreaterThanOrEqual(prev);
      prev = s;
    }
    expect(scoreFor(500)).toBeGreaterThan(scoreFor(100));
  });

  it("shows whole numbers", () => {
    expect(Number.isInteger(scoreFor(12.9))).toBe(true);
    expect(displayDistance(12.9)).toBe(12);
  });

  it("adds bonus points", () => {
    expect(scoreFor(10, 50)).toBe(52); // 2 distance points plus 50 bonus
  });

  it("resets distance and score on restart", () => {
    const g = newGame();
    for (let i = 0; i < 600 && g.phase === "flying"; i++) stepGame(g, { ...none, left: true }, 1 / 60);
    expect(g.distance).toBeGreaterThan(0);
    expect(restart(g).distance).toBe(0);
  });
});

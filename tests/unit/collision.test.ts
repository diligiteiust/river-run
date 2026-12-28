import { describe, expect, it } from "vitest";
import { hitsBank } from "../../src/game/collision";
import { riverSlice } from "../../src/game/river";
import { JET_HALF_WIDTH } from "../../src/game/jet";
import { newGame, restart, stepGame } from "../../src/game/state";

const none = { left: false, right: false, faster: false, slower: false };

describe("bank collision", () => {
  it("is safe in the middle of the river", () => {
    for (let d = 0; d < 5000; d += 3.7) expect(hitsBank(riverSlice(d).center, d)).toBe(false);
  });

  it("crashes when a wing touches either bank", () => {
    for (let d = 0; d < 5000; d += 11) {
      const s = riverSlice(d);
      expect(hitsBank(s.left + JET_HALF_WIDTH - 0.01, d)).toBe(true);
      expect(hitsBank(s.right - JET_HALF_WIDTH + 0.01, d)).toBe(true);
      expect(hitsBank(s.left + JET_HALF_WIDTH + 0.01, d)).toBe(false);
      expect(hitsBank(s.right - JET_HALF_WIDTH - 0.01, d)).toBe(false);
    }
  });
});

describe("game state", () => {
  it("ends the flight when the jet steers into a bank, then stops moving", () => {
    const g = newGame();
    for (let i = 0; i < 600 && g.phase === "flying"; i++) stepGame(g, { ...none, left: true }, 1 / 60);
    expect(g.phase).toBe("crashed");
    const d = g.distance;
    stepGame(g, { ...none, right: true }, 1 / 60);
    expect(g.distance).toBe(d);
  });

  it("can fly a long way by following the river center", () => {
    const g = newGame();
    for (let i = 0; i < 60 * 120; i++) {
      const ahead = riverSlice(g.distance + 4).center;
      const diff = ahead - g.jet.x;
      stepGame(g, { ...none, left: diff < -0.3, right: diff > 0.3 }, 1 / 60);
      if (g.phase === "crashed") break;
    }
    expect(g.phase).toBe("flying");
    expect(g.distance).toBeGreaterThan(2000);
  });

  it("restarts from the beginning after a crash, and ignores restart while flying", () => {
    const g = newGame();
    expect(restart(g)).toBe(g);
    for (let i = 0; i < 600 && g.phase === "flying"; i++) stepGame(g, { ...none, right: true }, 1 / 60);
    const fresh = restart(g);
    expect(fresh.phase).toBe("flying");
    expect(fresh.distance).toBe(0);
    expect(fresh.jet.x).toBe(riverSlice(0).center);
  });
});

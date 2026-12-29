import { describe, expect, it } from "vitest";
import { CRUISE_SPEED, MAX_SPEED, MIN_SPEED, STEER_AT_TOP, STEER_SPEED, createJetState, steerRate, updateJet, type Controls } from "../../src/game/jet";
import { newGame, stepGame } from "../../src/game/state";
import { riverCenter, riverSlice } from "../../src/game/river";

const none: Controls = { left: false, right: false, faster: false, slower: false, fire: false };

function followCenter(start: number, offset: number) {
  const g = newGame();
  g.jet.speed = MAX_SPEED;
  g.distance = start;
  const s = riverSlice(start);
  g.jet.x = offset === 0 ? riverCenter(start) : offset < 0 ? s.left + 3.4 : s.right - 3.4;
  for (let i = 0; i < 60 * 40 && g.phase === "flying" && g.distance < start + 600; i++) {
    const diff = riverCenter(g.distance + 6) - g.jet.x;
    stepGame(g, { ...none, faster: true, left: diff < -0.15, right: diff > 0.15 }, 1 / 60);
    for (const o of g.objects) if (o.kind !== "depot") o.destroyed = true;
    g.fuel = 100;
    g.health = 100;
    if (g.crashCause === "shot") {
      g.phase = "flying";
      g.crashCause = null;
    }
  }
  return g;
}

describe("steering at speed", () => {
  it("keeps the old steering rate at cruise speed and below", () => {
    expect(steerRate(MIN_SPEED)).toBe(STEER_SPEED);
    expect(steerRate(CRUISE_SPEED)).toBe(STEER_SPEED);
  });

  it("steers faster as speed rises, and faster than the river sideways drift at top speed", () => {
    expect(steerRate(MAX_SPEED)).toBe(STEER_AT_TOP);
    expect(steerRate(36)).toBeGreaterThan(steerRate(CRUISE_SPEED));
    expect(steerRate(36)).toBeLessThan(steerRate(MAX_SPEED));
    expect(steerRate(MAX_SPEED)).toBeGreaterThan(23.5);
  });

  it("moves sideways at the speed-scaled rate", () => {
    const jet = createJetState(0);
    jet.speed = MAX_SPEED;
    updateJet(jet, { ...none, right: true }, 0.1);
    expect(jet.x).toBeCloseTo(STEER_AT_TOP * 0.1, 5);
  });

  it("lets a pilot follow the river center through the sharpest bends at top speed", () => {
    const g = followCenter(4200, 0);
    expect(g.crashCause).toBe(null);
    expect(g.distance).toBeGreaterThanOrEqual(4800);
  });

  it("lets a jet starting beside either bank recover toward the center at top speed", () => {
    for (const side of [-1, 1]) {
      const g = followCenter(4484, side);
      expect(g.crashCause).toBe(null);
      expect(g.phase).toBe("flying");
    }
  });
});

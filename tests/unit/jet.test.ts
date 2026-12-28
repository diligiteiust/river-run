import { describe, expect, it } from "vitest";
import { CRUISE_SPEED, MAX_SPEED, MIN_SPEED, STEER_SPEED, createJetState, updateJet, type Controls } from "../../src/game/jet";

const none: Controls = { left: false, right: false, faster: false, slower: false, fire: false };
const dt = 1 / 60;

describe("jet movement", () => {
  it("starts at cruise speed and flies forward without input", () => {
    const jet = createJetState(0);
    expect(jet.speed).toBe(CRUISE_SPEED);
    const d = updateJet(jet, none, dt);
    expect(d).toBeCloseTo(CRUISE_SPEED * dt);
    expect(jet.x).toBe(0);
  });

  it("steers left and right", () => {
    const jet = createJetState(0);
    updateJet(jet, { ...none, right: true }, dt);
    expect(jet.x).toBeCloseTo(STEER_SPEED * dt);
    updateJet(jet, { ...none, left: true }, dt);
    expect(jet.x).toBeCloseTo(0);
  });

  it("does not move sideways when left and right are both held", () => {
    const jet = createJetState(5);
    updateJet(jet, { ...none, left: true, right: true }, 1);
    expect(jet.x).toBe(5);
  });

  it("speeds up and slows down within min and max speed", () => {
    const jet = createJetState(0);
    for (let i = 0; i < 600; i++) updateJet(jet, { ...none, faster: true }, dt);
    expect(jet.speed).toBe(MAX_SPEED);
    for (let i = 0; i < 600; i++) updateJet(jet, { ...none, slower: true }, dt);
    expect(jet.speed).toBe(MIN_SPEED);
    expect(updateJet(jet, none, dt)).toBeGreaterThan(0);
  });
});

import { describe, expect, it } from "vitest";
import { RIVER_WIDTH, riverCenter, riverHalfWidth, riverSlice } from "../../src/game/river";
import { ISLAND_WIDENING } from "../../src/game/islands";

describe("river generation", () => {
  it("is continuous: small steps in distance give small changes in the center line", () => {
    let prev = riverCenter(0);
    for (let d = 0.1; d < 20000; d += 0.1) {
      const c = riverCenter(d);
      expect(Math.abs(c - prev)).toBeLessThan(0.1);
      prev = c;
    }
  });

  it("keeps the left bank left of the right bank, one river width apart", () => {
    for (let d = 0; d < 20000; d += 1.3) {
      const s = riverSlice(d);
      expect(s.left).toBeLessThan(s.right);
      expect(s.right - s.left).toBeCloseTo(riverHalfWidth(d) * 2, 6);
      expect(s.center).toBeGreaterThan(s.left);
      expect(s.center).toBeLessThan(s.right);
    }
  });

  it("keeps the width within limits", () => {
    for (let d = 0; d < 20000; d += 7) {
      expect(riverHalfWidth(d) * 2).toBeGreaterThanOrEqual(24);
      expect(riverHalfWidth(d) * 2).toBeLessThanOrEqual(33 + 2 * ISLAND_WIDENING);
    }
  });

  it("has turns: the center line swings both ways over a long flight", () => {
    let min = Infinity, max = -Infinity;
    for (let d = 0; d < 5000; d += 1) {
      min = Math.min(min, riverCenter(d));
      max = Math.max(max, riverCenter(d));
    }
    expect(max - min).toBeGreaterThan(RIVER_WIDTH);
  });

  it("is deterministic", () => {
    expect(riverCenter(123.4)).toBe(riverCenter(123.4));
  });
});

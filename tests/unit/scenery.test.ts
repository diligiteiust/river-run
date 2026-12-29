import { describe, expect, it } from "vitest";
import { CHUNK_LEN, FOOTPRINT, clearOfWater, sceneryForChunk } from "../../src/game/scenery";
import { riverSlice } from "../../src/game/river";

describe("bank scenery", () => {
  const chunks = Array.from({ length: 80 }, (_, i) => i - 2);
  const items = chunks.flatMap((c) => sceneryForChunk(c).map((it) => ({ c, it })));

  it("is deterministic", () => {
    expect(sceneryForChunk(7)).toEqual(sceneryForChunk(7));
  });

  it("puts trees and houses on both banks", () => {
    const left = items.filter(({ it }) => it.x < riverSlice(it.d).center);
    const right = items.filter(({ it }) => it.x > riverSlice(it.d).center);
    expect(left.length).toBeGreaterThan(50);
    expect(right.length).toBeGreaterThan(50);
    for (const kind of ["pine", "oak", "poplar", "house"]) {
      expect(items.some(({ it }) => it.kind === kind)).toBe(true);
    }
  });

  it("keeps every item off the water", () => {
    for (const { it } of items) expect(clearOfWater(it), JSON.stringify(it)).toBe(true);
  });

  it("keeps items inside their chunk and varies placement", () => {
    for (const { c, it } of items) {
      expect(it.d).toBeGreaterThanOrEqual(c * CHUNK_LEN);
      expect(it.d).toBeLessThan(c * CHUNK_LEN + CHUNK_LEN);
    }
    const scales = new Set(items.map(({ it }) => it.scale.toFixed(3)));
    const setbacks = new Set(items.map(({ it }) => {
      const s = riverSlice(it.d);
      const edge = it.x < s.center ? s.left - it.x : it.x - s.right;
      return edge.toFixed(1);
    }));
    expect(scales.size).toBeGreaterThan(20);
    expect(setbacks.size).toBeGreaterThan(20);
    // Gaps: some candidate slots are skipped, so chunks differ in count.
    const counts = new Set(chunks.map((c) => sceneryForChunk(c).length));
    expect(counts.size).toBeGreaterThan(2);
    expect(FOOTPRINT.house).toBeGreaterThan(FOOTPRINT.pine);
  });
});

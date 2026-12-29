
import { describe, expect, it } from "vitest";
import { riverSlice } from "../../src/game/river";
import { depotAt, obstaclesBetween } from "../../src/game/spawner";
import { boatsBetween } from "../../src/game/moving";
import { enemiesBetween } from "../../src/game/enemies";

describe("wider river", () => {
  it("is 50% wider than the original channel throughout the flight", () => {
    for (const d of [0, 1000, 3000, 6000, 12000]) {
      const s = riverSlice(d);
      const original = 22 - 6 * Math.min(1, d / 6000);
      expect(s.right - s.left).toBeCloseTo(original * 1.5, 6);
    }
  });

  it("keeps obstacles, boats and enemies inside the channel, and depots are smaller pads inside it", () => {
    const objects = [...obstaclesBetween(0, 10000), ...boatsBetween(0, 10000), ...enemiesBetween(0, 10000)];
    expect(objects.length).toBeGreaterThan(0);
    for (const o of objects) {
      const s = riverSlice(o.d);
      expect(o.x - o.halfWidth).toBeGreaterThanOrEqual(s.left - 1e-6);
      expect(o.x + o.halfWidth).toBeLessThanOrEqual(s.right + 1e-6);
    }
    for (let n = 0; n < 12; n++) {
      const depot = depotAt(n);
      const s = riverSlice(depot.d);
      expect(depot.x - depot.halfWidth).toBeGreaterThan(s.left);
      expect(depot.x + depot.halfWidth).toBeLessThan(s.right);
      expect(depot.halfWidth * 2).toBeLessThan((s.right - s.left) / 2);
    }
  });
});

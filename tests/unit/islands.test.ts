import { describe, expect, it } from "vitest";
import { FIRST_ISLAND, ISLAND_HALF_LENGTH, ISLAND_SPACING, hitsIsland, islandAt, islandHalfWidthAt, islandWideningAt, nearIsland } from "../../src/game/islands";
import { riverCenter, riverSlice } from "../../src/game/river";
import { JET_HALF_WIDTH } from "../../src/game/jet";
import { obstaclesBetween } from "../../src/game/spawner";
import { boatsBetween } from "../../src/game/moving";
import { enemiesBetween } from "../../src/game/enemies";
import { newGame, stepGame } from "../../src/game/state";

const none = { left: false, right: false, faster: false, slower: false, fire: false };

describe("river islands", () => {
  it("widens the river so both channels fit the jet with room to spare even at full difficulty", () => {
    for (let n = 0; n < 6; n++) {
      const isl = islandAt(n); if (!isl) continue;
      for (let dd = -ISLAND_HALF_LENGTH; dd <= ISLAND_HALF_LENGTH; dd += 5) {
        const d = isl.d + dd;
        const s = riverSlice(d);
        const hw = islandHalfWidthAt(d);
        const leftChannel = s.center - hw - s.left;
        const rightChannel = s.right - (s.center + hw);
        expect(leftChannel).toBeGreaterThanOrEqual(2 * JET_HALF_WIDTH + 4);
        expect(rightChannel).toBeGreaterThanOrEqual(2 * JET_HALF_WIDTH + 4);
      }
      expect(islandWideningAt(isl.d)).toBeGreaterThan(0);
    }
  });

  it("crashes when hitting an island and survives in either channel", () => {
    const isl = islandAt(0)!;
    const c = riverCenter(isl.d);
    expect(hitsIsland(c, isl.d, c)).toBe(true);

    const gCrash = newGame();
    gCrash.distance = isl.d - 1;
    gCrash.jet.x = riverCenter(isl.d);
    stepGame(gCrash, none, 1 / 60);
    expect(gCrash.phase).toBe("crashed");
    expect(gCrash.crashCause).toBe("bank");

    for (const side of [-1, 1]) {
      const g = newGame();
      g.distance = isl.d - 1;
      const s = riverSlice(isl.d);
      g.jet.x = s.center + side * (islandHalfWidthAt(isl.d) + JET_HALF_WIDTH + 3);
      stepGame(g, none, 1 / 60);
      expect(g.phase).toBe("flying");
    }
  });

  it("keeps obstacles, boats, and enemies clear of islands", () => {
    const end = FIRST_ISLAND + ISLAND_SPACING * 4;
    for (const o of [...obstaclesBetween(0, end), ...boatsBetween(0, end), ...enemiesBetween(0, end)]) {
      expect(nearIsland(o.d, 10), JSON.stringify(o)).toBe(false);
    }
  });
});

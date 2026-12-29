import { describe, expect, it } from "vitest";
import { BRIDGE_HP, FIRST_BRIDGE, bridgeAt, bridgesBetween, nearBridge } from "../../src/game/bridges";
import { DESTROY_POINTS } from "../../src/game/scoring";
import { MAX_SPEED } from "../../src/game/jet";
import { riverCenter, riverSlice } from "../../src/game/river";
import { nearIsland } from "../../src/game/islands";
import { obstaclesBetween } from "../../src/game/spawner";
import { newGame, stepGame } from "../../src/game/state";

const none = { left: false, right: false, faster: false, slower: false, fire: false };

describe("bridges", () => {
  it("spans the full river and stays clear of islands and static obstacles", () => {
    const list = bridgesBetween(0, 10000);
    expect(list.length).toBeGreaterThanOrEqual(4);
    for (const b of list) {
      const s = riverSlice(b.d);
      expect(b.halfWidth * 2).toBeCloseTo(s.right - s.left, 5);
      expect(nearIsland(b.d, 30)).toBe(false);
    }
    for (const o of obstaclesBetween(0, 10000)) {
      expect(nearBridge(o.d, 10)).toBe(false);
    }
  });

  it("takes BRIDGE_HP hits, awards 500 points, and is destroyable at top speed", () => {
    const b = bridgeAt(0)!;
    const g = newGame();
    g.distance = b.d - 42;
    g.jet.speed = MAX_SPEED;
    g.jet.x = riverCenter(g.distance);
    g.objects = [b];
    for (let i = 0; i < 60 * 4 && g.phase === "flying" && !b.destroyed; i++) {
      const target = riverCenter(g.distance + 4);
      const diff = target - g.jet.x;
      stepGame(g, { left: diff < -0.2, right: diff > 0.2, faster: true, slower: false, fire: true }, 1 / 60);
    }
    expect(b.destroyed).toBe(true);
    expect(g.phase).toBe("flying");
    expect(g.awards.destroyedPoints).toBe(DESTROY_POINTS.bridge);
    expect(BRIDGE_HP).toBe(3);
  });

  it("crashes the jet if flown into intact", () => {
    const b = bridgeAt(0)!;
    const g = newGame();
    g.distance = FIRST_BRIDGE - 1;
    g.jet.x = b.x;
    g.objects = [b];
    stepGame(g, none, 1 / 60);
    expect(g.phase).toBe("crashed");
    expect(g.crashCause).toBe("obstacle");
  });
});

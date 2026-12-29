import { describe, expect, it } from "vitest";
import { bonusPoints, checkpointTimeLeft, newAwards, recordDestroy, updateAwards, breakdown } from "../../src/game/awards";
import { CHECKPOINT_BONUS, CHECKPOINT_LIMIT, COMBO_STEP, DESTROY_POINTS, distancePoints, scoreFor } from "../../src/game/scoring";
import { CRUISE_SPEED, MAX_SPEED } from "../../src/game/jet";
import { newGame, stepGame } from "../../src/game/state";

describe("score balance", () => {
  it("gives one point per 4 distance units", () => {
    expect(distancePoints(0)).toBe(0);
    expect(distancePoints(3999)).toBe(999);
    expect(scoreFor(2000)).toBe(500);
  });

  it("makes destroying an object worth clearly more than the distance flown past it", () => {
    for (const kind of ["rock", "ship", "boat", "enemy"] as const) {
      expect(DESTROY_POINTS[kind]).toBeGreaterThan(distancePoints(300) * 1.0);
    }
    expect(DESTROY_POINTS.rock).toBeGreaterThan(DESTROY_POINTS.depot);
  });
});

describe("combos", () => {
  it("adds a growing bonus for kills in a row", () => {
    const a = newAwards();
    expect(recordDestroy(a, "rock")).toBe(100);
    updateAwards(a, 10, 1);
    expect(recordDestroy(a, "ship")).toBe(200 + COMBO_STEP);
    updateAwards(a, 20, 1);
    expect(recordDestroy(a, "boat")).toBe(300 + 2 * COMBO_STEP);
    expect(a.combo).toBe(3);
    expect(a.comboPoints).toBe(3 * COMBO_STEP);
  });

  it("ends the combo after the window passes", () => {
    const a = newAwards();
    recordDestroy(a, "rock");
    updateAwards(a, 10, 4.1);
    expect(recordDestroy(a, "rock")).toBe(100);
    expect(a.combo).toBe(1);
  });

  it("keeps fuel depots out of the combo", () => {
    const a = newAwards();
    recordDestroy(a, "rock");
    updateAwards(a, 10, 0.5);
    expect(recordDestroy(a, "depot")).toBe(DESTROY_POINTS.depot);
    expect(a.combo).toBe(1);
    updateAwards(a, 20, 0.5);
    expect(recordDestroy(a, "rock")).toBe(100 + COMBO_STEP);
  });
});

describe("speed checkpoints", () => {
  it("requires faster than cruise but is possible below top speed", () => {
    expect(1000 / CHECKPOINT_LIMIT).toBeGreaterThan(CRUISE_SPEED);
    expect(1000 / CHECKPOINT_LIMIT).toBeLessThan(MAX_SPEED);
  });

  it("awards the bonus when the mark is reached in time", () => {
    const a = newAwards();
    updateAwards(a, 999, 25);
    updateAwards(a, 1000, 0.5);
    expect(a.speedPoints).toBe(CHECKPOINT_BONUS);
    expect(a.nextMark).toBe(2000);
    expect(a.segmentTime).toBe(0);
    expect(a.popups.map((p) => p.text)).toContain("SPEED BONUS +" + CHECKPOINT_BONUS);
  });

  it("gives no bonus when the mark is reached late, and starts the next segment", () => {
    const a = newAwards();
    updateAwards(a, 999, CHECKPOINT_LIMIT + 1);
    updateAwards(a, 1001, 0.1);
    expect(a.speedPoints).toBe(0);
    expect(a.nextMark).toBe(2000);
    expect(checkpointTimeLeft(a)).toBe(CHECKPOINT_LIMIT);
  });

  it("counts down only while the flight advances, and shows the breakdown", () => {
    const g = newGame();
    const none = { left: false, right: false, faster: false, slower: false, fire: false };
    for (let i = 0; i < 60; i++) stepGame(g, none, 1 / 60);
    expect(g.awards.segmentTime).toBeCloseTo(1, 5);
    expect(g.awards.nextMark).toBe(1000);
    recordDestroy(g.awards, "enemy");
    const b = breakdown(g.awards, g.distance);
    expect(b.destroyed).toBe(400);
    expect(b.total).toBe(b.distance + bonusPoints(g.awards));
  });
});

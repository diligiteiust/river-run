import { describe, expect, it } from "vitest";
import { CYCLE_DISTANCE, timeOfDayAt } from "../../src/game/timeOfDay";

describe("time of day", () => {
  it("cycles smoothly through day, sunset, night, and dawn and wraps cleanly", () => {
    expect(timeOfDayAt(0).label).toBe("day");
    expect(timeOfDayAt(CYCLE_DISTANCE * 0.30).label).toBe("sunset");
    expect(timeOfDayAt(CYCLE_DISTANCE * 0.58).label).toBe("night");
    expect(timeOfDayAt(CYCLE_DISTANCE * 0.84).label).toBe("dawn");
    expect(timeOfDayAt(CYCLE_DISTANCE).label).toBe("day");
    expect(timeOfDayAt(CYCLE_DISTANCE).skyTop).toEqual(timeOfDayAt(0).skyTop);
  });

  it("keeps night readable with moon lighting and headlight factor", () => {
    const day = timeOfDayAt(0);
    const night = timeOfDayAt(CYCLE_DISTANCE * 0.58);
    expect(day.night).toBe(0);
    expect(night.night).toBeGreaterThan(0.9);
    expect(night.hemiIntensity).toBeGreaterThanOrEqual(0.75);
    expect(night.sunIntensity).toBeGreaterThanOrEqual(1.3);
  });

  it("changes colors continuously without sudden jumps", () => {
    for (let d = 0; d < CYCLE_DISTANCE; d += 50) {
      const a = timeOfDayAt(d);
      const b = timeOfDayAt(d + 50);
      for (let c = 0; c < 3; c++) {
        expect(Math.abs(a.skyMid[c] - b.skyMid[c])).toBeLessThan(28);
      }
    }
  });
});

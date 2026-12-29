import { describe, expect, it } from "vitest";
import { nextScreen, simulationRuns } from "../../src/game/flow";

describe("screen flow", () => {
  it("starts on the menu and begins a flight from there", () => {
    expect(nextScreen("menu", "start")).toBe("playing");
    expect(nextScreen("menu", "pause")).toBe("menu");
  });

  it("pauses and resumes a flight", () => {
    expect(nextScreen("playing", "pause")).toBe("paused");
    expect(nextScreen("paused", "pause")).toBe("playing");
    expect(nextScreen("paused", "resume")).toBe("playing");
  });

  it("shows game over after a crash, then restarts or returns to the menu", () => {
    expect(nextScreen("playing", "crashed")).toBe("over");
    expect(nextScreen("over", "restart")).toBe("playing");
    expect(nextScreen("over", "menu")).toBe("menu");
    expect(nextScreen("paused", "menu")).toBe("menu");
  });

  it("runs the simulation only while playing and visible", () => {
    expect(simulationRuns("playing", false)).toBe(true);
    expect(simulationRuns("playing", true)).toBe(false);
    expect(simulationRuns("paused", false)).toBe(false);
    expect(simulationRuns("menu", false)).toBe(false);
    expect(simulationRuns("over", false)).toBe(false);
  });
});

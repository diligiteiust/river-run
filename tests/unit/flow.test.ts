import { describe, expect, it } from "vitest";
import { nextScreen, simulationRuns, type FlowAction, type Screen } from "../../src/game/flow";
import { newGame, stepGame } from "../../src/game/state";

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
  it("keeps flying while the player fires", () => {
    let screen: Screen = nextScreen("menu", "start");
    const g = newGame();
    for (let i = 0; i < 60; i++) {
      screen = nextScreen(screen, "fire");
      stepGame(g, { left: false, right: false, faster: false, slower: false, fire: true }, 1 / 60);
    }
    expect(g.shots.length).toBeGreaterThan(0);
    expect(g.phase).toBe("flying");
    expect(screen).toBe("playing");
    expect(simulationRuns(screen, false)).toBe(true);
  });

  it("allows menu actions only on the screen where they are offered", () => {
    const screens: Screen[] = ["menu", "playing", "paused", "over"];
    const allowed: Partial<Record<FlowAction, [Screen, Screen][]>> = {
      menu: [["paused", "menu"], ["over", "menu"]],
      start: [["menu", "playing"]],
      resume: [["paused", "playing"]],
      restart: [["over", "playing"]],
    };
    for (const [action, transitions] of Object.entries(allowed)) {
      for (const screen of screens) {
        const expected = transitions!.find(([from]) => from === screen)?.[1] ?? screen;
        expect(nextScreen(screen, action as FlowAction)).toBe(expected);
      }
    }
  });

  it("stays on game over when the crash event repeats", () => {
    const over = nextScreen("playing", "crashed");
    expect(nextScreen(over, "crashed")).toBe("over");
  });
});

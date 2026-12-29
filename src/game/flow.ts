/** Screen flow: start menu, flying, pause, and game over. Pure logic, no DOM. */

export type Screen = "menu" | "playing" | "paused" | "over";

export type FlowAction = "start" | "pause" | "resume" | "menu" | "restart" | "crashed" | "fire";

export function nextScreen(screen: Screen, action: FlowAction): Screen {
  switch (action) {
    case "start":
      return screen === "menu" ? "playing" : screen;
    case "pause":
      return screen === "playing" ? "paused" : screen === "paused" ? "playing" : screen;
    case "resume":
      return screen === "paused" ? "playing" : screen;
    case "menu":
      return screen === "over" || screen === "paused" ? "menu" : screen;
    case "restart":
      return screen === "over" ? "playing" : screen;
    case "fire":
      return screen;
    case "crashed":
      return screen === "playing" ? "over" : screen;
  }
}

/** The simulation advances only while a flight is in progress and the tab is visible. */
export function simulationRuns(screen: Screen, tabHidden: boolean): boolean {
  return screen === "playing" && !tabHidden;
}

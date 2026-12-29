import { describe, expect, it } from "vitest";
import { HIGH_SCORE_KEY, loadHighScores, recordHighScore, type ScoreStore } from "../../src/game/highscores";

function memory(): ScoreStore & { data: Record<string, string> } {
  const data: Record<string, string> = {};
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = v; },
  };
}

describe("high scores", () => {
  it("starts empty", () => {
    expect(loadHighScores(memory())).toEqual([]);
    expect(loadHighScores(null)).toEqual([]);
  });

  it("keeps the top 5 by score, with distance", () => {
    const store = memory();
    for (const score of [100, 500, 200, 50, 400, 300, 10]) {
      recordHighScore(store, { distance: score, score });
    }
    const scores = loadHighScores(store);
    expect(scores.map((s) => s.score)).toEqual([500, 400, 300, 200, 100]);
    expect(scores[0].distance).toBe(500);
  });

  it("survives a reload from the same storage", () => {
    const store = memory();
    recordHighScore(store, { distance: 120, score: 180 });
    const again = { getItem: store.getItem, setItem: store.setItem };
    expect(loadHighScores(again)).toEqual([{ distance: 120, score: 180 }]);
  });

  it("reports a new best only when the score beats the previous best", () => {
    const store = memory();
    expect(recordHighScore(store, { distance: 10, score: 10 }).newBest).toBe(true);
    expect(recordHighScore(store, { distance: 5, score: 5 }).newBest).toBe(false);
    expect(recordHighScore(store, { distance: 20, score: 40 }).newBest).toBe(true);
  });

  it("ignores corrupt saved data", () => {
    const store = memory();
    store.setItem(HIGH_SCORE_KEY, "{nope");
    expect(loadHighScores(store)).toEqual([]);
    store.setItem(HIGH_SCORE_KEY, JSON.stringify([{ score: "x" }, { score: 7, distance: 3 }]));
    expect(loadHighScores(store)).toEqual([{ score: 7, distance: 3 }]);
  });
});

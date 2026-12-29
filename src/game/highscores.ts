/** Local high scores. Storage is injected so the logic can be tested without a browser. */

export interface HighScore {
  distance: number;
  score: number;
}

export interface ScoreStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** New key for the rebalanced scoring. Scores saved under the old key used 1 point per distance unit and are left unused. */
export const HIGH_SCORE_KEY = "river-run-high-scores-v2";
export const HIGH_SCORE_LIMIT = 5;

export function loadHighScores(store: ScoreStore | null): HighScore[] {
  if (!store) return [];
  try {
    const raw = store.getItem(HIGH_SCORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s): s is HighScore => !!s && typeof s === "object" && Number.isFinite((s as HighScore).score) && Number.isFinite((s as HighScore).distance))
      .map((s) => ({ distance: Math.floor(s.distance), score: Math.floor(s.score) }))
      .sort((a, b) => b.score - a.score || b.distance - a.distance)
      .slice(0, HIGH_SCORE_LIMIT);
  } catch {
    return [];
  }
}

/** Add a flight to the top 5. Returns the updated list and whether this flight is the new best. */
export function recordHighScore(store: ScoreStore | null, entry: HighScore): { scores: HighScore[]; newBest: boolean } {
  const before = loadHighScores(store);
  const clean = { distance: Math.floor(entry.distance), score: Math.floor(entry.score) };
  const scores = [...before, clean].sort((a, b) => b.score - a.score || b.distance - a.distance).slice(0, HIGH_SCORE_LIMIT);
  const newBest = before.length === 0 ? clean.score > 0 : clean.score > before[0].score;
  if (store) {
    try {
      store.setItem(HIGH_SCORE_KEY, JSON.stringify(scores));
    } catch {
      // Storage can be unavailable; the flight still ends normally.
    }
  }
  return { scores, newBest };
}

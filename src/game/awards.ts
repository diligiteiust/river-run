/** Score awards during a flight: destruction combos, speed checkpoints, and popups. Pure logic, no Three.js. */
import {
  CHECKPOINT_BONUS, CHECKPOINT_LIMIT, CHECKPOINT_SPACING, COMBO_WINDOW, DESTROY_POINTS, comboBonus, distancePoints,
  type ScoreBreakdown,
} from "./scoring";
import type { ObjectKind } from "./spawner";

export interface Popup {
  text: string;
  /** Seconds of flight left before the popup disappears. */
  life: number;
}

export interface Awards {
  /** Seconds of flight since the last checkpoint. Paused time is not counted because the simulation stops. */
  segmentTime: number;
  /** Next checkpoint mark. */
  nextMark: number;
  /** Current combo length. */
  combo: number;
  /** Seconds left to continue the combo. */
  comboTime: number;
  destroyedPoints: number;
  comboPoints: number;
  speedPoints: number;
  destroyedCount: number;
  checkpointsHit: number;
  popups: Popup[];
}

export const POPUP_LIFE = 1.8;

export function newAwards(): Awards {
  return { segmentTime: 0, nextMark: CHECKPOINT_SPACING, combo: 0, comboTime: 0, destroyedPoints: 0, comboPoints: 0, speedPoints: 0, destroyedCount: 0, checkpointsHit: 0, popups: [] };
}

export function addPopup(a: Awards, text: string): void {
  a.popups.push({ text, life: POPUP_LIFE });
}

function popup(a: Awards, text: string): void {
  a.popups.push({ text, life: POPUP_LIFE });
}

/** Advance timers by one flight step and award a checkpoint when the jet reaches the next mark. */
export function updateAwards(a: Awards, distance: number, dt: number, pauseSegment = false): void {
  if (!pauseSegment) a.segmentTime += dt;
  if (a.comboTime > 0) {
    a.comboTime -= dt;
    if (a.comboTime <= 0) a.combo = 0;
  }
  for (const p of a.popups) p.life -= dt;
  a.popups = a.popups.filter((p) => p.life > 0);
  while (distance >= a.nextMark) {
    if (a.segmentTime <= CHECKPOINT_LIMIT) {
      a.speedPoints += CHECKPOINT_BONUS;
      a.checkpointsHit++;
      popup(a, "SPEED BONUS +" + CHECKPOINT_BONUS);
    } else {
      popup(a, "TOO SLOW FOR BONUS");
    }
    a.nextMark += CHECKPOINT_SPACING;
    a.segmentTime = 0;
  }
}

/** Record a destroyed object. Returns the points awarded, including any combo bonus. Depots stay out of the combo. */
export function recordDestroy(a: Awards, kind: ObjectKind): number {
  const base = DESTROY_POINTS[kind];
  a.destroyedPoints += base;
  a.destroyedCount++;
  let extra = 0;
  if (kind !== "depot") {
    a.combo = a.comboTime > 0 ? a.combo + 1 : 1;
    a.comboTime = COMBO_WINDOW;
    extra = comboBonus(a.combo);
    a.comboPoints += extra;
    popup(a, extra > 0 ? "COMBO x" + a.combo + " +" + (base + extra) : "+" + base);
  } else {
    popup(a, "DEPOT +" + base);
  }
  return base + extra;
}

export function bonusPoints(a: Awards): number {
  return a.destroyedPoints + a.comboPoints + a.speedPoints;
}

export function breakdown(a: Awards, distance: number): ScoreBreakdown {
  const d = distancePoints(distance);
  return { distance: d, destroyed: a.destroyedPoints, combo: a.comboPoints, speed: a.speedPoints, total: d + bonusPoints(a) };
}

/** Seconds left to reach the next checkpoint, never below zero. */
export function checkpointTimeLeft(a: Awards): number {
  return Math.max(0, CHECKPOINT_LIMIT - a.segmentTime);
}

import { displayDistance, scoreFor } from "../game/scoring";

/** Distance and score readout shown while flying and after a crash. */
export class Hud {
  private distance: HTMLSpanElement;
  private score: HTMLSpanElement;

  constructor(root: HTMLElement) {
    const bar = document.createElement("div");
    bar.style.cssText =
      "position:absolute;top:16px;left:20px;right:20px;display:flex;justify-content:space-between;" +
      "font-size:26px;font-weight:600;letter-spacing:1px;text-shadow:0 2px 4px rgba(0,0,0,0.6)";
    bar.innerHTML = '<span>DISTANCE <span class="d">0</span></span><span>SCORE <span class="s">0</span></span>';
    root.appendChild(bar);
    this.distance = bar.querySelector(".d")!;
    this.score = bar.querySelector(".s")!;
  }

  update(distance: number, bonus = 0): void {
    this.distance.textContent = String(displayDistance(distance));
    this.score.textContent = String(scoreFor(distance, bonus));
  }
}

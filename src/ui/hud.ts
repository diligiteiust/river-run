import { displayDistance, scoreFor } from "../game/scoring";
import { FUEL_MAX } from "../game/fuel";

/** Distance and score readout shown while flying and after a crash. */
export class Hud {
  private distance: HTMLSpanElement;
  private score: HTMLSpanElement;
  private fuel: HTMLDivElement;

  constructor(root: HTMLElement) {
    const bar = document.createElement("div");
    bar.style.cssText =
      "position:absolute;top:16px;left:20px;right:20px;display:flex;justify-content:space-between;" +
      "font-size:26px;font-weight:600;letter-spacing:1px;text-shadow:0 2px 4px rgba(0,0,0,0.6)";
    bar.innerHTML = '<span>DISTANCE <span class="d">0</span></span><span>SCORE <span class="s">0</span></span>';
    root.appendChild(bar);
    const fuelBox = document.createElement("div");
    fuelBox.style.cssText =
      "position:absolute;bottom:44px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;" +
      "font-size:20px;font-weight:600;text-shadow:0 2px 4px rgba(0,0,0,0.6)";
    fuelBox.innerHTML =
      '<span>FUEL</span><div style="width:260px;height:18px;border:2px solid #fff;border-radius:4px;background:rgba(0,0,0,0.35);overflow:hidden">' +
      '<div class="fuel" style="height:100%;width:100%;background:#f2c230"></div></div>';
    root.appendChild(fuelBox);
    this.fuel = fuelBox.querySelector(".fuel")!;
    this.distance = bar.querySelector(".d")!;
    this.score = bar.querySelector(".s")!;
  }

  update(distance: number, bonus = 0, fuel = FUEL_MAX): void {
    this.distance.textContent = String(displayDistance(distance));
    this.score.textContent = String(scoreFor(distance, bonus));
    const frac = Math.max(0, fuel / FUEL_MAX);
    this.fuel.style.width = (frac * 100).toFixed(1) + "%";
    this.fuel.style.background = frac < 0.25 ? "#e8412c" : "#f2c230";
  }
}

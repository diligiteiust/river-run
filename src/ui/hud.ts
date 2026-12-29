import { displayDistance, scoreFor } from "../game/scoring";
import { FUEL_MAX, isLowFuel } from "../game/fuel";
import { HEALTH_MAX } from "../game/state";
import { checkpointTimeLeft, type Awards } from "../game/awards";

/** Distance and score readout shown while flying and after a crash. */
export class Hud {
  private parts: HTMLElement[] = [];
  private distance: HTMLSpanElement;
  private score: HTMLSpanElement;
  private fuel: HTMLDivElement;
  private fuelBox: HTMLDivElement;
  private health: HTMLDivElement;
  private checkpoint: HTMLDivElement;
  private popup: HTMLDivElement;
  private status: HTMLDivElement;
  private bossBox: HTMLDivElement;
  private bossBar: HTMLDivElement;

  constructor(root: HTMLElement) {

    const bar = document.createElement("div");
    bar.style.cssText =
      "position:absolute;top:16px;left:20px;right:20px;display:flex;justify-content:space-between;" +
      "font-size:26px;font-weight:700;letter-spacing:1px;text-shadow:0 2px 4px rgba(0,0,0,0.6);padding:6px 10px";
    bar.innerHTML = '<span>DISTANCE <span class="d">0</span></span><span>SCORE <span class="s">0</span></span>';
    root.appendChild(bar);
    this.parts.push(bar);
    const fuelBox = document.createElement("div");
    fuelBox.style.cssText =
      "position:absolute;bottom:44px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;" +
      "font-size:20px;font-weight:600;text-shadow:0 2px 4px rgba(0,0,0,0.6)";
    fuelBox.innerHTML =
      '<span>FUEL</span><div style="width:260px;height:18px;border:2px solid #fff;border-radius:4px;background:rgba(0,0,0,0.35);overflow:hidden">' +
      '<div class="fuel" style="height:100%;width:100%;background:#f2c230"></div></div>';
    root.appendChild(fuelBox);
    this.parts.push(fuelBox);
    this.fuelBox = fuelBox;
    this.fuel = fuelBox.querySelector(".fuel")!;
    const healthBox = document.createElement("div");
    healthBox.style.cssText =
      "position:absolute;bottom:72px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;" +
      "font-size:20px;font-weight:600;text-shadow:0 2px 4px rgba(0,0,0,0.6)";
    healthBox.innerHTML =
      '<span>HEALTH</span><div style="width:260px;height:18px;border:2px solid #fff;border-radius:4px;background:rgba(0,0,0,0.35);overflow:hidden">' +
      '<div class="health" style="height:100%;width:100%;background:#3ecf6a"></div></div>';
    root.appendChild(healthBox);
    this.parts.push(healthBox);
    this.health = healthBox.querySelector(".health")!;
    const checkpoint = document.createElement("div");
    checkpoint.style.cssText =
      "position:absolute;top:62px;left:0;right:0;text-align:center;font-size:18px;font-weight:600;" +
      "letter-spacing:1px;text-shadow:0 2px 4px rgba(0,0,0,0.6)";
    root.appendChild(checkpoint);
    this.parts.push(checkpoint);
    this.checkpoint = checkpoint;
    const popup = document.createElement("div");
    popup.style.cssText =
      "position:absolute;top:30%;left:0;right:0;text-align:center;font-size:30px;font-weight:800;" +
      "letter-spacing:1px;color:#ffe27a;text-shadow:0 2px 6px rgba(0,0,0,0.8);pointer-events:none";
    root.appendChild(popup);
    this.parts.push(popup);
    this.popup = popup;
    const status = document.createElement("div");
    status.style.cssText =
      "position:absolute;top:90px;left:0;right:0;text-align:center;font-size:16px;font-weight:700;" +
      "letter-spacing:1px;color:#7df3ff;text-shadow:0 2px 4px rgba(0,0,0,0.7)";
    root.appendChild(status);
    this.parts.push(status);
    this.status = status;
    const bossBox = document.createElement("div");
    bossBox.style.cssText =
      "position:absolute;top:116px;left:50%;transform:translateX(-50%);display:none;align-items:center;gap:10px;" +
      "font-size:18px;font-weight:800;letter-spacing:1px;color:#ff8080;text-shadow:0 2px 4px rgba(0,0,0,0.8)";
    bossBox.innerHTML =
      '<span>BOSS</span><div style="width:280px;height:16px;border:2px solid #ff6060;border-radius:4px;background:rgba(0,0,0,0.5);overflow:hidden">' +
      '<div class="boss" style="height:100%;width:100%;background:#e83030"></div></div>';
    root.appendChild(bossBox);
    this.parts.push(bossBox);
    this.bossBox = bossBox;
    this.bossBar = bossBox.querySelector(".boss")!;

    this.distance = bar.querySelector(".d")!;
    this.score = bar.querySelector(".s")!;
  }

  setVisible(visible: boolean): void {
    for (const el of this.parts) el.style.visibility = visible ? "visible" : "hidden";
  }

  update(distance: number, bonus = 0, fuel = FUEL_MAX, health = HEALTH_MAX, awards?: Awards, shield = false, spreadTime = 0, bossActive = false, bossHp = 0, bossMaxHp = 0): void {
    this.distance.textContent = String(displayDistance(distance));
    this.score.textContent = String(scoreFor(distance, bonus));
    const frac = Math.max(0, fuel / FUEL_MAX);
    this.fuel.style.width = (frac * 100).toFixed(1) + "%";
    const low = isLowFuel(fuel);
    const flash = low && Math.floor(performance.now() / 250) % 2 === 0;
    this.fuel.style.background = low ? (flash ? "#fff1b0" : "#e8412c") : "#f2c230";
    this.fuelBox.style.color = low ? "#ff6a50" : "#fff";
    this.fuelBox.style.opacity = low && !flash ? "0.55" : "1";
    this.fuelBox.firstElementChild!.textContent = low ? "LOW FUEL" : "FUEL";
    const hp = Math.max(0, health / HEALTH_MAX);
    this.health.style.width = (hp * 100).toFixed(1) + "%";
    this.health.style.background = hp <= 0.3 ? "#e8412c" : "#3ecf6a";
    if (awards) {
      const left = checkpointTimeLeft(awards);
      this.checkpoint.textContent = "NEXT MARK " + awards.nextMark + "   TIME " + left.toFixed(1) + "s";
      this.checkpoint.style.color = left < 5 ? "#ff8a70" : "#fff";
      const latest = awards.popups[awards.popups.length - 1];
      this.popup.textContent = latest ? latest.text : "";
      this.popup.style.opacity = latest ? String(Math.min(1, latest.life / 0.5)) : "0";
    }
    const tags: string[] = [];
    if (shield) tags.push("SHIELD");
    if (spreadTime > 0) tags.push("SPREAD " + spreadTime.toFixed(1) + "s");
    this.status.textContent = tags.join("   ");
    this.bossBox.style.display = bossActive ? "flex" : "none";
    if (bossActive && bossMaxHp > 0) this.bossBar.style.width = Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100)).toFixed(1) + "%";
  }
}

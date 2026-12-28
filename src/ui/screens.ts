/** Crash screen overlay. */
export class Screens {
  private crash: HTMLDivElement;

  constructor(root: HTMLElement) {
    this.crash = document.createElement("div");
    this.crash.style.cssText =
      "position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;" +
      "background:rgba(10,20,30,0.45);text-shadow:0 2px 6px rgba(0,0,0,0.7);text-align:center";
    this.crash.innerHTML =
      '<div class="title" style="font-size:56px;font-weight:700;letter-spacing:2px">CRASHED</div>' +
      '<div class="stats" style="font-size:24px;margin-top:12px"></div>' +
      '<div style="font-size:20px;margin-top:20px">Press R, Enter, or Space to fly again</div>';
    root.appendChild(this.crash);
  }

  showCrash(stats = "", title = "CRASHED"): void {
    (this.crash.querySelector(".title") as HTMLDivElement).textContent = title;
    (this.crash.querySelector(".stats") as HTMLDivElement).textContent = stats;
    this.crash.style.display = "flex";
  }

  hide(): void {
    this.crash.style.display = "none";
  }
}

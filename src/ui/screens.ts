import type { HighScore } from "../game/highscores";

const panel =
  "position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;" +
  "background:rgba(8,18,28,0.62);text-shadow:0 2px 6px rgba(0,0,0,0.7);text-align:center;pointer-events:auto";
const button =
  "margin:6px;padding:10px 22px;font-size:20px;font-weight:600;border:2px solid #fff;border-radius:8px;" +
  "background:rgba(255,255,255,0.12);color:#fff;cursor:pointer";

function scoresHtml(scores: HighScore[]): string {
  if (!scores.length) return '<div style="opacity:0.8">No flights yet</div>';
  return scores
    .map((s, i) => `<div>${i + 1}. Score ${s.score} &nbsp; Distance ${s.distance}</div>`)
    .join("");
}

/** Menus and overlays: start menu, pause, and game over. */
export class Screens {
  private crash: HTMLDivElement;
  private menu: HTMLDivElement;
  private pause: HTMLDivElement;

  constructor(root: HTMLElement, actions: { start: () => void; resume: () => void; menu: () => void; restart: () => void }) {
    this.menu = document.createElement("div");
    this.menu.style.cssText = panel;
    this.menu.innerHTML =
      '<div style="font-size:64px;font-weight:800;letter-spacing:4px">RIVER RUN</div>' +
      '<div style="font-size:20px;margin-top:8px;opacity:0.9">Fly the river. Dodge, shoot, and survive.</div>' +
      '<button class="start" style="' + button + 'margin-top:22px">Start flight</button>' +
      '<div style="margin-top:18px;font-size:18px;line-height:1.6">' +
      "← → or A D: steer<br>↑ ↓ or W S: speed up / slow down<br>Space or F: shoot<br>P or Esc: pause<br>M: mute<br>Fly over yellow pads to refuel" +
      "</div>" +
      '<div style="margin-top:18px;font-size:20px;font-weight:600">HIGH SCORES</div>' +
      '<div class="scores" style="font-size:18px;margin-top:6px;line-height:1.5"></div>';
    root.appendChild(this.menu);

    this.pause = document.createElement("div");
    this.pause.style.cssText = panel;
    this.pause.innerHTML =
      '<div style="font-size:56px;font-weight:700;letter-spacing:2px">PAUSED</div>' +
      '<button class="resume" style="' + button + 'margin-top:18px">Resume</button>' +
      '<button class="menu" style="' + button + '">Main menu</button>' +
      '<div style="font-size:18px;margin-top:12px">P or Esc to resume</div>';
    root.appendChild(this.pause);

    this.crash = document.createElement("div");
    this.crash.style.cssText = panel;
    this.crash.innerHTML =
      '<div class="title" style="font-size:56px;font-weight:700;letter-spacing:2px">CRASHED</div>' +
      '<div class="stats" style="font-size:24px;margin-top:12px"></div>' +
      '<div class="breakdown" style="font-size:17px;margin-top:6px;line-height:1.45;opacity:0.92"></div>' +
      '<div class="newbest" style="font-size:22px;margin-top:8px;color:#ffe27a;display:none">New high score!</div>' +
      '<div style="margin-top:16px;font-size:20px;font-weight:600">HIGH SCORES</div>' +
      '<div class="scores" style="font-size:18px;margin-top:6px;line-height:1.5"></div>' +
      '<button class="again" style="' + button + 'margin-top:16px">Fly again</button>' +
      '<button class="menu" style="' + button + '">Main menu</button>' +
      '<div style="font-size:18px;margin-top:8px">R, Enter, or Space to fly again</div>';
    root.appendChild(this.crash);

    const bind = (panelEl: HTMLDivElement, selector: string, action: () => void) => {
      panelEl.querySelector(selector)!.addEventListener("click", () => {
        if (panelEl.style.display !== "none") action();
      });
    };
    bind(this.menu, ".start", actions.start);
    bind(this.pause, ".resume", actions.resume);
    bind(this.pause, ".menu", actions.menu);
    bind(this.crash, ".again", actions.restart);
    bind(this.crash, ".menu", actions.menu);
  }

  showMenu(scores: HighScore[]): void {
    (this.menu.querySelector(".scores") as HTMLDivElement).innerHTML = scoresHtml(scores);
    this.show(this.menu);
  }

  showPause(): void {
    this.show(this.pause);
  }

  showCrash(stats = "", title = "CRASHED", scores: HighScore[] = [], newBest = false, breakdown: string[] = []): void {
    (this.crash.querySelector(".title") as HTMLDivElement).textContent = title;
    (this.crash.querySelector(".stats") as HTMLDivElement).textContent = stats;
    (this.crash.querySelector(".breakdown") as HTMLDivElement).replaceChildren(...breakdown.map((line) => { const d = document.createElement("div"); d.textContent = line; return d; }));
    (this.crash.querySelector(".scores") as HTMLDivElement).innerHTML = scoresHtml(scores);
    (this.crash.querySelector(".newbest") as HTMLDivElement).style.display = newBest ? "block" : "none";
    this.show(this.crash);
  }

  hide(): void {
    this.show(null);
  }

  private show(active: HTMLDivElement | null): void {
    for (const el of [this.menu, this.pause, this.crash]) {
      const visible = el === active;
      if (!visible) {
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && el.contains(focused)) focused.blur();
      }
      el.style.display = visible ? "flex" : "none";
      el.inert = !visible;
      for (const b of el.querySelectorAll("button")) b.disabled = !visible;
    }
  }
}

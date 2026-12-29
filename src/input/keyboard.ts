import type { Controls } from "../game/jet";

export type KeyAction = "restart" | "pause" | "mute" | "menu" | "start";

/** Keyboard state mapped to game actions. Arrow keys or WASD; R, Enter, or Space restart. */
export class Keyboard {
  private down = new Set<string>();
  private pressed: KeyAction[] = [];

  constructor(target: Window = window) {
    target.addEventListener("keydown", (e) => {
      const k = e as KeyboardEvent;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(k.code)) k.preventDefault();
      if (!k.repeat) {
        if (["KeyR", "Enter", "Space"].includes(k.code)) this.pressed.push("restart");
        if (k.code === "Enter" || k.code === "Space") this.pressed.push("start");
        if (k.code === "KeyP" || k.code === "Escape") this.pressed.push("pause");
        if (k.code === "KeyM") this.pressed.push("mute");
        if (k.code === "Escape") this.pressed.push("menu");
      }
      this.down.add(k.code);
    });
    target.addEventListener("keyup", (e) => this.down.delete((e as KeyboardEvent).code));
    target.addEventListener("blur", () => this.down.clear());
  }

  controls(): Controls {
    const has = (...codes: string[]) => codes.some((c) => this.down.has(c));
    return {
      left: has("ArrowLeft", "KeyA"),
      right: has("ArrowRight", "KeyD"),
      faster: has("ArrowUp", "KeyW"),
      slower: has("ArrowDown", "KeyS"),
      fire: has("Space", "KeyF"),
    };
  }

  take(action: KeyAction): boolean {
    const i = this.pressed.indexOf(action);
    if (i < 0) return false;
    this.pressed.splice(i, 1);
    return true;
  }

  clearPressed(): void {
    this.pressed = [];
  }
}

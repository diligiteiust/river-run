import type { Controls } from "../game/jet";

/** Keyboard state mapped to game actions. Arrow keys or WASD; R, Enter, or Space restart. */
export class Keyboard {
  private down = new Set<string>();
  private restartPressed = false;

  constructor(target: Window = window) {
    target.addEventListener("keydown", (e) => {
      const k = e as KeyboardEvent;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(k.code)) k.preventDefault();
      if (!k.repeat && ["KeyR", "Enter", "Space"].includes(k.code)) this.restartPressed = true;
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

  /** True once per restart key press. */
  takeRestart(): boolean {
    const r = this.restartPressed;
    this.restartPressed = false;
    return r;
  }
}

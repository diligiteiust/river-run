import { describe, expect, it } from "vitest";
import { GameAudio, MUTE_KEY } from "../../src/audio/audio";

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => { data[k] = v; },
  };
}

describe("mute setting", () => {
  it("starts unmuted and remembers mute", () => {
    const store = memory();
    const audio = new GameAudio(store);
    expect(audio.muted).toBe(false);
    expect(audio.toggleMute()).toBe(true);
    expect(store.data[MUTE_KEY]).toBe("1");
    expect(new GameAudio(store).muted).toBe(true);
    expect(audio.toggleMute()).toBe(false);
    expect(new GameAudio(store).muted).toBe(false);
  });
});

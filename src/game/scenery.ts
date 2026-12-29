/** Scenery placement along the banks. Pure logic, no Three.js. Deterministic per chunk. */
import { riverSlice } from "./river";
import { hash01 } from "./random";

export type SceneryKind = "pine" | "oak" | "poplar" | "house";

export interface SceneryItem {
  kind: SceneryKind;
  x: number;
  d: number;
  scale: number;
  rot: number;
  /** 0..1 picks a color tint. */
  tint: number;
}

export const CHUNK_LEN = 40;
const SLOTS = 5; // candidate spots per side per chunk
/** Footprint radius at scale 1, used to keep scenery off the water. */
export const FOOTPRINT: Record<SceneryKind, number> = { pine: 2.2, oak: 2.8, poplar: 1.6, house: 3.6 };

/** Scenery for chunk c, covering distances [c * CHUNK_LEN, (c + 1) * CHUNK_LEN). */
export function sceneryForChunk(c: number): SceneryItem[] {
  const out: SceneryItem[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < SLOTS; i++) {
      const key = c * 100 + (side > 0 ? 50 : 0) + i;
      if (hash01(key, 11) < 0.18) continue; // gaps vary the spacing
      const d = c * CHUNK_LEN + ((i + hash01(key, 12)) / SLOTS) * CHUNK_LEN;
      const pick = hash01(key, 13);
      const kind: SceneryKind = pick < 0.36 ? "pine" : pick < 0.66 ? "oak" : pick < 0.86 ? "poplar" : "house";
      const scale = 0.75 + hash01(key, 14) * 0.6;
      const setback = (kind === "house" ? 5 : 2.5) + hash01(key, 15) * (kind === "house" ? 10 : 22);
      // The bank bends, so measure the outermost bank edge over the item's footprint.
      const reach = FOOTPRINT[kind] * scale + 1;
      let edge = side < 0 ? Infinity : -Infinity;
      for (let dd = -reach; dd <= reach; dd += reach / 2) {
        const s = riverSlice(d + dd);
        edge = side < 0 ? Math.min(edge, s.left) : Math.max(edge, s.right);
      }
      const x = edge + side * (reach + setback);
      out.push({ kind, x, d, scale, rot: hash01(key, 16) * Math.PI * 2, tint: hash01(key, 17) });
    }
  }
  return out;
}

/** True if the item's footprint stays clear of the water at every nearby distance. */
export function clearOfWater(item: SceneryItem): boolean {
  const reach = FOOTPRINT[item.kind] * item.scale;
  for (let dd = -reach; dd <= reach; dd += 0.5) {
    const s = riverSlice(item.d + dd);
    if (item.x + reach >= s.left && item.x - reach <= s.right) return false;
  }
  return true;
}

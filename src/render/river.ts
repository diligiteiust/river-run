import * as THREE from "three";
import { riverSlice } from "../game/river";

const STEP = 2; // distance between cross-sections
const CHUNK_LEN = 40;
const BEHIND = 40; // keep river this far behind the jet
const AHEAD = 240; // and this far ahead
const LAND_EDGE = 160; // terrain extends this far to each side
const BANK_RISE = 1.2;
const waterMat = new THREE.MeshStandardMaterial({ color: 0x1f6fb2, roughness: 0.22, metalness: 0.15 });

/** Builds one chunk of river, banks, and terrain covering distances [start, start + CHUNK_LEN]. */
function buildChunk(start: number): THREE.Group {
  const group = new THREE.Group();
  const n = CHUNK_LEN / STEP + 1;
  const water: number[] = [], land: number[] = [], banks: number[] = [];
  const wi: number[] = [], li: number[] = [], bi: number[] = [];
  for (let i = 0; i < n; i++) {
    const s = riverSlice(start + i * STEP);
    // World z = -distance, so the river ahead lies along -z.
    water.push(s.left, 0, -s.d, s.right, 0, -s.d);
    // Land vertices: far left, left bank top, right bank top, far right.
    land.push(s.left - LAND_EDGE, BANK_RISE, -s.d, s.left, BANK_RISE, -s.d, s.right, BANK_RISE, -s.d, s.right + LAND_EDGE, BANK_RISE, -s.d);
    // Bank walls from water edge up to land.
    banks.push(s.left, -0.2, -s.d, s.left, BANK_RISE, -s.d, s.right, -0.2, -s.d, s.right, BANK_RISE, -s.d);
    if (i < n - 1) {
      const w = i * 2, l = i * 4, b = i * 4;
      wi.push(w, w + 1, w + 2, w + 1, w + 3, w + 2);
      li.push(l, l + 1, l + 4, l + 1, l + 5, l + 4, l + 2, l + 3, l + 6, l + 3, l + 7, l + 6);
      bi.push(b, b + 4, b + 1, b + 1, b + 4, b + 5, b + 2, b + 3, b + 6, b + 3, b + 7, b + 6);
    }
  }
  const mesh = (pos: number[], idx: number[], mat: THREE.Material) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return new THREE.Mesh(g, mat);
  };
  group.add(mesh(water, wi, waterMat));
  group.add(mesh(land, li, new THREE.MeshStandardMaterial({ color: 0x4f8a3c, roughness: 0.9, side: THREE.DoubleSide })));
  group.add(mesh(banks, bi, new THREE.MeshStandardMaterial({ color: 0x8a6a3f, roughness: 1, side: THREE.DoubleSide })));
  return group;
}

function disposeChunk(group: THREE.Group): void {
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.geometry.dispose();
  });
  group.removeFromParent();
}

/**
 * Scrolling river drawn in chunks. Chunk geometry is in absolute coordinates (z = -distance);
 * the whole group slides toward the camera as the jet's distance grows, and old chunks are recycled.
 */
export class RiverView {
  readonly group = new THREE.Group();
  private chunks = new Map<number, THREE.Group>();

  constructor(scene: THREE.Scene) {
    scene.add(this.group);
  }

  shimmer(time: number): void {
    const pulse = 0.5 + 0.5 * Math.sin(time * 1.7);
    waterMat.color.setRGB(0.10 + pulse * 0.04, 0.40 + pulse * 0.06, 0.66 + pulse * 0.08);
  }

  update(distance: number): void {
    const first = Math.floor((distance - BEHIND) / CHUNK_LEN);
    const last = Math.floor((distance + AHEAD) / CHUNK_LEN);
    for (let c = first; c <= last; c++) {
      if (!this.chunks.has(c)) {
        const chunk = buildChunk(c * CHUNK_LEN);
        this.chunks.set(c, chunk);
        this.group.add(chunk);
      }
    }
    for (const [c, chunk] of this.chunks) {
      if (c < first || c > last) {
        disposeChunk(chunk);
        this.chunks.delete(c);
      }
    }
    this.group.position.z = distance;
  }

  get chunkCount(): number {
    return this.chunks.size;
  }
}

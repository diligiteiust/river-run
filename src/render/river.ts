import * as THREE from "three";
import { riverSlice } from "../game/river";
import { islandHalfWidthAt } from "../game/islands";
import { SceneryView } from "./scenery";

const STEP = 2; // distance between cross-sections
const CHUNK_LEN = 40;
const BEHIND = 40; // keep river this far behind the jet
const AHEAD = 240; // and this far ahead
const LAND_EDGE = 160; // terrain extends this far to each side
const BANK_RISE = 1.2;
const LAND_OFFSETS = [0, 3, 9, 20, 40, 75, LAND_EDGE]; // distance out from the bank edge

const waterMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.25 });
const landMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
const bankMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });

const WATER_MID = new THREE.Color(0x2a86c8), WATER_EDGE = new THREE.Color(0x1b5a8f);
const GRASS_NEAR = new THREE.Color(0x5d9a42), GRASS_FAR = new THREE.Color(0x3f7432);
const SAND = new THREE.Color(0xc9ad78), EARTH = new THREE.Color(0x7a5a36);
const islandTreeMat = new THREE.MeshLambertMaterial({ color: 0x2f6b34, flatShading: true });

function hill(x: number, d: number): number {
  return 1.6 * Math.sin(d * 0.021 + x * 0.035) + 0.9 * Math.sin(d * 0.047 - x * 0.06 + 1.3) + 0.5 * Math.sin(x * 0.11 + d * 0.013);
}

/** Builds one chunk of river, banks, and terrain covering distances [start, start + CHUNK_LEN]. */
function buildChunk(start: number): THREE.Group {
  const group = new THREE.Group();
  const n = CHUNK_LEN / STEP + 1;
  const water: number[] = [], wc: number[] = [], land: number[] = [], lc: number[] = [], banks: number[] = [], bc: number[] = [];
  const wi: number[] = [], li: number[] = [], bi: number[] = [];
  const cols = LAND_OFFSETS.length;
  const push = (arr: number[], c: THREE.Color) => arr.push(c.r, c.g, c.b);
  const tmp = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const s = riverSlice(start + i * STEP);
    const ripple = 0.5 + 0.5 * Math.sin(s.d * 0.35 + s.center * 0.2);
    // Water: left edge, center, right edge, with deeper color at the edges.
    water.push(s.left, 0, -s.d, s.center, 0.02, -s.d, s.right, 0, -s.d);
    push(wc, tmp.copy(WATER_EDGE).multiplyScalar(0.95 + ripple * 0.1));
    push(wc, tmp.copy(WATER_MID).multiplyScalar(0.92 + ripple * 0.14));
    push(wc, tmp.copy(WATER_EDGE).multiplyScalar(0.95 + ripple * 0.1));
    // Banks: sloped shore from below the water up to the land, sandy at the top.
    banks.push(s.left + 0.6, -0.4, -s.d, s.left - 0.5, BANK_RISE, -s.d, s.right - 0.6, -0.4, -s.d, s.right + 0.5, BANK_RISE, -s.d);
    push(bc, EARTH); push(bc, SAND); push(bc, EARTH); push(bc, SAND);
    // Land: rolling hills that rise away from the banks.
    for (const side of [-1, 1]) {
      const edge = side < 0 ? s.left - 0.5 : s.right + 0.5;
      for (const off of LAND_OFFSETS) {
        const x = edge + side * off;
        const rise = Math.min(1, off / 30);
        const y = BANK_RISE + rise * (1.2 + hill(x, s.d) * 1.6) + (off > 0 ? 0 : 0);
        land.push(x, Math.max(BANK_RISE - 0.05, y), -s.d);
        const t = Math.min(1, off / 50);
        tmp.copy(GRASS_NEAR).lerp(GRASS_FAR, t).multiplyScalar(0.94 + 0.06 * Math.sin(s.d * 0.09 + off));
        push(lc, tmp);
      }
    }
    if (i < n - 1) {
      const w = i * 3;
      wi.push(w, w + 1, w + 3, w + 1, w + 4, w + 3, w + 1, w + 2, w + 4, w + 2, w + 5, w + 4);
      const b = i * 4;
      bi.push(b, b + 4, b + 1, b + 1, b + 4, b + 5, b + 2, b + 3, b + 6, b + 3, b + 7, b + 6);
      for (let side = 0; side < 2; side++) {
        const base = i * cols * 2 + side * cols;
        const next = base + cols * 2;
        for (let k = 0; k < cols - 1; k++) {
          const a = base + k, c = next + k;
          li.push(a, a + 1, c, a + 1, c + 1, c);
        }
      }
    }
  }
  const mesh = (pos: number[], col: number[], idx: number[], mat: THREE.Material) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return new THREE.Mesh(g, mat);
  };
  group.add(mesh(water, wc, wi, waterMat));
  group.add(mesh(land, lc, li, landMat));
  group.add(mesh(banks, bc, bi, bankMat));
  // Island mesh for any cross-sections in this chunk that contain an island.
  const islPos: number[] = [], islCol: number[] = [], islIdx: number[] = [];
  let islRows = 0;
  for (let i = 0; i < n; i++) {
    const s = riverSlice(start + i * STEP);
    const hw = islandHalfWidthAt(s.d);
    if (hw > 0.05) {
      const topW = hw * 0.72;
      const topY = BANK_RISE + 0.35 + (hw / 4.2) * 0.7;
      islPos.push(
        s.center - hw, -0.3, -s.d,
        s.center - topW, BANK_RISE, -s.d,
        s.center, topY, -s.d,
        s.center + topW, BANK_RISE, -s.d,
        s.center + hw, -0.3, -s.d,
      );
      push(islCol, EARTH); push(islCol, SAND); push(islCol, GRASS_NEAR); push(islCol, SAND); push(islCol, EARTH);
      if (islRows > 0) {
        const a = (islRows - 1) * 5, b = islRows * 5;
        for (let k = 0; k < 4; k++) islIdx.push(a + k, a + k + 1, b + k, a + k + 1, b + k + 1, b + k);
      }
      if (i % 7 === 3 && hw > 2.2) {
        const tree = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.8, 6), islandTreeMat);
        tree.position.set(s.center + ((i % 2 === 0 ? -1 : 1) * hw * 0.25), topY + 1.8, -s.d);
        group.add(tree);
      }
      islRows++;
    } else if (islRows > 0) {
      if (islIdx.length) group.add(mesh(islPos, islCol, islIdx, landMat));
      islPos.length = 0; islCol.length = 0; islIdx.length = 0; islRows = 0;
    }
  }
  if (islIdx.length) group.add(mesh(islPos, islCol, islIdx, landMat));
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
  private scenery: SceneryView;

  constructor(scene: THREE.Scene) {
    scene.add(this.group);
    this.scenery = new SceneryView(this.group);
  }

  shimmer(time: number): void {
    const pulse = 0.5 + 0.5 * Math.sin(time * 1.7);
    waterMat.color.setRGB(0.9 + pulse * 0.1, 0.92 + pulse * 0.08, 0.95 + pulse * 0.05);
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
    this.scenery.update(first, last);
    this.group.position.z = distance;
  }

  get chunkCount(): number {
    return this.chunks.size;
  }
}

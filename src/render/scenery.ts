import * as THREE from "three";
import { sceneryForChunk, type SceneryKind } from "../game/scenery";

const CHUNK_LEN = 40;
const KINDS: SceneryKind[] = ["pine", "oak", "poplar", "house"];

/** Merges parts into one geometry with baked vertex colors, so each kind needs one material. */
function merge(parts: { geo: THREE.BufferGeometry; color: number; matrix?: THREE.Matrix4 }[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [];
  const c = new THREE.Color();
  for (const p of parts) {
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
    if (p.matrix) g.applyMatrix4(p.matrix);
    g.computeVertexNormals();
    c.set(p.color);
    const pa = g.getAttribute("position"), na = g.getAttribute("normal");
    for (let i = 0; i < pa.count; i++) {
      pos.push(pa.getX(i), pa.getY(i), pa.getZ(i));
      nor.push(na.getX(i), na.getY(i), na.getZ(i));
      col.push(c.r, c.g, c.b);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return out;
}
const at = (x: number, y: number, z: number, rotZ = 0) => new THREE.Matrix4().makeRotationZ(rotZ).setPosition(x, y, z);

function trunk(h: number, r = 0.35) {
  return { geo: new THREE.CylinderGeometry(r * 0.8, r, h, 6), color: 0x6b4a2b, matrix: at(0, h / 2, 0) };
}

function kindGeometry(kind: SceneryKind): THREE.BufferGeometry {
  if (kind === "pine") {
    return merge([
      trunk(1.6),
      { geo: new THREE.ConeGeometry(2.1, 3.2, 7), color: 0x2f6b34, matrix: at(0, 3.0, 0) },
      { geo: new THREE.ConeGeometry(1.6, 2.8, 7), color: 0x3a7d3c, matrix: at(0, 4.8, 0) },
      { geo: new THREE.ConeGeometry(1.0, 2.2, 7), color: 0x468c45, matrix: at(0, 6.4, 0) },
    ]);
  }
  if (kind === "oak") {
    return merge([
      trunk(2.2, 0.45),
      { geo: new THREE.IcosahedronGeometry(2.3, 0), color: 0x4f8f35, matrix: at(0, 4.0, 0) },
      { geo: new THREE.IcosahedronGeometry(1.6, 0), color: 0x5da03d, matrix: at(1.2, 3.4, 0.6) },
      { geo: new THREE.IcosahedronGeometry(1.5, 0), color: 0x447f2e, matrix: at(-1.1, 3.6, -0.5) },
    ]);
  }
  if (kind === "poplar") {
    return merge([
      trunk(1.2, 0.28),
      { geo: new THREE.ConeGeometry(1.3, 6.5, 7), color: 0x6aa03a, matrix: at(0, 4.2, 0) },
    ]);
  }
  // House: walls, gabled roof, door, chimney.
  const roof = new THREE.CylinderGeometry(2.3, 2.3, 4.6, 3, 1);
  roof.rotateZ(Math.PI / 2);
  roof.rotateY(Math.PI / 2);
  return merge([
    { geo: new THREE.BoxGeometry(4.2, 2.6, 3.6), color: 0xf1e3c4, matrix: at(0, 1.3, 0) },
    { geo: roof, color: 0xa8432f, matrix: at(0, 3.1, 0) },
    { geo: new THREE.BoxGeometry(0.9, 1.6, 0.1), color: 0x5a3a22, matrix: at(0, 0.8, 1.82) },
    { geo: new THREE.BoxGeometry(0.8, 0.8, 0.1), color: 0x6fb3d9, matrix: at(-1.3, 1.6, 1.82) },
    { geo: new THREE.BoxGeometry(0.8, 0.8, 0.1), color: 0x6fb3d9, matrix: at(1.3, 1.6, 1.82) },
    { geo: new THREE.BoxGeometry(0.6, 1.6, 0.6), color: 0x7a4a3a, matrix: at(1.3, 3.6, -0.6) },
  ]);
}

const material = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 });
const geometries = new Map<SceneryKind, THREE.BufferGeometry>();

/** Trees and houses on both banks, instanced per chunk and recycled with the river chunks. */
export class SceneryView {
  private chunks = new Map<number, THREE.InstancedMesh[]>();
  constructor(private parent: THREE.Object3D) {
    for (const k of KINDS) geometries.set(k, kindGeometry(k));
  }

  private build(c: number): THREE.InstancedMesh[] {
    const items = sceneryForChunk(c);
    const meshes: THREE.InstancedMesh[] = [];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
    const color = new THREE.Color();
    const up = new THREE.Vector3(0, 1, 0);
    for (const kind of KINDS) {
      const list = items.filter((it) => it.kind === kind);
      if (!list.length) continue;
      const mesh = new THREE.InstancedMesh(geometries.get(kind)!, material, list.length);
      list.forEach((it, i) => {
        q.setFromAxisAngle(up, it.rot);
        p.set(it.x, 1.2, -it.d); // stand on the bank top
        s.setScalar(it.scale);
        mesh.setMatrixAt(i, m.compose(p, q, s));
        const shade = 0.85 + it.tint * 0.3;
        color.setRGB(shade, shade, kind === "house" ? shade : shade * (0.92 + it.tint * 0.1));
        mesh.setColorAt(i, color);
      });
      mesh.instanceMatrix.needsUpdate = true;
      meshes.push(mesh);
      this.parent.add(mesh);
    }
    return meshes;
  }

  /** Same chunk range as the river view. */
  update(first: number, last: number): void {
    for (let c = first; c <= last; c++) if (!this.chunks.has(c)) this.chunks.set(c, this.build(c));
    for (const [c, meshes] of this.chunks) {
      if (c < first || c > last) {
        for (const mesh of meshes) {
          mesh.removeFromParent();
          mesh.dispose();
        }
        this.chunks.delete(c);
      }
    }
  }

  get chunkCount(): number {
    return this.chunks.size;
  }
}
export { CHUNK_LEN };

import * as THREE from "three";
import type { Shot } from "../game/projectile";

const shotGeo = new THREE.SphereGeometry(0.35, 8, 6);
const shotMat = new THREE.MeshBasicMaterial({ color: 0xfff1a0 });

/** Draws the jet's shots. */
export class ShotsView {
  private meshes: THREE.Mesh[] = [];
  constructor(private parent: THREE.Object3D) {}

  sync(shots: Shot[]): void {
    while (this.meshes.length < shots.length) {
      const m = new THREE.Mesh(shotGeo, shotMat);
      m.scale.z = 3;
      this.meshes.push(m);
      this.parent.add(m);
    }
    this.meshes.forEach((m, i) => {
      const s = shots[i];
      m.visible = !!s;
      if (s) m.position.set(s.x, 1.4, -s.d);
    });
  }

  clear(): void {
    for (const m of this.meshes) m.removeFromParent();
    this.meshes = [];
  }
}

import * as THREE from "three";
import type { EnemyShot } from "../game/enemies";

const geo = new THREE.SphereGeometry(0.55, 8, 6);
const mat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });

/** Draws enemy shots. */
export class EnemyShotsView {
  private meshes: THREE.Mesh[] = [];
  constructor(private parent: THREE.Object3D) {}

  sync(shots: EnemyShot[]): void {
    while (this.meshes.length < shots.length) {
      const m = new THREE.Mesh(geo, mat);
      this.meshes.push(m);
      this.parent.add(m);
    }
    this.meshes.forEach((m, i) => {
      const s = shots[i];
      m.visible = !!s;
      if (s) m.position.set(s.x, 1.5, -s.d);
    });
  }

  clear(): void {
    for (const m of this.meshes) m.removeFromParent();
    this.meshes = [];
  }
}

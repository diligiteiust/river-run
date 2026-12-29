import * as THREE from "three";

interface Burst {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
}

/** Small pooled explosion particles. */
export class Particles {
  private bursts: Burst[] = [];
  private geo = new THREE.SphereGeometry(0.7, 6, 4);
  private mat = new THREE.MeshBasicMaterial({ color: 0xffd166 });

  constructor(private parent: THREE.Object3D) {}

  explode(x: number, d: number): void {
    for (let i = 0; i < 10; i++) {
      const mesh = new THREE.Mesh(this.geo, this.mat);
      mesh.position.set(x, 1.4, -d);
      this.parent.add(mesh);
      const a = (i / 10) * Math.PI * 2;
      this.bursts.push({ mesh, vx: Math.cos(a) * 6, vy: 3 + (i % 3), vz: Math.sin(a) * 6, life: 0.8 });
    }
  }

  update(dt: number): void {
    for (const b of this.bursts) {
      b.life -= dt;
      b.vy -= 8 * dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      b.mesh.scale.setScalar(Math.max(0.05, b.life / 0.8));
    }
    const dead = this.bursts.filter((b) => b.life <= 0);
    for (const b of dead) b.mesh.removeFromParent();
    this.bursts = this.bursts.filter((b) => b.life > 0);
  }

  clear(): void {
    for (const b of this.bursts) b.mesh.removeFromParent();
    this.bursts = [];
  }
}

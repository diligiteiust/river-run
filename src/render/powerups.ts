import * as THREE from "three";
import type { PowerUp } from "../game/powerups";

const glow = (color: number, emissive: number) =>
  new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.45, roughness: 0.35, flatShading: true });

const shieldMat = glow(0x5ae6ff, 0x1a9fd4);
const spreadMat = glow(0xffc93c, 0xd47a10);
const repairMat = glow(0x4be06b, 0x188f38);
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdddddd, emissiveIntensity: 0.25, roughness: 0.4 });
const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide });

function buildPowerUp(p: PowerUp): THREE.Object3D {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.0, 12), ringMat);
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.08;
  g.add(base);

  const spin = new THREE.Group();
  spin.name = "spin";
  spin.position.y = 1.6;
  if (p.kind === "shield") {
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.3, 0), shieldMat);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.16, 6, 12), whiteMat);
    halo.rotation.x = Math.PI / 3;
    spin.add(core, halo);
  } else if (p.kind === "spread") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.3, 1.3), spreadMat);
    for (const dx of [-0.65, 0, 0.65]) {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 6), whiteMat);
      tip.rotation.x = -Math.PI / 2;
      tip.rotation.z = -dx * 0.45;
      tip.position.set(dx, 0.35, -0.8);
      spin.add(tip);
    }
    spin.add(body);
  } else {
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 1.5), repairMat);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 1.6), whiteMat);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, 1.6), whiteMat);
    spin.add(body, crossH, crossV);
  }
  g.add(spin);
  return g;
}

/** Draws floating power-ups on the river. */
export class PowerUpsView {
  private meshes = new Map<number, THREE.Object3D>();
  constructor(private parent: THREE.Object3D) {}

  sync(powerUps: PowerUp[], time: number): void {
    const seen = new Set<number>();
    for (const p of powerUps) {
      if (p.collected) continue;
      seen.add(p.id);
      let m = this.meshes.get(p.id);
      if (!m) {
        m = buildPowerUp(p);
        this.meshes.set(p.id, m);
        this.parent.add(m);
      }
      m.position.set(p.x, 0, -p.d);
      const spin = m.getObjectByName("spin");
      if (spin) {
        spin.rotation.y = time * 2.2 + p.id;
        spin.position.y = 1.6 + Math.sin(time * 3.5 + p.id) * 0.25;
      }
    }
    for (const [id, m] of this.meshes) {
      if (!seen.has(id)) {
        m.removeFromParent();
        this.meshes.delete(id);
      }
    }
  }

  clear(): void {
    for (const m of this.meshes.values()) m.removeFromParent();
    this.meshes.clear();
  }
}

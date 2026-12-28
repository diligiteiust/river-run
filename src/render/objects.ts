import * as THREE from "three";
import type { RiverObject } from "../game/spawner";

const rockMat = new THREE.MeshStandardMaterial({ color: 0x6e6a66, roughness: 0.95, flatShading: true });
const hullMat = new THREE.MeshStandardMaterial({ color: 0x4b3a2f, roughness: 0.8 });
const deckMat = new THREE.MeshStandardMaterial({ color: 0xc9b27c, roughness: 0.7 });

function createRock(o: RiverObject): THREE.Object3D {
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockMat);
  rock.scale.set(o.halfWidth, 1.6, o.halfLength);
  rock.position.y = 0.6;
  rock.rotation.y = o.id * 1.3;
  return rock;
}

function createShip(o: RiverObject): THREE.Object3D {
  const ship = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(o.halfWidth * 2, 1.2, o.halfLength * 1.6), hullMat);
  hull.position.y = 0.4;
  const bow = new THREE.Mesh(new THREE.ConeGeometry(o.halfWidth, o.halfLength * 0.8, 4), hullMat);
  bow.rotation.x = -Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.y = 0.5;
  bow.position.set(0, 0.4, -o.halfLength * 1.2 + 0.01);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(o.halfWidth * 1.2, 1.4, o.halfLength * 0.6), deckMat);
  cabin.position.y = 1.6;
  ship.add(hull, bow, cabin);
  return ship;
}

/** Shows the simulation's river objects, keeping meshes in sync and removing ones that are gone. */
export class ObjectsView {
  private meshes = new Map<number, THREE.Object3D>();
  constructor(private parent: THREE.Object3D) {}

  sync(objects: RiverObject[]): void {
    const seen = new Set<number>();
    for (const o of objects) {
      if (o.destroyed) continue;
      seen.add(o.id);
      let m = this.meshes.get(o.id);
      if (!m) {
        m = o.kind === "rock" ? createRock(o) : createShip(o);
        this.meshes.set(o.id, m);
        this.parent.add(m);
      }
      m.position.x = o.x;
      m.position.z = -o.d;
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

import * as THREE from "three";
import type { RiverObject } from "../game/spawner";

const rockMat = new THREE.MeshStandardMaterial({ color: 0x6e6a66, roughness: 0.95, flatShading: true });
const hullMat = new THREE.MeshStandardMaterial({ color: 0x4b3a2f, roughness: 0.8 });
const deckMat = new THREE.MeshStandardMaterial({ color: 0xc9b27c, roughness: 0.7 });

const depotMat = new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.6 });
const depotMarkerMat = new THREE.MeshBasicMaterial({ color: 0xffe14d });
const depotEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd8452b, roughness: 0.6 });


const boatHullMat = new THREE.MeshStandardMaterial({ color: 0xf28c28, roughness: 0.7 });
const boatCabinMat = new THREE.MeshStandardMaterial({ color: 0xfff4d6, roughness: 0.6 });

function createBoat(o: RiverObject): THREE.Object3D {
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(o.halfWidth * 2, 1.0, o.halfLength * 1.8), boatHullMat);
  hull.position.y = 0.35;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(o.halfWidth * 1.1, 1.2, o.halfLength * 0.7), boatCabinMat);
  cabin.position.y = 1.4;
  boat.add(hull, cabin);
  return boat;
}


const enemyMat = new THREE.MeshStandardMaterial({ color: 0x8e2430, roughness: 0.65 });
const enemyTopMat = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.5 });

const telegraphMat = new THREE.MeshStandardMaterial({ color: 0xffe14a, emissive: 0xffc107, emissiveIntensity: 0.9, roughness: 0.4 });

function createEnemy(o: RiverObject): THREE.Object3D {
  const enemy = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(o.halfWidth * 2, 1.3, o.halfLength * 2), enemyMat);
  base.position.y = 0.5;
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 1.1, 8), enemyTopMat);
  turret.position.y = 1.6;
  turret.name = "turret";
  const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 3.2), enemyTopMat);
  barrel.position.set(0, 1.7, 1.6);
  enemy.add(base, turret, barrel);
  return enemy;
}

function createDepot(o: RiverObject): THREE.Object3D {
  const depot = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.BoxGeometry(o.halfWidth * 2, 0.25, o.halfLength * 2), depotMat);
  pad.position.y = 0.12;
  depot.add(pad);
  for (const z of [-o.halfLength + 0.6, o.halfLength - 0.6]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(o.halfWidth * 2, 0.3, 0.8), depotEdgeMat);
    stripe.position.set(0, 0.14, z);
    depot.add(stripe);
  }
  for (const x of [-3, 0, 3]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.32, 5), depotEdgeMat);
    bar.position.set(x * (o.halfWidth / 6), 0.15, 0);
    depot.add(bar);
  }
  // Upright markers make the smaller pad easy to spot from a distance.
  for (const x of [-o.halfWidth, o.halfWidth]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.4, 6), depotMarkerMat);
    post.position.set(x, 1.2, -o.halfLength);
    depot.add(post);
    const flag = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), depotMarkerMat);
    flag.position.set(x, 2.5, -o.halfLength);
    depot.add(flag);
  }
  return depot;
}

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
        m = o.kind === "depot" ? createDepot(o) : o.kind === "rock" ? createRock(o) : o.kind === "boat" ? createBoat(o) : o.kind === "enemy" ? createEnemy(o) : createShip(o);
        this.meshes.set(o.id, m);
        this.parent.add(m);
      }
      m.position.x = o.x;
      m.position.z = -o.d;
      if (o.kind === "enemy") {
        const turret = m.getObjectByName("turret") as THREE.Mesh | undefined;
        if (turret) turret.material = o.telegraphing ? telegraphMat : enemyTopMat;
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

import * as THREE from "three";
import type { RiverObject } from "../game/spawner";

const rockMat = new THREE.MeshStandardMaterial({ color: 0x6e6a66, roughness: 0.95, flatShading: true });

const depotMat = new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.6 });
const depotMarkerMat = new THREE.MeshBasicMaterial({ color: 0xffe14d });
const depotEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd8452b, roughness: 0.6 });

const flat = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
const boatHullMat = flat(0xf28c28, 0.55);
const boatStripeMat = flat(0xf7f1e3, 0.5);
const boatDeckMat = flat(0xb07a45, 0.8);
const boatCabinMat = flat(0xfff4d6, 0.5);
const boatRoofMat = flat(0xd8452b, 0.5);
const windowMat = new THREE.MeshStandardMaterial({ color: 0x2d5f86, roughness: 0.2, metalness: 0.3 });
const shipHullMat = flat(0x3d4a5c, 0.6);
const shipStripeMat = flat(0xb23a2e, 0.6);
const shipDeckMat = flat(0xc9b27c, 0.8);
const shipCabinMat = flat(0xe9eef2, 0.5);
const containerMats = [flat(0x2f7d4f), flat(0xc46a2b), flat(0x3567a8)];
const enemyHullMat = flat(0x7a2230, 0.55);
const enemyDeckMat = flat(0x4a4f55, 0.7);
const enemyTopMat = flat(0x2b2b2b, 0.5);
const telegraphMat = new THREE.MeshStandardMaterial({ color: 0xffe14a, emissive: 0xffc107, emissiveIntensity: 0.9, roughness: 0.4 });
const wakeMat = new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });

/**
 * Low-poly hull: pointed bow toward -z, flat stern toward +z, narrower at the bottom.
 * Stations run from stern (t = 0) to bow (t = 1).
 */
function hullGeometry(hw: number, hl: number, height: number, draft = 0.35): THREE.BufferGeometry {
  const stations = [
    { t: 0, w: 0.82 },
    { t: 0.25, w: 1 },
    { t: 0.6, w: 0.96 },
    { t: 0.85, w: 0.6 },
    { t: 1, w: 0.04 },
  ];
  const pos: number[] = [];
  const idx: number[] = [];
  for (const s of stations) {
    const z = hl - s.t * hl * 2;
    pos.push(-hw * s.w, height, z, hw * s.w, height, z, -hw * s.w * 0.62, -draft, z, hw * s.w * 0.62, -draft, z);
  }
  for (let i = 0; i < stations.length - 1; i++) {
    const a = i * 4, b = a + 4;
    // left side, right side
    idx.push(a, b, a + 2, a + 2, b, b + 2, a + 1, a + 3, b + 1, a + 3, b + 3, b + 1);
    // deck
    idx.push(a, a + 1, b, a + 1, b + 1, b);
    // bottom
    idx.push(a + 2, b + 2, a + 3, a + 3, b + 2, b + 3);
  }
  // stern cap
  idx.push(0, 2, 1, 1, 2, 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Small V-shaped wake trailing behind the stern (+z). */
function wake(hw: number, hl: number): THREE.Mesh {
  const shape = new THREE.BufferGeometry();
  const L = hl * 1.6;
  const v = [
    -hw * 0.7, 0.04, hl * 0.6, -hw * 0.25, 0.04, hl * 0.6, -hw * 1.9, 0.04, hl + L,
    hw * 0.25, 0.04, hl * 0.6, hw * 0.7, 0.04, hl * 0.6, hw * 1.9, 0.04, hl + L,
    -hw * 0.3, 0.04, hl * 0.8, hw * 0.3, 0.04, hl * 0.8, 0, 0.04, hl + L * 0.7,
  ];
  shape.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  const m = new THREE.Mesh(shape, wakeMat);
  m.name = "wake";
  return m;
}

function createBoat(o: RiverObject): THREE.Object3D {
  const boat = new THREE.Group();
  const hw = o.halfWidth, hl = o.halfLength;
  const hull = new THREE.Mesh(hullGeometry(hw, hl, 0.9), boatHullMat);
  hull.position.y = 0.35;
  const stripe = new THREE.Mesh(hullGeometry(hw * 1.02, hl * 0.98, 0.95), boatStripeMat);
  stripe.scale.set(1, 0.22, 1);
  stripe.position.y = 1.05;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(hw * 1.3, 0.12, hl * 1.1), boatDeckMat);
  deck.position.set(0, 1.28, hl * 0.15);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(hw * 1.05, 1.3, hl * 0.7), boatCabinMat);
  cabin.position.set(0, 1.95, hl * 0.2);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(hw * 1.2, 0.18, hl * 0.82), boatRoofMat);
  roof.position.set(0, 2.68, hl * 0.2);
  const front = new THREE.Mesh(new THREE.BoxGeometry(hw * 0.8, 0.55, 0.08), windowMat);
  front.position.set(0, 2.1, hl * 0.2 - hl * 0.36);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, hl * 0.4), windowMat);
  sideL.position.set(-hw * 0.53, 2.1, hl * 0.2);
  const sideR = sideL.clone();
  sideR.position.x = hw * 0.53;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 5), boatStripeMat);
  mast.position.set(0, 3.3, hl * 0.2);
  boat.add(hull, stripe, deck, cabin, roof, front, sideL, sideR, mast, wake(hw, hl));
  return boat;
}

const enemyTopMatShared = enemyTopMat;

function createEnemy(o: RiverObject): THREE.Object3D {
  const enemy = new THREE.Group();
  const hw = o.halfWidth, hl = o.halfLength;
  const hull = new THREE.Mesh(hullGeometry(hw, hl, 1.1), enemyHullMat);
  hull.position.y = 0.35;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(hw * 1.4, 0.3, hl * 1.1), enemyDeckMat);
  deck.position.set(0, 1.5, hl * 0.1);
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 1.1, 8), enemyTopMat);
  turret.position.y = 2.1;
  turret.name = "turret";
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.2, 6), enemyTopMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 2.2, 1.6);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(hw * 1.2, 0.7, 0.3), enemyDeckMat);
  plate.position.set(0, 1.9, hl * 0.55);
  enemy.add(hull, deck, turret, barrel, plate, wake(hw * 0.8, hl));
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


const bridgeRoadMat = flat(0x4f545c, 0.85);
const bridgeTrussMat = flat(0x9e3b2e, 0.6);
const bridgePierMat = flat(0x7c7872, 0.9);
const bridgeWarnMat = flat(0xf2c230, 0.5);
const hitFlashMat = new THREE.MeshStandardMaterial({ color: 0xfff0a0, emissive: 0xffb830, emissiveIntensity: 0.9, roughness: 0.3 });

const bossHullMat = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.5, metalness: 0.35 });
const bossTrimMat = new THREE.MeshStandardMaterial({ color: 0xb82424, roughness: 0.45 });
const bossCoreMat = new THREE.MeshStandardMaterial({ color: 0xff6a20, emissive: 0xd03800, emissiveIntensity: 0.6, roughness: 0.3 });

function createBoss(o: RiverObject): THREE.Object3D {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(o.halfWidth * 2, 2.2, o.halfLength * 2), bossHullMat);
  hull.position.y = 1.1;
  g.add(hull);
  const bow = new THREE.Mesh(new THREE.BoxGeometry(o.halfWidth * 1.4, 1.5, 2.2), bossTrimMat);
  bow.position.set(0, 1.2, o.halfLength + 0.6);
  g.add(bow);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 3.2), bossHullMat);
  tower.position.set(0, 3.4, -0.8);
  g.add(tower);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), bossCoreMat);
  core.name = "core";
  core.position.set(0, 3.6, 1.2);
  g.add(core);
  for (const [name, sx] of [["turretL", -2.6], ["turretR", 2.6]] as const) {
    const turret = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.3, 2.8), bossTrimMat);
    turret.name = name;
    turret.position.set(sx, 2.6, 2.2);
    g.add(turret);
  }
  return g;
}

function createBridge(o: RiverObject): THREE.Object3D {
  const g = new THREE.Group();
  const span = o.halfWidth * 2 + 4;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.7, o.halfLength * 1.7), bridgeRoadMat);
  deck.position.y = 2.4;
  deck.name = "deck";
  g.add(deck);
  for (const z of [-o.halfLength * 0.8, o.halfLength * 0.8]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(span, 1.0, 0.4), bridgeTrussMat);
    rail.position.set(0, 3.2, z);
    g.add(rail);
  }
  const core = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.5, o.halfLength * 1.9), bridgeWarnMat);
  core.position.set(0, 2.9, 0);
  core.name = "core";
  g.add(core);
  for (const frac of [-0.45, -0.18, 0.18, 0.45]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.8, o.halfLength * 1.4), bridgePierMat);
    pier.position.set(span * frac, 1.1, 0);
    g.add(pier);
  }
  return g;
}

function createShip(o: RiverObject): THREE.Object3D {
  const ship = new THREE.Group();
  const hw = o.halfWidth, hl = o.halfLength;
  const hull = new THREE.Mesh(hullGeometry(hw, hl, 1.3, 0.5), shipHullMat);
  hull.position.y = 0.5;
  const stripe = new THREE.Mesh(hullGeometry(hw * 1.02, hl * 0.99, 1.35, 0.5), shipStripeMat);
  stripe.scale.set(1, 0.25, 1);
  stripe.position.y = 0.35;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(hw * 1.5, 0.15, hl * 1.2), shipDeckMat);
  deck.position.set(0, 1.85, hl * 0.1);
  // Cargo containers stacked toward the bow.
  for (let i = 0; i < 3; i++) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(hw * 0.7, 1.0, hl * 0.36), containerMats[(o.id + i) % 3]);
    box.position.set((i - 1) * hw * 0.72, 2.45, -hl * 0.25);
    ship.add(box);
  }
  const mid = new THREE.Mesh(new THREE.BoxGeometry(hw * 0.7, 1.0, hl * 0.36), containerMats[(o.id + 1) % 3]);
  mid.position.set(0, 3.45, -hl * 0.25);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(hw * 1.2, 2.2, hl * 0.36), shipCabinMat);
  cabin.position.set(0, 3.0, hl * 0.5);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(hw * 1.26, 0.5, hl * 0.3), windowMat);
  bridge.position.set(0, 3.6, hl * 0.5);
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.4, 8), shipStripeMat);
  funnel.position.set(0, 4.7, hl * 0.55);
  ship.add(hull, stripe, deck, mid, cabin, bridge, funnel, wake(hw, hl));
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
        m = o.kind === "depot" ? createDepot(o) : o.kind === "rock" ? createRock(o) : o.kind === "boat" ? createBoat(o) : o.kind === "enemy" ? createEnemy(o) : o.kind === "bridge" ? createBridge(o) : o.kind === "boss" ? createBoss(o) : createShip(o);
        this.meshes.set(o.id, m);
        this.parent.add(m);
      }
      m.position.x = o.x;
      m.position.z = -o.d;
      if (o.kind === "enemy") {
        const turret = m.getObjectByName("turret") as THREE.Mesh | undefined;
        if (turret) turret.material = o.telegraphing ? telegraphMat : enemyTopMatShared;
      }
      if (o.kind === "bridge") {
        const core = m.getObjectByName("core") as THREE.Mesh | undefined;
        if (core) core.material = (o.hitFlash ?? 0) > 0 ? hitFlashMat : bridgeWarnMat;
      }
      if (o.kind === "boss") {
        const core = m.getObjectByName("core") as THREE.Mesh | undefined;
        if (core) core.material = (o.hitFlash ?? 0) > 0 ? hitFlashMat : bossCoreMat;
        for (const tn of ["turretL", "turretR"]) {
          const t = m.getObjectByName(tn) as THREE.Mesh | undefined;
          if (t) t.material = o.telegraphing ? telegraphMat : bossTrimMat;
        }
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

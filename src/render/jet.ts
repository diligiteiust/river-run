import * as THREE from "three";
import { JET_HALF_WIDTH, JET_WINGTIP_HALF_LENGTH } from "../game/jet";

/** Simple original jet built from primitive shapes. Nose points along -z. */
export function createJet(): THREE.Group {
  const jet = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0xd9dde3, metalness: 0.4, roughness: 0.4 });
  const accent = new THREE.MeshStandardMaterial({ color: 0xd8452b, metalness: 0.3, roughness: 0.5 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x2a4d6e, metalness: 0.6, roughness: 0.2 });

  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 4.2, 12), body);
  fuselage.rotation.x = Math.PI / 2;
  jet.add(fuselage);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.6, 12), accent);
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -2.9;
  jet.add(nose);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 8), glass);
  canopy.scale.set(1, 0.8, 2);
  canopy.position.set(0, 0.4, -0.8);
  jet.add(canopy);

  const wingShape = new THREE.Shape();
  // Center the wingtips on the jet, where bank collisions check the river.
  wingShape.moveTo(0, -1.1);
  wingShape.lineTo(JET_HALF_WIDTH, -JET_WINGTIP_HALF_LENGTH);
  wingShape.lineTo(JET_HALF_WIDTH, JET_WINGTIP_HALF_LENGTH);
  wingShape.lineTo(0, 1.3);
  wingShape.lineTo(-JET_HALF_WIDTH, JET_WINGTIP_HALF_LENGTH);
  wingShape.lineTo(-JET_HALF_WIDTH, -JET_WINGTIP_HALF_LENGTH);
  wingShape.closePath();
  const wings = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.12, bevelEnabled: false }), body);
  wings.rotation.x = Math.PI / 2;
  wings.position.y = -0.05;
  wings.name = "wings";
  jet.add(wings);

  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, -0.4);
  tailShape.lineTo(1.5, 0.5);
  tailShape.lineTo(1.5, 0.8);
  tailShape.lineTo(0, 0.7);
  tailShape.lineTo(-1.5, 0.8);
  tailShape.lineTo(-1.5, 0.5);
  tailShape.closePath();
  const tail = new THREE.Mesh(new THREE.ExtrudeGeometry(tailShape, { depth: 0.1, bevelEnabled: false }), accent);
  tail.rotation.x = Math.PI / 2;
  tail.position.set(0, 0, 1.5);
  jet.add(tail);

  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 1.1), accent);
  fin.position.set(0, 0.7, 1.6);
  jet.add(fin);

  const exhaust = new THREE.Mesh(
    new THREE.ConeGeometry(0.3, 1.2, 10),
    new THREE.MeshBasicMaterial({ color: 0xffa53a, transparent: true, opacity: 0.8 }),
  );
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.z = 2.6;
  exhaust.name = "exhaust";
  jet.add(exhaust);

  const shield = new THREE.Mesh(
    new THREE.SphereGeometry(3.5, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0x5ae6ff, transparent: true, opacity: 0.25, depthWrite: false }),
  );
  shield.scale.set(1.0, 0.55, 0.9);
  shield.visible = false;
  shield.name = "shield";
  jet.add(shield);

  jet.position.set(0, 1.6, 0);
  return jet;
}

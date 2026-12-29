
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { createJet } from "../../src/render/jet";
import { riverSlice } from "../../src/game/river";
import { JET_HALF_WIDTH, JET_WINGTIP_HALF_LENGTH } from "../../src/game/jet";
import { newGame, stepGame } from "../../src/game/state";

const none = { left: false, right: false, faster: false, slower: false, fire: false };

function flyNear(side: "left" | "right", before: number, clearance: number) {
  const g = newGame();
  g.distance = before;
  const next = before + g.jet.speed / 60;
  const s = riverSlice(next);
  g.jet.x = side === "left"
    ? s.left + JET_HALF_WIDTH + clearance
    : s.right - JET_HALF_WIDTH - clearance;
  stepGame(g, none, 1 / 60);
  return g;
}

describe("bank symmetry", () => {
  it("matches the drawn wings to the collision width and wingtip position", () => {
    const jet = createJet();
    jet.updateMatrixWorld(true);
    const wings = jet.getObjectByName("wings") as THREE.Mesh;
    const box = new THREE.Box3().setFromObject(wings);
    expect(box.min.x).toBeCloseTo(-JET_HALF_WIDTH, 5);
    expect(box.max.x).toBeCloseTo(JET_HALF_WIDTH, 5);
    const pos = wings.geometry.getAttribute("position");
    const tips: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(wings.matrixWorld);
      if (Math.abs(Math.abs(v.x) - JET_HALF_WIDTH) < 1e-4) tips.push(v.z);
    }
    expect(Math.min(...tips)).toBeCloseTo(-JET_WINGTIP_HALF_LENGTH, 5);
    expect(Math.max(...tips)).toBeCloseTo(JET_WINGTIP_HALF_LENGTH, 5);
  });

  it("survives flying close to the left bank without contact, exactly like the right side", () => {
    for (const d of [0, 14, 40, 80, 120, 160, 200, 280, 300]) {
      const left = flyNear("left", d, 0.1);
      const right = flyNear("right", d, 0.1);
      expect(left.crashCause).toBeNull();
      expect(left.phase).toBe("flying");
      expect(right.crashCause).toBeNull();
      expect(right.phase).toBe(left.phase);
    }
  });

  it("crashes on real contact with either bank", () => {
    for (const d of [0, 14, 40, 80, 120, 160, 200, 280, 300]) {
      for (const clearance of [0, -0.1]) {
        expect(flyNear("left", d, clearance).crashCause).toBe("bank");
        expect(flyNear("right", d, clearance).crashCause).toBe("bank");
      }
    }
  });
});

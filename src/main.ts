import { View } from "./render/scene";
import { createJet } from "./render/jet";
import { RiverView } from "./render/river";
import { riverCenter } from "./game/river";
import { createJetState, updateJet } from "./game/jet";
import { Keyboard } from "./input/keyboard";

const STEP = 1 / 60; // fixed simulation step

const view = new View();
const jetModel = createJet();
view.scene.add(jetModel);
const river = new RiverView(view.scene);
const keyboard = new Keyboard();

const jet = createJetState(riverCenter(0));
let distance = 0;
let last = performance.now();
let accumulator = 0;
let roll = 0;

function frame(now: number): void {
  accumulator += Math.min((now - last) / 1000, 0.25);
  last = now;
  const controls = keyboard.controls();
  while (accumulator >= STEP) {
    distance += updateJet(jet, controls, STEP);
    accumulator -= STEP;
  }
  river.update(distance);

  // Bank into turns for a bit of feel.
  const targetRoll = ((controls.left ? 1 : 0) - (controls.right ? 1 : 0)) * 0.45;
  roll += (targetRoll - roll) * 0.15;
  jetModel.rotation.z = roll;
  jetModel.position.x = jet.x;
  jetModel.position.y = 1.6 + Math.sin(now / 500) * 0.08;
  const exhaust = jetModel.getObjectByName("exhaust");
  if (exhaust) exhaust.scale.setScalar(0.6 + (jet.speed / 48) * 0.8);

  view.follow(jet.x);
  view.render();
  requestAnimationFrame(frame);
}
river.update(0);
requestAnimationFrame(frame);

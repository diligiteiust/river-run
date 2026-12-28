import { View } from "./render/scene";
import { createJet } from "./render/jet";
import { RiverView } from "./render/river";
import { riverCenter } from "./game/river";

const CRUISE_SPEED = 24; // units per second
const STEP = 1 / 60; // fixed simulation step

const view = new View();
const jet = createJet();
jet.position.x = riverCenter(0);
view.scene.add(jet);
const river = new RiverView(view.scene);

let distance = 0;
let last = performance.now();
let accumulator = 0;

function frame(now: number): void {
  accumulator += Math.min((now - last) / 1000, 0.25);
  last = now;
  while (accumulator >= STEP) {
    distance += CRUISE_SPEED * STEP;
    accumulator -= STEP;
  }
  river.update(distance);
  jet.position.y = 1.6 + Math.sin(now / 500) * 0.08;
  view.follow(jet.position.x);
  view.render();
  requestAnimationFrame(frame);
}
river.update(0);
requestAnimationFrame(frame);

import { View } from "./render/scene";
import { createJet } from "./render/jet";

const view = new View();
const jet = createJet();
view.scene.add(jet);

function frame(timeMs: number): void {
  const t = timeMs / 1000;
  jet.position.y = 1.6 + Math.sin(t * 2) * 0.08;
  view.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

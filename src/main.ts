import { View } from "./render/scene";
import { createJet } from "./render/jet";
import { RiverView } from "./render/river";
import { ObjectsView } from "./render/objects";
import { ShotsView } from "./render/shots";
import { EnemyShotsView } from "./render/enemyShots";
import { newGame, restart, stepGame } from "./game/state";
import { Keyboard } from "./input/keyboard";
import { Screens } from "./ui/screens";
import { Hud } from "./ui/hud";
import { displayDistance, scoreFor } from "./game/scoring";

const STEP = 1 / 60; // fixed simulation step

const view = new View();
const jetModel = createJet();
view.scene.add(jetModel);
const river = new RiverView(view.scene);
const objectsView = new ObjectsView(river.group);
const shotsView = new ShotsView(river.group);
const enemyShotsView = new EnemyShotsView(river.group);
const keyboard = new Keyboard();
const ui = document.getElementById("ui")!;
const screens = new Screens(ui);
const hud = new Hud(ui);
const hint = document.createElement("div");
hint.style.cssText = "position:absolute;bottom:14px;left:0;right:0;text-align:center;font-size:16px;opacity:0.85;text-shadow:0 2px 4px rgba(0,0,0,0.6)";
hint.textContent = "← → or A D: steer    ↑ ↓ or W S: speed up / slow down    Space or F: shoot";
ui.appendChild(hint);

let game = newGame();
let last = performance.now();
let accumulator = 0;
let roll = 0;
let crashTime = 0;

// Pause while the tab is hidden so the jet does not crash unseen.
let paused = document.hidden;
document.addEventListener("visibilitychange", () => {
  paused = document.hidden;
  last = performance.now();
});

function frame(now: number): void {
  accumulator += Math.min((now - last) / 1000, 0.25);
  last = now;
  if (paused) accumulator = 0;

  if (keyboard.takeRestart() && game.phase === "crashed") {
    game = restart(game);
    objectsView.clear();
    shotsView.clear();
    enemyShotsView.clear();
    screens.hide();
    roll = 0;
    crashTime = 0;
    jetModel.rotation.set(0, 0, 0);
  }

  const controls = keyboard.controls();
  const wasFlying = game.phase === "flying";
  while (accumulator >= STEP) {
    stepGame(game, controls, STEP);
    accumulator -= STEP;
  }
  if (wasFlying && game.phase === "crashed") {
    crashTime = now;
    screens.showCrash(`Distance ${displayDistance(game.distance)}   Score ${scoreFor(game.distance, game.bonus)}`, game.crashCause === "fuel" ? "OUT OF FUEL" : game.crashCause === "shot" ? "SHOT DOWN" : "CRASHED");
  }
  river.update(game.distance);
  objectsView.sync(game.objects);
  shotsView.sync(game.shots);
  enemyShotsView.sync(game.enemyShots);

  if (game.phase === "flying") {
    const targetRoll = ((controls.left ? 1 : 0) - (controls.right ? 1 : 0)) * 0.45;
    roll += (targetRoll - roll) * 0.15;
    jetModel.rotation.z = roll;
    jetModel.position.y = 1.6 + Math.sin(now / 500) * 0.08;
  } else {
    // Crash: drop onto the bank and tip over.
    const t = Math.min((now - crashTime) / 700, 1);
    jetModel.position.y = 1.6 - t * 1.1;
    jetModel.rotation.z = roll + t * 1.2;
    jetModel.rotation.x = t * 0.4;
  }
  jetModel.position.x = game.jet.x;
  // Keep the banked wings at the same horizontal span used for bank collisions.
  const wings = jetModel.getObjectByName("wings");
  if (wings) wings.scale.x = game.phase === "flying" ? 1 / Math.cos(roll) : 1;
  const exhaust = jetModel.getObjectByName("exhaust");
  if (exhaust) {
    exhaust.visible = game.phase === "flying";
    exhaust.scale.setScalar(0.6 + (game.jet.speed / 48) * 0.8);
  }

  hud.update(game.distance, game.bonus, game.fuel, game.health);
  view.follow(game.jet.x);
  view.render();
  requestAnimationFrame(frame);
}
river.update(0);
requestAnimationFrame(frame);

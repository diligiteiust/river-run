import { View } from "./render/scene";
import { timeOfDayAt } from "./game/timeOfDay";
import { createJet } from "./render/jet";
import { RiverView } from "./render/river";
import { ObjectsView } from "./render/objects";
import { PowerUpsView } from "./render/powerups";
import { ShotsView } from "./render/shots";
import { EnemyShotsView } from "./render/enemyShots";
import { newGame, stepGame } from "./game/state";
import { Keyboard } from "./input/keyboard";
import { Screens } from "./ui/screens";
import { Hud } from "./ui/hud";
import { displayDistance, scoreFor } from "./game/scoring";
import { breakdown } from "./game/awards";
import { nextScreen, simulationRuns, type Screen } from "./game/flow";
import { loadHighScores, recordHighScore, type HighScore } from "./game/highscores";
import { GameAudio } from "./audio/audio";
import { Particles } from "./render/particles";
import { isLowFuel } from "./game/fuel";

const STEP = 1 / 60; // fixed simulation step

const view = new View();
const jetModel = createJet();
view.scene.add(jetModel);
const river = new RiverView(view.scene);
const objectsView = new ObjectsView(river.group);
const powerUpsView = new PowerUpsView(river.group);
const shotsView = new ShotsView(river.group);
const enemyShotsView = new EnemyShotsView(river.group);
const particles = new Particles(river.group);
let seenDestroyed = new Set<number>();
let screen: Screen = "menu";
const keyboard = new Keyboard(window, () => screen === "playing");
const ui = document.getElementById("ui")!;
const hud = new Hud(ui);
const hint = document.createElement("div");
hint.style.cssText = "position:absolute;bottom:14px;left:0;right:0;text-align:center;font-size:16px;opacity:0.85;text-shadow:0 2px 4px rgba(0,0,0,0.6)";
hint.textContent = "← → or A D: steer    ↑ ↓ or W S: speed up / slow down    Space or F: shoot    P or Esc: pause    M: mute";
ui.appendChild(hint);

let game = newGame();
let last = performance.now();
let accumulator = 0;
let roll = 0;
let crashTime = 0;
let tabHidden = document.hidden;
let devUpdatePending = false;
let scores: HighScore[] = loadHighScores(safeStorage());
let lastNewBest = false;
const audio = new GameAudio(safeStorage());
let prevShots = 0;
let prevBonus = 0;
let prevFuel = game.fuel;
let prevHealth = game.health;
let prevCollected = 0;
let prevShield = false;
let lowFuelTimer = 0;

const muteBtn = document.createElement("button");
muteBtn.style.cssText = "position:absolute;top:52px;right:20px;pointer-events:auto;font-size:22px;background:rgba(0,0,0,0.35);color:#fff;border:1px solid rgba(255,255,255,0.6);border-radius:8px;padding:4px 10px;cursor:pointer";
function refreshMute(): void {
  muteBtn.textContent = audio.muted ? "🔇" : "🔊";
  muteBtn.title = audio.muted ? "Unmute (M)" : "Mute (M)";
}
refreshMute();
muteBtn.addEventListener("click", () => { audio.unlock(); audio.toggleMute(); refreshMute(); muteBtn.blur(); });
ui.appendChild(muteBtn);

function unlockAudio(): void {
  audio.unlock();
  if (screen === "playing") audio.startMusic();
}
window.addEventListener("keydown", unlockAudio);
window.addEventListener("pointerdown", unlockAudio);


function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function clearViews(): void {
  objectsView.clear();
  powerUpsView.clear();
  particles.clear();
  seenDestroyed = new Set();
  shotsView.clear();
  enemyShotsView.clear();
}

function beginFlight(): void {
  game = newGame();
  clearViews();
  roll = 0;
  crashTime = 0;
  jetModel.rotation.set(0, 0, 0);
  accumulator = 0;
  last = performance.now();
  screen = "playing";
  screens.hide();
  audio.startMusic();
  lowFuelTimer = 0;
  prevShots = 0; prevBonus = 0; prevFuel = game.fuel; prevHealth = game.health; prevCollected = 0; prevShield = false;
}

function goMenu(): void {
  if (screen === "menu" || nextScreen(screen, "menu") !== "menu") return;
  screen = "menu";
  audio.stopMusic();
  game = newGame();
  clearViews();
  roll = 0;
  jetModel.rotation.set(0, 0, 0);
  screens.showMenu(scores);
}

const screens = new Screens(ui, {
  start: () => { if (screen === "menu") beginFlight(); },
  resume: () => { if (screen === "paused") { screen = "playing"; screens.hide(); last = performance.now(); } },
  menu: () => goMenu(),
  restart: () => { if (screen === "over") beginFlight(); },
});
screens.showMenu(scores);

document.addEventListener("visibilitychange", () => {
  tabHidden = document.hidden;
  last = performance.now();
  accumulator = 0;
});

function frame(now: number): void {
  const nowDelta = Math.min((now - last) / 1000, 0.25);
  accumulator += nowDelta;
  last = now;
  if (!simulationRuns(screen, tabHidden)) accumulator = 0;

  if (keyboard.take("start") && screen === "menu") beginFlight();
  if (keyboard.take("mute")) {
    audio.toggleMute();
    refreshMute();
  }
  if (keyboard.take("pause")) {
    if (screen === "playing") {
      screen = nextScreen(screen, "pause");
      screens.showPause();
    } else if (screen === "paused") {
      screen = nextScreen(screen, "resume");
      screens.hide();
      last = performance.now();
    }
  }
  if (keyboard.take("restart") && screen === "over") beginFlight();
  keyboard.clearPressed();

  const controls = keyboard.controls();
  const wasFlying = game.phase === "flying";
  if (simulationRuns(screen, tabHidden)) {
    while (accumulator >= STEP) {
      stepGame(game, controls, STEP);
      accumulator -= STEP;
    }
  }
  if (game.shots.length > prevShots) audio.shoot();
  if (game.bonus > prevBonus) audio.explosion();
  if (game.fuel > prevFuel + 0.4) audio.refuel();
  if (game.health < prevHealth) audio.hit();
  const collected = game.powerUps.filter((p) => p.collected).length;
  if (collected > prevCollected) audio.powerup();
  if (prevShield && !game.shield) audio.shieldBlock();
  if (!isLowFuel(game.fuel)) {
    lowFuelTimer = 0;
  } else if (simulationRuns(screen, tabHidden) && game.phase === "flying") {
    lowFuelTimer -= nowDelta;
    if (lowFuelTimer <= 0) {
      audio.lowFuel();
      lowFuelTimer = 3;
    }
  }
  prevShots = game.shots.length;
  prevBonus = game.bonus;
  prevFuel = game.fuel;
  prevHealth = game.health;
  prevCollected = collected;
  prevShield = game.shield;

  if (wasFlying && game.phase === "crashed" && screen === "playing") {
    audio.crash();
    audio.stopMusic();
    crashTime = now;
    screen = nextScreen(screen, "crashed");
    const distance = displayDistance(game.distance);
    const score = scoreFor(game.distance, game.bonus);
    const recorded = recordHighScore(safeStorage(), { distance, score });
    scores = recorded.scores;
    lastNewBest = recorded.newBest;
    const title = game.crashCause === "fuel" ? "OUT OF FUEL" : game.crashCause === "shot" ? "SHOT DOWN" : "CRASHED";
    const b = breakdown(game.awards, game.distance);
    screens.showCrash(`Distance ${distance}   Score ${score}`, title, scores, lastNewBest, [
      `Distance ${b.distance}  ·  Destroyed ${b.destroyed}  ·  Combo ${b.combo}  ·  Speed ${b.speed}`,
    ]);
  }
  for (const o of game.objects) {
    if (o.destroyed && !seenDestroyed.has(o.id)) {
      seenDestroyed.add(o.id);
      particles.explode(o.x, o.d);
    }
  }
  if (game.phase === "crashed" && crashTime && !seenDestroyed.has(-1)) {
    seenDestroyed.add(-1);
    particles.explode(game.jet.x, game.distance);
  }
  particles.update(1 / 60);
  river.shimmer(now / 1000);
  river.update(game.distance);
  objectsView.sync(game.objects);
  powerUpsView.sync(game.powerUps, now / 1000);
  shotsView.sync(game.shots);
  enemyShotsView.sync(game.enemyShots);

  if (game.phase === "flying") {
    const targetRoll = screen === "playing" ? ((controls.left ? 1 : 0) - (controls.right ? 1 : 0)) * 0.45 : 0;
    roll += (targetRoll - roll) * 0.15;
    jetModel.rotation.z = roll;
    jetModel.position.y = 1.6 + Math.sin(now / 500) * 0.08;
  } else {
    const t = Math.min((now - crashTime) / 700, 1);
    jetModel.position.y = 1.6 - t * 1.1;
    jetModel.rotation.z = roll + t * 1.2;
    jetModel.rotation.x = t * 0.4;
  }
  jetModel.position.x = game.jet.x;
  const wings = jetModel.getObjectByName("wings");
  if (wings) wings.scale.x = game.phase === "flying" ? 1 / Math.cos(roll) : 1;
  const shieldMesh = jetModel.getObjectByName("shield");
  if (shieldMesh) shieldMesh.visible = game.shield && game.phase === "flying";
  const exhaust = jetModel.getObjectByName("exhaust");
  if (exhaust) {
    exhaust.visible = game.phase === "flying" && screen === "playing";
    exhaust.scale.setScalar(0.6 + (game.jet.speed / 48) * 0.8);
  }

  if (devUpdatePending && screen === "menu") {
    devUpdatePending = false;
    window.location.reload();
  }
  hud.setVisible(screen === "playing" || screen === "paused");
  hud.update(game.distance, game.bonus, game.fuel, game.health, game.awards, game.shield, game.spreadTime, game.bossActive, game.bossHp, game.bossMaxHp);
  view.follow(game.jet.x);
  view.setTimeOfDay(timeOfDayAt(game.distance), game.jet.x);
  view.render();
  requestAnimationFrame(frame);
}
if (import.meta.hot) {
  // Source edits would restart the dev page; wait until the player is on the start menu.
  import.meta.hot.on("river-run:update", () => { devUpdatePending = true; });
}
river.update(0);
requestAnimationFrame(frame);

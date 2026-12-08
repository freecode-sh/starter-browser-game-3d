import { createRenderer } from "./engine/renderer.js";
import { createInput } from "./engine/input.js";
import { createLoop } from "./engine/loop.js";
import { createWorld } from "./game/world.js";
import { createPlayer } from "./game/player.js";
import { updateCamera } from "./game/camera.js";
import { createHud } from "./game/hud.js";
import { config } from "./game/config.js";

const canvas = document.getElementById("scene");
const gfx = createRenderer(canvas);
const actions = {}; // filled in below once the game exists
const hud = createHud(actions);

if (!gfx) {
  hud.fail();
} else {
  const { renderer, scene, camera } = gfx;
  const input = createInput(canvas);
  const world = createWorld(scene);
  const player = createPlayer(scene);
  let state = "start"; // "start" | "playing" | "paused" | "won"
  let score = 0;
  let time = 0;

  function play() { state = "playing"; hud.show(null); }
  function pause() { if (state === "playing") { state = "paused"; hud.show("pause"); } }
  function restart() {
    score = 0;
    world.resetOrbs();
    player.reset();
    hud.setScore(score, world.orbs.length);
    updateCamera(camera, player, input.yaw, input.pitch, 0, true);
    play();
  }
  Object.assign(actions, { start: play, resume: play, restart, pause });
  input.onPause = () => (state === "playing" ? pause() : state === "paused" && play());
  document.addEventListener("visibilitychange", () => document.hidden && pause());

  function collectOrbs() {
    for (const o of world.orbs) {
      if (o.collected) continue;
      const p = player.position;
      const dx = o.mesh.position.x - p.x;
      const dy = o.mesh.position.y - (p.y + config.playerHeight / 2);
      const dz = o.mesh.position.z - p.z;
      if (dx * dx + dy * dy + dz * dz < 1.2) {
        o.collected = true;
        o.mesh.visible = false;
        hud.setScore(++score, world.orbs.length);
      }
    }
    if (score === world.orbs.length) { state = "won"; hud.show("win"); }
  }

  function tick(dt) {
    time += dt;
    world.update(time);
    if (state === "playing") {
      input.update();
      player.update(dt, input.move, input.yaw, input.takeJump(), world.boxes);
      if (player.position.y < config.fallLimit) player.reset();
      collectOrbs();
    }
    updateCamera(camera, player, input.yaw, input.pitch, dt);
    renderer.render(scene, camera);
  }

  hud.setScore(0, world.orbs.length);
  hud.show("start");
  updateCamera(camera, player, input.yaw, input.pitch, 0, true);
  createLoop(tick).start();
}

import { createRenderer } from "./engine/renderer.js";
import { createInput } from "./engine/input.js";
import { createLoop } from "./engine/loop.js";
import { createAudio } from "./engine/audio.js";
import { createParticles } from "./engine/particles.js";
import { createSky, createLights, shade } from "./engine/look.js";
import { createWorld } from "./game/world.js";
import { createPlayer } from "./game/player.js";
import { updateCamera } from "./game/camera.js";
import { createHud } from "./game/hud.js";
import { config, pickPalette } from "./game/config.js";

const canvas = document.getElementById("scene");
const palette = pickPalette();
const actions = {}; // filled in below once the game exists
const hud = createHud(actions, palette);
const gfx = createRenderer(canvas);

if (!gfx) {
  hud.fail();
} else {
  const { renderer, scene, camera } = gfx;
  const input = createInput(canvas);
  const audio = createAudio();
  const sky = createSky(scene, palette);
  const lights = createLights(scene, palette);
  const world = createWorld(scene, palette);
  const particles = createParticles(scene);
  const player = createPlayer(scene, palette);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sparkle = [palette.accent, shade(palette.accent, 0.2), "#ffffff"];

  let state = "start"; // "start" | "playing" | "paused" | "won"
  let score = 0;
  let time = 0; // animation clock
  let runTime = 0; // seconds this run

  const chest = (lift = config.playerHeight / 2) => player.position.clone().setY(player.position.y + lift);
  const dust = (count, speed) => particles.burst(chest(0.08), {
    count, speed, color: palette.cloud, up: 1.2, size: 0.13, life: 0.45, gravity: 1.5, drag: 4, spread: 0.25,
  });

  // Feedback for what the player does: sound plus particles.
  player.onJump = () => { audio.play("jump"); dust(5, 2); };
  player.onLand = (speed) => { audio.play("land", Math.min(speed / 14, 1)); dust(Math.min(4 + Math.floor(speed / 2), 12), 3.2); };

  function play() { state = "playing"; hud.show(null); audio.play("click"); }
  function pause() { if (state === "playing") { state = "paused"; hud.show("pause"); } }
  function restart() {
    score = 0;
    runTime = 0;
    input.yaw = 0;
    world.resetOrbs();
    player.reset();
    hud.setScore(score, world.orbs.length);
    hud.setTime(runTime);
    updateCamera(camera, player, input.yaw, input.pitch, 0, world.boxes, true);
    play();
  }
  function mute() { hud.setMuted(audio.toggle()); audio.play("click"); }
  function respawn() {
    audio.play("fall");
    player.reset();
    dust(10, 3);
  }
  function win() {
    state = "won";
    player.velocity.set(0, 0, 0);
    audio.play("win");
    particles.burst(chest(), { count: 40, color: sparkle, speed: 6, up: 7, size: 0.16, life: 1.1, gravity: 9, drag: 1 });
    hud.show("win", runTime);
  }
  Object.assign(actions, { start: restart, resume: play, restart, pause, mute });
  input.onPause = () => (state === "playing" ? pause() : state === "paused" && play());
  input.onMute = mute;
  document.addEventListener("visibilitychange", () => document.hidden && pause());

  function collectOrbs() {
    const centre = chest();
    for (const orb of world.orbs) {
      if (orb.collected || orb.group.position.distanceTo(centre) > config.collectRadius) continue;
      world.collect(orb);
      audio.play("pickup", score);
      particles.burst(orb.group.position, { count: 16, color: sparkle, speed: 4.5, up: 3.5, size: 0.13, life: 0.6 });
      hud.setScore(++score, world.orbs.length);
    }
    if (score === world.orbs.length) win();
  }

  function tick(dt) {
    if (state !== "paused") {
      time += dt;
      world.update(time, dt);
      particles.update(dt);
    }
    if (state === "playing") {
      runTime += dt;
      hud.setTime(runTime);
      input.update();
      player.update(dt, input, input.yaw, world.solids);
      if (player.position.y < config.fallLimit) respawn();
      collectOrbs();
    } else if (state !== "paused") {
      if (state === "start" && !calm) input.yaw += dt * config.attractSpin; // slow orbit behind the title
      player.animate(dt, world.solids);
    }
    updateCamera(camera, player, input.yaw, input.pitch, dt, world.boxes);
    sky.update(camera);
    lights.update(player.position);
    renderer.render(scene, camera);
  }

  hud.setScore(0, world.orbs.length);
  hud.setMuted(audio.muted);
  hud.show("start");
  updateCamera(camera, player, input.yaw, input.pitch, 0, world.boxes, true);
  createLoop(tick).start();

  // Handy in the console: game.config.jumpSpeed = 14
  window.game = { config, scene, camera, world, player, input, get state() { return state; } };
}

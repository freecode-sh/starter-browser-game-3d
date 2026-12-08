import * as THREE from "three";
import { config, LEVEL } from "./config.js";
import { matte, glow, shade, softDot } from "../engine/look.js";

const { clamp } = THREE.MathUtils;

// Builds the character from primitives. Front is -z, feet are at y = 0.
function buildCharacter(palette) {
  const { playerRadius: r, playerHeight: h } = config;
  const mesh = new THREE.Group(), lean = new THREE.Group(), squash = new THREE.Group();
  const skin = matte(palette.player), ink = matte("#232b3a"), limb = matte(shade(palette.player, -0.1));
  const part = (geometry, material, x, y, z, parent = squash) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const lift = 0.12; // the body sits this far above the ground, on its feet
  const br = r * 0.95;
  part(new THREE.CapsuleGeometry(br, h - lift - br * 2, 6, 18), skin, 0, (h + lift) / 2, 0);
  part(new THREE.SphereGeometry(br * 0.72, 16, 12), matte(palette.belly), 0, h * 0.4, -br * 0.6).scale.set(1, 1.05, 0.5);

  const eyeGeo = new THREE.SphereGeometry(0.075, 12, 10);
  const eyes = [-0.15, 0.15].map((x) => {
    const eye = part(eyeGeo, ink, x, h * 0.68, -br * 0.9);
    part(new THREE.SphereGeometry(0.026, 8, 6), glow("#fff"), 0.02, 0.03, -0.06, eye).castShadow = false;
    return eye;
  });
  const arms = [-1, 1].map((s) => part(new THREE.SphereGeometry(0.1, 10, 8), limb, s * (br + 0.04), h * 0.44, 0));

  // A little two-leaf sprout on the head that trails behind when running.
  const sprout = new THREE.Group();
  sprout.position.y = h - 0.03;
  const green = matte(palette.sprout);
  part(new THREE.CylinderGeometry(0.022, 0.03, 0.22, 5), green, 0, 0.1, 0, sprout);
  [-1, 1].forEach((s) => {
    const leaf = part(new THREE.SphereGeometry(0.13, 10, 6), green, s * 0.12, 0.23, 0, sprout);
    leaf.scale.set(1, 0.28, 0.6);
    leaf.rotation.z = s * 0.45;
  });
  squash.add(sprout);

  const footGeo = new THREE.SphereGeometry(0.15, 12, 8);
  const feet = [-1, 1].map((s) => {
    const foot = part(footGeo, limb, s * 0.19, 0.09, -0.03, lean);
    foot.scale.set(1, 0.62, 1.35);
    return foot;
  });
  lean.add(squash);
  mesh.add(lean);
  return { mesh, squash, lean, feet, arms, eyes, sprout };
}

// The player: movement, jumping, box collisions and all the animation that sells it.
// position is at the feet. Set onJump / onLand to react with sound and particles.
export function createPlayer(scene, palette) {
  const { playerRadius: r, playerHeight: h } = config;
  const { mesh, squash, lean, feet, arms, eyes, sprout } = buildCharacter(palette);
  const armY = arms[0].position.y;
  const blob = new THREE.Mesh(
    new THREE.CircleGeometry(r * 1.5, 20).rotateX(-Math.PI / 2),
    glow("#0a1020", { map: softDot(), transparent: true, depthWrite: false }),
  );
  scene.add(mesh, blob);

  const player = {
    position: new THREE.Vector3(), velocity: new THREE.Vector3(), onGround: false, mesh,
    onJump: () => {}, onLand: () => {},
    reset, update, animate,
  };
  let coyote = 0, buffer = 0, rising = false; // jump helpers
  let spring = 0, springVel = 0, stride = 0, clock = 0; // animation state

  function reset() {
    const s = LEVEL.start;
    player.position.set(s.x, s.y + 0.01, s.z);
    player.velocity.set(0, 0, 0);
    coyote = buffer = 0;
    mesh.rotation.y = 0;
    mesh.position.copy(player.position);
  }

  function overlaps(b) {
    const p = player.position;
    return p.x + r > b.min.x && p.x - r < b.max.x &&
           p.y + h > b.min.y && p.y < b.max.y &&
           p.z + r > b.min.z && p.z - r < b.max.z;
  }

  // Move along one axis, then push back out of any box we ended up inside.
  function moveAxis(axis, amount, solids) {
    const p = player.position;
    p[axis] += amount;
    for (const b of solids) {
      if (!overlaps(b)) continue;
      if (axis === "y") {
        if (amount > 0) p.y = b.min.y - h;
        else { p.y = b.max.y; player.onGround = true; }
      } else {
        p[axis] = amount > 0 ? b.min[axis] - r : b.max[axis] + r;
      }
      player.velocity[axis] = 0;
    }
  }

  // input: from engine/input.js; yaw: camera yaw, so "forward" means away from the camera.
  function update(dt, input, yaw, solids) {
    const v = player.velocity, m = input.move;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    // Ease towards the wanted speed instead of snapping, with less control in the air.
    const dx = (-sin * m.y + cos * m.x) * config.moveSpeed - v.x;
    const dz = (-cos * m.y - sin * m.x) * config.moveSpeed - v.z;
    const gap = Math.hypot(dx, dz);
    const step = Math.min(gap, (player.onGround ? config.groundAccel : config.airAccel) * dt);
    if (gap > 0) { v.x += (dx / gap) * step; v.z += (dz / gap) * step; }

    // Coyote time and jump buffering: a press slightly too late or too early still jumps.
    coyote = player.onGround ? config.coyoteTime : coyote - dt;
    buffer = input.takeJump() ? config.jumpBuffer : buffer - dt;
    if (buffer > 0 && coyote > 0) {
      v.y = config.jumpSpeed;
      buffer = coyote = 0;
      rising = true;
      springVel = config.jumpStretch;
      player.onGround = false;
      player.onJump();
    }
    if (rising && (!input.jumpHeld || v.y <= 0)) { // let go early for a short hop
      if (v.y > 0) v.y *= config.jumpCut;
      rising = false;
    }
    v.y = Math.max(v.y - config.gravity * (v.y < 0 ? config.fallGravity : 1) * dt, -config.maxFall);

    const wasOnGround = player.onGround, fallSpeed = -v.y;
    player.onGround = false;
    moveAxis("x", v.x * dt, solids);
    moveAxis("z", v.z * dt, solids);
    moveAxis("y", v.y * dt, solids);
    if (player.onGround && !wasOnGround && fallSpeed > 3) {
      springVel = -Math.min(fallSpeed, 20) * config.landSquash;
      player.onLand(fallSpeed);
    }
    animate(dt, solids);
  }

  // Everything visual: facing, lean, squash and stretch, running feet, blink and the blob shadow.
  function animate(dt, solids) {
    const v = player.velocity, p = player.position;
    const speed = Math.hypot(v.x, v.z);
    const run = player.onGround ? Math.min(speed / config.moveSpeed, 1) : 0;
    const ease = 1 - Math.exp(-10 * dt);
    clock += dt;

    let turning = 0;
    if (speed > 0.6) {
      const want = Math.atan2(-v.x, -v.z);
      turning = THREE.MathUtils.euclideanModulo(want - mesh.rotation.y + Math.PI, Math.PI * 2) - Math.PI;
      mesh.rotation.y += turning * (1 - Math.exp(-config.turnSpeed * dt));
    }
    lean.rotation.x += (-(speed / config.moveSpeed) * config.lean - lean.rotation.x) * ease;
    lean.rotation.z += (clamp(turning, -1, 1) * config.lean * 1.4 - lean.rotation.z) * ease;

    // A damped spring drives squash and stretch; volume is kept by widening as it flattens.
    springVel += (-config.springStiffness * spring - config.springDamping * springVel) * dt;
    spring += springVel * dt;
    const air = player.onGround ? 0 : Math.min(Math.abs(v.y) * config.airStretch, 0.22);
    const tall = clamp(1 + spring + air, 0.6, 1.45);
    squash.scale.set(1 / Math.sqrt(tall), tall, 1 / Math.sqrt(tall));

    stride += speed * dt * config.stepRate * (player.onGround ? 1 : 0.3);
    feet.forEach((foot, i) => {
      const a = stride + i * Math.PI;
      foot.position.y = 0.09 + (player.onGround ? Math.max(0, Math.sin(a)) * 0.17 * run : 0.1);
      foot.position.z = -0.03 - Math.cos(a) * 0.17 * run;
    });
    arms.forEach((arm, i) => {
      arm.position.z = Math.cos(stride + i * Math.PI) * 0.15 * run;
      arm.position.y += (armY + (player.onGround ? 0 : 0.16) - arm.position.y) * ease;
    });
    squash.position.y = Math.abs(Math.sin(stride)) * 0.05 * run + Math.sin(clock * 2.4) * 0.012;
    sprout.rotation.x = clamp(run * 0.5 - springVel * 0.05, -0.7, 0.9);
    eyes.forEach((eye) => eye.scale.set(1, clock % 3.6 < 0.12 ? 0.15 : 1.3, 1));
    mesh.position.copy(p);

    // Blob shadow on whatever is directly below: it shows where a jump will land.
    let ground = -Infinity;
    for (const b of solids) {
      const under = p.x > b.min.x && p.x < b.max.x && p.z > b.min.z && p.z < b.max.z && b.max.y <= p.y + 0.1;
      if (under && b.max.y > ground) ground = b.max.y;
    }
    const size = Math.max(0.3, 1 - (p.y - ground) * 0.1);
    blob.visible = ground > -Infinity;
    blob.position.set(p.x, ground + 0.03, p.z);
    blob.scale.setScalar(size);
    blob.material.opacity = config.blobOpacity * size;
  }

  reset();
  return player;
}

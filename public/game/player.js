import * as THREE from "three";
import { config, LEVEL } from "./config.js";

// A capsule-like character from primitives. position is at the feet.
export function createPlayer(scene) {
  const { playerRadius: r, playerHeight: h } = config;
  const mat = new THREE.MeshStandardMaterial({ color: config.playerColor, roughness: 0.6 });
  const mesh = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h - 2 * r, 16), mat);
  body.position.y = h / 2;
  const top = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat);
  top.position.y = h - r;
  const bottom = top.clone();
  bottom.position.y = r;
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1c2733 });
  const eyeGeo = new THREE.SphereGeometry(0.07, 8, 8);
  const eyes = [-0.14, 0.14].map((x) => {
    const e = new THREE.Mesh(eyeGeo, eyeMat);
    e.position.set(x, h - r, -r * 0.9); // front is -z
    return e;
  });
  mesh.add(body, top, bottom, ...eyes);
  mesh.traverse((m) => { m.castShadow = true; });
  scene.add(mesh);

  const player = { position: new THREE.Vector3(), velocity: new THREE.Vector3(), onGround: false, mesh, reset, update };

  function reset() {
    const s = LEVEL.start;
    player.position.set(s.x, s.y + 0.01, s.z);
    player.velocity.set(0, 0, 0);
    mesh.position.copy(player.position);
  }

  function overlaps(b) {
    const p = player.position;
    return p.x + r > b.min.x && p.x - r < b.max.x &&
           p.y + h > b.min.y && p.y < b.max.y &&
           p.z + r > b.min.z && p.z - r < b.max.z;
  }

  // Move along one axis, then push back out of any box we ended up inside.
  function moveAxis(axis, amount, boxes) {
    const p = player.position;
    p[axis] += amount;
    for (const b of boxes) {
      if (!overlaps(b)) continue;
      if (axis === "y") {
        if (amount > 0) p.y = b.min.y - h;
        else { p.y = b.max.y; player.onGround = true; }
        player.velocity.y = 0;
      } else {
        p[axis] = amount > 0 ? b.min[axis] - r : b.max[axis] + r;
      }
    }
  }

  // move: {x, y} input; yaw: camera yaw so "forward" means away from the camera.
  function update(dt, move, yaw, jump, boxes) {
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const vx = (fx * move.y + rx * move.x) * config.moveSpeed;
    const vz = (fz * move.y + rz * move.x) * config.moveSpeed;

    if (jump && player.onGround) player.velocity.y = config.jumpSpeed;
    player.velocity.y -= config.gravity * dt;

    player.onGround = false;
    moveAxis("x", vx * dt, boxes);
    moveAxis("z", vz * dt, boxes);
    moveAxis("y", player.velocity.y * dt, boxes);

    mesh.position.copy(player.position);
    if (vx || vz) mesh.rotation.y = Math.atan2(-vx, -vz);
  }
  reset();
  return player;
}

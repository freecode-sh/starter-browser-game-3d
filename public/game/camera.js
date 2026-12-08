import * as THREE from "three";
import { config } from "./config.js";

const target = new THREE.Vector3();
const dir = new THREE.Vector3();
let distance = config.cameraDistance;

// How far along a ray (from origin, along dir) a box is first hit, or Infinity. Boxes are grown by pad.
function rayBox(origin, dir, box, pad) {
  let near = 0, far = Infinity;
  for (const axis of ["x", "y", "z"]) {
    const a = (box.min[axis] - pad - origin[axis]) / dir[axis];
    const b = (box.max[axis] + pad - origin[axis]) / dir[axis];
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
  }
  return near > 0 && near <= far ? near : Infinity;
}

// Smooth third-person follow. yaw and pitch come from the input orbit.
// The camera slides in when a platform would block the view, then eases back out.
export function updateCamera(camera, player, yaw, pitch, dt, boxes = [], snap = false) {
  const ease = (rate) => (snap ? 1 : 1 - Math.exp(-rate * dt));
  const p = player.position;
  target.x += (p.x - target.x) * ease(config.cameraSmoothing);
  target.z += (p.z - target.z) * ease(config.cameraSmoothing);
  target.y += (p.y + config.cameraHeight - target.y) * ease(config.cameraSmoothingY);

  dir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  let free = config.cameraDistance;
  for (const b of boxes) free = Math.min(free, rayBox(target, dir, b, config.cameraMargin));
  free = Math.max(free, 1.2);
  distance += (free - distance) * ease(free < distance ? 30 : 3);

  camera.position.copy(target).addScaledVector(dir, distance);
  camera.lookAt(target);
}

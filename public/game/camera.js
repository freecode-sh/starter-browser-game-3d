import * as THREE from "three";
import { config } from "./config.js";

const target = new THREE.Vector3();
const wanted = new THREE.Vector3();

// Smooth third-person follow. yaw and pitch come from the input orbit.
export function updateCamera(camera, player, yaw, pitch, dt, snap = false) {
  const d = config.cameraDistance;
  target.copy(player.position).y += config.cameraHeight;
  wanted.set(
    target.x + Math.sin(yaw) * Math.cos(pitch) * d,
    target.y + Math.sin(pitch) * d,
    target.z + Math.cos(yaw) * Math.cos(pitch) * d,
  );
  camera.position.lerp(wanted, snap ? 1 : 1 - Math.exp(-config.cameraSmoothing * dt));
  camera.lookAt(target);
}

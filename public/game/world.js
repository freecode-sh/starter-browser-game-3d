import * as THREE from "three";
import { config, LEVEL } from "./config.js";

// Builds lights, level boxes and orbs. Returns { boxes, orbs, update(time) }.
// boxes are plain min/max bounds used for collisions.
export function createWorld(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6a7a5a, 1.1));

  const sun = new THREE.DirectionalLight(config.sunColor, 2.2);
  sun.position.set(15, 30, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35, near: 1, far: 90 });
  scene.add(sun);

  const boxes = LEVEL.boxes.map((b) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(b.w, b.h, b.d),
      new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.85 }),
    );
    mesh.position.set(b.x, b.y - b.h / 2, b.z);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return {
      min: new THREE.Vector3(b.x - b.w / 2, b.y - b.h, b.z - b.d / 2),
      max: new THREE.Vector3(b.x + b.w / 2, b.y, b.z + b.d / 2),
    };
  });

  const orbGeo = new THREE.SphereGeometry(0.4, 24, 16);
  const orbMat = new THREE.MeshStandardMaterial({
    color: config.orbColor, emissive: config.orbColor, emissiveIntensity: 1.2,
  });
  const orbs = LEVEL.orbs.map((o) => {
    const mesh = new THREE.Mesh(orbGeo, orbMat);
    mesh.position.set(o.x, o.y, o.z);
    scene.add(mesh);
    return { mesh, baseY: o.y, collected: false };
  });

  function resetOrbs() {
    for (const o of orbs) { o.collected = false; o.mesh.visible = true; }
  }
  function update(time) {
    orbs.forEach((o, i) => { o.mesh.position.y = o.baseY + Math.sin(time * 2 + i) * 0.15; });
  }
  return { boxes, orbs, update, resetOrbs };
}

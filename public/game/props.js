import * as THREE from "three";
import { config, LEVEL } from "./config.js";
import { shade, matte, facet, instances } from "../engine/look.js";

// Scenery from primitives: trees, rocks, grass tufts, flowers, clouds and far-off islands.
// Each kind is one instanced mesh. Returns { solids, update(time) }; solids are bump-into bounds.
export function createProps(scene, palette, rand) {
  const between = (a, b) => a + rand() * (b - a);
  const spin = () => [0, rand() * 7, 0];
  const solid = (p, half, height) => ({
    min: new THREE.Vector3(p.x - half, p.y, p.z - half),
    max: new THREE.Vector3(p.x + half, p.y + height, p.z + half),
  });
  const trunks = [], blobs = [], rocks = [], tufts = [], puffs = [], solids = [];

  for (const p of LEVEL.props ?? []) {
    const s = p.s ?? 1;
    if (p.type === "tree") {
      trunks.push({ at: [p.x, p.y + 0.7 * s, p.z], scale: s, turn: spin() });
      // Three overlapping leafy blobs: big one on top, two smaller at the sides.
      const side = rand() * 7;
      [[0, 2.15, 0, 1.0, 0.03], [0.62, 1.6, 0.2, 0.66, -0.03], [-0.5, 1.5, -0.35, 0.6, -0.06]].forEach(([x, y, z, size, tone]) => {
        const ox = x * Math.cos(side) - z * Math.sin(side), oz = x * Math.sin(side) + z * Math.cos(side);
        blobs.push({ at: [p.x + ox * s, p.y + y * s, p.z + oz * s], scale: size * s, turn: spin(), color: shade(palette.leaf, tone) });
      });
      solids.push(solid(p, 0.26 * s, 2.9 * s));
    } else if (p.type === "rock") {
      rocks.push({ at: [p.x, p.y + 0.26 * s, p.z], scale: [s, s * 0.72, s], turn: spin(), color: shade(palette.rock, between(-0.04, 0.05)) });
      solids.push(solid(p, 0.42 * s, 0.62 * s));
    }
  }

  // Grass tufts and a few flowers on every grassy platform.
  for (const b of LEVEL.boxes) {
    if (b.block || (b.top ?? "grass") !== "grass") continue;
    const count = Math.floor(b.w * b.d * config.tuftDensity);
    for (let i = 0; i < count; i++) {
      const at = [b.x + between(-0.5, 0.5) * (b.w - 1), b.y, b.z + between(-0.5, 0.5) * (b.d - 1)];
      if (i % 7 === 0) {
        blobs.push({ at: [at[0], at[1] + 0.07, at[2]], scale: [0.09, 0.06, 0.09], color: i % 2 ? palette.belly : palette.accent });
      } else {
        const s = between(0.5, 1.1);
        tufts.push({ at: [at[0], at[1] + 0.13 * s, at[2]], scale: s, turn: spin(), color: shade(palette.grass, between(-0.09, -0.02)) });
      }
    }
  }

  // Far-off floating islands, outside the play area, for a sense of depth.
  for (let i = 0; i < config.farIslandCount; i++) {
    const angle = rand() * 7, far = between(38, 85), s = between(1.6, 4.5);
    const at = [8 + Math.cos(angle) * far, between(-12, 9), -8 + Math.sin(angle) * far];
    rocks.push({ at, scale: [s, s * 1.25, s], turn: spin(), color: shade(palette.earth, -0.05) });
    blobs.push({ at: [at[0], at[1] + s * 0.6, at[2]], scale: [s, s * 0.3, s], color: shade(palette.grass, -0.04) });
  }

  // Clouds: a few squashed puffs each, on a slowly turning ring.
  for (let i = 0; i < config.cloudCount; i++) {
    const angle = rand() * 7, far = between(34, 90), y = between(0, 24), size = between(2.2, 4.5);
    for (let n = 0, count = 3 + Math.floor(rand() * 3); n < count; n++) {
      const along = (n - (count - 1) / 2) * size * 0.75;
      const scale = size * between(0.7, 1) * (1 - Math.abs(along) / (size * 3));
      puffs.push({
        at: [Math.cos(angle) * far - Math.sin(angle) * along, y + between(-0.2, 0.3) * size, Math.sin(angle) * far + Math.cos(angle) * along],
        scale: [scale, scale * 0.6, scale],
      });
    }
  }

  const blobGeo = new THREE.IcosahedronGeometry(1, 1);
  const clouds = instances(blobGeo, matte(palette.cloud, { emissive: palette.cloud, emissiveIntensity: 0.35 }), puffs, false);
  const tuftMesh = instances(new THREE.ConeGeometry(0.09, 0.26, 4), facet(), tufts, false);
  tuftMesh.receiveShadow = true;
  scene.add(
    instances(new THREE.CylinderGeometry(0.17, 0.27, 1.4, 6), facet(palette.trunk), trunks),
    instances(blobGeo, facet(), blobs),
    instances(new THREE.DodecahedronGeometry(0.6, 0), facet(), rocks),
    tuftMesh,
    clouds,
  );
  return { solids, update: (time) => { clouds.rotation.y = time * 0.006; } };
}

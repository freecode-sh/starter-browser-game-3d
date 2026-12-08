import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { config, LEVEL } from "./config.js";
import { col, shade, matte, glow, roundedBox, paint, softDot, seeded } from "../engine/look.js";
import { createProps } from "./props.js";

const bounds = (b) => ({
  min: new THREE.Vector3(b.x - b.w / 2, b.y - b.h, b.z - b.d / 2),
  max: new THREE.Vector3(b.x + b.w / 2, b.y, b.z + b.d / 2),
});
const named = (palette, name, fallback) => palette[name] ?? name ?? palette[fallback];

// A platform is a rounded coloured cap on a body that narrows and darkens downwards.
function platformPieces(b, palette) {
  const top = col(named(palette, b.top, "grass"));
  const mix = new THREE.Color();
  if (b.block) {
    const dark = shade(top, -0.16);
    const block = paint(roundedBox(b.w, b.h, b.d, config.bevel * 0.6), (p, n) =>
      n.y > 0.5 ? mix.copy(top).offsetHSL(0, 0, 0.04) : mix.copy(top).lerp(dark, 0.5 - p.y / b.h));
    return [block.translate(b.x, b.y - b.h / 2, b.z)];
  }
  const capH = Math.min(config.capHeight, b.h);
  const side = shade(top, -0.08);
  const cap = paint(roundedBox(b.w, capH, b.d), (p, n) => (n.y > 0.5 ? top : side));
  const pieces = [cap.translate(b.x, b.y - capH / 2, b.z)];
  if (b.h > capH) {
    const inset = 0.24;
    const overlap = 0.15; // the body tucks up into the cap so no gap shows
    const h = b.h - capH + overlap;
    const light = col(named(palette, b.body, "earth"));
    const dark = shade(light, -0.16);
    const body = roundedBox(b.w - inset, h, b.d - inset);
    const at = body.attributes.position;
    for (let i = 0; i < at.count; i++) {
      const squeeze = 1 - config.taper * (0.5 - at.getY(i) / h);
      at.setXYZ(i, at.getX(i) * squeeze, at.getY(i), at.getZ(i) * squeeze);
    }
    paint(body, (p) => mix.copy(light).lerp(dark, 0.5 - p.y / h));
    pieces.push(body.translate(b.x, b.y - capH + overlap - h / 2, b.z));
  }
  return pieces;
}

// Slightly darker squares on platform tops, on one world grid, all in one mesh.
function checkerGeometry(boxes, palette) {
  const positions = [], colors = [];
  const size = config.tile;
  for (const b of boxes) {
    if (b.block) continue;
    const tint = shade(named(palette, b.top, "grass"), -0.035);
    const edge = Math.min(config.bevel, b.w * 0.45, b.d * 0.45);
    const x0 = b.x - b.w / 2 + edge, x1 = b.x + b.w / 2 - edge;
    const z0 = b.z - b.d / 2 + edge, z1 = b.z + b.d / 2 - edge;
    for (let i = Math.floor(x0 / size); i * size < x1; i++) {
      for (let j = Math.floor(z0 / size); j * size < z1; j++) {
        if ((i + j) & 1) continue;
        const ax = Math.max(i * size, x0), bx = Math.min((i + 1) * size, x1);
        const az = Math.max(j * size, z0), bz = Math.min((j + 1) * size, z1);
        const y = b.y + 0.006;
        positions.push(ax, y, az, ax, y, bz, bx, y, bz, ax, y, az, bx, y, bz, bx, y, az);
        for (let n = 0; n < 6; n++) colors.push(tint.r, tint.g, tint.b);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

// A glowing collectible: bright core, soft halo and a tilted spinning ring.
function createOrbs(scene, palette) {
  const r = config.orbRadius;
  const coreGeo = new THREE.IcosahedronGeometry(r, 1);
  const ringGeo = new THREE.TorusGeometry(r * 1.7, r * 0.13, 6, 28);
  const coreMat = glow(palette.accent, { toneMapped: false });
  const ringMat = glow(shade(palette.accent, 0.12), { toneMapped: false });
  const haloMat = new THREE.SpriteMaterial({
    map: softDot(), color: palette.accent, transparent: true, opacity: 0.45,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  return LEVEL.orbs.map((o, i) => {
    const group = new THREE.Group();
    const core = new THREE.Mesh(coreGeo, coreMat);
    const ring = new THREE.Mesh(ringGeo, ringMat);
    const halo = new THREE.Sprite(haloMat);
    group.add(core, ring, halo);
    group.position.set(o.x, o.y, o.z);
    scene.add(group);
    return { group, core, ring, halo, baseY: o.y, phase: i * 0.9, collected: false, pop: 0 };
  });
}

// Builds the level. Returns { boxes, solids, orbs, update, collect, resetOrbs }.
// boxes are platform bounds (the camera avoids them); solids add trees and rocks.
export function createWorld(scene, palette) {
  const rand = seeded(config.seed);
  const ground = new THREE.Mesh(
    mergeGeometries(LEVEL.boxes.flatMap((b) => platformPieces(b, palette))),
    matte("#fff", { vertexColors: true }),
  );
  ground.castShadow = ground.receiveShadow = true;
  const checker = new THREE.Mesh(
    checkerGeometry(LEVEL.boxes, palette),
    matte("#fff", { vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
  );
  checker.receiveShadow = true;
  scene.add(ground, checker);

  const boxes = LEVEL.boxes.map(bounds);
  const props = createProps(scene, palette, rand);
  const solids = [...boxes, ...props.solids];
  const orbs = createOrbs(scene, palette);

  function collect(orb) {
    orb.collected = true;
    orb.pop = 1;
  }
  function resetOrbs() {
    for (const o of orbs) { o.collected = false; o.pop = 0; o.group.visible = true; }
  }
  function update(time, dt) {
    props.update(time);
    for (const o of orbs) {
      if (o.collected) {
        o.pop = Math.max(o.pop - dt * 7, 0); // quick shrink while the sparkles take over
        o.group.visible = o.pop > 0;
        o.group.scale.setScalar(o.pop * 1.4);
        continue;
      }
      const t = time * 2 + o.phase;
      o.group.position.y = o.baseY + Math.sin(t) * 0.14;
      o.group.scale.setScalar(1);
      o.ring.rotation.set(1.1 + Math.sin(t * 0.7) * 0.3, t * 1.3, 0);
      o.halo.scale.setScalar(config.orbRadius * (6.2 + Math.sin(t * 2.2) * 0.9));
    }
  }
  update(0, 0);
  return { boxes, solids, orbs, update, collect, resetOrbs };
}

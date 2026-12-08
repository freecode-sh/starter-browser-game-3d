// Everything you are likely to tweak: the look (palettes), the feel (numbers) and the level.

// A palette is the whole art direction: sky, light, ground, props, character and UI accent.
// Add one by copying a block.
export const PALETTES = {
  // Bright midday meadow (used in light mode).
  meadow: {
    ui: "light", // which DOM overlay style suits this sky: "light" or "dark"
    accent: "#ffb21f", // orbs, sparkles, buttons, focus ring
    skyTop: "#2f86e8", skyHorizon: "#d2eff8", skyBottom: "#7cc6ec",
    sun: "#fff1c2", sunDir: [0.5, 0.8, 0.45], // direction towards the sun
    keyLight: "#fff0d4", fillSky: "#d6eaff", fillGround: "#b9c79a", rimLight: "#a9d9ff",
    light: [2.1, 1.7, 0.8], // key, fill, rim strength
    grass: "#8ad66c", earth: "#c98f62", stone: "#c3cad6", rock: "#9aa3b3", wood: "#dba25c",
    leaf: "#4dba76", trunk: "#8c5c3e", cloud: "#ffffff",
    player: "#ff7a59", belly: "#fff1dc", sprout: "#62d17c",
  },
  // Warm sunset (used in dark mode).
  dusk: {
    ui: "dark",
    accent: "#ffc94a",
    skyTop: "#2b2a5e", skyHorizon: "#f29a7c", skyBottom: "#6b4a7e",
    sun: "#ffd9a0", sunDir: [-0.75, 0.24, -0.5],
    keyLight: "#ffb489", fillSky: "#c2b2ee", fillGround: "#c48e88", rimLight: "#9aa8ff",
    light: [3.0, 2.0, 0.6],
    grass: "#6fbf7d", earth: "#a8705f", stone: "#b3adc9", rock: "#8a84a6", wood: "#c98a5a",
    leaf: "#3f9f7a", trunk: "#70493d", cloud: "#ffd2c2",
    player: "#ff8466", belly: "#ffe9d2", sprout: "#7fdc8f",
  },
  // Crisp snowy morning: config.theme = "frost".
  frost: {
    ui: "light",
    accent: "#ff5f8f",
    skyTop: "#4f9fe6", skyHorizon: "#e6f4fb", skyBottom: "#a9d3f0",
    sun: "#ffffff", sunDir: [0.5, 0.55, -0.6],
    keyLight: "#fff8ee", fillSky: "#d9ecff", fillGround: "#b9c7dc", rimLight: "#bfe3ff",
    light: [2.0, 1.7, 0.7],
    grass: "#f4f9ff", earth: "#8fa6c4", stone: "#c9d6e8", rock: "#93a5bf", wood: "#c79a72",
    leaf: "#3f8f86", trunk: "#6e5246", cloud: "#ffffff",
    player: "#3f6fd8", belly: "#f3f7ff", sprout: "#ff7fa6",
  },
};

export const config = {
  // Look
  theme: "auto", // "auto" = meadow in light mode, dusk in dark mode. Or name a palette.
  seed: 7, // reshuffles grass, clouds and far islands
  exposure: 1.0, // overall brightness after tone mapping
  fogNear: 26,
  fogFar: 120,
  bevel: 0.3, // how rounded platform edges are
  capHeight: 0.5, // thickness of the coloured top layer of a platform
  taper: 0.14, // how much a platform narrows towards its underside
  tile: 2, // size of the soft checker squares on top of platforms
  tuftDensity: 0.3, // grass tufts per square unit of grass
  cloudCount: 16,
  farIslandCount: 14,

  // Performance
  maxPixelRatio: 1.75,
  shadowMapSize: 1024,
  shadowRange: 22, // shadows are drawn this far around the player
  particleLimit: 140,

  // Player body and movement
  playerRadius: 0.42,
  playerHeight: 1.15,
  moveSpeed: 7,
  groundAccel: 70, // how quickly full speed is reached
  airAccel: 28, // steering strength in the air
  jumpSpeed: 10.5,
  gravity: 28,
  fallGravity: 1.5, // extra gravity while falling, for snappy jumps
  maxFall: 30,
  jumpCut: 0.45, // upward speed kept when jump is released early (short hops)
  coyoteTime: 0.12, // seconds you can still jump after leaving an edge
  jumpBuffer: 0.14, // seconds a jump press is remembered before landing
  fallLimit: -14, // below this y the player goes back to the start

  // Character animation
  turnSpeed: 14,
  lean: 0.22, // forward tilt at full speed, in radians
  springStiffness: 230, // squash-and-stretch bounce
  springDamping: 15,
  jumpStretch: 4.5,
  landSquash: 0.42,
  airStretch: 0.012,
  stepRate: 1.7,
  blobOpacity: 0.42,

  // Collectibles
  orbRadius: 0.3,
  collectRadius: 1.05,

  // Camera
  fov: 58,
  fovPortrait: 72, // wider view on tall phone screens
  cameraDistance: 8.5,
  cameraHeight: 1.3, // look-at point above the player's feet
  cameraSmoothing: 14, // how tightly the camera follows sideways
  cameraSmoothingY: 5, // softer vertically so jumps stay calm
  cameraMargin: 0.4, // gap kept between the camera and a platform
  orbitSpeed: 0.005, // radians per dragged pixel
  attractSpin: 0.1, // slow orbit on the start screen

  // Sound
  volume: 0.5,
  storageKey: "orb-run", // prefix for the saved mute setting
};

// Platforms: x, y, z is the centre of the TOP face; w, d are width and depth; h is thickness.
// top / body name palette colours (default grass on earth). block: true is a plain solid block.
export const LEVEL = {
  start: { x: 0, y: 0, z: 2 },
  boxes: [
    { x: 0, y: 0, z: 0, w: 14, h: 3.4, d: 14 }, // start island
    { x: 0, y: 1, z: -12, w: 5, h: 1.6, d: 5 },
    { x: 6, y: 2, z: -17, w: 4, h: 1.3, d: 4, top: "stone", body: "rock" },
    { x: 13, y: 3, z: -17, w: 4, h: 1.3, d: 4, top: "stone", body: "rock" },
    { x: 19, y: 4.2, z: -10, w: 6.5, h: 2.2, d: 6.5 },
    { x: 12, y: 3.2, z: -2, w: 5, h: 1.6, d: 5 },
    { x: -4.2, y: 1.2, z: -3.6, w: 2.2, h: 1.2, d: 2.2, top: "wood", block: true }, // crate to jump on
    { x: 3.6, y: 0.7, z: -3, w: 4.4, h: 0.7, d: 1.2, top: "stone", block: true }, // low wall
  ],
  orbs: [
    { x: 3.6, y: 1.9, z: -3 },
    { x: -4.2, y: 2.5, z: -3.6 },
    { x: 0, y: 2.1, z: -12 },
    { x: 6, y: 3.1, z: -17 },
    { x: 9.5, y: 4.6, z: -17 },
    { x: 13, y: 4.1, z: -17 },
    { x: 19, y: 5.3, z: -10 },
    { x: 12, y: 4.3, z: -2 },
  ],
  // Scenery. Trees and rocks are solid. s is size.
  props: [
    { type: "tree", x: -5.2, y: 0, z: 4.6, s: 1.25 },
    { type: "tree", x: 5.4, y: 0, z: 5.2, s: 0.95 },
    { type: "tree", x: -5.6, y: 0, z: -0.4, s: 0.85 },
    { type: "tree", x: 21, y: 4.2, z: -12, s: 1.05 },
    { type: "rock", x: 5.6, y: 0, z: 0.6, s: 0.9 },
    { type: "rock", x: -2.6, y: 0, z: 5.6, s: 0.6 },
    { type: "rock", x: 17, y: 4.2, z: -8, s: 0.7 },
  ],
};

// Picks the palette named by config.theme (or ?theme=name in the URL).
export function pickPalette() {
  const asked = new URLSearchParams(location.search).get("theme") || config.theme;
  const auto = matchMedia("(prefers-color-scheme: dark)").matches ? "dusk" : "meadow";
  return PALETTES[asked] || PALETTES[auto];
}

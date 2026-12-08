// Everything you are likely to tweak: numbers, colours and the level layout.
export const config = {
  sky: 0x9ccbf0,
  fogNear: 30,
  fogFar: 90,
  sunColor: 0xfff1d6,
  playerColor: 0xff8a3d,
  orbColor: 0xffd23f,
  maxPixelRatio: 2,

  moveSpeed: 7,
  jumpSpeed: 9,
  gravity: 24,
  playerRadius: 0.4,
  playerHeight: 1.6,
  fallLimit: -12, // below this y the player respawns

  cameraDistance: 8,
  cameraHeight: 1.2, // look-at point above the player's feet
  cameraSmoothing: 8,
  orbitSpeed: 0.005, // radians per dragged pixel
};

// Boxes: x, y, z is the centre of the top face; w, d are width and depth; h is thickness.
export const LEVEL = {
  start: { x: 0, y: 0, z: 0 },
  boxes: [
    { x: 0, y: 0, z: 0, w: 12, h: 2, d: 12, color: 0x7fc47f }, // start island
    { x: 0, y: 1, z: -11, w: 5, h: 2, d: 5, color: 0x6fb3d9 },
    { x: 6, y: 2.2, z: -17, w: 4, h: 1, d: 4, color: 0xd98cb3 },
    { x: 13, y: 3.2, z: -17, w: 4, h: 1, d: 4, color: 0xe0b04c },
    { x: 18, y: 4.4, z: -10, w: 6, h: 1, d: 6, color: 0x8f8fd9 },
    { x: 12, y: 3.4, z: -3, w: 5, h: 1, d: 5, color: 0x6fb3d9 },
    { x: -6, y: 0.9, z: -4, w: 2, h: 1.8, d: 2, color: 0xc98f5b }, // crate to jump on
    { x: 3, y: 0.7, z: 3, w: 1.4, h: 1.4, d: 6, color: 0xc98f5b }, // low wall
  ],
  orbs: [
    { x: 0, y: 3.2, z: -11 },
    { x: -6, y: 2.9, z: -4 },
    { x: 6, y: 4.2, z: -17 },
    { x: 13, y: 5.2, z: -17 },
    { x: 18, y: 6.4, z: -10 },
    { x: 12, y: 5.4, z: -3 },
  ],
};

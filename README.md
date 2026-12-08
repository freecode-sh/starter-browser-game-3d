# Browser Game 3D

A 3D browser game skeleton using three.js: run and jump around a small floating course, collect every glowing orb to win.

## Run locally

`npx wrangler dev`

three.js (pinned 0.170.0) loads from jsDelivr through the import map in `public/index.html`, so the page needs internet. To vendor it instead, download `three.module.js` and `examples/jsm/` into `public/vendor/three/` and point the two import map entries there.

## Where to change things

- Colours, speeds, gravity, camera distance, sky and fog: `public/game/config.js`
- Level layout (platforms, walls, orb positions, start point): `LEVEL` in `public/game/config.js`
- Lights and how level boxes and orbs are built: `public/game/world.js`
- Character look and movement, jumping, collisions: `public/game/player.js`
- Camera follow behaviour: `public/game/camera.js`
- Score, start, pause and win screens (text lives in `public/index.html`): `public/game/hud.js`
- Game rules (collecting, falling, win, reset): `public/main.js`
- Keyboard, mouse and touch controls: `public/engine/input.js`
- Renderer, shadows, pixel ratio, resize: `public/engine/renderer.js`
- Page look of the overlay and touch controls: `public/styles.css`

Controls: WASD or arrows to move, Space to jump, drag to look around, Esc or P to pause. On touch devices a joystick and jump button appear.
Everything is built from primitives; there are no model or texture files.

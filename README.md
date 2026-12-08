# Browser Game 3D

A stylised 3D browser game skeleton using three.js: run and jump around a floating course and collect every glowing orb. Sky, lighting, low-poly shapes, character animation, particles, sounds and menus come from reusable helpers, so a new game keeps the look.

## Run locally

`npx wrangler dev`

three.js 0.170.0 is included in `public/vendor/` (MIT, see `three.LICENSE`) and loaded through the import map in `public/index.html`, so the game runs with no network access. Only two add-ons are included; to use another, copy it from the same three.js version's `examples/jsm/` into `public/vendor/addons/`.

## Where to change things

- Colours of everything (sky, light, ground, props, character, UI accent): `PALETTES` in `public/game/config.js`. Three are included: `meadow` (light mode), `dusk` (dark mode) and `frost`. Pick one with `config.theme`, or preview with `?theme=frost`.
- Speeds, gravity, jump feel (coyote time, jump buffer), camera, fog, shadows and performance (pixel ratio cap, shadow map size): `config` in `public/game/config.js`
- Level layout (platforms, orbs, trees, rocks, start point): `LEVEL` in `public/game/config.js`
- How platforms and orbs are built and animated: `public/game/world.js`
- Trees, rocks, grass, clouds and far islands (all instanced): `public/game/props.js`
- Character look, movement, jumping, collisions, squash and stretch: `public/game/player.js`
- Camera follow and keeping the view clear of platforms: `public/game/camera.js`
- Game rules (collecting, falling, win, restart), sound and particle triggers: `public/main.js`
- Score, timer and the start, pause and win screens: `public/game/hud.js` (all words are in `public/index.html`)
- Overlay styling; design tokens and three ready-made moods are at the top: `public/styles.css`

Reusable engine helpers in `public/engine/`, rarely edited: `look.js` (sky, sun, fog, lights, `matte` / `facet` / `glow` materials, `roundedBox`, `paint`, `instances`), `renderer.js` (tone mapping, shadows, pixel ratio), `particles.js` (dust and sparkle bursts), `audio.js` (synthesised sounds, mute), `input.js` (keyboard, mouse, touch), `loop.js`.

## Good to know

- Controls: WASD or arrows to move, Space to jump (hold for higher), drag to look, Esc or P to pause, M to mute. Touch devices get a joystick and jump button.
- Everything is built from primitives: no model, texture or sound files.
- `game` is available in the browser console, for example `game.config.jumpSpeed = 14`.
- If WebGL or three.js cannot load, a plain message is shown instead of a blank page.

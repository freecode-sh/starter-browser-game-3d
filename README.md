# Browser Game 3D

A 3D game that already runs: run, jump, checkpoints, a moving lift, a finish gate. **The whole game is data in one file**, so a new game is a new `level.js`, not new engine code. No build step; three.js is included in `public/vendor/` (keep it there, never load it from a CDN).

## Make it yours

1. **`public/game/level.js`** (3 KB): words, look, goal, player, camera, HUD and the list of pieces. Replace its contents for a new game. This is normally the only file you touch, and everything it accepts is listed below.
2. `public/game/custom.js`: only when no preset fits. Add a piece type or a rule there (a working example is inside).
3. `public/theme.css`: only for a brand-new colour scheme. Copy one block and rename it.

## Leave alone

Never open or rewrite these; nothing in them is specific to one game: `public/main.js`, `public/index.html`, `public/styles.css`, `public/game/world.js`, `pieces.js`, `player.js`, `camera.js`, `hud.js`, `scenery.js`, `public/engine/*`, `public/vendor/*`, `wrangler.jsonc`, `freecode.jsonc`. The page title, title/pause/win/fail screens, HUD, touch controls and icon are all generated from `level.js`.

## level.js settings

- `title`, `tagline`, `intro`: the title screen. `text: { ... }` overrides any other wording: `play resume restart again retry pause pauseKicker win winKicker lose loseKicker timeUp checkpoint needAll best pickups deaths`.
- `look`: `meadow` (bright, rounded), `dusk` (sunset, serif, stars), `frost` (snow, crisp), `candy` (pink, chunky), `neon` (night, glowing, monospace), `canyon` (desert, slab serif). Sets sky, sun, fog, surface colours and menu style together. `lookDark` is used in dark mode; delete it to always use `look`. Preview with `?look=neon`.
- `goal`: `"finish"` (reach the gate), `"collect"` (get every pickup), `"both"`, `"survive"` (last until `timeLimit`). `timeLimit`: seconds, the timer counts down and running out is the fail screen (0 = count up).
- `hud`: any of `"pickups" "timer" "deaths" "checkpoints" "lives" "score"`, in order.
- `player`: `speed` 7, `jump` 10.5 (0 = no jumping, hides the jump button), `doubleJump` false (or a number of air jumps), `lives` 0 (0 = unlimited), `hat` `sprout|antenna|ears|crown|cap|none`, `color`, `start: [x, y, z]`.
- `camera`: `mode` `"follow"` (third person, drag or Q/E to turn), `"top"` (top-down, fixed), `"first"` (first person). Optional `distance`, `angle` (degrees above the horizon), `fov`.
- `scenery`: `clouds`, `islands` (far background, 0 = none), `grass` (tufts on `ground` platforms), `seed`.
- `emblem`: title icon, `orb|coin|gem|star|flag` (default: the pickup shape). `tune: { gravity: 28, coyoteTime: 0.12 }` overrides engine numbers.

## Pieces cheat sheet

`pieces` is a list of `{ type, at: [x, y, z], ... }`. x is right, y is up, forward is **-z**. Sizes are `[wide, tall, deep]`. The player is 1.15 tall, jumps about 2 high and 4.5 far (bounce pad: 5 high).

Stand-on pieces: `at` is the centre of the **top** face.

| type | what it is | options (default) |
| --- | --- | --- |
| `platform` | island with a coloured top | `size` [4,1.4,4], `color` "ground", `body` "earth" |
| `block` | plain solid box, crate | `size` [2,2,2], `color` "stone" |
| `moving` | sliding or lifting platform | `size` [3,0.6,3], `move` [4,0,0], `time` 2.5, `color` "wood" |
| `ramp` | walkable slope, top rises from `at` | `size` [3,1,6], `rise` 2, `dir` "z-" (`x+ x- z+ z-` = uphill side) |
| `bounce` | pad that launches the player | `size` [2.4,0.5,2.4], `power` 17 |
| `lava` | glowing kill slab | `size` [4,0.4,4], `color` "danger" |

Standing pieces: `at` is the spot they stand on, so reuse a platform's `at`.

| type | what it is | options (default) |
| --- | --- | --- |
| `wall` | solid wall | `size` [6,2.5,1], `color` "stone" |
| `pickup` | collectible, floats 1.1 above `at` | `shape` `orb|coin|gem|star`, `value` 1, `color` |
| `checkpoint` | flag; respawn point once touched | `color` |
| `finish` | chequered gate, wins the run | `turn` 90 to face along x |
| `spinner` | sweeping bar that knocks you off | `length` 6, `speed` 1.6 (negative = other way), `height` 0.55, `deadly` |
| `hazard` | spiky ball; with `move` it patrols | `scale` 1 |
| `tree` `pine` `rock` `bush` `cactus` `crystal` `lamp` | decoration (bush is not solid) | `scale` 1, `turn` |

Options for **any** piece:

- `move: [dx, dy, dz]` with `time` (seconds each way) and `phase` (seconds of head start): glides there and back. The player rides moving platforms.
- `count: 5, step: [2, 0, 0]`: repeats the piece in a row.
- `color`: a look colour (`ground earth stone wood leaf accent player danger`) or any CSS colour.
- `deadly: true` (touching costs a life), `hidden: true` (invisible, for a kill zone), `solid: false` (walk through), `turn` (degrees).

Falling below the level counts as a fall: back to the last checkpoint (or the start).

## Grid levels: `map`

For mazes, rooms and tile levels add `map` (with or without `pieces`). One character per cell, centred on `at`:

```js
map: {
  at: [0, 0, 0], cell: 2, wallHeight: 2.2, floor: "ground", wall: "stone",
  rows: [
    "#######",
    "#S.o..#",
    "#.##~.#",
    "#..C.F#",
    "#######",
  ],
  legend: { B: { type: "hazard", move: [4, 0, 0] } }, // optional: your own letters
},
```

`#` wall, `.` floor, space = hole, `S` start, `F` finish, `C` checkpoint, `o` pickup, `~` lava, `^` bounce, `T` tree, `X` hazard. A top-down maze is this plus `camera: { mode: "top" }` and `player: { jump: 0 }`.

## custom.js API

`export const pieces = { name(piece, kit) { return { mesh, ... } } }` adds a type; `piece` is its entry from `level.js`. Return:

- `mesh` (required): `kit.mesh(parts, "matte" | "facet" | "glow")`, several joined with `kit.group(a, b)`. Parts: `kit.box(w, h, d, color, [x, y, z])`, `kit.ball(r, color, at)`, `kit.cylinder(r, h, color, at)`, `kit.cone(r, h, color, at)`, or `kit.part(anyThreeGeometry, color, at)` with `kit.THREE`. Positions are relative to the piece's `at`.
- `solid`: `kit.under(w, h, d)` (stand on it) or `kit.on(w, h, d)` (bump into it). `touch`: same boxes, the trigger area.
- `onTouch(game, self)`, `onLand(game, self)` (player stands on it), `update(self, time, dt, game)` every frame, `reset(self)` on restart. `self.group` is its three.js object; `self.remove()` deletes it.

Rules: export any of `onStart(game)`, `onUpdate(game, dt)`, `onPickup(game, piece)`, `onCheckpoint(game, piece)`, `onDie(game)`, `onWin(game)`.

`game`: `player` (`position`, `velocity`, `reset([x, y, z])`, `onGround`), `time`, `score`, `collected`, `deaths`, `lives`, `pieces`, `config` (`config.player.speed` ...), `level`, `scene`, `camera`, and `die()`, `win()`, `lose("Title")`, `say("message")`, `sound("pickup" | "jump" | "bounce" | "hit" | "checkpoint" | "win" | "fall")`, `burst(position)`.

## Recipes

- **Obby**: platforms and `moving` pieces 2 to 4 apart along -z, each a little higher; `checkpoint` every few jumps; `finish` on the last; `goal: "finish"`.
- **Collect-a-thon**: scatter `pickup` (use `count` + `step`), `goal: "collect"`, `timeLimit: 60`, `hud: ["pickups", "timer"]`.
- **Maze**: `map` + top camera, as above.
- **Harder or easier**: `player.lives`, `doubleJump`, `spinner.speed`, gaps between platforms.
- **Enemy**: `{ type: "hazard", at: [...], move: [6, 0, 0], time: 2 }`.
- **New look**: change `look`. A new palette: copy a block in `theme.css`.

Check it: `npx wrangler dev`, press Play. Controls: WASD or arrows, Space, drag or Q/E, P pause, M mute; phones get a stick and a jump button.

# turkey-run-game-01-entry-1

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/prima1999/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/prima1999/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

## Turkey Run — Escape Thanksgiving Dinner

A turkey escapes becoming Thanksgiving dinner in this fast arcade runner.
Outrun the farmer through the farmyard, the barn and the kitchen, jump the
fences, hide in the hay when the farmer closes in, dash past the glowing
oven, dodge the falling carving knives, and grab corn to slow the farmer
down. Reach the forest at 1500 m to escape — get caught and dinner is served.

## How to play

- SPACE / Up / W — jump
- DOWN / S — duck and hide in the hay (the farmer loses your trail)
- SHIFT / X — dash (pushes the farmer back)
- P — pause, R — restart, M — mute
- Mouse — click the Start and Run Again buttons

## How to run it

```sh
node serve.ts
```

Then open http://localhost:8137/ in a desktop browser. No network, no build
step, no dependencies — the game is plain files under `game/`.

## How it is built

- `game/src/main.js` — game loop, states, menus and HUD
- `game/src/turkey.js` — the player turkey: running, jumping, dashing, hiding
- `game/src/farmer.js` — the farmer AI: chase, search and corner
- `game/src/world.js` — fences, hay bales, ovens, knives, corn and stages
- `game/src/render.js` — all canvas drawing: farm, turkey, farmer, hazards
- `game/src/particles.js` — feathers, dust and floating score popups
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/input.js` — keyboard and mouse input
- `game/src/config.js` — tuning constants and palettes
- `game/src/random.js` — seeded random numbers for reproducible screenshots
- `game/src/shots.js` — deterministic staged states (`?shot=start|play|end|win`)

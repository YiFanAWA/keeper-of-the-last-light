[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/YiFanAWA/keeper-of-the-last-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/YiFanAWA/keeper-of-the-last-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Keeper of the Last Light

A tiny point-and-click tale for make.fun's "Make the best point and click game" bounty.

Momo, a small cat lighthouse keeper, must light the great lamp before the last boat comes home. Click to look around: the lamp, the locked chest, the round window. Use the brass key, find the star lens, mind the matches — there are only two, and a wasted flame is a flame the lamp never gets.

## How to play

- Click a hotspot to look at it, talk to Momo, or use the selected item on it.
- Click an item in the pack (or press 1–3) to select it, then click a thing to use it there.
- Light the lamp with the lens fitted and a match in hand to win. Waste both matches on the candle and the stove, and the night falls.
- R starts over, M mutes the sound. The game runs in a desktop browser from static files, no network requests.

## Play it locally

```
node serve.ts
```

then open http://localhost:8080 in a desktop browser.

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

writes `out/dossier.json` (the game's hand-in description) from `game/` and `screenshots/`.

## Layout

- `game/index.html` — the page, 1280×720 canvas
- `game/src/config.js` — constants, palette, dialogue
- `game/src/random.js` — seeded random for ambience
- `game/src/audio.js` — synthesized WebAudio effects, no audio files
- `game/src/world.js` — game state and interaction rules
- `game/src/render.js` — all painting, canvas only, no image assets
- `game/src/input.js` — mouse and keyboard
- `game/src/shots.js` — staged screenshot states (`?shot=start|play|end`)
- `game/src/main.js` — bootstrap and game loop
- `main.ts` — copies game/ and screenshots/ to the hand-in folder and writes dossier.json
- `serve.ts` — tiny static server for local play
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

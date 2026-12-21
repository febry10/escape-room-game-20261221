# The Cartographer's Study — an escape room game

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/febry10/escape-room-game-20261221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/febry10/escape-room-game-20261221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

An original escape room game, built for the [make.fun bounty "Make the best escape room game"](https://make.fun/bounty/best-escape-room-game-20261221-1600). One room, one frame, three locks — and a cartographer who left in a hurry.

> **Bounty:** This game was created as an entry for the make.fun bounty **"Make the best escape room game"** — https://make.fun/bounty/best-escape-room-game-20261221-1600

## Play

Open `game/index.html` in desktop Chrome (serve `game/` from any static server, or just open the file — it makes no network requests). Mouse and keyboard.

You wake up locked in E. Marlowe's study. The door is shut, the clock has stopped, and the only way out is to understand the room:

1. **The stopped clock** — it reads 4:17, the moment she left. The desk drawer wants three digits.
2. **The drawer** — inside: a small brass key and a torn chart reading *"29 — 14 — 7"*.
3. **The painting** — *"The Harbour at Dusk"* is latched shut. The brass key opens it, and a wall safe hides behind.
4. **The safe** — a rotary dial. Turn to 29, then 14, then 7 — each in its own direction (right, left, right). Turn the wrong way past a number and the tumblers reset.
5. **The door** — the golden key inside the safe finally opens it.

### Controls

- **Mouse** — click objects, keys, and dials in the room
- **Keyboard** — arrow keys turn the safe dial, number keys work the keypad
- `H` — hint (offered only once the room has stalled for a while)
- `Esc` — close panels
- `R` — restart the game

## The game

- `game/index.html` — the page (canvas 1280×720, no libraries, no network)
- `game/src/config.js` — room geometry, puzzle data, text
- `game/src/state.js` — game state and progress rules
- `game/src/puzzles.js` — the three locks and how they open
- `game/src/render.js` — all art, drawn with canvas primitives
- `game/src/input.js` — mouse hit-testing, dial dragging, keyboard play
- `game/src/audio.js` — original sounds, synthesised with WebAudio
- `game/src/shots.js` — stages the four screenshot scenes through real play
- `game/src/main.js` — bootstrap and render loop
- `test/playthrough.mjs` — scripted full playthrough (`node test/playthrough.mjs`)

All art, sounds, names and story are original — drawn and synthesised for this game, nothing copied from any existing game.

## Screenshots

Real renders of the game's own code in headless Chrome: the room, the drawer keypad, the safe dial, and the escape.

![The study](screenshots/1-room.jpg)
![The drawer keypad](screenshots/2-keypad.jpg)
![The safe dial](screenshots/3-dial.jpg)
![The escape](screenshots/4-escape.jpg)

## License

MIT — see [LICENSE](LICENSE).

# The Ninth Bell

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/devilblessu6-afk/ninth-bell-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/devilblessu6-afk/ninth-bell-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Out by the ninth bell, or stay for tea. A one-room point-and-click
escape game set in a clockmaker's attic at dusk: rain on the window,
a harbour far below, and a green door with three locks — sun,
silver and brass.

## How to play

Open `game/index.html` in a desktop browser. No build step, no
network: every script and style is a file in this repository.

- **Click** anything that looks searchable: the desk, the fig, the
  vent, the painting, the books, the clock, the safe, the door.
  Close-ups open for the painting, bookshelf, clock, safe and door.
- The chain runs through the whole room: a screwdriver in the desk,
  a key buried in the fig's soil, a gear behind the vent, a clock
  that wants the time written in a hollow book, and a safe whose
  four digits are hidden in plain sight in the harbour painting —
  count the gulls, the lighthouse, the lit windows and the bells.
- **Keypad:** click the safe's keys or type digits; `C` clears.
  **Clock:** brass buttons, or arrow keys (←/→ hour, ↑/↓ minute).
- **H** asks for a hint that names the next step, **M** mutes,
  **R** restarts, **Esc** closes a close-up. Your pocket and the
  three locks are tracked along the bottom of the screen.

There is no fail state — only the bell, the rain, and a timer that
keeps your escape honest.

## Layout

- `game/index.html` — page frame
- `game/style.css` — page styling
- `game/src/room.js` — hotspots, items, clues and the room's voice
- `game/src/render.js` — all canvas drawing: room, panels, HUD
- `game/src/audio.js` — synthesized sound, no audio files
- `game/src/main.js` — puzzle logic, input, screenshot presets
- `screenshots/` — four renders of the game itself
- `main.ts` — make.fun hand-in: copies `game/` and
  `screenshots/` to the output folder and writes `dossier.json`
  with the vendored kit helper in `vendor/makefun-game.ts`

Try the hand-in locally with Node 22.18 or later:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

MIT licensed; see `LICENSE`.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>

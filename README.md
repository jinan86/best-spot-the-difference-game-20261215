# Mothlight Twins — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jinan86/best-spot-the-difference-game-20261215/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jinan86/best-spot-the-difference-game-20261215/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

Two near-identical pictures. Twelve differences hiding in each. How fast
can you find them all?

**Mothlight Twins** is a complete spot-the-difference game in three lamplit
places — a dusk harbour, a clockmaker's workshop, and a firefly moon
garden. Every scene is painted procedurally in code on a canvas: no image
files, no fonts to load, no network requests. The two pictures disagree in
twelve fair-but-sneaky places each — a lantern gone dark, a sign that now
reads SEA, an owl that closed its eyes, a mouse that slipped away.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder:
`node serve.ts`, then visit http://localhost:8080).

- **Mouse** — click a difference in either picture.
- **Keyboard** — arrow keys (or WASD) steer the gold ring, **Enter** marks,
  **Tab** swaps picture, **H** asks a moth for a hint, **R** restarts,
  **M** toggles sound, **Esc** returns to the level menu.
- Found differences get a numbered green marker on **both** pictures, and
  the counter at the top always shows how many are left.
- Wrong guesses cost 8 seconds. Hints cost points but never point at the
  exact spot. Streaks of finds climb a pentatonic scale and pay bonuses.
- Beat the clock in all three levels for a star rating and a total score;
  progress and best score are kept in `localStorage`.

## Layout

- `game/` — the playable game as static files (`index.html` + ES modules
  under `game/src/`, one job per file: scene painters, state, HUD, audio).
- `main.ts` — the make.fun hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with
  `buildDossier` from `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game itself.
- `serve.ts` — a tiny static server for local play.
- `shots.json` — the staged scenes used for the screenshots (`?shot=…`).

Entered in the make.fun competition
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

MIT licensed — see `LICENSE`.

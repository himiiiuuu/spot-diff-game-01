# Miso Stole the Night

[![Make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![Rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/himiiiuuu/spot-diff-game-01/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![Reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/himiiiuuu/spot-diff-game-01/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

**Miso Stole the Night** — a spot-the-difference hunt with a thief.
Every place is shown twice: **tonight** on the left, and **what Miso the
cat remembers** on the right. She changed seven things in each picture —
a moon that lost its bite, tea that costs more in memory, a duck that
moved into a puddle. Find them all before the lanterns burn down.
Built for the [Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
bounty on [make.fun](https://make.fun).

## How to play

Open `game/index.html` in desktop Chrome — no server, no network, every
file is static. Or serve the `game/` folder with any static HTTP server.

- **Click either picture** to mark a difference; the paw ring appears on both
- **Arrow keys / WASD** move the paw cursor, **Enter / Space** marks
- **H** — hint: Miso's paw glows where she meddled (limited, with cooldown)
- **R** restart the place, **P** pause, **M** mute
- A wrong click costs 5 seconds and a strike; four strikes and Miso keeps the night
- Faster finds build a combo; finishing with time to spare earns stars

## The five places

1. **The Lantern Tea Stall** — night market, first bell
2. **Harbour at First Light** — fishing boats, gulls awake
3. **The Rainy Bookshop** — one street, soft rain
4. **The Little Mountain Station** — last train, thin air
5. **The Rooftop Garden at Dusk** — tomatoes, laundry, one thief

Every scene is painted procedurally on canvas from the same code twice;
the right panel flips exactly the seven details listed for that level, so
the picture and the hit test can never drift apart. Sounds are synthesized
with WebAudio — there are no image, font or audio files at all.

## Code layout

- `game/index.html` — the page and canvas
- `game/style.css` — the night around the board
- `game/src/scenes.js` — the five places and their seven differences each
- `game/src/paint.js` — procedural painters for every scene
- `game/src/sound.js` — tiny synthesized chimes and thuds
- `game/src/game.js` — state, HUD, input, timer, hints, overlays
- `main.ts` — hands `game/` and `screenshots/` in with a dossier
- `vendor/makefun-game.ts` — the kit's dossier builder, unchanged

## License

MIT — see [LICENSE](LICENSE).

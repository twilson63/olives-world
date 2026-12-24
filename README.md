# Olive's World

A self-contained HTML5 canvas platformer. No build step required to play and no
dependencies. The only network calls are to the optional shared leaderboard.

Guide Olive across nine porches: **Sun**, **Lake**, **Moon**, **Fern**,
**Rose**, **Maple**, **Frost**, **Neon**, and **Star**. Collect grapes, yarn,
and catnip, grab shields and stars, dodge walkers, hoppers, and chasers, cross
sliding planks, lifts, and crumbling gaps, and bank progress at checkpoints.

A giant Jack Russell guards the way out of porches three and six, and two of
them guard the end of porch nine. Only yarn stops them: throw plenty, and grab more in
the arena when you run out.

## How to play

Open `olives-world.html` (the current single-file build, works offline
anywhere) or `index.html` in any modern browser, or serve the folder:

```sh
python3 -m http.server 8123
# then visit http://localhost:8123/
```

Or play it online, with the shared leaderboard, at
https://olives-world.tom-921.workers.dev (an earlier version is still at
https://zenbin.org/p/olives-world).

Controls:

- Left/Right arrows or A/D: move
- SPACE (twice): double jump
- X or F: throw yarn
- R: retry, M: mute sound
- Enter: start, or retry the porch after running out of lives
- On-screen buttons work on touch devices

## Files

- `olives-world.html`: current single-file build (inline CSS/JS, all scenes)
- `index.html`: multi-file source entry point (loads the parts below)
- `olive.js`: game engine (course system, physics, enemies, scoring, sound)
- `porch.js`: porch scenery rendering
- `art.js`: drawing helpers (glow, skyline)
- `touch.js`: mobile on-screen button input
- `scores.js`, `scores.css`: initials entry and high score board
- `worker/`, `wrangler.jsonc`: the Cloudflare score server (see Leaderboard)
- `mobile.css`: mobile styling
- `build.py`: regenerates `olives-world.html` from the sources above, plus the
  Cloudflare copies in `public/` and `worker/engine.js`
  (run `python3 build.py` in this folder)
- `city.js`: city-themed variant, not loaded by the game
- `original.html`, `original.js`, `game.js`: earlier "Raccoon World" prototype
- `olive-on-the-porch.html`: legacy standalone prototype, kept for reference

## Leaderboard

When a run ends, players can enter up to three initials to join the shared high
scores. There are no accounts or passwords. A Cloudflare Worker serves the game
and the scores, and one Durable Object stores the board.

The game never sends just a score. It sends the run itself, as timed key
presses, and the server replays them through the real engine. A score is saved
only if the replay reaches the same number. This stops made-up scores, but not
a program that plays the game well.

- Try it locally: `npx wrangler dev`, then open http://localhost:8787
- Run the checks while that is running: `node worker/test.cjs`
- Publish: push to `main`. GitHub Actions (`.github/workflows/deploy.yml`) runs
  the checks, then deploys. It needs two repository secrets,
  `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- Publish by hand: `npx wrangler login` once, then `npx wrangler deploy`

The game and the score server are always published together, so replays match.
The standalone `olives-world.html` keeps the leaderboard hidden unless the
`score-api` tag in `index.html` holds the full address of the published
`/api/scores`.

## Credits

Built with HTML canvas and vanilla JavaScript. Music and sound effects are
generated live with the Web Audio API.

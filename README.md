![badge](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kooboven-commits/spot-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kooboven-commits/spot-difference/reward.svg)

# Postcard Paradox

Competition: [best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Spot 41 changes across six illustrated postcard pairs, starting at a corner café and ending at a lakeside camp. Open `game/index.html` directly in a desktop browser. The game works offline without a server, installation, or build step.

## How to play

1. Choose **Timed trip** for a new countdown each round or **Untimed trip** to play at your own pace.
2. Compare the two postcards and click a changed detail on either one. A correct guess marks both panels. For keyboard play, tab to a postcard, move with the arrow keys, and select with Enter or Space. Hold Shift for smaller steps.
3. Find every difference to clear the round. If time runs out, the round ends and you can continue the trip. After six postcards, the summary shows your results and lets you replay.

A find scores 100 points, with an extra 20 per previous consecutive find up to 100 extra. Finishing a timed round adds two points per second left. A mistake resets the streak and costs 25 points, plus five seconds in timed mode. Each round has two hints. A hint circles an unfound detail for a few seconds, resets the streak, and costs 50 points. The score stays at or above zero.

## Test and package

Use Node.js 22.18 or newer. The entrypoint uses only Node built-ins and has no dependency installation step.

```sh
npm test
MAKEFUN_OUTPUT_DIR=/tmp/spot-out node main.ts
# Alternatively, choose a destination on the command line
node main.ts --output ./out
```

The tests cover scene data, hit detection, scoring, timing, hints, replay, and preview states. An explicit `--output` takes precedence over `MAKEFUN_OUTPUT_DIR`. With neither set, the packager uses an existing writable `/output` directory or falls back to `./out`.

## Prepare a make.fun submission

For `best-spot-the-difference-game-20261215-0400`, use `node main.ts` as the packaging command. Open the generated `game/index.html` offline and check the three PNGs in `screenshots/`. Keep those directories alongside `dossier.json` at the submission root. The dossier contains the title, description, play instructions, and relative entrypoint. Packaging does not sign, upload, or submit anything.

## Screenshots

The included 1280×720 PNGs are SVG replays rendered with librsvg and Cairo. They use the game's scene artwork and preview data with a reconstructed interface. Browser layout and fonts may differ.

To replace them with direct browser captures, run `bash capture-screenshots.sh` with local Chrome or Chromium. Set `BROWSER` to the executable path if needed. The script opens `game/index.html` with `#menu`, `#play`, and `#complete`. The play preview holds the clock until the first guess or hint.

## License

MIT. See [LICENSE](LICENSE).

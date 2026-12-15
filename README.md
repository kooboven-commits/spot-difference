![badge](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kooboven-commits/spot-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kooboven-commits/spot-difference/reward.svg)
# Spot the Difference

[Make.fun bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Open [game/index.html](game/index.html) in a browser. The game works offline with no server, installation, or build step.

![Corner Café opening board](screenshots/01-cafe.png)

## How to play

Find 39 differences across six hand-drawn scenes. Look for missing objects, new details, changes in color or size, things that moved, and different lettering or numbers.

- Click or tap a change in either picture. A green circle marks the find on both sides.
- Use the arrow keys to move a shared cursor. Hold Shift for smaller steps and press Enter to mark a spot.
- Open the scene selector or menu to choose a starting scene and mode. A run visits all six scenes, wrapping around after Tram Street.
- Untimed play begins with your first action. Timed play gives you 90 seconds per scene. Opening a menu or hiding the tab pauses the clock.
- Each scene has two hints. A yellow ring shows where to look. Click inside it to claim the find.
- Use the restart button to retry the current scene with its starting score. Earlier scenes stay complete.

Each find earns 100 points. A streak adds 25 points for each successive find, up to 100 bonus points per find. A miss costs 25 points and a hint costs 50. Either ends the streak. Clicking a spot you already found has no penalty.

## Test

Run `node test.js` or `npm test` from this directory. The tests use only built-in Node modules. They check the SVG pairs, all hit areas, scoring, hints, timing, retries, and complete runs from each starting scene.

## Export

Run `node main.ts --output ./dist` or set `MAKEFUN_OUTPUT_DIR` and run `node main.ts`. The command-line option takes priority. The default output directory for `npm start` is `dist/`.

The export contains `game/`, `screenshots/`, and `dossier.json`. Open `game/index.html` inside the export to play.

## Artwork and previews

`game/scenes.js` draws each scene in a 640 × 480 SVG viewBox. Its scene objects expose `render('left')`, `render('right')`, and a `differences` array with center coordinates and a hit radius.

Run `./capture-screenshots.sh` to regenerate the six fixed-size board previews from the SVG drawings and interface icons. The script uses Node and either rsvg-convert or FFmpeg with librsvg. Without a rasterizer it leaves SVG previews.

Released under the [MIT License](LICENSE).

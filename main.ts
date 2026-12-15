const { accessSync, constants, copyFileSync, mkdirSync, writeFileSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { parseArgs } = require('node:util');

function defaultOutput() {
  try {
    accessSync('/output', constants.W_OK | constants.X_OK);
    return '/output';
  } catch {
    return './out';
  }
}

const { values } = parseArgs({ options: { output: { type: 'string' } } });
if (values.output === '') throw new Error('--output requires a directory');
const output = resolve(values.output || process.env.MAKEFUN_OUTPUT_DIR || defaultOutput());
const assets = {
  game: ['index.html', 'game.js', 'logic.js', 'scenes.js'],
  screenshots: ['menu.png', 'play.png', 'complete.png'],
};

for (const [folder, names] of Object.entries(assets)) {
  mkdirSync(join(output, folder), { recursive: true });
  for (const name of names) {
    copyFileSync(join(__dirname, folder, name), join(output, folder, name));
  }
}

const dossier = {
  title: 'Postcard Paradox',
  description: 'Spot 41 differences across six illustrated postcard pairs, from a sunny café to a lakeside camp at dusk.',
  howToPlay: 'Choose a timed or untimed trip. Click a changed detail on either postcard, or use the arrow keys and Enter or Space. Each round offers two hints. Clear the round or let the timer run out to move on.',
  entrypoint: 'game/index.html',
};
writeFileSync(join(output, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
console.log('Packaged Postcard Paradox in', output);

'use strict';

// This entrypoint intentionally uses plain CommonJS and the Node standard library.
const fs = require('node:fs');
const path = require('node:path');

const args = process.argv.slice(2);
let destination = process.env.MAKEFUN_OUTPUT_DIR || 'dist';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--output') destination = args[++i];
  else if (args[i].startsWith('--output=')) destination = args[i].slice(9);
  else throw new Error('Usage: node main.ts [--output directory]');
  if (!destination || destination.startsWith('--')) throw new Error('Expected a directory after --output');
}

const output = path.resolve(destination);
const folders = ['game', 'screenshots'];
if (output === __dirname || folders.some(name => {
  const source = path.join(__dirname, name);
  return output === source || output.startsWith(source + path.sep);
})) throw new Error('Choose an output directory separate from the source files.');

fs.mkdirSync(output, {recursive: true});
for (const name of folders) {
  fs.cpSync(path.join(__dirname, name), path.join(output, name), {recursive: true, force: true});
}
const screenshots = fs.readdirSync(path.join(__dirname, 'screenshots'))
  .filter(name => /\.(png|svg)$/i.test(name))
  .sort().map(name => 'screenshots/' + name);

const dossier = {
  name: 'spot-difference',
  title: 'Spot the Difference',
  author: 'kooboven-commits',
  license: 'MIT',
  description: 'Compare six pairs of illustrated postcards and find 39 changes. Play at your own pace or beat a 90-second clock in each scene.',
  entrypoint: 'game/index.html',
  runtime: 'browser',
  offline: true,
  modes: ['untimed', 'timed'],
  scenes: [
    {name: 'Corner Café', differences: 7},
    {name: 'Picnic Park', differences: 6},
    {name: 'Sunny Shores', differences: 7},
    {name: 'Baking Day', differences: 6},
    {name: 'Twilight Camp', differences: 7},
    {name: 'Tram Street', differences: 6}
  ],
  controls: [
    'Click or tap either picture to mark a difference.',
    'Use arrow keys to move and Enter to mark. Hold Shift for smaller steps.',
    'Choose a mode and a starting scene from the menu.'
  ],
  scoring: {find: 100, streakStep: 25, maximumBonus: 100, mistake: -25, hint: -50, hintsPerScene: 2},
  screenshots
};
fs.writeFileSync(path.join(output, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
console.log('Exported ' + dossier.title + ' to ' + output);
console.log('Open ' + path.join(output, dossier.entrypoint));

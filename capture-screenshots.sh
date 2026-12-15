#!/bin/sh
# Render the six opening boards directly from the game's SVG artwork.
# These previews use a fixed canvas, independent of browser UI or display size.
# Run from the project directory with Node and either rsvg-convert or FFmpeg.
set -eu
mkdir -p screenshots
node <<'NODE'
const fs = require('node:fs');
const scenes = require('./game/scenes.js');
const html = fs.readFileSync('game/index.html', 'utf8');
const ink = '#302536';
const card = '#fffef8';
const brand = html.match(/<h1 class="brand"[^>]*>\s*<svg[^>]*>([\s\S]+?)<\/svg>/)[1];
const text = (x,y,value,size,weight=900,color=ink) =>
  `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="middle" fill="${color}" letter-spacing="${-size*.03}">${value}</text>`;
const icon = (name,x,y,size) => {
  const source = html.split('<symbol id="' + name + '"')[1].split('</symbol>')[0];
  const [w,h] = source.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
  return `<g transform="translate(${x} ${y}) scale(${size/w} ${size/h})" color="${ink}">${source.slice(source.indexOf('>')+1)}</g>`;
};
const cardBox = (x,y,width,height,radius,fill=card,shadow=3) =>
  `<rect x="${x}" y="${y+shadow}" width="${width}" height="${height}" rx="${radius}" fill="${ink}" stroke="${ink}" stroke-width="2.6"/>
   <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" stroke="${ink}" stroke-width="2.6"/>`;
const panel = (scene,side,x) => {
  const art = scene.render(side).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  return cardBox(x,206,660,500,22,card,5) +
    `<g transform="translate(${x+10} 216)" stroke-linejoin="round" stroke-linecap="round">
      <g clip-path="url(#picture)">${art}</g>
      <rect width="640" height="480" rx="12" fill="none" stroke="${ink}" stroke-width="2"/>
    </g>`;
};
scenes.forEach((scene,i)=>{
  const n = scene.differences.length;
  const dx = scene.name.length * 12 + 24;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="852" viewBox="0 0 1440 852">
    <defs>
      <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="11" cy="11" r="1.12" fill="#e8d9bc"/>
      </pattern>
      <clipPath id="picture"><rect width="640" height="480" rx="12"/></clipPath>
    </defs>
    <rect width="1440" height="852" fill="#fff9eb"/><rect width="1440" height="852" fill="url(#dots)"/>
    <g transform="translate(49 23) scale(.74)">${brand}</g>
    ${icon('star',975,32,33)}${text(1026,57,0,24)}
    <path d="M1055 32v32" stroke="#d7c7a9" stroke-width="2"/>
    ${icon('watch',1077,32,33)}${text(1158,57,'00:00',24)}
    ${['soundOn','restartIcon','hamburger'].map((id,j)=>cardBox(1236+j*56,25,43,43,14)+icon(id,1246+j*56,35,23)).join('')}
    <path d="M49 96H1391" stroke="#d8c9ac" stroke-width="2" stroke-dasharray="7 6"/>
    ${cardBox(49,127,173,46,15)}${icon('gridIcon',64,139,21)}
    ${text(141,156,'Scene '+(i+1)+' / 6',17)}${icon('chevron',193,142,16)}
    ${icon('rays',720-dx-31,131,33)}
    ${text(720,166,scene.name,44)}
    <g transform="translate(1440 0) scale(-1 1)">${icon('rays',720-dx-31,131,33)}</g>
    ${cardBox(1256,126,135,48,15,'#ffce4f')}${icon('bulb',1268,136,28)}${text(1326,157,'Hint',19)}
    <circle cx="1366" cy="150" r="12.5" fill="${ink}"/>${text(1366,155,2,15,900,card)}
    ${panel(scene,'left',49)}${panel(scene,'right',731)}
    ${text(720-n*18-9,770,'0 / '+n+' found',21)}
    ${scene.differences.map((d,k)=>`<circle cx="${799-n*18+36*k}" cy="763" r="12.5" fill="${card}" stroke="#928174" stroke-dasharray="5 4" stroke-width="2.4"/>`).join('')}
    ${icon('pointerIcon',549,788,20)}${text(735,804,'Click either picture to mark a difference',15,600,'#73636a')}
  </svg>`;
  fs.writeFileSync('screenshots/0'+(i+1)+'-'+scene.id+'.svg',svg);
});
NODE

for name in 01-cafe 02-park 03-beach 04-kitchen 05-camp 06-city; do
  image="screenshots/$name.svg"
  target="${image%.svg}.png"
  if command -v rsvg-convert >/dev/null 2>&1; then
    rsvg-convert -o "$target" "$image"
  elif command -v ffmpeg >/dev/null 2>&1; then
    ffmpeg -loglevel error -y -i "$image" -frames:v 1 "$target"
  else
    echo "Kept SVG previews. Install rsvg-convert or FFmpeg with librsvg for PNGs."
    break
  fi
  # Drop only the intermediate file for this successful render.
  node -e "require('node:fs').unlinkSync(process.argv[1])" "$image"
  printf '%s\n' "$target"
done

/*
 * Six postcards. All positions, including the hit areas, use the same 640 x 480
 * coordinate system. Nothing here needs a document or a graphics library.
 */
(function (root, makeScenes) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = makeScenes();
  else root.SpotScenes = makeScenes();
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const ink = '#392838', white = '#fff8df', yellow = '#ffcb50';
  const coral = '#f7654c', mint = '#63c6af', pine = '#25635c';
  const blue = '#5a9fcb', bark = '#985743', blush = '#ff9583';
  const none = 'none';
  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
  const paint = (fill, stroke, w) => 'fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '"';
  const path = (d, fill, stroke = ink, w = 3) =>
    `<path d="${d}" ${paint(fill, stroke, w)}/>`;
  const line = (d, stroke = ink, w = 3) => path(d, none, stroke, w);
  const wash = (d, fill) => path(d, fill, none, 0);
  const box = (x, y, w, h, r, fill, stroke = ink, sw = 3) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${paint(fill, stroke, sw)}/>`;
  const oval = (x, y, rx, ry, fill, stroke = ink, sw = 3) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${paint(fill, stroke, sw)}/>`;
  const dot = (x, y, r, fill, stroke = none, sw = 2) => oval(x, y, r, r, fill, stroke, sw);
  const group = (x, y, content, angle = 0, scale = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${content}</g>`;
  const label = (x, y, text, size, fill = ink, weight = 900, family = 'sans-serif') =>
    `<text x="${x}" y="${y}" fill="${fill}" text-anchor="middle" font-size="${size}" font-weight="${weight}" font-family="${family}">${text}</text>`;
  const shade = (x, y, w, h, color = '#cf805e') => oval(x, y, w, h, color, none);
  const shine = (x, y, s = 1, fill = white) => group(x, y,
    wash('M0 -15 Q2 -2 11 0 Q2 2 0 15 Q-2 2 -11 0 Q-2 -2 0 -15', fill), 0, s);
  const heart = (x, y, fill, s = 1) => group(x, y,
    path('M0 11 C-23 -2 -10 -18 0 -7 C10 -18 23 -2 0 11Z', fill, ink, 2.1), 0, s);
  const cloud = (x, y, s) => group(x, y,
    wash('M-65 6 Q-63 -5 -44 -6 Q-41 -27 -18 -20 C-6 -56 42 -38 40 -11 Q61 -16 66 6Z', white) +
    line('M-46 15h41m14 0h12', white, 4), 0, s);
  const bird = (x, y, s = 1) => group(x, y, line('M-12 -4 Q-4 -5 0 3 Q4 -5 12 -4', ink, 3), -7, s);

  // Leaves are drawn around the stem, with their tips pointing up.
  function leaf(x, y, angle, s, color) {
    return group(x, y, path('M0 0 C-11 -8 -14 -26 1 -36 C14 -25 12 -8 0 0Z', color, ink, 2.2) +
      line('M0 -2 L1 -21', ink, 1.7), angle, s);
  }

  function flower(x, y, s = 1, color = white, center = yellow) {
    return group(x, y, repeat(6, i => group(0, 0,
      oval(0, -8, 4.8, 7.4, color, ink, 1.5), i * 60)) +
      dot(0, 0, 5.7, center, ink, 1.7), -12, s);
  }

  function planter(x, y, s, color = coral, bloom = false) {
    return group(x, y,
      repeat(9, i => leaf((i - 4) * 3, -39, (i - 4) * 16, [1.2, 1.75, 1.44, 2, 2.4, 1.5, 1.95, 1.55, 1.22][i],
        ['#4e9970', '#8bbe55', '#73ae5d'][i % 3])) +
      (bloom ? flower(-18, -89, .8) + flower(14, -80, .97, blush) + flower(32, -62, .65) : '') +
      path('M-31 -41 L-23 -3 Q0 4 23 -3 L31 -41Z', color) +
      wash('M9 -39 L25 -39 L20 -5 L3 -2Z', '#00000028') +
      box(-35, -50, 70, 13, 5, color) + line('M-24 -44h23M-19 -29l2 10', white, 3), 0, s);
  }

  function cup(x, y, s, color) {
    return group(x, y, oval(0, 6, 34, 7, white, ink, 2.6) +
      path('M16 -18 C43 -28 37 3 17 -2L14 -8C28 -7 30 -17 17 -12Z', color, ink, 2.6) +
      path('M-23 -21 Q-22 6 -4 6H5 Q21 5 22 -21Z', color) +
      oval(-.5, -21, 22.5, 6, white, ink, 2.6) + oval(-1, -20, 17, 3.3, '#85432e', none) +
      line('M-16 -12q1 5 5 8', white, 3), 0, s);
  }

  function croissant(x, y, s) {
    return group(x, y, path('M-30 3 Q-35 -20 -14 -18 Q-6 -27 7 -22 Q21 -24 24 -11 Q37 -7 29 6 L18 -1 Q1 6 -18 -1Z', '#e79138', ink, 2.5) +
      path('M-22 -14 Q-8 -29 0 -15 L6 0 Q-6 6 -15 -2Z', '#ffbd42', ink, 2.2) +
      path('M-5 -19 Q2 -27 16 -19 L13 -1 Q7 4 0 0Z', '#ffd468', ink, 2.2) +
      line('M-15 -14l4 5M3 -17l5 -1M20 -12l3 3', white, 2.5), -6, s);
  }

  function cat(x, y, s, stripes = true) {
    return group(x, y,
      path('M-25 0 Q-30 -28 2 -37 C31 -49 53 -24 52 -4 Q51 14 34 16 H-26Z', '#f29a41') +
      wash('M2 -35 Q2 -19 10 -18L12 -36M18 -36 Q17 -22 23 -21L27 -34M36 -29 Q29 -17 35 -15L43 -23', '#bd582a') +
      path('M44 -10 C65 -2 53 24 24 21 L3 20 C-9 20 -8 7 4 6 Q39 11 44 -10Z', '#ffb146') +
      line('M27 10l1 8M38 6l5 9', '#b45932', 5) +
      oval(-14, 12, 17, 8, white, ink, 2.4) +
      path('M-49 -17 L-49 -40 Q-48 -46 -42 -41 L-30 -33 Q-22 -35 -15 -32 L-4 -43 Q1 -46 2 -39 L4 -20 C17 11 -29 22 -48 6 Q-58 -2 -49 -17Z', '#ffb249') +
      wash('M-46 -36L-45 -23L-36 -29Z M-1 -37L-10 -28L0 -24Z', '#fa8065') +
      wash('M-45 2 Q-40 -16 -27 -7 Q-17 -17 -5 -1 Q-17 17 -38 8Z', white) +
      (stripes ? wash('M-34 -31Q-30 -11 -26 -31M-23 -31Q-19 -12 -15 -30', '#aa4426') : '') +
      line('M-43 -11q5 6 10 0M-20 -11q5 5 10 -1M-32 -3q3 5 6 0q3 4 6 -1', ink, 2.4) +
      dot(-26, -5, 2.5, ink) + line('M-46 -5l-13 -3M-46 -1l-12 3M-7 -6l13 -5M-6 -2l12 1', ink, 1.7), 0, s);
  }

  function change(id, description, kind, x, y, r) {
    return Object.freeze({id, description, kind, x, y, r});
  }

  function postcard(id, name, differences, draw) {
    function render(side = 'left') {
      const right = side === 'right' || side === true || side === 1;
      return '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480" ' +
        'stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="' + name +
        (right ? ', second picture' : ', first picture') + '">' + draw(right) + '</svg>';
    }
    return Object.freeze({id, name, differences: Object.freeze(differences), render});
  }

  // 1. Corner Café
  function shopLettering() {
    // Single-stroke brush script painted onto the front window.
    const script = 'M-49 -15 C-37 -26 -44 -43 -59 -37 C-87 -28 -99 31 -72 29 Q-56 28 -43 7 ' +
      'M-19 -3 C-37 -21 -55 26 -39 26 Q-28 26 -16 -3 Q-27 36 -9 22 L5 7 ' +
      'M-3 44 C1 28 10 -45 24 -42 Q39 -38 16 -14 L4 -3 M-1 1 L29 -4 ' +
      'M29 14 C67 -2 42 -21 30 -1 C16 33 46 31 63 8 M40 -21 L54 -33';
    return group(195, 190, line(script, '#215553', 11) + line(script, white, 8) +
      line('M-71 44Q-15 34 46 38', white, 4.1), -5, 1.13);
  }

  function awning() {
    return path('M-10 6H337L378 82H-10Z', coral) +
      repeat(8, i => {
        const a = -12 + i * 44, b = -18 + i * 49;
        const tint = i % 2 ? white : '#f3654d';
        return path(`M${a} 5h44L${b + 49} 78H${b}Z`, tint, ink, 2.4) +
          wash(`M${a + 1} 7h41l3 9h-44Z`, i % 2 ? '#ffdda4' : '#d8483c') +
          path(`M${b} 78h49v9q-1 22 -24.5 22T${b} 87Z`, i % 2 ? '#ffe9b8' : '#e94d3e', ink, 2.8) +
          line(`M${b + 7} 86q1 9 7 12`, i % 2 ? white : '#ff9881', 3);
      }) + box(-10, -7, 355, 18, 7, '#f48654') +
      line('M-6 76H371', ink, 3.3);
  }

  function menuBoard(right) {
    return group(358, 355,
      path('M13 -68H33L71 83H53Z', '#a36342') +
      line('M27 45L57 45', ink, 5) +
      path('M-49 -74H43L51 87H36L35 72H-39L-41 87H-56Z', '#dc8547', ink, 3.7) +
      path('M-39 -61H33L37 60H-45Z', '#30494d') +
      line('M-50 76l1 -25M42 4l-1 -29M-34 -68H6', '#ffbd67', 3) +
      dot(-39, -68, 2.6, ink) + dot(33, -68, 2.6, ink) +
      label(-3, -34, 'MENU', 19, white) + line('M-29 -27q22 -3 52 0', yellow, 2) +
      line('M-23 -3 h35q-1 20 -17 20t-18 -20 M11 0 C28 -8 23 12 8 10 M-24 20h41 M-14 -9q-5 -3 -1 -9M-3 -10q-5 -3 -1 -9M7 -10q-4 -3 0 -8', white, 2.4) +
      line('M-32 39h12m31 0h14', white, 2) +
      (right ? '' : heart(-4, 40, '#ff9380', 1)), 2);
  }

  function cafe(right) {
    let art = box(-5, -5, 650, 490, 0, '#ffc287', none);
    // Sunlit brick and the shade under the canopy.
    art += repeat(12, j => {
      const y = 13 + j * 33;
      return line(`M0 ${y}h640`, '#e79a69', 2) + repeat(9, i => {
        const x = 79 * i - (j % 2) * 41;
        return line(`M${x} ${y}v32`, '#e79a69', 2) +
          ((i * 7 + j * 3) % 5 ? '' : box(x + 4, y + 4, 70, 25, 5, '#f3a273', none));
      });
    });
    art += wash('M0 14L344 10L388 101L372 134H0Z', '#bf6a51');
    art += box(14, 47, 342, 266, 8, '#b56642', ink, 4) +
      box(25, 64, 319, 228, 3, '#326568', ink, 3.5) +
      wash('M28 264V104H322L167 259Z', '#417e7b') +
      wash('M28 205L131 102H157L28 232Z M176 284L342 117V149L207 284Z M229 284L342 174V186L241 284Z', '#549588');
    // Interior, pendant light and glass glints.
    art += box(259, 247, 82, 8, 2, '#ac684a') +
      repeat(3, i => box(268 + 23 * i, 226 + i * 3, 16, 20 - 3 * i, 3, ['#f1b776', '#f7e8be', '#e88862'][i], ink, 2.3) +
        box(267 + 23 * i, 222 + i * 3, 18, 5, 2, bark, ink, 2)) +
      line('M66 77v58', ink, 4) + dot(66, 158, 11, white, ink, 3) +
      box(59, 127, 14, 10, 4, '#ad6749') +
      path('M39 154Q44 133 66 133T93 154Z', right ? '#f68497' : yellow) +
      line('M47 149q3 -7 12 -9', white, 3) +
      line('M46 166l-5 6m25 4v7m20 -17l5 6', '#ffda79', 3.5) +
      shopLettering() + shine(92, 220, .65) + shine(314, 146, .48, yellow) +
      (right ? '' : shine(293, 165, 1.45, yellow)) +
      line('M24 261H344M331 110V259', ink, 4) +
      box(6, 286, 359, 20, 4, '#ee9f58', ink, 3.5) +
      line('M14 292H347', '#ffcf80', 4) + awning();
    // Recessed green door, enamel address plaque, glass and brass.
    art += box(378, 58, 206, 342, 5, '#ae6449', ink, 4) +
      box(388, 67, 186, 330, 4, '#275451', ink, 3.5) +
      box(396, 76, 170, 317, 2, '#4eb599', ink, 3.6) +
      box(412, 95, 138, 176, 4, '#26716a', ink, 3.4) +
      box(420, 103, 122, 160, 1, '#71bcba') +
      wash('M422 175L489 105H516L422 206Z M422 219L529 105H540V127L422 251Z M462 261L540 179V190L473 261Z', '#aae1cf') +
      line('M405 85H557V256 M406 293V376H554', '#8ee0b0', 3.5) +
      box(414, 308, 134, 59, 3, '#328873') +
      box(424, 317, 114, 41, 3, '#56b79a', ink, 2.5) +
      line('M431 352h100v-27', '#92dfae', 3) +
      line('M446 173l36 -40l34 40', ink, 2.6) + dot(482, 133, 4.5, yellow, ink) +
      group(481, 191, box(-48, -20, 96, 40, 5, '#dc5043') +
        box(-43, -15, 86, 30, 3, none, '#ffb580', 1.8) + label(0, 8, 'OPEN', 22, white), -7) +
      box(535, 274, 18, 31, 8, '#bd753b') + dot(544, 284, 10.5, yellow, ink, 3) +
      dot(541, 280, 3, white) +
      box(453, 11, 58, 35, 10, '#204f50', ink, 3) +
      label(482, 36, right ? '42' : '24', 22, white);
    // The ivy climbs around the doorway.
    art += line('M640 136Q607 112 612 27Q598 61 555 57M635 5Q553 8 542 -6', pine, 5);
    for (const [x, y, a, s] of [[615,33,-75,1.16],[593,6,-118,1],[606,48,-110,.89],[615,70,-65,1.2],
      [622,96,-65,1],[623,115,-122,1],[599,50,-43,1.05],[578,54,-128,.93],[554,51,-80,1],[638,56,163,1.3],[631,98,159,1.2],[570,2,-103,1]]) {
      art += leaf(x, y, a, s, a % 2 ? '#9ac84f' : '#60a258');
    }
    // Slabs of paving and cast shadows.
    art += box(-5, 382, 650, 102, 0, '#f5bb88', none) +
      line('M0 382H640', ink, 4) +
      line('M0 415H640M0 463H640M63 382L5 415M220 382L194 415M374 382L389 415M548 382L604 415M120 415L65 463M304 415L301 463M475 415L525 463M231 464L221 483M412 464L429 483', '#d68268', 2.2) +
      path('M381 383H578L594 399H373Z', '#bf7751') +
      path('M434 398H568L596 436H414Z', '#c35f4d') +
      line('M440 404h124M429 428h151', '#ffb669', 3) +
      shade(143, 445, 142, 17) + shade(359, 442, 81, 12) + shade(595, 422, 51, 9);
    // Window box and flowers.
    art += repeat(14, i => leaf(i * 14, 292, (i * 47 % 107) - 54, 1 + (i % 3) * .17,
      ['#76af51', '#5e9d52', '#a3c952'][i % 3])) +
      flower(8, 263, 1.1, '#ffa485') + flower(38, 246, .99) + flower(64, 268, .96, '#ff795f') +
      flower(101, 252, right ? .59 : 1.42) + flower(137, 266, .96, '#ff9172') + flower(163, 257, .7) +
      path('M-7 288H182L172 330H-7Z', '#b35f41') +
      box(-7, 281, 197, 14, 4, '#db8148') +
      line('M7 288h97m14 0h18', '#ffbe6c', 3);
    // Wrought chair behind the little marble table.
    art += line('M30 440L45 393L25 336C13 290 107 288 105 332L88 394L116 444M40 343Q62 318 92 341M48 351L81 382M84 349L55 382', ink, 12) +
      line('M30 440L45 393L25 336C13 290 107 288 105 332L88 394L116 444M40 343Q62 318 92 341M48 351L81 382M84 349L55 382', '#e9894b', 6) +
      box(31, 383, 103, 18, 8, '#cb6442') + line('M42 389H122', '#ffbf68', 3.6) +
      line('M202 355V426Q195 445 159 448M201 425Q209 446 247 449', ink, 14) +
      line('M200 361V427M192 436L167 445M211 437L239 445', '#856056', 4.5) +
      path('M103 347H299V357C288 383 117 383 103 356Z', '#d76648', ink, 3.5) +
      oval(201, 345, 98, 22, '#fff0c1', ink, 3.6) +
      oval(243, 345, 38, 10, white, ink, 2.3) + croissant(244, 342, .94) +
      cup(right ? 184 : 150, 340, .89, '#78d9c9');
    art += menuBoard(right) + planter(609, 417, 1.22, '#ed8251') +
      shade(496, 419, 68, 10, '#984d42') + cat(492, 401, 1.11, !right);
    return art;
  }

  const cafeCard = postcard('cafe', 'Corner Café', [
    change('lamp', 'The pendant lamp changes color.', 'color', 66, 145, 30),
    change('sparkle', 'A golden sparkle disappears from the window.', 'missing', 293, 165, 23),
    change('address', 'The street number changes.', 'text', 482, 29, 28),
    change('daisy', 'A white daisy shrinks.', 'size', 101, 252, 24),
    change('coffee', 'The coffee slides across the table.', 'moved', 167, 331, 52),
    change('heart', 'The chalkboard loses its heart.', 'missing', 353, 395, 21),
    change('tabby', 'The cat loses its forehead stripes.', 'missing', 465, 372, 18)
  ], cafe);

  // 2. In the park, the ducks are off to inspect a picnic.
  function puff(x, y, size, color, shadow) {
    return group(x, y,
      path('M-49 11 C-68 -5 -52 -29 -37 -27 C-39 -43 -21 -52 -10 -44 C5 -67 31 -51 31 -35 C57 -34 59 -13 50 -5 C71 15 46 39 29 31 C19 49 -10 48 -17 35 C-39 47 -62 26 -49 11Z', color) +
      wash('M-49 8 Q-38 15 -23 9 Q-16 22 1 19 Q15 28 27 14 Q48 18 52 2 C61 16 45 35 28 29 Q9 52 -17 32 Q-44 44 -49 19Z', shadow) +
      line('M-35 -14q1 -9 11 -10m8 22q4 -7 12 -5m9 -27q6 -5 12 0m9 22q8 -8 13 -2', white, 2.8), 0, size);
  }

  function cherryTree(x, y, s) {
    return group(x, y,
      path('M-31 7Q-5 -12 -10 -99L-59 -151L-39 -155L-2 -127L5 -193L20 -190L14 -111L56 -154L66 -145L12 -77Q6 -13 36 7Z', '#9c5a45', ink, 4) +
      line('M-16 -6Q1 -25 -4 -93M-1 -109L-35 -141M3 -60L4 -83L39 -124', '#d88a50', 5) +
      puff(-50, -164, 1.16, '#ff9aa1', '#e57286') +
      puff(57, -166, 1.17, '#ffb4ad', '#e67881') +
      puff(-1, -211, 1.45, '#ffbeb7', '#ee8294') +
      puff(-84, -107, .74, '#ffa9ad', '#e47d88') +
      flower(-57, -154, .68, '#ffe2cc') + flower(53, -177, .76, white) +
      flower(-17, -229, .72, '#ffe1d8') + flower(82, -150, .47, '#fff0d5'), 0, s);
  }

  function duck(x, y, s, color = white) {
    return group(x, y,
      line('M-50 15h35M16 16h28M-31 23h37', '#daf8de', 3) +
      path('M-38 -6Q-19 2 -10 -8C-17 -27 0 -42 17 -33Q31 -25 23 -8 Q37 4 23 14H-20Q-31 12 -38 -6Z', color) +
      path('M21 -22L38 -17Q36 -10 21 -13Z', '#fb913e', ink, 2.5) +
      dot(12, -23, 3.3, ink) + dot(13, -24, .9, white) +
      path('M-24 0Q-15 1 -7 -4 Q6 -10 10 4 Q-7 15 -24 0Z', '#f6c96f', ink, 2.5), 0, s);
  }

  function basket(x, y, s) {
    return group(x, y,
      line('M-40 -29Q-30 -117 21 -100Q44 -90 43 -36', ink, 12) +
      line('M-40 -29Q-30 -117 21 -100Q44 -90 43 -36', '#e99343', 6) +
      group(-23, -72, box(-14, -35, 28, 98, 14, '#eca245') +
        line('M-12 -16l17 -9M-11 0l18 -10M-9 14l17 -9', white, 4), -28) +
      dot(3, -55, 17, '#e85043', ink, 3) + leaf(1, -69, 48, .5, '#95c653') +
      dot(31, -50, 15, '#ffae33', ink, 3) +
      path('M-58 -47H58L45 0H-45Z', '#e8a255') +
      line('M-49 -29H50M-46 -16H46M-37 -38L-30 -1M-18 -39L-15 -1M0 -38V-2M18 -39L16 -2M36 -38L31 -2', '#a45a34', 2.5) +
      box(-61, -52, 122, 12, 5, '#ffbb57') +
      path('M-26 -50Q-19 -60 -3 -57L26 -53L15 -23L-11 -27Z', white, ink, 2.5) +
      line('M-16 -46L18 -40M-6 -55L-1 -29M8 -54L9 -32', '#e36753', 4), 0, s);
  }

  function park(right) {
    let art = box(0, 0, 640, 480, 0, '#91dce7', none);
    art += dot(412, 74, 43, '#ffdc70') + cloud(169, 69, .99) + cloud(480, 113, .74) +
      bird(326, 106) + bird(365, 78, .69);
    // The diamond kite's thread goes behind the distant trees.
    art += line('M250 68Q285 142 158 215', '#7c635a', 2) +
      group(251, 60, path('M0 -37L32 -5L0 41L-32 -5Z', yellow) +
        path('M0 -37L32 -5H0L-32 -5L0 41Z', right ? '#9269b8' : coral, ink, 2.4) +
        line('M0 41q-9 20 7 32t-6 27', ink, 2.2) +
        path('M-12 50L10 62V48L-11 61Z', coral, ink, 2.2) +
        path('M-4 73L17 83V69L-2 85Z', yellow, ink, 2.2), 15);
    art += wash('M0 166Q84 110 197 160Q302 101 400 169Q530 119 640 154V235H0Z', '#75bf92') +
      wash('M106 216Q213 144 295 189Q350 151 433 196Q527 162 640 177V264H0Z', '#539f79') +
      repeat(17, i => dot(i * 43, 209 - (i * 17 % 23), 33 + (i % 3) * 6, ['#89bf58', '#71b058', '#a9d065'][i % 3])) +
      path('M-5 209Q164 192 319 215Q411 204 656 214V483H-5Z', '#b9d966', '#43643b', 2.5) +
      wash('M0 269Q255 198 640 248V338Q501 278 0 326Z', '#8fc65a') +
      path('M98 230Q238 219 379 233Q562 241 647 232V355Q439 335 289 326T98 230Z', '#62c2c4', '#377773', 3) +
      wash('M178 248Q310 234 509 254L644 244V272Q453 253 239 274Z', '#48a7b0') +
      repeat(14, i => line(`M${183 + (i * 89) % 433} ${254 + (i * 17) % 64}h${12 + i % 4 * 7}`, '#b9ebcf', 3));
    // Footbridge.
    art += path('M155 242Q267 140 405 239L397 259Q271 179 165 259Z', '#b95d40') +
      line('M159 242Q270 149 401 241', '#ffbe6f', 5);
    for (let i = 0; i < 7; i++) {
      const x = 161 + i * 40, y = 240 - 49 * Math.sin(Math.PI * i / 6);
      art += box(x - 4, y - 41, 9, 43, 2, '#de7050', ink, 2.3) + dot(x, y - 42, 6.4, yellow, ink);
    }
    art += line('M158 201Q270 104 405 200', ink, 10) + line('M158 201Q270 104 405 200', '#f78554', 5);
    art += shade(64, 292, 96, 16, '#79ae50') + cherryTree(56, 287, 1.16) +
      wash('M641 222Q523 227 531 250Q502 285 641 279Z', '#98c85b') + shade(603, 265, 59, 10, '#64a951') + cherryTree(598, 255, .93);
    // A sign and a pair of ducks.
    art += box(104, 208, 13, 103, 3, '#aa6645') +
      path('M64 216H142L165 238L141 260H64Z', '#ffe3a0') +
      label(109, 246, right ? '5 km' : '3 km', 21) +
      duck(368, 278, 1.03) + (right ? '' : duck(285, 293, .66, yellow)) +
      oval(505, 304, 36, 9, '#5aaf62', pine, 2.5) +
      line('M504 304l19 -8', pine, 2) + flower(490, 296, right ? 1.34 : .76, '#ff92a4');
    art += path('M-8 315Q185 275 362 337Q542 372 650 313V489H-8Z', '#a9d75a', '#45714b', 3) +
      repeat(24, i => group(15 + i * 27, 349 + (i * 29 % 121), line('M-6 -7L0 0L3 -11M9 -3l5 -7', '#70a549', 3.1), i % 2 ? 15 : -9)) +
      shade(306, 438, 232, 29, '#83b84e');
    // Checked blanket drawn in perspective.
    const point = (u, v) => (139 - 68 * v + (278 + 190 * v) * u) + ' ' + (333 + 114 * v);
    art += path('M139 333H417L539 447H71Z', '#fff1cd');
    for (let i = 0; i < 11; i += 2) {
      const a = i / 11, b = (i + 1) / 11;
      art += wash(`M${point(a, 0)}L${point(b, 0)}L${point(b, 1)}L${point(a, 1)}Z`, '#f78d83');
    }
    art += '<g opacity=".58">' + repeat(3, i => {
      const a = (i * 2 + 1) / 7, b = a + 1 / 7;
      return wash(`M${point(0, a)}L${point(1, a)}L${point(1, b)}L${point(0, b)}Z`, '#e95555');
    }) + '</g>' + line('M139 333H417L539 447H71Z');
    art += basket(201, 393, 1.08) + oval(331, 403, 56, 17, white) +
      path('M287 403V389L330 363L372 390V405Z', '#e9873e') +
      line('M288 397Q323 389 370 399', pine, 6) + path('M285 389L327 362L373 390Z', '#ffe7a1') +
      group(right ? 447 : 413, 409, dot(0, 0, 17, '#fa534b', ink, 3) + leaf(0, -14, 47, .56, pine) +
        line('M-10 -7q-4 2 -3 7', white, 3)) +
      flower(32, 371, 1.07) + flower(66, 358, .73, blush) + flower(45, 436, 1.31, '#ffad60') +
      flower(587, 398, 1.25) + flower(621, 373, .97, '#ff8691') + flower(570, 453, 1, '#ffa889') +
      (right ? '' : group(546, 363, oval(-9, -4, 9, 15, '#a584df', ink, 2.5) +
        oval(9, -4, 9, 15, '#a584df', ink, 2.5) + line('M0 -6v13m0 -12l-5 -11m5 11l6 -11', ink, 2.6), -20));
    return art;
  }

  const parkCard = postcard('park', 'Picnic Park', [
    change('kite', 'The kite changes color.', 'color', 251, 60, 37),
    change('sign', 'The distance on the sign changes.', 'text', 95, 238, 25),
    change('duck', 'A duckling swims away.', 'missing', 285, 290, 37),
    change('lily', 'The water lily grows.', 'size', 490, 296, 25),
    change('apple', 'The apple moves on the blanket.', 'moved', 430, 404, 41),
    change('butterfly', 'The butterfly flies away.', 'missing', 546, 360, 23)
  ], park);

  // 3. Low tide
  function starfish(x, y, angle, s, color) {
    return group(x, y, path('M0 -26 Q5 -25 7 -7 Q30 -6 25 -1 L11 8 Q20 31 11 24L0 14Q-22 33 -16 18 L-11 7Q-39 -8 -18 -7L-6 -8Q-5 -26 0 -26Z', color, ink, 2.7) +
      dot(-3, 2, 2.2, white) + dot(3, -4, 1.7, white) + dot(4, 6, 1.5, white), angle, s);
  }

  function lighthouse(x, y) {
    return group(x, y, path('M-31 5L-19 -121H19L31 5Z', white) +
      wash('M-20 -94H20L23 -70H-23ZM-26 -45H26L28 -21H-28Z', '#ea574c') +
      box(-13, -116, 26, 18, 4, '#4f7f88') +
      box(-7, -21, 15, 26, 6, '#5e4450') + box(-22, -149, 44, 30, 2, '#ffca4c') +
      line('M-9 -146v23M9 -146v23M0 -161v-21', ink, 3) +
      path('M-29 -149L0 -172L29 -149Z', coral) +
      box(-30, -123, 60, 9, 3, '#ea5348') + dot(0, -182, 4, yellow, ink));
  }

  function beach(right) {
    let art = box(0, 0, 640, 480, 0, '#83dbee', none);
    art += dot(464, 69, right ? 24 : 42, '#ffdc63') + cloud(89, 87, 1.35) +
      cloud(402, 109, .92) + cloud(616, 49, .83) + bird(317, 57, 1.1) +
      (right ? '' : bird(357, 81, .84)) + bird(289, 95, .72);
    art += wash('M0 207Q78 168 170 207Q231 188 306 211Q384 185 484 209Q568 155 640 180V264H0Z', '#5fb2b1') +
      box(-4, 211, 650, 163, 0, '#32afbf', none) +
      line('M0 211H640', '#337677', 2.8) + lighthouse(555, 223) +
      label(555, 173, right ? '9' : '6', 22) +
      path('M454 228L466 212L492 209L507 192L530 201L559 195L598 201L616 189L647 207V239Z', '#83616a') +
      path('M480 213L509 190L531 199L559 193L601 200L623 183L648 187V206Q590 219 553 209T480 213Z', '#79b55c') +
      wash('M0 259Q120 215 329 245Q456 264 640 244V317L0 342Z', '#51ced0') +
      repeat(23, i => line(`M${(i * 197) % 635} ${221 + (i * 31 % 77)}q7 -4 15 0h${7 + 12 * (i % 3)}`, '#bdfff1', 2.8));
    art += group(369, 261,
      line('M0 0v-121', ink, 4) + path('M-6 -108L-60 -19H-6Z', white) +
      path('M7 -99L55 -19H7Z', right ? '#fa7298' : yellow) +
      path('M0 -121L31 -111L0 -103Z', coral, ink, 2.5) +
      path('M-62 -12H67L50 4H-46Z', coral) + line('M-70 7h36m14 0h65m6 0h16', white, 4), 4);
    art += wash('M0 272Q183 326 384 286Q521 264 640 302V480H0Z', '#ffe39c') +
      wash('M0 271Q150 302 355 278Q565 254 640 294V312Q502 276 368 307Q240 329 0 302Z', '#92e4cf') +
      line('M0 301Q95 327 162 312Q182 326 252 317T366 307Q481 274 550 293Q577 308 599 299Q626 302 650 315', white, 8) +
      line('M316 332q48 -6 73 -15M470 301q35 -9 76 0', '#edbb73', 4) +
      repeat(41, i => oval((i * 127 + 41) % 637, 327 + (i * 67) % 150, i % 4 + 1.5, 1.6, '#e5ab61', none));
    // Umbrella, woven mat and beach ball.
    art += shade(155, 388, 157, 38, '#e8ad65') +
      path('M7 396L234 365L378 439L127 480Z', '#f77858') +
      path('M36 411L260 378L283 391L57 424ZM84 439L311 406L333 417L104 452Z', white, ink, 2.3) +
      repeat(14, i => line(`M${132 + i * 18} ${478 - i * 2.84}l12 8`, ink, 2)) +
      group(140, 142, box(-6, -23, 13, 280, 5, '#b77448') +
        path('M-156 69Q-125 -11 0 -13Q125 -12 159 69Z', '#f05d52', ink, 3.5) +
        path('M-99 69Q-84 2 0 -13Q-35 3 -35 69ZM35 69Q35 0 0 -13Q90 4 99 69Z', white) +
        repeat(5, i => path(`M${-157 + 63 * i} 69h63q-6 34 -31 32q-28 0 -32 -32Z`, i % 2 ? '#ffebc1' : '#d94947')) +
        dot(0, -19, 8, '#ce7650', ink, 3), -13);
    art += shade(228, 412, 60, 13, '#b4654b') +
      group(232, 370, dot(0, 0, 51, white, ink, 3.6) +
        path('M-23 -20Q-5 -57 29 -41Q49 -26 50 -9Q27 -36 -23 -20Z', coral) +
        path('M-23 -20Q10 -27 32 39Q18 52 -9 50Q12 14 -23 -20Z', '#4eaacb') +
        path('M-23 -20Q-46 18 -23 45Q-51 30 -51 1Q-49 -18 -23 -20Z', yellow) +
        dot(-23, -20, 9, white, ink, 2.5), 12);
    // Sand castle and little pail.
    art += shade(514, 399, 112, 21, '#e6b465') +
      line('M516 357V256', ink, 4) + path('M516 255L561 269L516 280Z', right ? mint : '#f25445') +
      path('M476 387L485 308H477V284H495V295H509V284H525V295H539V284H555V308H548L557 387Z', '#e9a956') +
      line('M486 308h60M496 327h9m18 0h15', '#bd6c42', 3) +
      path('M436 399L441 353H434V331H451V341H465V331H480V341H495V331H511V352H505V399Z', '#ffd174') +
      path('M504 399V352H499V331H515V341H529V331H545V341H560V331H576V353H571L579 399Z', '#ffd174') +
      path('M488 400V382Q505 352 522 382V400Z', '#9d573c') +
      line('M443 355h126M454 368h11m-2 14h14m60 -12h11m-4 13h19', '#ce8741', 3.2) +
      line('M420 402q32 -12 65 -1m40 0q49 -10 65 2', '#fff1b1', 5) +
      group(right ? 388 : 358, 401, path('M-25 -41H25L18 1H-18Z', '#57bba5') +
        oval(0, -41, 27, 7, '#226a68') + line('M-23 -32Q0 0 24 -32', white, 3), 8) +
      starfish(76, 349, 18, 1, '#ff935b') + starfish(531, 447, 37, .86, blush) +
      (right ? starfish(461, 435, 2, .75, '#fa764e') : '');
    return art;
  }

  const beachCard = postcard('beach', 'Sunny Shores', [
    change('sun', 'The sun is smaller.', 'size', 464, 69, 43),
    change('bird', 'A gull leaves the sky.', 'missing', 357, 81, 18),
    change('tower', 'The number on the lighthouse changes.', 'text', 555, 165, 18),
    change('sail', 'The small sail turns pink.', 'color', 394, 214, 48),
    change('flag', 'The flag on the sandcastle changes color.', 'color', 538, 268, 26),
    change('pail', 'The pail moves along the beach.', 'moved', 376, 380, 50),
    change('star', 'A second starfish appears by the castle.', 'added', 461, 435, 23)
  ], beach);

  // 4. The kitchen
  function jar(x, y, s, color, text) {
    return group(x, y, box(-30, -75, 60, 75, 12, color) +
      box(-31, -83, 62, 14, 5, bark) + line('M-24 -77h33', '#e69654', 3) +
      box(-23, -53, 46, 32, 5, white, ink, 2.2) +
      label(0, -32, text, 13) + line('M-22 -15v4m0 -51v3', white, 3), 0, s);
  }

  function kitchen(right) {
    let art = box(-1, -1, 642, 482, 0, '#abe0cf', none);
    art += repeat(7, j => repeat(12, i => box(i * 62 - (j % 2) * 31, j * 43, 62, 43, 4, none, '#70bda9', 2.2))) +
      box(56, -7, 302, 243, 6, '#cb7d49', ink, 4) +
      box(68, -8, 278, 229, 4, '#91daea') + cloud(155, 78, .96) + cloud(276, 47, .7) +
      bird(122, 30, .82) + bird(166, 45, .62) +
      wash('M70 145Q134 71 216 142Q271 102 343 131V218H70Z', '#78b992') +
      puff(296, 182, .85, '#94c856', '#6dab51') + puff(132, 183, .96, '#97ce5f', '#6ea553') +
      box(198, -9, 14, 233, 2, '#ffcc82') + box(67, 93, 279, 14, 2, '#ffd98a') +
      box(41, 217, 332, 20, 5, '#eca05c') + line('M51 224h305', '#ffda90', 4);
    // Gathered gingham curtains.
    for (const flip of [false, true]) {
      art += '<g transform="' + (flip ? 'translate(413 0) scale(-1 1)' : 'translate(0 0)') + '">' +
        path('M31 -8H141Q122 80 64 116Q93 163 97 198Q79 217 57 197Q38 214 17 199Q13 160 40 115Z', '#ff8b79') +
        line('M61 0Q60 78 51 108M108 0Q92 68 62 109M47 121Q25 161 33 195M57 125Q66 162 57 194', '#d85955', 4) +
        line('M35 27H127M37 47H119M21 173H87M19 188H93', '#ffd9b1', 5) +
        box(31, 105, 41, 18, 6, yellow) + '</g>';
    }
    art += planter(273, 217, .74, right ? '#85adf3' : '#ee8260', true) +
      jar(112, 217, .72, '#f9be65', 'TEA') + jar(164, 217, .67, '#ef9390', 'JAM') +
      box(375, 99, 277, 18, 3, '#b66946') + line('M386 105h244', '#ffb264', 4) +
      jar(421, 97, .95, '#ffe8bc', 'OATS') + jar(493, 97, 1.08, white, right ? 'SALT' : 'RICE') +
      repeat(4, i => group(585, 98 - i * 15,
        path('M-40 -25H40Q34 0 12 0H-12Q-34 0 -40 -25Z', i % 2 ? '#f6a84a' : '#f7deac') +
        line('M-28 -19h55', white, 2.5)));
    // Hooks and utensils against the tiled wall.
    art += box(387, 143, 240, 10, 5, '#95523c') +
      repeat(4, i => line(`M${419 + 57 * i} 149q17 10 0 22`, ink, 4)) +
      group(420, 168, box(-5, -2, 10, 66, 5, '#ffb55c') +
        oval(0, 79, 18, 26, '#f3a251') + oval(0, 79, 10, 18, '#ce7545', none), 7) +
      group(476, 168, box(-6, -2, 12, 61, 5, coral) +
        box(-20, 52, 40, 46, 8, '#edf1c9') +
        repeat(3, i => line(`M${-10 + 10 * i} 62v24`, ink, 3.3)), -5) +
      (right ? '' : group(533, 166, box(-6, 0, 12, 57, 5, yellow) +
        oval(0, 74, 14, 24, none) + oval(0, 74, 6, 24, none, ink, 2.4), 6)) +
      group(596, 166, box(-5, 0, 10, 57, 5, '#ed7050') +
        dot(0, 81, 29, '#52606c', ink, 3) + dot(0, 81, 21, '#364554', ink), -4);
    art += box(-5, 298, 650, 188, 0, '#edab65') +
      line('M0 330H640M0 404H640M0 463H640M200 298L168 330M537 330L574 404M101 404L40 463', '#c57545', 2.5) +
      line('M10 340h108m276 73h112m-334 41h-26m-74 -23h-27m398 -116h60m-167 64h55M75 470h215', '#ffd38b', 3);
    // Enamel kettle.
    art += shade(112, 358, 105, 19) +
      line('M51 292Q31 192 106 197Q168 196 168 291', ink, 19) +
      line('M51 292Q31 192 106 197Q168 196 168 291', '#764945', 12) +
      path('M165 289Q186 282 196 253L221 259L179 331Z', '#d95147') +
      path('M40 346Q18 279 72 248H139Q190 275 172 346Q107 365 40 346Z', coral, ink, 4) +
      box(57, 239, 99, 17, 8, '#ff8768') + box(96, 227, 22, 13, 6, '#623d38') +
      line('M51 299q2 -18 19 -30M51 311v6M66 246h43', '#ffbea1', 5) +
      flower(111, 303, right ? .75 : 1.59);
    // Mixing bowl, eggs, flour and rolling pin.
    art += shade(318, 393, 95, 16) + shade(514, 369, 100, 16) +
      box(468, 327, 143, 51, 8, '#bf6949') +
      box(473, 332, 133, 40, 6, '#fff1ca') +
      repeat(6, i => oval(486 + (i % 3) * 46, 332 + Math.floor(i / 3) * 21, 19, 24,
        ['#e1a666', white, '#da8952'][i % 3], ink, 2.4)) +
      box(464, 354, 151, 25, 5, '#98bd83') + line('M477 361h119', '#c9df99', 3) +
      group(331, 333, box(-9, -128, 18, 126, 9, '#e2944a') + dot(0, -117, 3.8, ink), 30) +
      path('M215 311Q220 368 282 394H354Q410 371 416 311Z', '#53b8ba', ink, 4) +
      oval(315, 311, 100, 21, white) +
      path('M229 315Q237 302 258 306Q273 274 301 295Q321 268 347 302Q378 295 398 316Q313 339 229 315Z', '#ffdf87', ink, 2.5) +
      line('M240 344Q308 363 392 342M255 361Q313 375 376 360', white, 5) +
      group(364, 433, box(-150, -8, 300, 16, 8, bark) + box(-102, -25, 204, 50, 17, '#dc894b') +
        line('M-85 -14H79M-93 15h167', '#ffbd70', 4) + line('M-115 -3h-25m257 0h21', '#ea9758', 3), -6) +
      oval(110, 422, 76, 26, white) + croissant(91, 426, 1.17) + croissant(140, 411, .91) +
      (right ? '' : heart(155, 132, coral, .95)) +
      group(right ? 598 : 562, 431, dot(0, 0, 25, '#ffd949', ink, 3) +
        leaf(5, -20, 57, .7, pine) + line('M-15 -9q-7 8 -3 14', white, 3));
    return art;
  }

  const kitchenCard = postcard('kitchen', 'Baking Day', [
    change('jar', 'A jar gets a different label.', 'text', 493, 56, 28),
    change('pot', 'The flowerpot turns blue.', 'color', 273, 198, 30),
    change('heart', 'The tiny heart on the window disappears.', 'missing', 155, 132, 18),
    change('whisk', 'The whisk is missing from its hook.', 'missing', 529, 216, 54),
    change('decal', 'The flower on the kettle shrinks.', 'size', 111, 303, 28),
    change('lemon', 'The lemon rolls to the right.', 'moved', 580, 423, 56)
  ], kitchen);

  // 5. After sunset in the mountains
  function spruce(x, y, s, light, dark) {
    return group(x, y, box(-6, -72, 12, 72, 2, '#694146') +
      path('M0 -181L-40 -113L-24 -116L-53 -65L-30 -70L-65 -19L0 -27L65 -19L30 -70L53 -65L24 -116L40 -113Z', light, ink, 3.5) +
      wash('M0 -174L0 -30L60 -21L25 -74L49 -68L20 -120L35 -115Z', dark) +
      line('M-22 -117L-8 -121M-30 -72L-10 -78M-33 -41L-17 -45', dark, 4), 0, s);
  }

  function camp(right) {
    let art = box(0, 0, 640, 480, 0, '#554979', none);
    art += wash('M0 94Q214 53 392 100T640 81V252H0Z', '#8063a0') +
      wash('M0 133Q123 82 301 134Q525 107 640 140V280H0Z', '#be799f') +
      wash('M0 172Q165 125 316 170Q480 137 640 163V281H0Z', '#ffa284') +
      repeat(28, i => dot((i * 199 + 55) % 634, (i * 73 + 22) % 118, i % 3 * .54 + 1.14, white)) +
      dot(483, 68, 43, '#ffe795') + dot(right ? 465 : 500, 56, 38, '#554979') +
      shine(172, 76, .85) + shine(49, 57, .72) + shine(429, 74, .59) + shine(323, 38, .6) +
      (right ? '' : group(251, 54, line('M0 0l-48 18m33 -16l-29 9', white, 2) + shine(0, 0, 1.1, yellow), -10));
    art += path('M-10 234L111 103L186 175L235 147L299 220L395 125L467 187L533 131L650 240Z', '#8c6a91', ink, 2.6) +
      path('M45 233L182 109L226 140L300 64L467 230Z', '#66658e') +
      path('M152 233L300 64L323 127L315 163L376 230Z', '#54527e') +
      path('M286 80L300 64L377 140L336 120L329 138L302 110L281 140L271 121L235 140Z', '#ffe4ce') +
      path('M-12 237L112 103L219 224Z', '#72608b') +
      path('M78 140L112 103L157 154L122 135L114 148L100 130Z', '#ffc6b0') +
      wash('M0 217Q97 162 229 219Q336 165 484 217Q560 176 640 193V274H0Z', '#41476c') +
      box(0, 232, 640, 80, 0, '#779fc4', none) +
      repeat(16, i => line(`M${(i * 113) % 616} ${239 + (i * 41) % 65}h${8 + 5 * (i % 6)}`, '#b7d4d6', 2.8)) +
      line('M456 237h58m-66 8h34m3 6h23m-61 8h39m-13 8h26', '#ffe799', 3) +
      repeat(10, i => spruce(15 + i * 31, 244, .44 + (i % 3) * .15, '#306464', '#28435a')) +
      path('M-5 266Q135 240 276 290Q486 309 650 237V490H-5Z', '#498577') +
      spruce(572, 277, 1.29, '#286b61', '#1c4e53') + spruce(632, 299, 1, '#257365', '#244758') +
      spruce(66, 290, 1.42, '#397261', '#23495a') + spruce(2, 300, .91, '#347966', '#284959') +
      wash('M0 354Q292 313 640 330V480H0Z', '#366364') +
      shade(308, 415, 284, 56, '#284951');
    // Canvas tent with a striped bed roll just inside the entrance.
    art += line('M170 212L21 399M321 233L410 383', ink, 3) +
      line('M18 388l8 21M412 372l-9 22', '#c48254', 6) +
      path('M163 209L316 222L391 363L238 381Z', '#e6834a', ink, 4) +
      path('M50 383L164 208L260 383Z', '#ffca62', ink, 4) +
      path('M92 380L161 240L224 380Z', '#533852') +
      path('M110 360L165 346L209 359L218 380H99Z', '#ef7353') +
      line('M118 366h71m-81 8h67', '#ffb578', 3) +
      path('M161 240Q167 316 138 380H88Z', '#ef9354') +
      line('M146 271L102 368M175 221L247 364M190 219L299 229', '#ffea9e', 3) +
      line('M164 209v-58', ink, 4) + path('M164 151L221 167L164 184Z', '#f86a68') +
      label(184, 175, right ? '2' : '7', 19, white) +
      group(278, 282, dot(0, 0, 27, right ? '#9665b6' : '#3c9786', ink, 3) +
        path('M-19 10L-4 -12L3 -2L10 -9L21 10Z', '#ffeda9', ink, 2.3) +
        dot(8, -15, 4, '#ffe876'), -4);
    // A string of lights spans the clearing.
    art += line('M348 153Q468 263 605 157', ink, 3);
    for (let i = 0; i < 6; i++) {
      const t = (i + .5) / 6, x = 348 + 240 * t + 17 * t * t, y = 153 + 220 * t - 216 * t * t;
      if (!right || i !== 4) art += line(`M${x} ${y}v10`, ink, 4) +
        oval(x, y + 16, 7, 9, [yellow, '#ff9673', white][i % 3], ink, 2.5);
    }
    // Camping lantern.
    art += group(right ? 558 : 522, 345,
      line('M-17 -51Q-24 -90 2 -91Q24 -89 18 -56', ink, 4) +
      box(-19, -61, 38, 52, 13, '#ffe096') + box(-24, -66, 48, 13, 5, coral) +
      line('M-14 -50l27 37m1 -37l-27 37', '#955348', 2.2) +
      box(-25, -15, 50, 15, 4, '#d65248') + shine(0, -33, .8), 4);
    art += shade(392, 426, 102, 24, '#ad6057') +
      repeat(8, i => oval(394 + 76 * Math.cos(i * .7854), 419 + 21 * Math.sin(i * .7854), 20, 12, '#9688a3')) +
      group(391, 410, box(-68, -9, 136, 20, 9, bark) + oval(59, 1, 8, 9, '#ffba72', ink, 2), 15) +
      group(398, 410, box(-68, -10, 136, 20, 9, '#8d4c40') + oval(-60, 0, 8, 10, '#ffba72', ink, 2.4), -13) +
      path('M375 407Q345 392 365 346L379 366Q398 333 388 305Q425 328 417 359L430 339Q450 398 414 407Z', '#ff7d43') +
      wash('M383 404Q368 392 383 373L390 386L403 353Q433 402 404 405Z', '#ffde5b') +
      dot(374, 320, 4.9, yellow) + shine(419, 310, .73, '#ffbf59') + dot(409, 289, 3.4, coral);
    // Logs, a mug and wild mushrooms in the foreground.
    art += group(197, 424, box(-68, -20, 136, 40, 17, '#8e5042') +
      oval(-52, 0, 17, 20, '#e9945c') + oval(-52, 0, 9, 12, none, bark, 3) +
      line('M-23 -10h65m-52 15h21m10 6h31', '#653a38', 3), -6) + cup(198, 399, .76, '#71c5c5') +
      repeat(5, i => leaf(575 + i * 8, 463, i * 35 - 74, 1.6, '#58a163')) +
      repeat(5, i => leaf(25 + i * 7, 458, i * 29 - 63, 1.16, '#92bc63')) +
      group(74, 438, box(-8, -24, 16, 29, 6, white) +
        path('M-26 -19Q-19 -63 12 -45Q23 -38 26 -19Z', '#ea544e') +
        dot(-12, -29, 4, white) + dot(1, -39, 4.5, white) + dot(12, -28, 3, white), 8, right ? .63 : 1.05);
    return art;
  }

  const campCard = postcard('camp', 'Twilight Camp', [
    change('comet', 'The shooting star disappears.', 'missing', 231, 65, 34),
    change('moon', 'The crescent faces the other way.', 'moved', 483, 68, 44),
    change('flag', 'The number on the tent flag changes.', 'text', 185, 167, 20),
    change('bulb', 'A bulb disappears from the garland.', 'missing', 538, 212, 19),
    change('tent', 'The mountain badge on the tent changes color.', 'color', 278, 282, 29),
    change('light', 'The lantern moves to the right.', 'moved', 542, 304, 60),
    change('mushroom', 'The mushroom is smaller.', 'size', 77, 418, 34)
  ], camp);

  // 6. The last tram home
  function townHouse(x, y, w, fill, roof) {
    let out = box(x, y, w, 339 - y, 0, fill, ink, 3.4) +
      path(`M${x - 7} ${y + 5}l${w / 2 + 7} -59l${w / 2 + 7} 59Z`, roof) +
      box(x - 5, y + 4, w + 10, 12, 2, '#ffebbf') +
      dot(x + w / 2, y - 13, 12, white, ink, 3) + dot(x + w / 2, y - 13, 6, '#45687a');
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 2; i++) {
        const a = x + w * (.25 + i * .5), b = y + 34 + j * 79;
        out += box(a - 22, b, 44, 55, 5, '#fff1cf') + box(a - 16, b + 5, 32, 46, 3, '#5899ae', ink, 2.3) +
          wash(`M${a - 15} ${b + 31}l30 -25v13l-30 23Z`, '#9cd8d1') +
          line(`M${a} ${b + 6}v44m-15 -26h30`, ink, 2.3) +
          box(a - 26, b + 51, 52, 8, 2, white, ink, 2.3);
      }
    }
    return out + box(x + 20, y + 194, w - 40, 117, 7, roof) +
      box(x + 30, y + 205, w - 60, 107, 3, '#486574');
  }

  function city(right) {
    let art = box(0, 0, 640, 480, 0, '#99dbed', none) + cloud(237, 49, .96) + cloud(508, 59, .8);
    art += townHouse(-33, 51, 166, '#ff987f', '#cb6259') +
      townHouse(134, 114, 148, '#8bcbb8', '#3c7884') + townHouse(282, 75, 169, '#ffce79', '#be6447') +
      townHouse(451, 116, 130, '#ff9d85', '#bc5361') + townHouse(581, 60, 145, '#f7c676', '#577598') +
      (right ? '' : flower(93, 129, 1.13, '#ffae34')) +
      line('M0 54Q251 161 640 64M0 145Q281 83 640 13', ink, 3) +
      box(-5, 334, 650, 151, 0, '#ada0a0') + box(-5, 322, 650, 33, 0, '#eac193') +
      box(-5, 354, 650, 15, 0, white) +
      line('M0 396H640M0 420H640', ink, 8) + line('M0 395H640M0 419H640', '#ebcec3', 3) +
      repeat(9, i => path(`M${36 + i * 75} 443h39l-17 44h-52Z`, white, '#827580', 2));
    art += box(547, 143, 12, 236, 5, '#396062') +
      box(538, 326, 30, 53, 7, '#447472') +
      dot(552, 132, 50, '#3c737a', ink, 4) + dot(552, 132, 40, white, ink, 3) +
      repeat(12, i => group(552, 132, line('M0 -30v-4', ink, 2.7), i * 30)) +
      line('M552 107V132' + (right ? 'L532 141' : 'L571 141'), ink, 4.2) + dot(552, 132, 5, coral, ink);
    // Tram body and diamond pantograph.
    art += shade(293, 398, 222, 15, '#796777') + line('M256 173L307 139L270 108H307', ink, 6) +
      repeat(4, i => dot(165 + i * 90, 378, 22, '#393143', ink, 4) + dot(165 + i * 90, 378, 12, '#837183', ink, 3)) +
      box(118, 337, 349, 39, 7, '#674650') +
      box(94, 165, 388, 199, 30, '#e94f4a', ink, 4) +
      box(108, 153, 363, 24, 12, '#596671') +
      box(92, 184, 392, 111, 9, '#ffebb3', ink, 3.4) +
      box(80, 167, 415, 22, 11, '#ee6253', ink, 3.6) +
      line('M96 174H467', '#ffab83', 4);
    for (let i = 0; i < 5; i++) {
      const x = 106 + 75 * i;
      art += box(x, 204, 62, 76, 9, '#36778b') +
        wash(`M${x + 3} 248l42 -42h10l-52 54Z M${x + 17} 278l43 -44v15l-29 29Z`, '#66b4c0') +
        line(`M${x} 225h62`, ink, 3);
    }
    art += box(181, 201, 65, 161, 7, '#f9c579') +
      repeat(2, i => box(188 + 28 * i, 210, 23, 78, 4, '#347183') +
        box(188 + 28 * i, 297, 23, 55, 3, '#dc7651')) +
      box(169, 359, 90, 12, 5, '#656071') +
      box(277, 151, 124, 44, 7, '#324655') +
      label(339, 181, right ? 'Nº 81' : 'Nº 18', 25, white) +
      line('M253 305H478M96 305H174M257 348H472', '#ffbf6e', 4) +
      repeat(5, i => line(`M${289 + 14 * i} 318v18`, '#8e3440', 5)) +
      dot(447, 326, right ? 9 : 17, '#ffe784', ink, 3) + dot(443, 323, 3, white);
    // Cat at the window and reflections on the glass.
    art += group(364, 256,
      path('M-23 21Q-26 13 -22 1L-23 -19L-10 -10Q0 -14 9 -10L21 -19L20 0Q27 12 19 21Z', '#f8a552') +
      dot(-10, 3, 3.4, ink) + dot(10, 3, 3.4, ink) +
      line('M-5 10q2 4 5 0q3 4 5 0M-1 -2v-8', ink, 2.5) + dot(0, 8, 2.4, ink) +
      box(-30, 17, 60, 8, 2, white, ink, 2.4));
    // Postbox and a batch of mail.
    art += shade(62, 418, 60, 10, '#807180') +
      box(27, 252, 68, 165, 9, right ? '#ec7551' : '#4db09f', ink, 3.5) +
      path('M15 270Q16 224 60 223Q103 224 106 270Z', '#427b79') +
      box(14, 262, 92, 14, 5, '#549d92') + box(36, 290, 49, 10, 3, ink) +
      box(37, 319, 46, 32, 3, white) + line('M37 321l23 18l22 -18', ink, 2.5) +
      box(18, 398, 85, 22, 5, '#417876') +
      planter(619, 395, 1.01, '#cf7546', true);
    // Pigeon on the crossing.
    art += group(right ? 510 : 468, 449, shade(0, -1, 34, 6, '#968389') +
      line('M-4 -18V0h7M9 -18V0h7', '#c46637', 3) +
      path('M-38 -36Q-10 -29 -6 -40Q-8 -63 11 -61Q31 -58 21 -37Q37 -8 0 -10Q-21 -10 -38 -36Z', '#8a94b5') +
      path('M21 -52L34 -47L22 -44Z', yellow, ink, 2.2) + dot(13, -51, 3.6, ink) +
      line('M1 -37l14 3', '#8dd1b9', 5) +
      path('M-28 -29Q-7 -33 6 -21Q-12 -8 -28 -29Z', '#5a6784', ink, 2.4), 0, .86);
    return art;
  }

  const cityCard = postcard('city', 'Tram Street', [
    change('bloom', 'A flower disappears from a window.', 'missing', 93, 129, 20),
    change('clock', 'The hour hand moves.', 'moved', 552, 138, 25),
    change('tram', 'The tram route number changes.', 'text', 361, 173, 25),
    change('post', 'The postbox changes color.', 'color', 82, 338, 82),
    change('headlamp', 'The headlamp becomes smaller.', 'size', 447, 326, 20),
    change('pigeon', 'The pigeon walks along the crossing.', 'moved', 489, 422, 58)
  ], city);

  return Object.freeze([cafeCard, parkCard, beachCard, kitchenCard, campCard, cityCard]);
});

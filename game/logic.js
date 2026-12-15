(function (root) {
  'use strict';
  const width = 600, height = 400;
  function round(title, place, note, seconds, spots) {
    return { title, place, note, seconds, differences: spots.map(([x, y, radius, label, bx = x, by = y]) =>
      ({ x, y, radius, label, bx, by })) };
  }
  const rounds = [
    round('The Corner Café', 'Rue des Lilas', 'Fresh croissants, strong coffee, and a sunny table for two.', 75, [
      [179, 112, 23, 'Awning stripe'], [430, 217, 21, 'Door window'], [111, 296, 20, 'Table cup'],
      [504, 291, 20, 'Flower color'], [276, 231, 20, 'Window pastry']
    ]),
    round('The Glass Garden', 'Fern Walk', 'A warm little greenhouse at the end of a winding path.', 76, [
      [114, 286, 20, 'Watering can'], [213, 111, 17, 'Roof pane'], [435, 154, 17, 'Hanging pot'],
      [350, 267, 19, 'Flower cluster'], [508, 316, 17, 'Snail'], [242, 252, 18, 'Plant pot']
    ]),
    round('Low Tide', 'Shell Bay', 'A slow afternoon of striped umbrellas and sea glass.', 77, [
      [140, 211, 18, 'Umbrella panel'], [385, 113, 19, 'Sail'], [493, 283, 17, 'Beach ball'],
      [254, 320, 18, 'Sand pail'], [405, 343, 15, 'Shell'], [519, 77, 15, 'Bird position', 537, 87]
    ]),
    round('The Reading Room', 'Juniper Library', 'A quiet corner lined with old books and tiny treasures.', 78, [
      [108, 172, 16, 'Book spine'], [285, 178, 17, 'Window cloud'], [484, 109, 15, 'Shelf vase'],
      [443, 222, 16, 'Shelf clock'], [330, 301, 15, 'Desk mug'], [169, 323, 15, 'Pillow pattern'],
      [514, 252, 15, 'Book height']
    ]),
    round('Market Morning', 'Clementine Square', 'The fruit stalls are open and the whole square smells of oranges.', 80, [
      [128, 139, 16, 'Canopy stripe'], [200, 225, 15, 'Fruit crate'], [287, 248, 15, 'Bottle cap'],
      [392, 162, 14, 'Bunting flag'], [475, 233, 15, 'Flower bunch'], [518, 300, 15, 'Crate label'],
      [97, 300, 14, 'Basket weave'], [347, 324, 14, 'Dropped fruit']
    ]),
    round('Camp After Dusk', 'Pineglass Lake', 'One last look around before the fire goes out.', 82, [
      [109, 147, 14, 'Tree bough'], [268, 77, 13, 'Star'], [398, 177, 14, 'Mountain snow'],
      [181, 278, 14, 'Tent patch'], [245, 316, 14, 'Tent peg'], [336, 304, 14, 'Fire sparks'],
      [465, 278, 14, 'Lantern handle'], [516, 340, 13, 'Boot buckle'], [399, 339, 13, 'Log rings']
    ])
  ];

  function start(mode = 'timed') {
    return { mode, phase: 'playing', index: 0, found: [], score: 0, streak: 0, best: 0,
      misses: 0, hints: 0, roundHints: 0, time: rounds[0].seconds, elapsed: 0, results: [] };
  }
  function finish(state, cleared) {
    const bonus = cleared && state.mode === 'timed' ? state.time * 2 : 0;
    state.score += bonus;
    state.results.push({ found: state.found.length, cleared, bonus });
    state.phase = 'round';
  }
  function tick(state, seconds = 1) {
    if (state.phase !== 'playing' || !Number.isFinite(seconds) || seconds <= 0) return;
    if (state.mode === 'relaxed') {
      state.elapsed += seconds;
      return;
    }
    const spent = Math.min(seconds, state.time);
    state.elapsed += spent;
    state.time -= spent;
    if (state.time === 0) finish(state, false);
  }
  function click(state, x, y, side = 0) {
    if (state.phase !== 'playing' || !Number.isFinite(x) || !Number.isFinite(y) ||
        x < 0 || y < 0 || x > width || y > height) return { type: 'ignore' };
    const distances = rounds[state.index].differences.map((spot, index) => ({
      index, distance: Math.hypot(x - (side ? spot.bx : spot.x), y - (side ? spot.by : spot.y)), radius: spot.radius
    })).filter(spot => spot.distance <= spot.radius).sort((a, b) => a.distance - b.distance);
    if (!distances.length) {
      state.misses++;
      state.streak = 0;
      state.score = Math.max(0, state.score - 25);
      if (state.mode === 'timed') {
        state.time = Math.max(0, state.time - 5);
        if (state.time === 0) finish(state, false);
      }
      return { type: 'miss' };
    }
    const index = distances[0].index;
    if (state.found.includes(index)) return { type: 'repeat', index };
    state.found.push(index);
    state.streak++;
    state.best = Math.max(state.best, state.streak);
    state.score += 100 + Math.min(state.streak - 1, 5) * 20;
    if (state.found.length === rounds[state.index].differences.length) finish(state, true);
    return { type: 'hit', index };
  }
  function hint(state) {
    if (state.phase !== 'playing' || state.roundHints >= 2) return null;
    const index = rounds[state.index].differences.findIndex((_, i) => !state.found.includes(i));
    if (index < 0) return null;
    state.hints++;
    state.roundHints++;
    state.score = Math.max(0, state.score - 50);
    state.streak = 0;
    return index;
  }
  function next(state) {
    if (state.phase !== 'round') return;
    if (state.index === rounds.length - 1) {
      state.phase = 'complete';
      return;
    }
    state.index++;
    state.phase = 'playing';
    state.found = [];
    state.roundHints = 0;
    state.time = rounds[state.index].seconds;
  }
  function preview(hash) {
    if (hash !== '#play' && hash !== '#complete') return null;
    const state = start();
    if (hash === '#play') {
      tick(state, 13);
      for (const i of [0, 3]) click(state, rounds[0].differences[i].x, rounds[0].differences[i].y);
    } else {
      while (state.phase !== 'complete') {
        tick(state, 29 + state.index * 4);
        if (state.index === 2 || state.index === 4) click(state, 0, 0);
        if (state.index === 4) hint(state);
        for (const spot of rounds[state.index].differences) click(state, spot.x, spot.y);
        next(state);
      }
    }
    return state;
  }
  const api = { width, height, rounds, start, tick, click, hint, next, preview };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PostcardGame = api;
})(globalThis);

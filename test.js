const { test } = require('node:test');
const assert = require('node:assert/strict');
const { rounds, width, height, start, tick, click, hint, next, preview } = require('./game/logic');
require('./game/scenes');

test('six distinct illustrated rounds with increasing difference counts and valid hotspots', () => {
  assert.ok(rounds.length >= 6);
  assert.equal(new Set(rounds.map(round => round.title)).size, rounds.length);
  let previous = 0;
  const scenes = new Set();
  for (const [index, round] of rounds.entries()) {
    assert.ok(round.differences.length >= previous);
    previous = round.differences.length;
    const original = globalThis.drawPostcard(index, 0);
    assert.ok(original.length > 3000);
    assert.notEqual(original, globalThis.drawPostcard(index, 1));
    scenes.add(original);
    for (const { x, y, bx, by, radius } of round.differences) {
      assert.ok(radius > 0);
      for (const [px, py] of [[x, y], [bx, by]]) {
        assert.ok(px - radius >= 0 && px + radius <= width);
        assert.ok(py - radius >= 0 && py + radius <= height);
      }
    }
  }
  assert.equal(scenes.size, rounds.length);
  assert.ok(previous > rounds[0].differences.length);
});

test('both panels accept hits, including moved targets, and repeats earn nothing', () => {
  const state = start();
  const spot = rounds[0].differences[0];
  assert.deepEqual(click(state, spot.x + spot.radius, spot.y, 0), { type: 'hit', index: 0 });
  assert.equal(click(state, spot.bx, spot.by, 1).type, 'repeat');
  assert.equal(state.score, 100);
  assert.equal(click(state, -1, 10).type, 'ignore');
  assert.equal(click(state, NaN, 10).type, 'ignore');
  state.index = 2;
  const moved = rounds[2].differences[5];
  assert.equal(click(state, moved.x, moved.y, 1).type, 'miss');
  assert.deepEqual(click(state, moved.bx, moved.by, 1), { type: 'hit', index: 5 });
});

test('timed play counts down and applies score, time, and streak penalties', () => {
  const state = start();
  tick(state, 7);
  assert.equal(state.time, rounds[0].seconds - 7);
  for (const spot of rounds[0].differences.slice(0,2)) click(state, spot.x, spot.y);
  assert.equal(state.score, 220);
  assert.equal(state.streak, 2);
  assert.equal(click(state, 0, 0).type, 'miss');
  assert.equal(state.score, 195);
  assert.equal(state.time, rounds[0].seconds - 12);
  assert.equal(state.streak, 0);
  assert.equal(state.best, 2);
  assert.equal(state.misses, 1);
  tick(state, state.time + 8);
  assert.equal(state.phase, 'round');
  assert.deepEqual(state.results[0], { cleared: false, bonus: 0, found: 2 });
  assert.equal(state.time, 0);
  assert.equal(click(state, 0, 0).type, 'ignore');
  next(state);
  assert.equal(state.time, rounds[1].seconds);
});

test('hints cost points and streak, never mark a spot, and reset per round', () => {
  const state = start('relaxed');
  const first = rounds[0].differences[0];
  click(state, first.x, first.y);
  assert.equal(hint(state), 1);
  assert.equal(state.score, 50);
  assert.equal(state.streak, 0);
  assert.deepEqual(state.found, [0]);
  const second = rounds[0].differences[1];
  click(state, second.x, second.y);
  assert.equal(hint(state), 2);
  assert.equal(hint(state), null);
  assert.equal(state.hints, 2);
  tick(state, 500);
  assert.equal(state.elapsed, 500);
  assert.equal(state.phase, 'playing');
  assert.equal(state.time, rounds[0].seconds);
  for (const spot of rounds[0].differences.slice(2)) click(state, spot.x, spot.y);
  assert.equal(state.results[0].bonus, 0);
  next(state);
  assert.equal(state.roundHints, 0);
  assert.equal(hint(state), 0);
});

test('clearing every round advances to the summary and replay starts fresh', () => {
  const state = start();
  for (const [index, round] of rounds.entries()) {
    assert.equal(state.index, index);
    for (const spot of round.differences) click(state, spot.bx, spot.by, 1);
    assert.equal(state.phase, 'round');
    assert.equal(state.results[index].bonus, round.seconds * 2);
    next(state);
  }
  assert.equal(state.phase, 'complete');
  assert.ok(state.results.every(result => result.cleared));
  assert.deepEqual(start(state.mode), start());
  assert.equal(start(state.mode).score, 0);
  assert.deepEqual(start(state.mode).found, []);
});

test('hash states are deterministic and playable', () => {
  assert.equal(preview('#menu'), null);
  assert.deepEqual(preview('#play'), preview('#play'));
  const play = preview('#play');
  assert.equal(play.index, 0);
  assert.equal(play.phase, 'playing');
  assert.equal(play.found.length, 2);
  assert.equal(preview('#complete').phase, 'complete');
  assert.deepEqual(preview('#complete'), preview('#complete'));
});

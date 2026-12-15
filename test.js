'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const scenes = require('./game/scenes.js');
const logic = require('./game/logic.js');
let passed = 0;
let failed = 0;

function test(name, run) {
  try {
    run();
    passed++;
  } catch (error) {
    failed++;
    console.error('FAIL ' + name + '\n' + error.stack);
  }
}

function find(game, d) {
  return logic.click(game, d.x, d.y);
}

function solve(game) {
  return logic.sceneFor(game).differences.reduce(find, game);
}

test('six original scenes and at least 36 differences', () => {
  assert.equal(scenes.length, 6);
  assert.equal(new Set(scenes.map(s => s.id)).size, scenes.length);
  assert.equal(new Set(scenes.map(s => s.name)).size, scenes.length);
  assert.ok(scenes.reduce((n, s) => n + s.differences.length, 0) >= 36);
  const kinds = new Set(scenes.flatMap(s => s.differences.map(d => d.kind)));
  for (const type of ['missing', 'added', 'color', 'moved', 'size', 'text']) assert.ok(kinds.has(type));
});

for (const [sceneIndex, scene] of scenes.entries()) {
  test(scene.name + ' has a well-formed pair of deterministic SVG panels', () => {
    const left = scene.render('left');
    const right = scene.render('right');
    for (const svg of [left, right]) {
      assert.match(svg, /^<svg [^>]*viewBox="0 0 640 480"/);
      assert.match(svg, /<\/svg>$/);
      assert.doesNotMatch(svg, /undefined|NaN|Infinity|<image|<script|href=/i);
      const stack = [];
      for (const tag of svg.matchAll(/<(\/?)([\w-]+)\b([^>]*?)>/g)) {
        if (tag[1]) assert.equal(stack.pop(), tag[2]);
        else if (!tag[3].endsWith('/')) stack.push(tag[2]);
      }
      assert.equal(stack.length, 0);
    }
    assert.notEqual(left.slice(left.indexOf('>')), right.slice(right.indexOf('>')));
    assert.equal(left, scene.render());
    assert.equal(right, scene.render(true));
    assert.ok(scene.differences.length >= 5 && scene.differences.length <= 8);
    assert.equal(new Set(scene.differences.map(d => d.id)).size, scene.differences.length);
  });

  for (const d of scene.differences) {
    test(scene.name + ' / ' + d.id + ' bounds and hit area', () => {
      assert.ok([d.x, d.y, d.r].every(Number.isFinite));
      assert.ok(d.r > 0 && d.x - d.r >= 0 && d.x + d.r <= 640);
      assert.ok(d.y - d.r >= 0 && d.y + d.r <= 480);
      for (const other of scene.differences) {
        if (d !== other) assert.ok(Math.hypot(other.x - d.x, other.y - d.y) > d.r + other.r);
      }
      assert.equal(logic.hitTest(scene, d.x, d.y), d);
      assert.equal(logic.hitTest(scene, d.x + d.r, d.y), d);
      const game = logic.createGame({sceneIndex});
      const found = find(game, d);
      assert.deepEqual(game.found, []);
      assert.deepEqual(found.found, [d.id]);
      assert.equal(found.score, 100);
      assert.equal(found.event.type, 'found');
      assert.equal(find(found, d), found, 'a second click is free');
    });
  }
}

test('unscored invalid input and invalid configuration', () => {
  const game = logic.createGame();
  for (const [x, y] of [[NaN, 1], [1, Infinity], [-1, 0], [0, 481], [641, 1]]) {
    assert.equal(logic.hitTest(scenes[0], x, y), null);
    assert.equal(logic.click(game, x, y), game);
  }
  for (const seconds of [0, NaN, Infinity, -1]) assert.equal(logic.tick(game, seconds), game);
  for (const settings of [{duration: 0}, {sceneIndex: 6}, {mode: 'impossible'}]) {
    assert.throws(() => logic.createGame(settings), RangeError);
  }
  assert.equal(logic.nextRound(game), game);
});

test('streak increases, caps, and resets on a miss', () => {
  let game = logic.createGame();
  const ds = scenes[0].differences;
  const bonuses = [0, 25, 50, 75, 100, 100];
  for (const [i, bonus] of bonuses.entries()) {
    game = find(game, ds[i]);
    assert.equal(game.event.points, 100 + bonus);
  }
  assert.equal(game.score, 950);
  game = logic.click(game, 0, 0);
  assert.equal(game.score, 925);
  assert.equal(game.streak, 0);
  assert.equal(find(game, ds[6]).score, 1025);
});

test('two distinct hints skip found targets and never claim points', () => {
  let game = find(logic.createGame(), scenes[0].differences[0]);
  game = logic.hint(game);
  assert.equal(game.streak, 0);
  assert.equal(game.score, 50);
  game = logic.hint(game);
  assert.equal(game.hintsLeft, 0);
  assert.equal(game.score, 0);
  assert.deepEqual(game.hinted, scenes[0].differences.slice(1, 3).map(d => d.id));
  assert.equal(game.found.length, 1);
  assert.equal(logic.hint(game), game);
  assert.equal(logic.hintTarget(game), null);
  game = find(game, scenes[0].differences[1]);
  assert.equal(game.score, 100);
  assert.equal(game.found.length, 2);
});

test('no charge if the last difference is already highlighted', () => {
  let game = scenes[0].differences.slice(1).reduce(find, logic.createGame());
  game = logic.hint(game);
  assert.equal(game.hintsLeft, 1);
  assert.equal(logic.hint(game), game);
});

test('untimed clock counts up past the timed limit', () => {
  const game = logic.tick(logic.createGame(), 3659.9);
  assert.equal(game.status, 'playing');
  assert.equal(game.remaining, null);
  assert.equal(logic.formatTime(game.elapsed), '60:59');
  assert.equal(logic.formatTime(0), '00:00');
});

test('timed clock clamps at zero, locks actions, and can be retried', () => {
  let game = logic.createGame({mode: 'timed', duration: 10});
  game = logic.tick(game, 9.75);
  assert.equal(game.remaining, .25);
  game = logic.tick(game, 4);
  assert.equal(game.remaining, 0);
  assert.equal(game.totalElapsed, 10);
  assert.equal(game.status, 'lost');
  assert.equal(logic.tick(game), game);
  assert.equal(logic.hint(game), game);
  assert.equal(find(game, scenes[0].differences[0]), game);
  assert.equal(logic.nextRound(game), game);
  assert.deepEqual(logic.restartRound(game), logic.createGame({mode: 'timed', duration: 10}));
});

test('a reset preserves the previous round checkpoint exactly', () => {
  const first = solve(logic.tick(logic.createGame({mode: 'timed'}), 7.5));
  const second = logic.nextRound(first);
  const partial = logic.hint(find(logic.tick(second, 11), scenes[1].differences[0]));
  assert.equal(partial.totalElapsed, 18.5);
  assert.equal(partial.score, first.score + 50);
  assert.deepEqual(logic.restartRound(partial), second);
  assert.equal(logic.restartRound(partial).hintsLeft, 2);
});

for (const mode of ['timed', 'untimed']) {
  for (let sceneIndex = 0; sceneIndex < scenes.length; sceneIndex++) {
    test('complete ' + mode + ' playthrough from ' + scenes[sceneIndex].name, () => {
      let game = logic.createGame({mode, sceneIndex});
      let score = 0;
      let finds = 0;
      for (let i = 0; i < 6; i++) {
        assert.equal(game.round, i + 1);
        assert.equal(game.sceneIndex, (sceneIndex + i) % 6);
        assert.equal(game.found.length, 0);
        assert.equal(game.hintsLeft, 2);
        assert.equal(game.streak, 0);
        assert.equal(game.elapsed, 0);
        assert.equal(game.remaining, mode === 'timed' ? 90 : null);
        const ds = logic.sceneFor(game).differences;
        for (const [j, d] of ds.entries()) {
          game = find(logic.tick(game, 2), d);
          score += [100, 125, 150, 175, 200, 200, 200, 200][j];
          finds++;
          assert.equal(game.score, score);
        }
        assert.equal(game.status, i === 5 ? 'won' : 'round-complete');
        assert.equal(game.completedFinds + game.found.length, finds);
        assert.equal(game.totalElapsed, 2 * finds);
        assert.equal(logic.tick(game, 120), game);
        assert.equal(logic.click(game, 0, 0), game);
        assert.equal(logic.hint(game), game);
        if (i < 5) game = logic.nextRound(game);
      }
      assert.equal(game.status, 'won');
      assert.equal(logic.nextRound(game), game);
      assert.equal(new Set([...game.completedScenes, game.sceneIndex]).size, 6);
    });
  }
}

test('offline entry page and browser globals', () => {
  const html = fs.readFileSync('./game/index.html', 'utf8');
  const scripts = Array.from(html.matchAll(/<script src="\.\/([^"]+)"/g), m => m[1]);
  assert.deepEqual(scripts, ['scenes.js', 'logic.js', 'game.js']);
  assert.doesNotMatch(html, /(?:src|href)="https?:|@import|fetch\(/);
  const ctx = vm.createContext({window: {}});
  for (const script of scripts.slice(0, 2)) {
    vm.runInContext(fs.readFileSync('./game/' + script, 'utf8'), ctx);
  }
  assert.equal(ctx.window.SpotScenes.length, 6);
  assert.equal(ctx.window.SpotLogic.createGame().status, 'playing');
  const ui = fs.readFileSync('./game/game.js', 'utf8');
  new vm.Script(ui);
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of ui.matchAll(/(?:byId|listen)\('([^']+)'/g)) assert.ok(ids.includes(id), id);
});

// Exercise the UI event handlers without launching a browser. This small test
// double supplies only the DOM operations used by the game and a manual clock.
function interfaceFixture() {
  const html = fs.readFileSync('./game/index.html', 'utf8');
  let now = 0;
  let timer;
  let finish;
  const elements = new Map();
  const lists = {};
  function element() {
    const events = {};
    const children = {};
    const attributes = {};
    const classes = new Set();
    return {
      dataset: {}, open: false, textContent: '',
      addEventListener(type, handler) { events[type] = handler; },
      dispatch(type, data = {}) { events[type]?.({preventDefault() {}, ...data}); },
      click(data) { if (!this.disabled) this.dispatch('click', data); },
      showModal() { this.open = true; },
      close() { this.open = false; },
      matches() { return true; },
      focus() {
        document.activeElement?.dispatch('blur');
        document.activeElement = this;
        this.dispatch('focus');
      },
      classList: {
        toggle(name, on) { if (on) classes.add(name); else classes.delete(name); },
        contains(name) { return classes.has(name); }
      },
      setAttribute(name, value) { attributes[name] = value; },
      getAttribute(name) { return attributes[name]; },
      set innerHTML(markup) {
        this.markup = markup;
        for (const c of ['tile', 'pip']) {
          const count = markup.split('class="' + c + '"').length - 1;
          if (count) lists['.' + c] = Array.from({length: count}, element);
        }
        this.firstElementChild = {remove() {}};
      },
      get innerHTML() { return this.markup; },
      querySelector(selector) { return children[selector] ??= element(); },
      getBoundingClientRect() { return {left: 25, top: 60, width: 320, height: 240}; }
    };
  }
  const document = element();
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) elements.set(id, element());
  const get = id => elements.get(id);
  lists['.panel'] = [element(), element()];
  lists['[data-mode]'] = ['untimed', 'timed'].map(mode => Object.assign(element(), {dataset: {mode}}));
  lists['[data-dismiss]'] = ['picker','picker','reset'].map(id => Object.assign(element(), {closest: () => get(id)}));
  document.getElementById = get;
  document.querySelectorAll = selector => lists[selector] || [];
  const context = vm.createContext({
    window: {matchMedia: () => ({matches: false})},
    document, performance: {now: () => now},
    setInterval(callback) { timer = callback; },
    setTimeout(callback, delay) { if (delay === 750) finish = callback; },
    clearTimeout() {}
  });
  for (const file of ['scenes.js', 'logic.js', 'game.js']) {
    vm.runInContext(fs.readFileSync('./game/' + file, 'utf8'), context, {filename: file});
  }
  return {
    get, lists, document,
    advance(seconds) { now += 1000 * seconds; timer(); },
    finish() { finish(); },
    key(key) { document.dispatch('keydown', {key}); },
    click(d, side = 0) {
      lists['.panel'][side].click({clientX: 25 + d.x / 2, clientY: 60 + d.y / 2});
    }
  };
}

test('UI scales pointer coordinates and draws each find on both panels', () => {
  const ui = interfaceFixture();
  const ds = scenes[0].differences;
  ui.advance(10);
  assert.equal(ui.get('time').textContent, '00:00');
  ui.click(ds[0], 1);
  ui.click(ds[0], 0);
  assert.equal(ui.get('score').textContent, '100');
  for (const panel of ui.lists['.panel']) {
    const marks = panel.querySelector('.markers').querySelector('.marks');
    assert.match(marks.innerHTML, /translate\(66 145\)/);
  }
  ui.click(ds[1]);
  ui.advance(2);
  assert.equal(ui.get('time').textContent, '00:02');
  assert.equal(ui.get('score').textContent, '225');
  ui.get('hint').click();
  ui.get('hint').click();
  assert.equal(ui.get('score').textContent, '125');
  assert.ok(ui.get('hint').disabled);
  assert.equal(ui.get('amount').textContent, '2 / 7 found');
  ui.get('restart').click();
  assert.ok(ui.get('reset').open);
  ui.get('confirm').click();
  assert.equal(ui.get('score').textContent, '0');
  assert.equal(ui.get('amount').textContent, '0 / 7 found');
});

test('UI keyboard play and advance from the summary dialog', () => {
  const ui = interfaceFixture();
  // From (320,240) move to (288,160), over the golden sparkle.
  for (let i = 0; i < 2; i++) ui.key('ArrowLeft');
  for (let i = 0; i < 5; i++) ui.key('ArrowUp');
  ui.key('Enter');
  assert.equal(ui.get('score').textContent, '100');
  assert.equal(ui.get('amount').textContent, '1 / 7 found');
  for (const d of scenes[0].differences) ui.click(d, 1);
  ui.finish();
  assert.ok(ui.get('summary').open);
  ui.get('next').click();
  assert.equal(ui.get('title').textContent, scenes[1].name);
  assert.equal(ui.get('amount').textContent, '0 / 6 found');
});

test('UI starts selected mode and scene, pauses in the menu, times out, retries', () => {
  const ui = interfaceFixture();
  ui.get('menu').click();
  ui.lists['[data-mode]'][1].click();
  ui.lists['.tile'][3].click();
  ui.get('start').click();
  assert.equal(ui.get('title').textContent, scenes[3].name);
  assert.equal(ui.get('time').textContent, '01:30');
  ui.advance(20);
  ui.get('select').click();
  ui.advance(100);
  ui.lists['[data-dismiss]'][0].click();
  assert.equal(ui.get('time').textContent, '01:10');
  ui.advance(70);
  assert.equal(ui.get('time').textContent, '00:00');
  assert.ok(ui.get('summary').open);
  assert.equal(ui.get('next').textContent, 'Try again');
  ui.get('next').click();
  assert.equal(ui.get('time').textContent, '01:30');
  assert.ok(!ui.get('summary').open);
});

console.log('PASS ' + passed + (failed ? ' | FAIL ' + failed : ' | 0 failures'));
if (failed) process.exitCode = 1;

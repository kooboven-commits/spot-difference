/*
 * All actions return the next state. The caller supplies elapsed seconds,
 * so the same run can be replayed without a clock, screen or random seed.
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./scenes.js'));
  } else {
    root.SpotLogic = factory(root.SpotScenes);
  }
})(typeof window !== 'undefined' ? window : globalThis, function (scenes) {
  'use strict';

  const ROUND_SECONDS = 90;
  const HINTS = 2;
  const FIND = 100;
  const MISS = -25;
  const HINT = -50;

  function startRound(previous, round, sceneIndex) {
    return {
      ...previous,
      round,
      sceneIndex,
      roundStartScore: previous.score,
      roundStartTime: previous.totalElapsed,
      found: [],
      hinted: [],
      hintsLeft: HINTS,
      streak: 0,
      elapsed: 0,
      remaining: previous.mode === 'timed' ? previous.duration : null,
      status: 'playing',
      event: { type: 'start' }
    };
  }

  function createGame(options = {}) {
    const first = options.sceneIndex ?? 0;
    const duration = options.duration ?? ROUND_SECONDS;
    const mode = options.mode ?? 'untimed';
    if (!Number.isInteger(first) || !scenes[first]) throw new RangeError('Unknown scene');
    if (!Number.isFinite(duration) || duration <= 0) throw new RangeError('Invalid round duration');
    if (!['timed', 'untimed'].includes(mode)) throw new RangeError('Unknown game mode');
    return startRound({
      mode,
      duration,
      first,
      score: 0,
      totalElapsed: 0,
      completedFinds: 0,
      completedScenes: []
    }, 1, first);
  }

  function sceneFor(game) {
    return scenes[game.sceneIndex];
  }

  function hitTest(scene, x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    if (x < 0 || y < 0 || x > 640 || y > 480) return null;
    return scene.differences.find(d => {
      const dx = d.x - x;
      const dy = d.y - y;
      return dx * dx + dy * dy <= d.r * d.r;
    }) || null;
  }

  function bonusFor(streak) {
    return Math.min(100, Math.max(0, streak - 1) * 25);
  }

  function click(game, x, y) {
    if (game.status !== 'playing' || !Number.isFinite(x) || !Number.isFinite(y) ||
        x < 0 || y < 0 || x > 640 || y > 480) return game;
    const scene = sceneFor(game);
    const d = hitTest(scene, x, y);
    if (!d) {
      return {
        ...game,
        streak: 0,
        score: game.score + MISS,
        event: { type: 'miss', points: MISS, x, y }
      };
    }
    if (game.found.includes(d.id)) return game;
    const found = game.found.concat(d.id);
    const streak = game.streak + 1;
    const points = FIND + bonusFor(streak);
    const complete = found.length === scene.differences.length;
    const final = game.round === scenes.length;
    return {
      ...game,
      streak,
      score: game.score + points,
      found,
      status: complete ? (final ? 'won' : 'round-complete') : 'playing',
      event: { type: 'found', id: d.id, points, description: d.description }
    };
  }

  // Hints mark a region. It still takes a click to claim the find.
  function hintTarget(game) {
    if (!game.hintsLeft || game.status !== 'playing') return null;
    return sceneFor(game).differences.find(d =>
      !game.found.includes(d.id) && !game.hinted.includes(d.id)) || null;
  }

  function hint(game) {
    const target = hintTarget(game);
    if (!target) return game;
    return {
      ...game,
      score: game.score + HINT,
      streak: 0,
      hinted: game.hinted.concat(target.id),
      hintsLeft: game.hintsLeft - 1,
      event: { type: 'hint', points: HINT, id: target.id }
    };
  }

  function tick(game, seconds = 1) {
    if (game.status !== 'playing' || !Number.isFinite(seconds) || seconds <= 0) return game;
    const timed = game.mode === 'timed';
    const elapsed = timed ? Math.min(game.duration, game.elapsed + seconds) : game.elapsed + seconds;
    const remaining = timed ? game.duration - elapsed : null;
    const next = { ...game, elapsed, remaining, totalElapsed: game.roundStartTime + elapsed };
    if (timed && remaining === 0) {
      next.status = 'lost';
      next.event = { type: 'timeout' };
    }
    return next;
  }

  function nextRound(game) {
    if (game.status !== 'round-complete') return game;
    const index = (game.sceneIndex + 1) % scenes.length;
    return startRound({
      ...game,
      completedFinds: game.completedFinds + game.found.length,
      completedScenes: game.completedScenes.concat(game.sceneIndex)
    }, game.round + 1, index);
  }

  // A retry restores the checkpoint. Points can't be earned twice by replaying.
  function restartRound(game) {
    return startRound({
      ...game,
      score: game.roundStartScore,
      totalElapsed: game.roundStartTime
    }, game.round, game.sceneIndex);
  }

  function formatTime(seconds) {
    const whole = Math.max(0, Math.floor(seconds));
    const pad = n => String(n).padStart(2, '0');
    return pad(Math.floor(whole / 60)) + ':' + pad(whole % 60);
  }

  return Object.freeze({
    ROUND_SECONDS, HINTS, createGame, sceneFor, hitTest, bonusFor, click,
    hintTarget, hint, tick, nextRound, restartRound, formatTime
  });
});

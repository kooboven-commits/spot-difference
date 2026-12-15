(function () {
  'use strict';
  const scenes = window.SpotScenes;
  const rules = window.SpotLogic;
  const byId = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const listen = (id, fn) => byId(id).addEventListener('click', fn);
  const panels = all('.panel');
  const layers = panels.map(panel => panel.querySelector('.markers'));
  const picker = byId('picker');
  const summary = byId('summary');
  const reset = byId('reset');
  const icons = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const total = scenes.reduce((sum, scene) => sum + scene.differences.length, 0);
  const cursor = { x: 320, y: 240, visible: false };
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const prompt = (isTouch ? 'Tap' : 'Click') + ' either picture to mark a difference';
  let game = rules.createGame();
  let selected = 0;
  let mode = game.mode;
  let started = false;
  let lastTick = null;
  let finishTimeout;
  let captionTimeout;
  let soundOn = true;
  let audio;

  // A short bell tone with a soft attack. Audio is initialized by a user gesture.
  function play(notes) {
    if (!soundOn) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audio = audio || new Audio();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      notes.forEach((pitch, i) => {
        const oscillator = audio.createOscillator();
        const envelope = audio.createGain();
        const t = audio.currentTime + i * .085;
        oscillator.type = 'sine';
        oscillator.frequency.value = pitch;
        envelope.gain.setValueAtTime(.001, t);
        envelope.gain.exponentialRampToValueAtTime(.09, t + .01);
        envelope.gain.exponentialRampToValueAtTime(.001, t + .26);
        oscillator.connect(envelope);
        envelope.connect(audio.destination);
        oscillator.start(t);
        oscillator.stop(t + .27);
      });
    } catch (_) {
      // Keep the game playable when the browser disallows audio.
    }
  }

  function captions(text, transient = false) {
    clearTimeout(captionTimeout);
    byId('caption').textContent = text;
    if (transient) {
      captionTimeout = setTimeout(() => {
        byId('caption').textContent = cursor.visible ? 'Arrows to move · Enter to mark · Shift for fine steps' : prompt;
      }, 1800);
    }
  }

  function drawClock() {
    const timed = game.mode === 'timed';
    const stamp = rules.formatTime(timed ? Math.ceil(game.remaining) : game.elapsed);
    if (byId('time').textContent !== stamp) byId('time').textContent = stamp;
    byId('timer').classList.toggle('urgent', timed && game.remaining <= 10);
  }

  function drawHud() {
    const scene = rules.sceneFor(game);
    byId('score').textContent = game.score.toLocaleString('en-US');
    byId('hints').textContent = game.hintsLeft;
    byId('hint').disabled = !rules.hintTarget(game);
    byId('hint').setAttribute('aria-label', 'Hint, ' + game.hintsLeft + ' left, costs 50 points');
    byId('amount').textContent = game.found.length + ' / ' + scene.differences.length + ' found';
    all('.pip').forEach((pip, i) => pip.classList.toggle('found', i < game.found.length));
    drawClock();
  }

  function drawCursor() {
    const cross = cursor.visible ?
      '<circle r="15" fill="none" stroke="white" stroke-width="5"/>' +
      '<circle r="15" fill="none" stroke="#302536" stroke-width="2.5"/>' +
      '<path d="M-9 0H9M0 -9V9" stroke="white" stroke-width="5"/>' +
      '<path d="M-9 0H9M0 -9V9" stroke="#302536" stroke-width="2.5"/>' : '';
    layers.forEach(svg => {
      const pointer = svg.querySelector('.cursor');
      pointer.setAttribute('transform', 'translate(' + cursor.x + ' ' + cursor.y + ')');
      pointer.innerHTML = cross;
    });
  }

  function marker(d, found, fresh) {
    const r = d.r + 3;
    const a = Math.round(r * .74);
    const x = d.x + a > 624 ? -a : a;
    const y = d.y - a < 16 ? a : -a;
    const ring = (color, width) => `<circle r="${r}" stroke="${color}" stroke-width="${width}"/>`;
    const badge = `<g transform="translate(${x} ${y})">
      <circle r="13.5" fill="#68e8a8" stroke="#302536" stroke-width="2.8"/>
      <path d="M-6 0L-1 5L7 -5" stroke="#302536" stroke-width="3.6"/></g>`;
    const shape = found ?
      ring('#302536', 8.5) + ring('#72efb0', 4.8) + badge :
      `<g class="ring" stroke-dasharray="9 7">${ring('#302536', 8)}${ring('#ffdb42', 5)}</g>`;
    return `<g transform="translate(${d.x} ${d.y})" fill="none"><g class="${fresh ? 'pop' : ''}">${shape}</g></g>`;
  }

  function drawMarkers(fresh) {
    const markup = rules.sceneFor(game).differences.map(d => {
      const found = game.found.includes(d.id);
      return found || game.hinted.includes(d.id) ? marker(d, found, fresh === d.id) : '';
    }).join('');
    layers.forEach(svg => { svg.querySelector('.marks').innerHTML = markup; });
  }

  function floatingText(index, x, y, event) {
    const good = event.type === 'found';
    const color = good ? '#95ffd1' : '#ff9f91';
    const sign = good ? '+' : '';
    const cross = good ? '' :
      `<path d="M-11 -11L11 11M-11 11L11 -11" stroke="white" stroke-width="10"/>
       <path d="M-11 -11L11 11M-11 11L11 -11" stroke="#e94f44" stroke-width="6"/>`;
    const feedback = layers[index].querySelector('.feedback');
    feedback.innerHTML = `<g><g transform="translate(${x} ${y})">${cross}</g>
      <text x="${clamp(x, 45, 595)}" y="${y < 80 ? y + 57 : y - 26}" paint-order="stroke"
      fill="${color}" stroke="#302536" stroke-width="6" text-anchor="middle"
      font-size="29" font-weight="900">${sign}${event.points}</text></g>`;
    const flash = feedback.firstElementChild;
    setTimeout(() => flash.remove(), 900);
  }

  function paused() {
    return picker.open || reset.open || summary.open || document.hidden;
  }

  // Use the monotonic clock instead of counting callbacks. Slow frames and
  // clicks between ticks must never buy extra time on a timed round.
  function syncClock(now = performance.now()) {
    if (game.status !== 'playing' || !started || paused()) {
      lastTick = null;
      return;
    }
    if (lastTick !== null) {
      game = rules.tick(game, (now - lastTick) / 1000);
      drawClock();
    }
    lastTick = now;
    if (game.status === 'lost') {
      play([392, 330, 262]);
      drawHud();
      showResult();
    }
  }

  function beginInput() {
    if (paused() || game.status !== 'playing') return false;
    started = true;
    syncClock();
    return game.status === 'playing';
  }

  function beginScene(next) {
    clearTimeout(finishTimeout);
    for (const dialog of [picker, summary, reset]) {
      if (dialog.open) dialog.close();
    }
    game = next;
    const scene = rules.sceneFor(game);
    const timed = game.mode === 'timed';
    started = timed;
    lastTick = timed && !document.hidden ? performance.now() : null;
    cursor.visible = false;
    cursor.x = 320;
    cursor.y = 240;
    byId('sceneNumber').textContent = 'Scene ' + (game.sceneIndex + 1) + ' / ' + scenes.length;
    byId('title').textContent = scene.name;
    byId('clockLabel').textContent = timed ? 'Time left' : 'Time elapsed';
    byId('timer').title = timed ? 'Time remaining in this scene' : 'Time spent on this scene';
    byId('pips').innerHTML = scene.differences.map(() => '<span class="pip">' + icons('check') + '</span>').join('');
    panels.forEach((panel, i) => {
      panel.querySelector('.picture').innerHTML = scene.render(i ? 'right' : 'left');
      layers[i].innerHTML = '<g class="marks"></g><g class="feedback"></g><g class="cursor"></g>';
    });
    drawHud();
    captions(prompt);
    byId('live').textContent = scene.name + '. Find ' + scene.differences.length + ' differences.';
  }

  function mark(index, x, y) {
    if (!beginInput()) return;
    const next = rules.click(game, x, y);
    if (next === game) return;
    game = next;
    const event = game.event;
    const good = event.type === 'found';
    floatingText(index, x, y, event);
    if (good) {
      drawMarkers(event.id);
      play(game.status === 'playing' ? [660, 880] : [523, 659, 784, 1047]);
      const extra = rules.bonusFor(game.streak);
      captions(extra > 0 ? game.streak + ' in a row! +' + extra + ' bonus points' : 'Nice find! +100 points', true);
    } else {
      play([208, 165]);
      captions('Try another spot · −25 points', true);
    }
    drawHud();
    byId('live').textContent = (good ? event.description : 'Miss.') + ' Score ' + game.score + '. ' + byId('amount').textContent;
    if (game.status !== 'playing') finishTimeout = setTimeout(showResult, 750);
  }

  panels.forEach((panel, i) => {
    panel.addEventListener('click', event => {
      const rect = panel.querySelector('.picture').getBoundingClientRect();
      const x = (event.clientX - rect.left) * 640 / rect.width;
      const y = (event.clientY - rect.top) * 480 / rect.height;
      if (x < 0 || x > 640 || y < 0 || y > 480) return;
      Object.assign(cursor, {x, y, visible: false});
      drawCursor();
      mark(i, x, y);
    });
    panel.addEventListener('focus', () => {
      if (panel.matches(':focus-visible')) {
        cursor.visible = true;
        drawCursor();
        captions('Arrows to move · Enter to mark · Shift for fine steps');
      }
    });
    panel.addEventListener('blur', () => {
      cursor.visible = false;
      drawCursor();
      captions(prompt);
    });
  });

  const directions = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
  document.addEventListener('keydown', event => {
    if (paused() || event.ctrlKey || event.metaKey || event.altKey || game.status !== 'playing') return;
    const index = panels.indexOf(document.activeElement);
    if (Object.hasOwn(directions, event.key)) {
      event.preventDefault();
      if (!beginInput()) return;
      if (index < 0) panels[0].focus({preventScroll: true});
      const [dx, dy] = directions[event.key];
      const step = event.shiftKey ? 4 : 16;
      cursor.x = clamp(cursor.x + step * dx, 0, 640);
      cursor.y = clamp(cursor.y + step * dy, 0, 480);
      cursor.visible = true;
      drawCursor();
      captions('Arrows to move · Enter to mark · Shift for fine steps');
    } else if (index !== -1 && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      if (!event.repeat) {
        cursor.visible = true;
        drawCursor();
        mark(index, cursor.x, cursor.y);
      }
    }
  });

  listen('hint', () => {
    if (!beginInput()) return;
    const next = rules.hint(game);
    if (next === game) return;
    game = next;
    const target = rules.sceneFor(game).differences.find(d => d.id === game.event.id);
    play([523, 784]);
    drawMarkers(target.id);
    drawHud();
    captions('Look inside the yellow rings · −50 points', true);
    byId('live').textContent = 'Look near ' + target.x + ', ' + target.y + '. ' + game.hintsLeft + ' hints left.';
  });

  listen('sound', () => {
    soundOn = !soundOn;
    byId('sound').setAttribute('aria-pressed', String(soundOn));
    byId('sound').title = soundOn ? 'Mute sounds' : 'Enable sounds';
    byId('sound').querySelector('use').setAttribute('href', soundOn ? '#soundOn' : '#soundOff');
    if (soundOn) play([660, 880]);
  });

  function showResult() {
    const lost = game.status === 'lost';
    const won = game.status === 'won';
    const scene = rules.sceneFor(game);
    byId('resultTitle').textContent = lost ? 'Time’s up!' : won ? 'You found them all!' : 'Scene complete!';
    byId('summaryText').textContent = lost ?
      'Try ' + scene.name + ' again with a fresh timer.' :
      won ? 'All six scenes complete. What an eye for detail!' :
      scene.name + ' complete. Next up, ' + scenes[(game.sceneIndex + 1) % scenes.length].name + '.';
    byId('resultFound').textContent = (game.completedFinds + game.found.length) + ' / ' + total;
    byId('resultScore').textContent = game.score.toLocaleString('en-US');
    byId('resultTime').textContent = rules.formatTime(game.totalElapsed);
    byId('next').textContent = lost ? 'Try again' : won ? 'Play again' : 'Next scene';
    summary.querySelector('use').setAttribute('href', lost ? '#watch' : '#star');
    if (!summary.open && !picker.open) {
      summary.showModal();
      byId('next').focus();
    }
  }

  function updatePicker() {
    all('[data-mode]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    });
    all('.tile').forEach((tile, index) => {
      tile.setAttribute('aria-pressed', String(index === selected));
    });
    byId('modeInfo').textContent = mode === 'timed' ?
      rules.ROUND_SECONDS + ' seconds per scene. Choose where to start.' :
      'Take your time. Choose where to start.';
  }

  function openPicker() {
    syncClock();
    if (game.status !== 'playing' && !summary.open) return;
    if (summary.open) summary.close();
    lastTick = null;
    mode = game.mode;
    selected = game.sceneIndex;
    byId('tiles').innerHTML = scenes.map((scene, index) => {
      const completed = game.completedScenes.includes(index) ||
        (game.sceneIndex === index && game.found.length === scene.differences.length);
      const done = completed ? '<span class="done" aria-label="Completed">✓</span>' : '';
      return '<button class="tile" aria-label="' + scene.name + '">' + scene.render('left') + done + scene.name + '</button>';
    }).join('');
    all('.tile').forEach((tile, index) => tile.addEventListener('click', () => {
      selected = index;
      updatePicker();
    }));
    updatePicker();
    picker.showModal();
    all('.tile')[selected].focus({preventScroll: true});
  }

  function dismiss(dialog) {
    dialog.close();
    if (game.status !== 'playing') showResult();
    else syncClock();
  }

  listen('menu', openPicker);
  listen('select', openPicker);
  listen('summaryMenu', openPicker);
  listen('start', () => beginScene(rules.createGame({mode, sceneIndex: selected})));
  listen('restart', () => {
    syncClock();
    if (game.status === 'playing') {
      lastTick = null;
      reset.showModal();
    }
  });
  listen('confirm', () => beginScene(rules.restartRound(game)));
  listen('next', () => {
    if (game.status === 'lost') beginScene(rules.restartRound(game));
    else if (game.status === 'won') beginScene(rules.createGame({mode: game.mode, sceneIndex: game.first}));
    else beginScene(rules.nextRound(game));
  });
  all('[data-dismiss]').forEach(button => {
    button.addEventListener('click', () => dismiss(button.closest('dialog')));
  });
  all('[data-mode]').forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.mode;
    updatePicker();
  }));
  [picker, reset, summary].forEach(dialog => {
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (dialog === summary) openPicker();
      else dismiss(dialog);
    });
  });

  document.addEventListener('visibilitychange', () => {
    lastTick = null;
    if (!document.hidden) syncClock();
  });
  beginScene(game);
  setInterval(syncClock, 125);
})();

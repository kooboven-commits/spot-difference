(function () {
  'use strict';
  const game = PostcardGame;
  const app = document.querySelector('#app');
  const dialog = document.querySelector('#round-dialog');
  const arrow = '<span aria-hidden="true">→</span>';
  let state, mode = 'timed', preview = false, clock, lastTick, effect, hintSpot, cursor;
  const total = game.rounds.reduce((sum, round) => sum + round.differences.length, 0);
  const fmt = value => Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
  const points = value => value.toLocaleString('en-US');
  const svg = (index, side, attrs = '') => `<svg viewBox="0 0 600 400" ${attrs}>${drawPostcard(index, side)}</svg>`;
  const buttons = (choices, active) => choices.map(([id, label]) =>
    `<button type="button" class="mode" data-mode="${id}" aria-pressed="${active === id}">${label}</button>`).join('');
  const modeHelp = () => mode === 'timed' ? 'Beat the clock. A wrong guess costs 5 seconds.' : 'Take your time with every postcard.';
  const currentRound = () => game.rounds[state.index];

  function menu() {
    app.innerHTML = `<section class="menu">
      <div class="hero">
        <div class="eyebrow">The observation club</div>
        <h1>Postcard<br><em>Paradox</em></h1>
        <p>Two postcards from the same place. A few details took a different trip. Can you spot what changed?</p>
        <div class="mode-controls" role="group" aria-label="Game mode">${buttons([['timed','Timed trip'],['relaxed','Untimed trip']], mode)}</div>
        <div class="hintline" id="mode-help">${modeHelp()}</div>
        <button class="primary" type="button" id="start">Start the trip ${arrow}</button>
      </div>
      <div class="postcards" aria-hidden="true">
        <figure class="postcard back">${svg(2,0)}<figcaption>Shell Bay <span>Postcard 03</span></figcaption></figure>
        <figure class="postcard front">${svg(0,0)}<figcaption>Greetings from Rue des Lilas <span>Postcard 01</span></figcaption></figure>
        <div class="stamp">FIND ALL<b>${total}</b>DETAILS</div>
      </div>
    </section>`;
    app.querySelectorAll('[data-mode]').forEach(button => button.onclick = () => {
      mode = button.dataset.mode;
      app.querySelectorAll('[data-mode]').forEach(choice => choice.setAttribute('aria-pressed', choice === button));
      document.querySelector('#mode-help').textContent = modeHelp();
    });
    document.querySelector('#start').onclick = begin;
  }

  function begin() {
    clearHash();
    preview = false;
    state = game.start(mode);
    play();
    app.querySelector('.board svg').focus({preventScroll:true});
  }

  function clearHash() {
    if (location.hash && location.hash !== '#menu') history.replaceState(null, '', '#menu');
  }

  function play() {
    clearTimeout(effect);
    hintSpot = null;
    cursor = [null, null];
    const round = currentRound();
    const trail = game.rounds.map((_, i) => `<i class="${i < state.index ? 'past' : i === state.index ? 'here' : ''}"></i>`).join('');
    app.innerHTML = `<section class="play" aria-label="Find differences">
      <div class="playhead">
        <div><div class="kicker play-kicker">Postcard ${String(state.index+1).padStart(2,'0')} / 06 <span class="round-trail" aria-hidden="true">${trail}</span></div>
          <h1>${round.title}</h1><p class="place">${round.note}</p></div>
        <div class="stats">
          <div class="stat" id="clock"><span class="stat-label">${state.mode === 'timed' ? 'Time left' : 'Elapsed'}</span><b id="time"></b></div>
          <div class="stat"><span class="stat-label">Score</span><b id="score"></b></div>
          <div class="stat"><span class="stat-label">Streak</span><b id="streak"></b></div>
        </div>
      </div>
      <div class="boards">${['Original','Altered'].map((name, side) =>
        `<figure class="board"><figcaption><span class="panel-tag"><span class="panel-letter">${side ? 'B' : 'A'}</span> ${name}</span><small>${round.place}</small></figcaption>
        ${svg(state.index, side, `tabindex="0" role="img" aria-label="${name} postcard. Use arrows to move the cursor and Enter or Space to select."`)}</figure>`).join('')}</div>
      <div class="playbar">
        <div class="progress"><span id="found"></span><span class="pips" id="pips" aria-hidden="true"></span></div>
        <p id="feedback" class="feedback" role="status">Click either postcard to mark a difference.</p>
        <button class="secondary" type="button" id="hint" title="A hint costs 50 points and resets your streak"></button>
      </div>
    </section>`;
    app.querySelectorAll('.board svg').forEach((board, side) => {
      board.insertAdjacentHTML('beforeend','<g class="marks" pointer-events="none"></g>');
      board.addEventListener('click', event => {
        const pt = new DOMPoint(event.clientX,event.clientY).matrixTransform(board.getScreenCTM().inverse());
        guess(pt.x,pt.y,side);
      });
      board.addEventListener('keydown', event => {
        const steps = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
        const move = steps[event.key];
        if (!move && event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        cursor[side] ??= { x: 300, y: 200 };
        const pt = cursor[side];
        if (!move) return guess(pt.x,pt.y,side);
        const step = event.shiftKey ? 4 : 16;
        pt.x = Math.max(0,Math.min(600,pt.x+move[0]*step));
        pt.y = Math.max(0,Math.min(400,pt.y+move[1]*step));
        paint();
      });
      board.addEventListener('blur', () => { cursor[side] = null; paint(); });
    });
    document.querySelector('#hint').onclick = showHint;
    update();
    resumeClock();
  }

  function resumeClock() {
    clearInterval(clock);
    if (preview || state.phase !== 'playing') return;
    lastTick = performance.now();
    clock = setInterval(syncClock, 125);
  }

  function syncClock() {
    if (preview || state.phase !== 'playing') return;
    const spent = Math.floor((performance.now() - lastTick) / 1000);
    if (!spent) return;
    lastTick += spent * 1000;
    game.tick(state, spent);
    updateStats();
    if (state.phase === 'round') roundSummary();
  }

  function unfreeze() {
    if (preview) {
      preview = false;
      resumeClock();
    }
    syncClock();
  }

  function updateStats() {
    document.querySelector('#time').textContent = fmt(state.mode === 'timed' ? state.time : state.elapsed);
    document.querySelector('#score').textContent = points(state.score);
    document.querySelector('#streak').textContent = state.streak + '×';
    document.querySelector('#clock').classList.toggle('low',state.mode === 'timed' && state.time <= 15);
  }

  function update(miss) {
    updateStats();
    const limit = currentRound().differences.length;
    document.querySelector('#found').textContent = `${state.found.length} / ${limit} found`;
    document.querySelector('#pips').innerHTML = Array.from({ length: limit }, (_, i) =>
      `<i class="${i < state.found.length ? 'found' : ''}"></i>`).join('');
    const hint = document.querySelector('#hint');
    hint.disabled = state.roundHints >= 2;
    hint.textContent = `✧ Hint (${2-state.roundHints})`;
    paint(miss);
  }

  function ring(x,y,r,className) {
    return `<circle cx="${x}" cy="${y}" r="${r}" class="${className}"/>`;
  }

  function paint(miss) {
    const spots = currentRound().differences;
    app.querySelectorAll('.marks').forEach((marks, side) => {
      const at = (i, cls, extra = 0) => {
        const spot = spots[i];
        return ring(side ? spot.bx : spot.x, side ? spot.by : spot.y, spot.radius + extra, cls);
      };
      const pt = cursor[side];
      marks.innerHTML = state.found.map(i => at(i,'marker-outline')+at(i,'marker-ring')).join('') +
        (hintSpot === null ? '' : at(hintSpot,'hint-ring',10)) +
        (miss?.side === side ? ring(miss.x,miss.y,13,'miss-ring') : '') +
        (pt ? `<path d="M${pt.x-9} ${pt.y}h18m-9-9v18" stroke="#2e203a" stroke-width="4"/><path d="M${pt.x-9} ${pt.y}h18m-9-9v18" stroke="#fff6d2" stroke-width="2"/>` : '');
    });
  }

  function feedback(message, tone = '') {
    const node = document.querySelector('#feedback');
    node.textContent = message;
    node.className = `feedback ${tone}`;
  }

  function guess(x,y,side) {
    unfreeze();
    const result = game.click(state,x,y,side);
    if (result.type === 'ignore') return;
    if (result.type === 'repeat') return feedback('You already found that detail.');
    if (result.type === 'miss') {
      feedback(state.mode === 'timed' ? 'Wrong guess · −25 points and −5 seconds' : 'Wrong guess · −25 points', 'bad');
      update({ x,y,side });
      setTimeout(() => {
        if (state?.phase === 'playing') paint();
      }, 500);
    } else {
      if (hintSpot === result.index) hintSpot = null;
      feedback(`${currentRound().differences[result.index].label} found!`, 'good');
      update();
    }
    if (state.phase === 'round') roundSummary();
  }

  function showHint() {
    unfreeze();
    const index = game.hint(state);
    if (index === null) return;
    hintSpot = index;
    feedback('Check inside the dashed circles · −50 points');
    update();
    clearTimeout(effect);
    effect = setTimeout(() => { hintSpot = null; paint(); }, 2800);
  }

  function roundSummary() {
    clearInterval(clock);
    clearTimeout(effect);
    const result = state.results.at(-1);
    const final = state.index === game.rounds.length-1;
    dialog.innerHTML = `<div class="eyebrow">${currentRound().title}</div><h2 id="round-title">${result.cleared ? 'Postcard complete!' : 'Time’s up!'}</h2>
      <p>${result.found} of ${currentRound().differences.length} differences found.${result.bonus ? ` Time bonus +${result.bonus} points.` : ''}</p>
      <button type="button" class="primary">${final ? 'See trip summary' : 'Next postcard'} ${arrow}</button>`;
    dialog.querySelector('button').onclick = () => {
      dialog.close();
      game.next(state);
      if (state.phase === 'complete') {
        complete();
        app.querySelector('#replay').focus();
      } else {
        play();
        app.querySelector('.board svg').focus({preventScroll:true});
      }
    };
    dialog.showModal();
  }

  function complete() {
    const found = state.results.reduce((sum,result) => sum + result.found,0);
    app.innerHTML = `<section class="summary">
      <div><div class="eyebrow">Trip summary</div><h1>Signed,<br><em>sealed.</em></h1>
      <p class="summary-copy">You spotted <strong>${found} of ${total}</strong> differences across six postcards.${found === total ? ' Every detail accounted for.' : ' There are still a few details to discover.'}</p>
      <div class="summary-actions"><button type="button" class="primary" id="replay">Replay the trip ${arrow}</button><button type="button" class="secondary" id="return">Back to menu</button></div></div>
      <div class="scorecard"><div class="eyebrow">Final score · ${state.mode === 'timed' ? 'Timed' : 'Untimed'}</div><h2>${points(state.score)}</h2>
        ${state.results.map((result,i) => `<div class="result-row"><span>${game.rounds[i].title}</span><b class="${result.cleared ? '' : 'partial'}">${result.found} / ${game.rounds[i].differences.length}</b></div>`).join('')}
        <div class="tallies"><span>Best streak <strong>${state.best}×</strong></span><span>Mistakes <strong>${state.misses}</strong></span><span>Hints <strong>${state.hints}</strong></span></div>
      </div>
    </section>`;
    document.querySelector('#replay').onclick = begin;
    document.querySelector('#return').onclick = home;
  }

  function home() {
    clearHash();
    route();
    document.querySelector('#start').focus({preventScroll:true});
  }

  function route() {
    clearInterval(clock);
    clearTimeout(effect);
    if (dialog.open) dialog.close();
    state = game.preview(location.hash);
    preview = Boolean(state);
    if (!state) menu();
    else {
      mode = state.mode;
      if (state.phase === 'complete') complete();
      else play();
    }
  }

  dialog.addEventListener('cancel', event => event.preventDefault());
  document.querySelector('#home').onclick = home;
  window.addEventListener('hashchange', route);
  route();
})();

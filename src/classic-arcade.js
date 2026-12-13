function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const memoryDeck = ['🌈', '🐾', '🦋', '⭐', '🍓', '💎', '⚡', '🌙', '👑', '🎧'];
function memoryStart(expert = false) {
  clearGame();
  const pairs = expert ? 10 : 8;
  const cards = memoryDeck.slice(0, pairs);
  game = {
    type: 'memory',
    cards: shuffle([...cards, ...cards]),
    pairs,
    par: expert ? 14 : 12,
    open: [],
    matched: [],
    moves: 0,
    locked: false,
    preview: false,
    peekUsed: false,
  };
  memoryDraw();
}
function memoryDraw() {
  const g = game;
  if (g?.type !== 'memory') return;
  const complete = g.matched.length === g.cards.length;
  $('#arcgame').innerHTML = `<section class="arcade-skill">
    <div class="minihead"><h2>Memory Match</h2><span class="pill">${g.matched.length / 2}/${g.pairs} pairs · ${g.moves} moves</span></div>
    <div class="arcade-skill-controls">${btn('8 pairs', 'k10deck:8', g.pairs === 8 ? 'gold' : 'secondary')}${btn('10 pairs', 'k10deck:10', g.pairs === 10 ? 'gold' : 'secondary')}${btn('Peek', 'k10peek', 'secondary', g.peekUsed || g.locked || g.open.length || complete ? 'disabled' : '')}</div>
    <div class="memory" style="--columns:${g.pairs === 10 ? 5 : 4}">${g.cards
      .map((card, index) => {
        const matched = g.matched.includes(index),
          visible = matched || g.open.includes(index) || g.preview;
        return `<button data-act="flip:${index}" class="${matched ? 'matched' : visible ? 'open' : ''}" aria-label="${visible ? card : 'Hidden card ' + (index + 1)}" ${visible || g.locked ? 'disabled' : ''}>${visible ? card : '◇'}</button>`;
      })
      .join('')}</div>
    <p role="status">${complete ? (g.moves <= g.par && !g.peekUsed ? 'Board cleared under par without a peek.' : 'Board cleared.') : 'Par ' + g.par + ' moves. One peek reveals the board for two seconds.'}</p>
    ${complete ? btn('Deal again', 'k10deck:' + g.pairs, 'secondary') : ''}
  </section>`;
}
function flip(index) {
  const g = game;
  if (
    g?.type !== 'memory' ||
    g.locked ||
    g.open.includes(index) ||
    g.matched.includes(index) ||
    !g.cards[index]
  )
    return;
  g.open.push(index);
  if (g.open.length === 2) {
    g.moves++;
    g.locked = true;
    later(() => {
      if (game !== g) return;
      if (g.cards[g.open[0]] === g.cards[g.open[1]]) g.matched.push(...g.open);
      g.open = [];
      g.locked = false;
      if (g.matched.length === g.cards.length) {
        const record = 'memoryMoves_' + g.pairs;
        state.counts[record] = Math.min(count(record) || g.moves, g.moves);
        if (g.pairs === 10 && !g.peekUsed) circuitRecord('memory', Math.max(0, 20 - g.moves));
        reward(55, 40, 'memory');
        confetti();
      }
      memoryDraw();
    }, 650);
  }
  memoryDraw();
}
registerActivityActions('k10', (action) => {
  const [command, value] = action.split(':');
  if (game?.type !== 'memory') return;
  if (command === 'k10deck') memoryStart(value === '10');
  if (command === 'k10peek') {
    const g = game;
    if (g.locked || g.peekUsed || g.open.length || g.matched.length === g.cards.length) return;
    g.locked = g.preview = g.peekUsed = true;
    memoryDraw();
    later(() => {
      if (game !== g) return;
      g.locked = g.preview = false;
      memoryDraw();
    }, 2000);
  }
});

const bubbleColors = [
  ['blue', '●', 'Blue'],
  ['coral', '▲', 'Coral'],
  ['mint', '■', 'Mint'],
];
const bubbleSpecial = [
  ['wild', '✦', 'Wild'],
  ['trap', '×', 'Trap'],
];
function bubbleMark(color) {
  const [, symbol] = [...bubbleColors, ...bubbleSpecial].find(([id]) => id === color);
  return `<span class="bubble-mark ${color}">${symbol}</span>`;
}
function bubbleUpdate(g) {
  $('#bubscore').textContent = `${g.score} pts · ${g.combo} combo · ${g.remaining}s`;
  $('#bubble-target').innerHTML = g.sequence.slice(0, 3).map(bubbleMark).join('');
}
function bubbleStart() {
  clearGame();
  const g = {
    type: 'bubble',
    score: 0,
    pops: 0,
    combo: 0,
    best: 0,
    remaining: 24,
    ends: Date.now() + 24000,
    sequence: [],
  };
  game = g;
  function addColors() {
    if (g.sequence.length <= 3) g.sequence.push(...shuffle(bubbleColors.map(([id]) => id)));
  }
  addColors();
  $('#arcgame').innerHTML = `<section class="arcade-skill">
    <div class="minihead"><h2>Bubble Pop</h2><span class="pill" id="bubscore"></span></div>
    <div class="bubble-queue"><strong>Next pops</strong><div id="bubble-target"></div></div>
    <div class="bubblegame" id="bubblefield"></div>
    <p id="bubble-feedback" role="status">Match the symbols in order. Gold stars are wild. Traps break the combo.</p>
  </section>`;
  function spawn() {
    const field = $('#bubblefield');
    if (game !== g || !field) return;
    const layout = shuffle([...bubbleColors, Math.random() < 0.3 ? bubbleSpecial[0] : bubbleSpecial[1]]);
    field.innerHTML = layout
      .map(
        ([id, , label], slot) =>
          `<button class="pop" data-act="pop:${id}" style="--lane:${slot};--float:${Math.round(Math.random() * 45)}px" aria-label="${label} bubble">${bubbleMark(id)}</button>`,
      )
      .join('');
  }
  spawn();
  bubbleUpdate(g);
  intervals.push(setInterval(spawn, 1450));
  intervals.push(
    setInterval(() => {
      if (game !== g || !$('#bubscore')) return;
      g.remaining = Math.max(0, Math.ceil((g.ends - Date.now()) / 1000));
      bubbleUpdate(g);
      if (!g.remaining) {
        clearGame();
        state.counts.bubbleScore = Math.max(count('bubbleScore'), g.score);
        state.counts.bubbleBest = Math.max(count('bubbleBest'), g.pops);
        circuitRecord('bubble', g.best);
        if (g.pops) reward(Math.min(85, g.pops * 3), 20, g.pops >= 10 ? 'bubble' : null);
        $('#arcgame').innerHTML =
          `<section class="arcade-skill"><h2>Round complete</h2><p>${g.score} points · Best combo ${g.best} · Record ${count('bubbleScore')}</p>${btn('Play again', 'v2arc:bubble', 'gold')}</section>`;
      }
    }, 200),
  );

  g.pop = (color, button) => {
    if (!button.isConnected || game !== g || Date.now() >= g.ends) return;
    button.remove();
    if (color === 'wild' || color === g.sequence[0]) {
      g.combo++;
      g.best = Math.max(g.best, g.combo);
      g.score += 10 + Math.min(g.combo - 1, 10) * 2;
      g.pops++;
      g.sequence.shift();
      addColors();
      $('#bubble-feedback').textContent = color === 'wild' ? 'Wild hit. Next symbol!' : `Combo ×${g.combo}`;
      sound(610 + (g.combo % 8) * 45);
    } else {
      g.combo = 0;
      $('#bubble-feedback').textContent =
        color === 'trap'
          ? 'Trap hit. Build a new combo.'
          : 'Wrong symbol. Start with the first symbol in the queue.';
    }
    bubbleUpdate(g);
  };
}

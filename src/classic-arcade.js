function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const memoryThemes = {
  quest: [
    'Adventure',
    '🧭 🗺️ 🏕️ 🏔️ 🏝️ 🏜️ 🏰 🏯 🗿 🧱 🗝️ 💎 👑 🏆 🎒 🥾 🧤 🕶️ 🔦 🕯️ 🔭 🧪 🛸 🚀 🛰️ ⚓ ⛵ 🚂 🚲 🚁 🎈 🎟️ 🎲 🧩 🔔 🪙 📷 🛶 🎣 🪂 🛼 🛹 ⛺ 🌋 🌌 🌙 ⚡ 🌈 ☀️ ⭐',
  ],
  animals: [
    'Animals',
    '🦊 🐶 🐱 🐭 🐹 🐰 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🦉 🦆 🦅 🦜 🦩 🦚 🐺 🦝 🦔 🦦 🐿️ 🦇 🦋 🐝 🐞 🐛 🐌 🐢 🐍 🦎 🐊 🐙 🦀 🦞 🪼 🐬 🐳 🦈 🐟 🦒 🦓 🐘 🦥',
  ],
  food: [
    'Food',
    '🍓 🍒 🍎 🍏 🍐 🍋 🍊 🍉 🍇 🍌 🫐 🍑 🥭 🍍 🥝 🥥 🥑 🍅 🥕 🌽 🥦 🥒 🫑 🧅 🥔 🍄 🫘 🥐 🍞 🥨 🥯 🧀 🍳 🥞 🧇 🍔 🍟 🍕 🌭 🍿 🌮 🍣 🍜 🥟 🍙 🧁 🍰 🍩 🍪 🍦',
  ],
  icons: [
    'Icons',
    '🎨 🎤 🎧 🎷 🎸 🎹 🎺 🥁 🎻 🎬 🎭 🎮 🕹️ 🎯 🎪 🪁 🛟 🏀 ⚽ 🏈 ⚾ 🎾 🏐 🎳 🏓 🏸 🏒 🥊 🏹 ⛸️ 🛷 🎿 🏅 🏵️ 🎖️ 🎁 🎀 🎉 🎊 🎆 🧸 🪀 🪄 🧿 🪩 🎠 🎡 🎢 🔮 🪭',
  ],
};
const memoryBoards = {
  '4x4': [4, 4, 12],
  '4x5': [4, 5, 14],
  '6x6': [6, 6, 26],
  '8x8': [8, 8, 45],
  '10x10': [10, 10, 70],
};
function memoryStart(size = '4x4', theme = 'quest', zoom = false) {
  if (!Object.hasOwn(memoryBoards, size) || !Object.hasOwn(memoryThemes, theme)) return;
  clearGame();
  const [rows, columns, par] = memoryBoards[size];
  const pairs = (rows * columns) / 2;
  const cards = shuffle(memoryThemes[theme][1].split(' ')).slice(0, pairs);
  const g = {
    type: 'memory',
    size,
    theme,
    zoom,
    cards: shuffle([...cards, ...cards]),
    pairs,
    par,
    open: [],
    matched: new Set(),
    moves: 0,
    locked: false,
    preview: false,
    peekUsed: false,
    peekSeconds: pairs > 18 ? 5 : pairs > 10 ? 3 : 2,
  };
  game = g;
  $('#arcgame').innerHTML = `<section class="arcade-skill memory-stage" data-theme="${theme}">
    <div class="minihead"><h2>Memory Match</h2><span id="memory-score" class="pill"></span></div>
    <div class="memory-settings" role="group" aria-label="Board size">${Object.keys(memoryBoards)
      .map(
        (board) =>
          `<button data-act="k10deck:${board}" aria-pressed="${board === size}">${board.replace('x', '×')}</button>`,
      )
      .join('')}</div>
    <div class="memory-settings" role="group" aria-label="Picture theme">${Object.entries(memoryThemes)
      .map(
        ([id, [label, pictures]]) =>
          `<button data-act="k10theme:${id}" aria-pressed="${id === theme}"><span aria-hidden="true">${pictures.split(' ')[0]}</span>${label}</button>`,
      )
      .join('')}</div>
    <div class="memory-tools">
      ${btn('Peek', 'k10peek', 'secondary')}
      ${columns >= 6 ? `<button data-act="k10zoom" aria-pressed="${zoom}">Zoom</button>` : ''}
      ${btn('New board', 'k10new', 'secondary')}
    </div>
    <div class="memory-scroll"><div class="memory" role="group" aria-label="${rows} by ${columns} memory board" style="--columns:${columns}">
      ${g.cards.map((_, index) => `<button data-act="flip:${index}" aria-label="Hidden card ${index + 1}" class="memory-card"><span aria-hidden="true" class="memory-art">◇</span></button>`).join('')}
    </div></div>
    <p id="memory-status" role="status"></p>
  </section>`;
  g.tiles = [...document.querySelectorAll('#arcgame .memory-card')];
  memoryDraw();
}
function memoryDraw() {
  const g = game;
  if (g?.type !== 'memory') return;
  const done = g.matched.size === g.cards.length;
  const peek = document.querySelector('[data-act="k10peek"]');
  peek.disabled = g.peekUsed || g.locked || g.open.length > 0 || done;
  $('#memory-score').textContent = `${g.matched.size / 2}/${g.pairs} pairs · ${g.moves} moves`;
  $('#memory-status').textContent = done
    ? g.moves <= g.par && !g.peekUsed
      ? 'Board cleared within par.'
      : 'Board cleared.'
    : `Par ${g.par} moves · One ${g.peekSeconds}s peek${count('memoryMoves_' + g.pairs) ? ' · Best ' + count('memoryMoves_' + g.pairs) : ''}`;
  const zoom = document.querySelector('[data-act="k10zoom"]');
  zoom?.setAttribute('aria-pressed', String(g.zoom));
  $('.memory-scroll').classList.toggle('zoomed', g.zoom && Boolean(zoom));
  g.tiles.forEach((tile, index) => {
    const matched = g.matched.has(index);
    const visible = matched || g.open.includes(index) || g.preview;
    tile.classList.toggle('matched', matched);
    tile.classList.toggle('open', visible && !matched);
    tile.setAttribute('aria-label', visible ? g.cards[index] : 'Hidden card ' + (index + 1));
    tile.setAttribute('aria-disabled', String(visible || g.locked));
    tile.firstElementChild.textContent = visible ? g.cards[index] : '◇';
  });
}
function flip(index) {
  const g = game;
  if (g?.type !== 'memory' || g.locked || g.open.includes(index) || g.matched.has(index) || !g.cards[index])
    return;
  g.open.push(index);
  if (g.open.length === 2) {
    g.moves++;
    g.locked = true;
    later(() => {
      if (game !== g) return;
      if (g.cards[g.open[0]] === g.cards[g.open[1]]) g.open.forEach((card) => g.matched.add(card));
      g.open = [];
      g.locked = false;
      if (g.matched.size === g.cards.length) {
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
  const g = game;
  if (g?.type !== 'memory') return;
  if (command === 'k10deck' && value !== g.size) memoryStart(value, g.theme, g.zoom);
  if (command === 'k10theme' && value !== g.theme) memoryStart(g.size, value, g.zoom);
  if (command === 'k10new') memoryStart(g.size, g.theme, g.zoom);
  if (command === 'k10zoom') {
    g.zoom = !g.zoom;
    memoryDraw();
  }
  if (command === 'k10peek') {
    if (g.locked || g.peekUsed || g.open.length || g.matched.size === g.cards.length) return;
    g.locked = g.preview = g.peekUsed = true;
    memoryDraw();
    later(() => {
      if (game !== g) return;
      g.locked = g.preview = false;
      memoryDraw();
    }, g.peekSeconds * 1000);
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

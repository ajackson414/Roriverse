const card = (id, arr, a = 'go:' + id) =>
  `<button class="play-card" data-color="${arr[3]}" data-act="${a}"><span class="pc-icon">${arr[0]}</span>${arr[4] ? `<span class="pc-tag">${arr[4]}</span>` : ''}<strong>${arr[1]}</strong><small>${arr[2]}</small></button>`;
// Use the original save key and structures: additional preferences and records live in counts.
const oldHandle = handle,
  oldArcade = arcade,
  oldAwards = awards;
Object.assign(catalog, {
  party: ['👗', 'Party sparkle dress', 90, 'outfit'],
  mermaid: ['🧜', 'Mermaid costume', 95, 'outfit'],
  fairy: ['🧚', 'Fairy dress', 85, 'outfit'],
  sporty: ['🏃', 'Sporty tracksuit', 55, 'outfit'],
  cozy: ['🧶', 'Cozy sweater outfit', 60, 'outfit'],
  unicorn: ['🦄', 'Unicorn costume', 100, 'outfit'],
  dance: ['🩰', 'Ballet outfit', 75, 'outfit'],
  heartbag: ['💗', 'Heart purse', 30, 'accessory'],
  flowerclip: ['🌸', 'Flower hair clip', 20, 'accessory'],
  wings: ['🦋', 'Butterfly wings', 65, 'accessory'],
  headphones: ['🎧', 'Music headphones', 40, 'accessory'],
  skates: ['🛼', 'Roller skates', 45, 'shoes'],
  pinkboots: ['👢', 'Pink boots', 45, 'shoes'],
  sofa: ['🛋️', 'Cloud couch', 85, 'room'],
  vanity: ['🪞', 'Vanity mirror', 55, 'room'],
  piano: ['🎹', 'Piano', 110, 'room'],
  tv: ['📺', 'Movie screen', 75, 'room'],
  flowers: ['💐', 'Flowers', 25, 'room'],
  aquarium: ['🐠', 'Aquarium', 80, 'room'],
  tent: ['⛺', 'Reading tent', 65, 'room'],
  giftbox: ['🎁', 'Toy chest', 35, 'room'],
  balloons: ['🎈', 'Balloons', 15, 'room'],
  computer: ['💻', 'Gaming desk', 95, 'room'],
});
Object.assign(buildings, {
  bakery: ['🧁', 'Bakery', 85],
  theater: ['🎭', 'Theater', 115],
  fountain: ['⛲', 'Fountain', 60],
  camp: ['⛺', 'Campground', 45],
  shop: ['🛍️', 'Shopping plaza', 100],
  gym: ['🤸', 'Gymnastics center', 100],
  library: ['📚', 'Library', 65],
  petpark: ['🐾', 'Dog park', 60],
});
trophies.push(
  ['gemgarden', '💎', 'Gem gardener', 'Complete Gem Garden', () => count('gemgarden') >= 1],
  ['skydash', '🚀', 'Sky explorer', 'Finish a Sky Dash', () => count('skydash') >= 1],
  ['treasure', '🗝️', 'Treasure trailblazer', 'Finish a treasure trail', () => count('treasure') >= 1],
  ['artist', '🎨', 'Little artist', 'Save your first drawing', () => count('artist') >= 1],
  ['fetch', '🎾', 'Fetch champion', 'Finish a fetch game', () => count('fetch') >= 1],
);
let arcadeChoice = '',
  clubMode = '',
  forestOpen = false,
  roomSelected = '',
  cakeMode = 'free',
  cakeCustomer = 0,
  artColor = 1,
  dashSpeed = 900;
const quick = (e, n, a) => `<button data-act="${a}"><b>${e}</b>${n}</button>`;
const bar = (title, back = 'v2arcback') =>
  `<div class="playbar"><h2>${title}</h2>${btn('‹ Games', back, 'secondary')}</div>`;
const meter = (a, b) =>
  `<div class="play-meter" role="progressbar" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${Math.min(a, b)}"><i style="width:${Math.min(100, (a / b) * 100)}%"></i></div>`;
const win = (icon, title, desc, again, back = 'v2arcback') =>
  `<div class="play-win"><span class="big">${icon}</span><h2>${title}</h2><p>${desc}</p><div class="big-controls">${btn('▶ Play again', again)}${btn('Choose another', back, 'secondary')}</div></div>`;
const zone = () => $('#playzone');
function sound(freq = 660) {
  if (count('muteV2')) return;
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ac = sound.ctx || (sound.ctx = new C());
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const o = ac.createOscillator(),
      v = ac.createGain(),
      t = ac.currentTime;
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, t);
    v.gain.setValueAtTime(0.035, t);
    v.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(v);
    v.connect(ac.destination);
    o.start(t);
    o.stop(t + 0.13);
  } catch (e) {}
}
function endV2(k, coins, xp = 35) {
  sound(880);
  reward(coins, xp, k);
  confetti();
}
// The arcade opens directly into a game when selected; the old games are still available.
const games2 = {
  gem: ['💎', 'Gem Garden', 'Swap & match sparkling gems', 'purple', 'NEW'],
  dash: ['🚀', 'Sky Dash', 'Fly through the clouds', 'blue', 'NEW'],
  trail: ['🗝️', 'Treasure Trails', 'Explore and collect treasure', 'green', 'NEW'],
  memory: ['🃏', 'Memory Match', 'Find all the matching pairs', 'pink', ''],
  bubble: ['🫧', 'Bubble Pop', 'Pop colorful bubbles', 'blue', ''],
  rhythm: ['🎵', 'Rhythm Stars', 'Four lanes. Stay on beat.', 'gold', ''],
};
arcade = function () {
  if (arcadeChoice)
    return (
      head('🎮 Arcade', 'Play your way with Jackson.') +
      `<div class="v2-panel" id="playzone"></div>` +
      `<div id="arcgame" class="v2-panel" style="${['memory', 'bubble', 'rhythm'].includes(arcadeChoice) ? '' : 'display:none'}"></div>`
    );
  return (
    head('🎮 Arcade', 'Pick a game and jump right in!') +
    `<div class="play-grid">${Object.entries(games2)
      .map(([id, a]) => card(id, a, 'v2arc:' + id))
      .join('')}</div>` +
    panel(
      `<div class="row">${img('Jackson', 'avatar')}<div><strong>Jackson’s arcade</strong><p class="small">Try your own best score. You can replay any game!</p></div></div>`,
    )
  );
};
function openArc(id) {
  if (!games2[id]) return;
  clearGame();
  arcadeChoice = id;
  page = 'arcade';
  render();
  window.scrollTo(0, 0);
  if (id === 'gem') gemStart();
  if (id === 'dash') dashLobby();
  if (id === 'trail') mazeStart('arcade');
  if (id === 'memory' || id === 'bubble' || id === 'rhythm') {
    zone().innerHTML = bar(games2[id][1]);
    if (id === 'memory') memoryStart();
    if (id === 'bubble') bubbleStart();
    if (id === 'rhythm') rhythmStart();
  }
}
// A genuine six-by-six match-3 board, generated without starting matches.
const gemIcons = ['💎', '🍓', '⭐', '🦋', '💗', '🍇'];
function findMatches(board) {
  let out = new Set();
  for (let y = 0; y < 6; y++)
    for (let x = 0; x < 6; ) {
      let i = y * 6 + x,
        j = x + 1;
      while (j < 6 && board[y * 6 + j] === board[i]) j++;
      if (j - x >= 3 && board[i] >= 0) for (let t = x; t < j; t++) out.add(y * 6 + t);
      x = j;
    }
  for (let x = 0; x < 6; x++)
    for (let y = 0; y < 6; ) {
      let i = y * 6 + x,
        j = y + 1;
      while (j < 6 && board[j * 6 + x] === board[i]) j++;
      if (j - y >= 3 && board[i] >= 0) for (let t = y; t < j; t++) out.add(t * 6 + x);
      y = j;
    }
  return [...out];
}
const near = (a, b, n = 6) =>
  Number.isInteger(a) &&
  Number.isInteger(b) &&
  a >= 0 &&
  b >= 0 &&
  a < n * n &&
  b < n * n &&
  Math.abs((a % n) - (b % n)) + Math.abs(Math.floor(a / n) - Math.floor(b / n)) === 1;
function swapAt(b, a, c) {
  let t = b[a];
  b[a] = b[c];
  b[c] = t;
}
function gemHint(b) {
  for (let i = 0; i < 36; i++)
    for (let j of [i + 1, i + 6])
      if (near(i, j)) {
        let a = b.slice();
        swapAt(a, i, j);
        if (findMatches(a).length) return [i, j];
      }
  return null;
}
function gemBoard() {
  for (let tries = 0; tries < 100; tries++) {
    let b = [];
    for (let i = 0; i < 36; i++) {
      let opt = [0, 1, 2, 3, 4, 5].filter(
        (v) =>
          !(i % 6 >= 2 && b[i - 1] === v && b[i - 2] === v) &&
          !(i >= 12 && b[i - 6] === v && b[i - 12] === v),
      );
      b.push(opt[Math.floor(Math.random() * opt.length)]);
    }
    if (gemHint(b)) return b;
  }
  let b = Array.from({ length: 36 }, (_, i) => (i + Math.floor(i / 6)) % 6);
  b[0] = 0;
  b[1] = 1;
  b[2] = 0;
  b[7] = 0;
  return b;
}
function gemDrop(b, matched) {
  let set = new Set(matched),
    a = b.slice();
  for (let x = 0; x < 6; x++) {
    let vals = [];
    for (let y = 5; y >= 0; y--) {
      let i = y * 6 + x;
      if (!set.has(i)) vals.push(b[i]);
    }
    for (let y = 5; y >= 0; y--) a[y * 6 + x] = vals[5 - y] ?? Math.floor(Math.random() * gemIcons.length);
  }
  return a;
}
function gemStart(limited = false) {
  clearGame();
  game = {
    type: 'gem2',
    movesLeft: limited ? 10 : null,
    board: gemBoard(),
    selected: -1,
    score: 0,
    chain: 0,
    bestChain: 0,
    busy: false,
    hit: [],
    hint: [],
    message: 'Tap two gems next to each other to swap.',
  };
  gemDraw();
}
function gemDraw() {
  let g = game;
  if (g?.type !== 'gem2' || !zone()) return;
  zone().innerHTML =
    bar(g.movesLeft === null ? '💎 Gem Garden' : 'Gem Move Limit') +
    `<div class="row spread"><strong>${Math.min(g.score, 36)} / 36 gems</strong><span class="pill">${g.movesLeft === null ? 'Practice' : g.movesLeft + ' swaps left'}</span></div><p class="small">Longest cascade ${g.bestChain} · Set up matches below other gems to chain clears.</p>${meter(g.score, 36)}<div class="gem-board">${g.board.map((v, i) => `<button class="gem ${g.selected === i ? 'sel' : ''} ${g.hit.includes(i) ? 'hit' : ''} ${g.hint.includes(i) ? 'hint' : ''}" data-act="v2gem:${i}" aria-label="${gemIcons[v]} row ${Math.floor(i / 6) + 1} column ${(i % 6) + 1}" ${g.busy ? 'disabled' : ''}>${gemIcons[v]}</button>`).join('')}</div><p class="play-info" role="status">${g.message}</p><div class="big-controls">${g.movesLeft === null ? btn('Hint', 'v2gemhint', 'secondary') : ''}${btn('↻ New board', 'v2gemnew', 'secondary')}</div>`;
}
function finishGemLimit(g) {
  const won = g.score >= 36;
  circuitRecord('gem', g.score);
  clearGame();
  if (won) endV2('gemgarden', 90, 45);
  zone().innerHTML =
    bar('Gem Move Limit') +
    win(
      won ? '💎' : '◇',
      won ? 'Move limit cleared' : 'Out of swaps',
      `${g.score} gems cleared. The goal is 36 in 10 swaps.`,
      'c8gems',
    );
}

function gemResolve(g) {
  let m = findMatches(g.board);
  if (!m.length) {
    if (g.movesLeft === 0) return finishGemLimit(g);
    g.busy = false;
    g.hit = [];
    g.hint = [];
    if (!gemHint(g.board)) {
      g.board = gemBoard();
      g.message = 'A fresh garden! Keep matching.';
    } else g.message = 'Wonderful! Match more gems.';
    gemDraw();
    return;
  }
  g.busy = true;
  g.hit = m;
  g.score += m.length;
  g.chain++;
  g.bestChain = Math.max(g.bestChain, g.chain);
  g.message = g.chain > 1 ? `Cascade ×${g.chain} · ${m.length} more gems` : `${m.length} gems matched`;
  sound(680);
  gemDraw();
  later(() => {
    if (game !== g) return;
    if (g.score >= 36) {
      if (g.movesLeft !== null) return finishGemLimit(g);
      state.counts.gemBest = Math.max(count('gemBest'), g.score);
      clearGame();
      endV2('gemgarden', 90, 45);
      zone().innerHTML =
        bar('💎 Gem Garden') +
        win('💎', 'Gem garden complete!', `You collected ${g.score} gems! +90 coins.`, 'v2arc:gem');
      return;
    }
    g.board = gemDrop(g.board, m);
    gemResolve(g);
  }, 230);
}
function gemTap(i) {
  let g = game;
  if (g?.type !== 'gem2' || g.busy || !Number.isInteger(i) || i < 0 || i >= 36) return;
  g.hint = [];
  if (g.selected === i) {
    g.selected = -1;
    gemDraw();
    return;
  }
  if (!near(g.selected, i)) {
    g.selected = i;
    g.message = 'Now tap a gem beside this one.';
    gemDraw();
    return;
  }
  let a = g.selected;
  g.selected = -1;
  if (g.movesLeft !== null) g.movesLeft--;
  swapAt(g.board, a, i);
  if (!findMatches(g.board).length) {
    swapAt(g.board, a, i);
    if (g.movesLeft === 0) return finishGemLimit(g);
    g.message =
      g.movesLeft === null
        ? 'Try a different swap, or tap Hint.'
        : 'That swap used a move. Look for a chain.';
    gemDraw();
    return;
  }
  g.chain = 0;
  gemResolve(g);
}
// Sky Dash: read incoming lanes to build a streak and steer around storms.
function dashLobby() {
  clearGame();
  zone().innerHTML =
    bar('🚀 Sky Dash') +
    `<div class="play-win"><span class="big">🌈☁️</span><h2>Ready to fly?</h2><p>Collect stars and build streaks. Storm run adds lightning and shields.</p><div class="big-controls">${btn('Clear skies', 'v2dash:1200')}${btn('Storm run', 'v2dash:750', 'gold')}</div></div>`;
}
function dashStart(speed) {
  clearGame();
  dashSpeed = speed === 750 ? 750 : 1200;
  game = {
    type: 'dash2',
    lane: 1,
    rows: [],
    tick: 0,
    score: 0,
    paused: false,
    storm: dashSpeed === 750,
    shield: false,
    streak: 0,
    strikes: 0,
    message: 'Read the incoming lanes.',
  };
  for (let i = 0; i < 5; i++) game.rows.unshift(dashRow(i, game.storm));
  let g = game;
  zone().innerHTML =
    bar('🚀 Sky Dash') +
    `<div class="row spread"><strong id="dashscore">⭐ 0</strong><span id="dashprogress" class="pill">Ready!</span></div><p id="dashstatus" class="small"></p><div id="dashmeter"></div><div class="dash-board" id="dashboard"></div><div class="dash-controls">${['⬅ Left', '⬆ Middle', 'Right ➡'].map((n, i) => btn(n, 'v2lane:' + i, 'secondary')).join('')}</div><div class="big-controls">${btn('Pause', 'v2pause', 'secondary')}${btn('Change course', 'v2dashmode', 'secondary')}</div><p class="play-info">Use the lane buttons or arrow keys. Every third pickup in a streak adds a bonus. Shields block one lightning strike.</p>`;
  dashDraw();
  intervals.push(setInterval(() => dashTick(g), dashSpeed));
}
function dashRow(n, storm) {
  const lane = Math.floor(Math.random() * 3);
  const row = ['', '', ''];
  row[lane] = '⭐';
  if (storm && n % 3 !== 2) row[(lane + (n % 2) + 1) % 3] = '⚡';
  if (n % 5 === 2) row[row.indexOf('')] = storm ? '🛡️' : '💗';
  return row;
}
const dashLabels = { '⭐': 'star', '⚡': 'lightning', '🛡️': 'shield', '💗': 'bonus' };
function dashDraw() {
  let g = game;
  if (g?.type !== 'dash2') return;
  let b = $('#dashboard');
  if (!b) return;
  b.innerHTML =
    g.rows
      .map((r, y) =>
        r
          .map(
            (v, x) =>
              `<button class="dash-cell" data-sky="${dashLabels[v] || 'clear'}" aria-label="Lane ${x + 1}, ${dashLabels[v] || 'clear'}" data-act="v2lane:${x}">${v}</button>`,
          )
          .join(''),
      )
      .join('') +
    [0, 1, 2]
      .map(
        (x) =>
          `<button class="dash-cell ${x === g.lane ? 'runner' : ''}" data-act="v2lane:${x}" aria-label="Fly in lane ${x + 1}">${x === g.lane ? img('Rori') : '·'}</button>`,
      )
      .join('');
  $('#dashscore').textContent = '⭐ ' + g.score + ' stars';
  $('#dashprogress').textContent = 24 - g.tick + ' gates left';
  $('#dashstatus').textContent =
    `${g.streak} streak · Shield ${g.shield ? 'active' : 'empty'} · ${g.message}`;
  $('#dashmeter').innerHTML = meter(g.tick, 24);
}
function dashTick(g) {
  if (game !== g || g.paused || document.hidden) return;
  const item = g.rows.pop()[g.lane];
  if (item === '⭐' || item === '💗') {
    g.streak++;
    g.score += item === '💗' ? 2 : 1;
    if (g.streak % 3 === 0) g.score++;
    g.message = g.streak % 3 === 0 ? 'Streak bonus.' : 'Star collected.';
    sound(730);
  } else if (item === '🛡️') {
    g.shield = true;
    g.message = 'Shield charged.';
  } else if (item === '⚡' && g.shield) {
    g.shield = false;
    g.message = 'Shield absorbed lightning.';
  } else {
    g.streak = 0;
    g.message = item === '⚡' ? 'Lightning strike. Streak lost.' : 'Star missed.';
    if (item === '⚡') {
      g.strikes++;
      g.score = Math.max(0, g.score - 2);
      sound(255);
    }
  }
  g.rows.unshift(dashRow(g.tick + 5, g.storm));
  g.tick++;
  if (g.tick >= 24) {
    state.counts.dashBest = Math.max(count('dashBest'), g.score);
    clearGame();
    endV2('skydash', 30 + g.score * 4, 40);
    if (dashSpeed === 750) circuitRecord('dash', g.score);
    zone().innerHTML =
      bar('🚀 Sky Dash') +
      win(
        '🌈',
        'You reached the rainbow!',
        `${g.score} stars · ${g.strikes} lightning ${g.strikes === 1 ? 'strike' : 'strikes'}`,
        'v2arc:dash',
      );
    return;
  }
  dashDraw();
}
// Generate a connected maze with side routes, distant caches, and a concealed exit.
function mazeMake(size) {
  const start = size + 1;
  const exit = size * (size - 2) + size - 2;
  const cells = Array(size * size).fill(false);
  const stack = [start];
  cells[start] = true;
  while (stack.length) {
    const at = stack.at(-1);
    const row = Math.floor(at / size);
    const col = at % size;
    const choices = shuffle(
      [
        [row - 2, col],
        [row + 2, col],
        [row, col - 2],
        [row, col + 2],
      ].filter(([y, x]) => y > 0 && y < size - 1 && x > 0 && x < size - 1 && !cells[y * size + x]),
    );
    if (!choices.length) {
      stack.pop();
      continue;
    }
    const [rowNext, colNext] = choices[0];
    const next = rowNext * size + colNext;
    cells[(at + next) / 2] = true;
    cells[next] = true;
    stack.push(next);
  }
  const shortcuts = [];
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const at = y * size + x;
      if (cells[at]) continue;
      if (
        (y % 2 === 1 && x % 2 === 0 && cells[at - 1] && cells[at + 1]) ||
        (y % 2 === 0 && x % 2 === 1 && cells[at - size] && cells[at + size])
      )
        shortcuts.push(at);
    }
  }
  for (const at of shuffle(shortcuts).slice(0, size === 11 ? 3 : 2)) cells[at] = true;
  const rooms = cells.flatMap((open, i) => {
    const x = i % size;
    const y = Math.floor(i / size);
    return open && x % 2 && y % 2 && x + y >= 6 && i !== exit ? [i] : [];
  });
  const deadEnds = rooms.filter(
    (i) => [i - size, i + size, i - 1, i + 1].filter((j) => cells[j]).length === 1,
  );
  const treasures = [...shuffle(deadEnds), ...shuffle(rooms.filter((i) => !deadEnds.includes(i)))].slice(
    0,
    3,
  );
  return { size, cells, treasures, start, exit };
}

let forestReplay = null;

function revealMaze(g) {
  g.seen.add(g.pos);
  for (const delta of [-g.size, g.size, -1, 1]) {
    let at = g.pos;
    for (let distance = 0; distance < 2; distance++) {
      const next = at + delta;
      if (!near(at, next, g.size)) break;
      g.seen.add(next);
      if (!g.cells[next]) break;
      at = next;
    }
  }
}

function mazeStart(mode, replay = null) {
  clearGame();
  const map = replay || mazeMake(mode === 'mystery' ? 11 : 9);
  game = {
    type: 'maze2',
    mode,
    ...map,
    got: [],
    pos: map.start,
    steps: 0,
    seen: new Set(replay?.seen),
    surveyed: false,
    par: mode === 'mystery' ? shortestCacheRoute(map.cells, map.treasures, map.size, map.start, map.exit) : 0,
  };
  revealMaze(game);
  mazeDraw();
}

function mazeCell(g, i) {
  if (!g.seen.has(i))
    return `<button class="maze-cell fog" data-act="v2maze:${i}" aria-label="Unexplored" disabled>·</button>`;
  if (!g.cells[i])
    return `<button class="maze-cell wall" data-act="v2maze:${i}" aria-label="Wall" disabled></button>`;
  const player = g.pos === i;
  const next = near(g.pos, i, g.size);
  const exit = i === g.exit;
  const cache = g.treasures.includes(i) && !g.got.includes(i);
  const label = player ? 'Your position' : cache ? 'Treasure' : exit ? 'Exit' : 'Path';
  return `<button class="maze-cell ${player ? 'player' : ''} ${next ? 'next' : ''}" data-act="v2maze:${i}" aria-label="${label}" ${next ? '' : 'disabled'}>
    ${player ? img(g.mode === 'club' ? state.buddy : 'Rori') : cache ? '◆' : exit ? (g.got.length === 3 ? '▰' : '▣') : ''}
  </button>`;
}

function mazeDraw() {
  const g = game;
  if (g?.type !== 'maze2' || !zone()) return;
  const back = g.mode === 'arcade' ? 'v2arcback' : g.mode === 'club' ? 'v2clubback' : 'v2forestback';
  const title = g.mode === 'mystery' ? 'Enchanted Forest' : 'Treasure Trail';
  const status =
    g.got.length === 3
      ? 'All caches collected. Locate the exit.'
      : 'Walk one square at a time. Your light reveals only nearby passages.';
  zone().innerHTML =
    bar(title, back) +
    `<div class="trail-hud"><strong>Caches ${g.got.length}/3</strong>
    <span>${g.steps} moves${g.par ? ' · Par ' + g.par : ''}</span></div>
    <div class="maze-board trail-board" style="--maze-size:${g.size}" role="group" aria-label="Maze with unexplored areas">
      ${g.cells.map((_, i) => mazeCell(g, i)).join('')}
    </div>
    <div class="maze-arrows"><span></span>${btn('↑', 'v2dir:up', 'secondary', 'aria-label="Move north"')}<span></span>${btn('←', 'v2dir:left', 'secondary', 'aria-label="Move west"')}${btn('↓', 'v2dir:down', 'secondary', 'aria-label="Move south"')}${btn('→', 'v2dir:right', 'secondary', 'aria-label="Move east"')}</div>
    <p class="play-info">${status}</p>`;
}

function mazeMove(i) {
  const g = game;
  if (g?.type !== 'maze2' || !near(g.pos, i, g.size) || !g.cells[i] || !g.seen.has(i)) return;
  const focus = document.activeElement?.dataset.act;
  g.pos = i;
  g.steps++;
  revealMaze(g);
  if (g.treasures.includes(i) && !g.got.includes(i)) {
    g.got.push(i);
    sound(820);
    toast('Cache recovered · ' + g.got.length + '/3');
  }
  if (i === g.exit && g.got.length === 3) {
    const mode = g.mode;
    const record = 'trailBest_' + mode;
    state.counts[record] = Math.min(count(record) || g.steps, g.steps);
    if (mode !== 'arcade') state.counts[mode] = count(mode) + 1;
    if (mode === 'mystery') {
      forestReplay = {
        size: g.size,
        cells: g.cells,
        treasures: g.treasures,
        start: g.start,
        exit: g.exit,
        seen: [...g.seen],
      };
    }
    clearGame();
    endV2('treasure', 100, 50);
    if (mode === 'mystery' && g.par)
      circuitRecord('route', Math.min(100, Math.round((g.par * 100) / g.steps)));
    const again = mode === 'arcade' ? 'v2arc:trail' : mode === 'club' ? 'v2club:trail' : 'v2forestreplay';
    const back = mode === 'arcade' ? 'v2arcback' : mode === 'club' ? 'v2clubback' : 'v2forestback';
    zone().innerHTML =
      bar('Treasure Trail', back) +
      win(
        '🏆',
        'Route complete',
        `All caches recovered in ${g.steps} moves.${g.par ? ' Shortest route: ' + g.par + ' moves. Replay with your surveyed map.' : ''}`,
        again,
        back,
      );
    return;
  }
  if (i === g.exit) toast('Exit locked · ' + (3 - g.got.length) + ' caches remaining');
  mazeDraw();
  if (focus?.startsWith('v2dir:'))
    document.querySelector(`[data-act="${focus}"]`)?.focus({ preventScroll: true });
}
// Open-ended art, with durable per-cell saving and palette.
const artColors = [
  '#ffffff',
  '#ed73b5',
  '#b38af0',
  '#79c9f5',
  '#79d7b0',
  '#ffe06e',
  '#ff985a',
  '#704e88',
  '#33455f',
];
function artStart() {
  clearGame();
  game = {
    type: 'art2',
    pixels: Array.from({ length: 64 }, (_, i) => num(state.counts['artcell' + i], 0, artColors.length - 1)),
  };
  artDraw();
}
function artDraw() {
  let g = game;
  if (g?.type !== 'art2') return;
  zone().innerHTML =
    bar('🎨 Best Friends Art Studio', 'v2clubback') +
    `<p class="play-info">Pick a color and tap squares. Make anything you like!</p><div class="artboard">${g.pixels.map((v, i) => `<button data-act="v2paint:${i}" style="background:${artColors[v]}" aria-label="Paint square ${i + 1}"></button>`).join('')}</div><div class="palette">${artColors.map((c, i) => `<button class="${artColor === i ? 'selected' : ''}" style="background:${c}" data-act="v2color:${i}" aria-label="${i === 0 ? 'Eraser' : 'Color ' + i}">${i === 0 ? '🧽' : ''}</button>`).join('')}</div><div class="big-controls">${btn('💾 Save my art', 'v2artsave')}${btn('Clear canvas', 'v2artclear', 'secondary')}</div>`;
}
club = function () {
  if (game?.type === 'freeArt') return freeDrawView();
  let buddy = ['Ryah', 'Ivy', 'Aisy'].includes(state.buddy) ? state.buddy : 'Ryah';
  return (
    head('💞 Best Friends Club', 'Create, explore and play together.') +
    panel(
      `<div class="row spread"><strong>Who’s coming with you?</strong><span class="pill">Best friends</span></div><div class="person-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">${['Ryah', 'Ivy', 'Aisy'].map((p) => `<button class="person" data-act="v2buddy:${p}" style="border:3px solid ${buddy === p ? '#aa65d8' : '#ebd8f5'}">${img(p)}<strong>${p}</strong><span class="small">${buddy === p ? '✓ Your buddy' : 'Choose me'}</span></button>`).join('')}</div>`,
    ) +
    (clubMode
      ? `<div class="v2-panel" id="playzone"></div>`
      : `<div class="play-grid">${card('trail', ['🗝️', 'Treasure Trail', 'Explore a hidden maze and track down three caches', 'green', 'PLAY'], 'v2club:trail')}${card('draw', ['✎', 'Drawing Studio', 'Draw in layers and hang your art in the Playhouse', 'purple', ''], 'c9open')}${card('art', ['▦', 'Pixel Art', 'Build a design one square at a time', 'pink', ''], 'v2club:art')}</div>`)
  );
};
function openClub(mode) {
  clearGame();
  clubMode = mode;
  page = 'club';
  render();
  if (mode === 'trail') mazeStart('club');
  if (mode === 'art') artStart();
}
mystery = function () {
  return (
    head('🔮 Enchanted Forest', 'Magic is hiding beyond the portal.') +
    (forestOpen
      ? `<div id="playzone" class="v2-panel"></div>`
      : panel(
          `<div class="play-win"><span class="big">🌳🔮🌈</span><h2>A secret door has appeared!</h2><p>Uncover passages, recover three caches and find the exit. Anyone can explore.</p>${btn('Enter the forest', 'v2forest:start', 'gold full')}</div>`,
        ))
  );
};
// Move existing furniture, buy new pieces on placement, and customize wallpaper.
function roomLayout() {
  let layout = Array(12).fill(''),
    seen = new Set();
  for (let id of state.room) {
    let n = count('roompos_' + id) - 1;
    if (n >= 0 && n < 12 && !layout[n] && !seen.has(id)) {
      layout[n] = id;
      seen.add(id);
    }
  }
  for (let id of state.room) {
    if (seen.has(id) || !catalog[id]) continue;
    let n = layout.indexOf('');
    if (n < 0) break;
    layout[n] = id;
    seen.add(id);
  }
  return layout;
}
function roomPlace(i) {
  if (!Number.isInteger(i) || i < 0 || i >= 12) return;
  let a = roomLayout(),
    existing = a[i];
  if (!roomSelected) {
    if (existing) {
      roomSelected = existing;
      rerender();
    } else toast('Choose furniture below, then tap a space.');
    return;
  }
  let id = roomSelected;
  if (!catalog[id] || catalog[id][3] !== 'room') return;
  let old = a.indexOf(id);
  if (old === i) {
    roomSelected = '';
    rerender();
    return;
  }
  if (!owned(id)) {
    if (!spend(catalog[id][2])) return;
    state.inventory.push(id);
  }
  if (old >= 0) a[old] = existing;
  else if (existing) state.room = state.room.filter((k) => k !== existing);
  a[i] = id;
  if (!state.room.includes(id)) state.room.push(id);
  for (let k of Object.keys(state.counts)) if (k.startsWith('roompos_')) delete state.counts[k];
  a.forEach((k, j) => {
    if (k) state.counts['roompos_' + k] = j + 1;
  });
  roomSelected = '';
  save();
  sound(620);
  rerender();
}
house = function () {
  let a = roomLayout();
  return (
    head('🏡 Dream House', 'Choose furniture, then tap a spot to place it.') +
    `<div class="v2-panel"><div class="row spread"><h2>My cozy room</h2>${state.stars.includes('house') ? '' : btn('⭐ Shiny star', 'star:house', 'gold')}</div><div class="room-stage theme${num(count('roomtheme'), 0, 3)}"><div class="room-window">🪟 ${img('Rori', 'avatar').replace('class="avatar"', 'class="avatar" style="display:inline-block;width:43px;height:43px;vertical-align:middle"')} 🪟</div><div class="room-grid">${a.map((id, i) => `<button class="room-slot ${id ? 'occupied' : ''} ${id && id === roomSelected ? 'chosen' : ''}" data-act="v2roomslot:${i}" aria-label="${id ? catalog[id][1] : 'Empty spot ' + (i + 1)}">${id ? catalog[id][0] + '<small>' + catalog[id][1] + '</small>' : '<span style="opacity:.55">＋</span>'}</button>`).join('')}</div></div><div class="row spread" style="margin:12px 0"><strong>${roomSelected ? 'Place ' + catalog[roomSelected][1] : 'Tap furniture to move it'}</strong>${roomSelected ? btn('Cancel', 'v2roomcancel', 'secondary') : ''}</div><div class="v2-switch">${['🌸 Pink', '🌊 Blue', '🌿 Green', '💜 Lilac'].map((n, i) => btn(n, 'v2theme:' + i, count('roomtheme') === i ? 'selected' : 'secondary')).join('')}</div><h2>Furniture shop</h2><div class="room-shop">${Object.entries(
      catalog,
    )
      .filter(([k, v]) => v[3] === 'room')
      .map(
        ([id, [e, n, c]]) =>
          `<button class="${roomSelected === id ? 'selected' : ''}" data-act="v2roompick:${id}"><span class="big">${e}</span>${n}<small>${owned(id) ? (state.room.includes(id) ? 'In room' : 'Owned') : '🪙 ' + c}</small></button>`,
      )
      .join(
        '',
      )}</div><div class="big-controls">${roomSelected && state.room.includes(roomSelected) ? btn('Put in storage', 'v2roomremove', 'secondary') : ''}</div></div>`
  );
};
// Real pet interactions: a moving fetch target and bubble-by-bubble bath.
function petStatus() {
  let p = state.pets[pet];
  return `<div class="row spread"><strong>${pet} is your little friend</strong><span class="pill">💗 ${Math.round((p.fun + p.food + p.clean) / 3)}%</span></div>${['food', 'fun', 'clean'].map((k, i) => `<div class="small">${['🍽️ Tummy', '🎾 Fun', '🫧 Clean'][i]} · ${p[k]}%</div>${meter(p[k], 100)}`).join('')}`;
}
pets = function (controls = '') {
  return (
    head('🐾 Pet Resort', 'Choose your pup and play together.') +
    controls +
    `<div class="v2-panel"><div class="v2-switch">${['Lily', 'Thor'].map((n) => btn(n === pet ? '💗 ' + n : n, 'v2pet:' + n, n === pet ? 'selected' : 'secondary')).join('')}</div><div id="petzone"><div class="pet-stage">${img(pet)}${state.stars.includes('pets') ? '' : `<button class="pet-ball" style="left:6%;bottom:10%" data-act="star:pets" aria-label="Hidden star">⭐</button>`}</div><div class="pet-action-grid"><button data-act="v2feed"><b>🥣</b>Feed</button><button data-act="v2fetch"><b>🎾</b>Play fetch</button><button data-act="v2bath"><b>🫧</b>Bubble bath</button></div>${petStatus()}</div></div>`
  );
};
function fetchStart() {
  clearGame();
  game = { type: 'fetch2', pet, at: 0, spot: Math.floor(Math.random() * 6) };
  fetchDraw();
}
const ballSpots = [
  [8, 26],
  [72, 27],
  [8, 67],
  [73, 65],
  [42, 6],
  [43, 72],
];
function fetchDraw() {
  let g = game;
  if (g?.type !== 'fetch2') return;
  let [x, y] = ballSpots[g.spot];
  $('#petzone').innerHTML =
    `<div class="row spread"><strong>🎾 Fetch with ${g.pet}</strong><span class="pill">${g.at}/6</span></div>${meter(g.at, 6)}<div class="pet-stage">${img(g.pet)}<button class="pet-ball" style="left:${x}%;top:${y}%" data-act="v2fetchball" aria-label="Throw the ball">🎾</button></div><p class="play-info">Tap the bouncing ball to throw it. ${g.pet} will bring it right back!</p>${btn('Back to garden', 'v2petback', 'secondary full')}`;
}
function fetchTap() {
  let g = game;
  if (g?.type !== 'fetch2') return;
  g.at++;
  sound(610 + g.at * 35);
  if (g.at >= 6) {
    state.pets[g.pet].fun = 100;
    state.counts.pet = count('pet') + 1;
    clearGame();
    endV2('fetch', 45, 25);
    $('#petzone').innerHTML = win(
      '🐾',
      'Best fetch ever!',
      `${g.pet} had a wonderful time! +45 coins.`,
      'v2fetch',
      'v2petback',
    );
    return;
  }
  g.spot = (g.spot + 1 + Math.floor(Math.random() * 5)) % 6;
  fetchDraw();
}
function bathStart() {
  clearGame();
  game = { type: 'bath2', pet, got: [] };
  bathDraw();
}
function bathDraw() {
  let g = game;
  if (g?.type !== 'bath2') return;
  $('#petzone').innerHTML =
    `<div class="row spread"><strong>🫧 Bubble bath</strong><span class="pill">${g.got.length}/8</span></div>${meter(g.got.length, 8)}<div class="pet-stage pet-bath">${img(g.pet)}${[
      [8, 14],
      [36, 10],
      [65, 16],
      [9, 45],
      [69, 45],
      [8, 72],
      [37, 71],
      [70, 73],
    ]
      .map(([x, y], i) =>
        g.got.includes(i)
          ? ''
          : `<button class="soap" data-act="v2soap:${i}" style="left:${x}%;top:${y}%" aria-label="Wash bubble ${i + 1}">🫧</button>`,
      )
      .join(
        '',
      )}</div><p class="play-info">Pop all eight soap bubbles to wash your pup!</p>${btn('Back to garden', 'v2petback', 'secondary full')}`;
}
function bathTap(i) {
  let g = game;
  if (g?.type !== 'bath2' || i < 0 || i >= 8 || g.got.includes(i)) return;
  g.got.push(i);
  sound(650);
  if (g.got.length === 8) {
    state.pets[g.pet].clean = 100;
    clearGame();
    endV2('pet', 35, 25);
    $('#petzone').innerHTML = win('🛁', 'Squeaky clean!', `${g.pet} looks wonderful!`, 'v2bath', 'v2petback');
    return;
  }
  bathDraw();
}
// Original SVG art for the cupcakes, with visible choices and free creation.
const cakeBase = { Chocolate: '#875348', Strawberry: '#ef91ac', Vanilla: '#f2ca86' },
  cakeIcing = { Pink: '#f389be', Purple: '#ad8be3', Yellow: '#ffd66d' };
function cakeArt(v) {
  let base = cakeBase[v.base] || cakeBase.Vanilla,
    icing = cakeIcing[v.icing] || cakeIcing.Pink;
  let top =
    v.top === 'Cherry'
      ? `<path d="M89 34 Q104 15 112 20" fill="none" stroke="#648e58" stroke-width="4" stroke-linecap="round"/><circle cx="87" cy="40" r="12" fill="#e44962"/><circle cx="83" cy="36" r="3" fill="#fff8"/>`
      : v.top === 'Rainbow'
        ? `<path d="M61 47 A29 29 0 0 1 119 47" fill="none" stroke="#ee8da9" stroke-width="8"/><path d="M69 47 A21 21 0 0 1 111 47" fill="none" stroke="#ffd16d" stroke-width="7"/><path d="M77 47 A13 13 0 0 1 103 47" fill="none" stroke="#86d2cb" stroke-width="7"/>`
        : `<path d="M90 16L96 31 112 32 99 43 104 59 90 49 76 59 81 43 68 32 84 31Z" fill="#ffd45f" stroke="#fff4bd" stroke-width="2"/>`;
  return `<svg viewBox="0 0 180 176" role="img" aria-label="${v.base || 'Vanilla'} cupcake with ${v.icing || 'Pink'} frosting and ${v.top || 'Stars'} topping"><ellipse cx="90" cy="164" rx="62" ry="7" fill="#ba91b540"/><path d="M39 99 Q27 78 48 70 Q51 54 74 52 Q72 42 90 39 Q107 45 109 53 Q135 56 133 70 Q156 81 141 99Z" fill="${icing}" stroke="#fff7" stroke-width="3"/><path d="M42 99 L56 155 Q90 168 124 155 L138 99Z" fill="${base}" stroke="#fff5" stroke-width="3"/><path d="M57 106L67 151M78 107L81 157M100 107L99 157M122 106L113 151" stroke="#fff6" stroke-width="5" stroke-linecap="round"/><path d="M44 83 Q91 105 138 82M62 65 Q92 81 121 66" fill="none" stroke="#fff6" stroke-width="4" stroke-linecap="round"/>${top}<g fill="#fff7"><circle cx="52" cy="84" r="2"/><circle cx="112" cy="83" r="3"/><circle cx="96" cy="69" r="2.5"/><circle cx="72" cy="77" r="2.5"/></g></svg>`;
}
function cakeDefault() {
  for (let k of Object.keys(flavors))
    if (!flavors[k].some((a) => a[1] === bake[k])) bake[k] = flavors[k][0][1];
}
bakery = function () {
  if (!order) newOrder();
  cakeDefault();
  let customer = ['Noni', 'Ryah', 'Ivy', 'Dad', 'Jackson', 'Shaelyn'][cakeCustomer % 6];
  let saved = {};
  for (let k of Object.keys(flavors)) saved[k] = flavors[k][num(count('cake_' + k) - 1, 0, 2)][1];
  return (
    head('🧁 Cupcake Studio', 'Mix, frost, decorate and create.') +
    `<div class="v2-panel"><div class="v2-switch">${btn('🎨 Make my own', 'v2cakemode:free', cakeMode === 'free' ? 'selected' : 'secondary')}${btn('🛎️ Serve customers', 'v2cakemode:order', cakeMode === 'order' ? 'selected' : 'secondary')}</div>${cakeMode === 'order' ? `<div class="cup-customer">${img(customer)}<strong>${customer} wants this cupcake!</strong></div>` : ''}<div class="cup-stage"><div class="cup-preview">${cakeArt(bake)}<strong>Your cupcake</strong></div><div class="cup-preview">${cakeMode === 'order' ? cakeArt(order) : count('cake_saved') ? cakeArt(saved) : '<span style="font-size:3rem">🎀</span>'}<strong>${cakeMode === 'order' ? 'Match the order' : count('cake_saved') ? 'Your saved cupcake' : 'Create your own masterpiece!'}</strong></div></div>${Object.entries(
      flavors,
    )
      .map(
        ([k, a]) =>
          `<h3 style="margin-top:12px">${{ base: '1. Cake flavor', icing: '2. Frosting', top: '3. Decoration' }[k]}</h3><div class="cup-pick">${a.map(([e, n]) => `<button data-act="v2cake:${k}:${n}" class="${bake[k] === n ? 'selected' : ''}"><b>${e}</b>${n}</button>`).join('')}</div>`,
      )
      .join(
        '',
      )}<div id="bakefeedback"></div><div class="big-controls">${btn(cakeMode === 'order' ? 'Serve cupcake 🛎️' : 'Save creation 💗', 'v2serve', 'gold')}${btn('Surprise me', 'v2randomcake', 'secondary')}${state.stars.includes('bakery') ? '' : btn('⭐ Shiny star', 'star:bakery', 'secondary')}</div></div>`
  );
};
// A dress-up preview drawn as original SVG clothing, not just a row of symbols.
const lookColors = {
  rainbow: ['#f4a5ce', '#a0d6fa'],
  christmas: ['#d84455', '#f6c46d'],
  pajamas: ['#efc5e7', '#c8a9ed'],
  gymfit: ['#ad79e7', '#83dbea'],
  princess: ['#d997ef', '#f9c5e7'],
  popstar: ['#784baa', '#f1b8dc'],
  denim: ['#6c9cce', '#e3d9f6'],
  party: ['#ed72b7', '#f6d67c'],
  mermaid: ['#70cabc', '#9a8ae6'],
  fairy: ['#a6d9aa', '#f2b9e5'],
  sporty: ['#89c8ec', '#bc86e1'],
  cozy: ['#e5a6c4', '#b898d3'],
  unicorn: ['#fff4df', '#e7a8eb'],
  dance: ['#f2abc8', '#e3baf3'],
};
function dressSVG(id) {
  let [a, b] = lookColors[id] || lookColors.rainbow,
    skirt = ['christmas', 'princess', 'party', 'mermaid', 'fairy', 'dance'].includes(id);
  return `<svg viewBox="0 0 150 140" role="img" aria-label="${safeText(catalog[id]?.[1] || 'Outfit')}"><path d="M53 13L29 29 17 59 34 67 48 45 48 91H102V45L116 67 133 59 121 29 97 13 85 23H65Z" fill="${a}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M53 69H97L${skirt ? '130 125Q75 146 20 125Z' : '107 132H83L75 100 67 132H43Z'}" fill="${b}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M50 70Q75 79 100 70" fill="none" stroke="#fff9" stroke-width="5"/><path d="M75 38l5 9 10 2-7 7 2 10-10-5-10 5 2-10-7-7 10-2z" fill="#fff9"/></svg>`;
}
fashion = function () {
  let chosen = state[filter],
    look = state.outfit;
  return (
    head('👗 Fashion Studio', 'Create a look, then show it on the runway!') +
    `<div class="v2-panel"><div class="runway-stage" id="runway"><div class="fashion-doll">${img('Rori')}${dressSVG(look)}<span class="fashion-accessory">${catalog[state.accessory]?.[0] || ''}</span><span class="fashion-shoes">${catalog[state.shoes]?.[0] || '👟'}</span></div></div><div class="row spread" style="margin-top:10px"><strong>${safeText(catalog[look]?.[1] || 'My outfit')}</strong>${btn('✨ Runway show', 'v2runway', 'gold')}</div><div class="v2-switch">${['outfit', 'accessory', 'shoes'].map((k) => btn({ outfit: 'Outfits', accessory: 'Accessories', shoes: 'Shoes' }[k], 'filter:' + k, filter === k ? 'selected' : 'secondary')).join('')}</div><div class="room-shop">${Object.entries(
      catalog,
    )
      .filter(([k, v]) => v[3] === filter)
      .map(
        ([k, [e, n, c]]) =>
          `<button class="${chosen === k ? 'selected' : ''}" data-act="wear:${k}"><span class="big">${e || '✖'}</span>${n}<small>${chosen === k ? '✓ Wearing' : owned(k) ? 'Owned' : '🪙 ' + c}</small></button>`,
      )
      .join('')}</div></div>`
  );
};
// Guided or freestyle gymnastics; mistakes never force the routine to restart.
gym = function () {
  return (
    head('🤸 Gymnastics Arena', 'Learn a routine or make up your own!') +
    `<div class="v2-panel" id="gymgame"><div class="gym-stage2">${img('Rori')}<strong>✨ Ready for the show?</strong></div><div class="big-controls">${btn('🏅 Guided routine', 'v2gym:guided')}${btn('💃 Freestyle', 'v2gym:free', 'gold')}</div><p class="play-info">Tap the highlighted move, or invent a routine in freestyle.</p></div>`
  );
};
function gym2Start(mode) {
  clearGame();
  game = {
    type: 'gym2',
    mode,
    seq: Array.from({ length: 8 }, () => Math.floor(Math.random() * 4)),
    at: 0,
    last: '',
    message: mode === 'guided' ? 'Tap the highlighted move!' : 'Pick any move you like.',
  };
  gym2Draw();
}
function gym2Draw() {
  let g = game;
  if (g?.type !== 'gym2') return;
  $('#gymgame').innerHTML =
    `<div class="row spread"><strong>${g.mode === 'guided' ? '🏅 Guided' : '💃 Freestyle'}</strong><span class="pill">${g.at}/8 moves</span></div>${meter(g.at, 8)}<div class="gym-stage2 ${g.last ? 'move' : ''}">${img('Rori')}<strong style="font-size:1.3rem">${g.last || 'Get ready!'}</strong><span class="small">${g.message}</span></div><div class="gym-moves">${poses.map(([e, n], i) => `<button data-act="v2gymtap:${i}" class="${g.mode === 'guided' && g.seq[g.at] === i ? 'target' : ''}"><b>${e}</b>${n}</button>`).join('')}</div>${btn('Choose another routine', 'v2gymback', 'secondary full')}`;
}
function gym2Tap(i) {
  let g = game;
  if (g?.type !== 'gym2' || !poses[i]) return;
  if (g.mode === 'guided' && g.seq[g.at] !== i) {
    g.message = 'Try the golden highlighted move.';
    gym2Draw();
    return;
  }
  g.last = poses[i][0] + ' ' + poses[i][1] + '!';
  g.message = ['Beautiful!', 'Sparkling!', 'Amazing!', 'Great move!'][g.at % 4];
  g.at++;
  sound(520 + g.at * 55);
  if (g.at === 8) {
    let mode = g.mode;
    clearGame();
    endV2('gym', 75, 40);
    $('#gymgame').innerHTML = win(
      '🏅',
      'Standing ovation!',
      'Eight sparkling moves! +75 coins.',
      'v2gym:' + mode,
      'v2gymback',
    );
    return;
  }
  gym2Draw();
}
awards = function () {
  return (
    oldAwards() +
    panel(
      `<h2>Play records</h2><p>💎 Gem Garden: ${count('gemBest')} gems · 🚀 Sky Dash: ${count('dashBest')} stars · 🗝️ Forest route: ${count('trailBest_mystery') || count('trailBest') || '—'} moves</p>`,
    )
  );
};
// Keep all original settings, purchases, parent missions, and backups.
navigationHooks.unshift(() => {
  arcadeChoice = '';
  clubMode = '';
  forestOpen = false;
  roomSelected = '';
});
handle = function (a, el) {
  let [cmd, x, y] = a.split(':');
  let i = Number(x);
  if (!cmd.startsWith('v2')) return oldHandle(a, el);
  if (cmd === 'v2arc') {
    openArc(x);
    return;
  }
  if (cmd === 'v2arcback') {
    navigate('arcade');
    return;
  }
  if (cmd === 'v2gem') {
    gemTap(i);
    return;
  }
  if (cmd === 'v2gemnew') {
    gemStart(game?.type === 'gem2' && game.movesLeft !== null);
    return;
  }
  if (cmd === 'v2gemhint' && game?.type === 'gem2' && !game.busy) {
    game.hint = gemHint(game.board) || [];
    game.message = 'Swap the two highlighted gems.';
    gemDraw();
    return;
  }
  if (cmd === 'v2dashmode' && page === 'arcade' && arcadeChoice === 'dash') {
    dashLobby();
    return;
  }
  if (cmd === 'v2dash') {
    dashStart(i);
    return;
  }
  if (cmd === 'v2lane' && game?.type === 'dash2' && i >= 0 && i <= 2) {
    game.lane = i;
    dashDraw();
    return;
  }
  if (cmd === 'v2pause' && game?.type === 'dash2') {
    game.paused = !game.paused;
    if (el) el.textContent = game.paused ? 'Resume' : 'Pause';
    return;
  }
  if (cmd === 'v2maze') {
    mazeMove(i);
    return;
  }
  if (cmd === 'v2dir' && game?.type === 'maze2') {
    if (game?.type !== 'maze2') return;
    const offsets = { up: -game.size, down: game.size, left: -1, right: 1 };
    if (Object.hasOwn(offsets, x)) mazeMove(game.pos + offsets[x]);
    return;
  }
  if (cmd === 'v2club') {
    if (['trail', 'art'].includes(x)) openClub(x);
    return;
  }
  if (cmd === 'v2clubback') {
    navigate('club');
    return;
  }
  if (cmd === 'v2buddy' && ['Ryah', 'Ivy', 'Aisy'].includes(x)) {
    state.buddy = x;
    save();
    if (game?.type === 'maze2') {
      render();
      mazeDraw();
    } else if (game?.type === 'art2') {
      render();
      artDraw();
    } else rerender();
    return;
  }
  if (cmd === 'v2forest' && x === 'start') {
    forestOpen = true;
    render();
    mazeStart('mystery');
    return;
  }
  if (cmd === 'v2forestreplay' && page === 'mystery' && forestReplay) {
    mazeStart('mystery', forestReplay);
    return;
  }
  if (cmd === 'v2forestback') {
    navigate('mystery');
    return;
  }
  if (cmd === 'v2paint' && game?.type === 'art2' && Number.isInteger(i) && i >= 0 && i < 64) {
    game.pixels[i] = artColor;
    state.counts['artcell' + i] = artColor;
    save();
    if (el) el.style.background = artColors[artColor];
    return;
  }
  if (cmd === 'v2color' && game?.type === 'art2' && i >= 0 && i < artColors.length) {
    artColor = i;
    artDraw();
    return;
  }
  if (cmd === 'v2artsave' && game?.type === 'art2') {
    game.pixels.forEach((v, j) => (state.counts['artcell' + j] = v));
    state.counts.club = count('club') + 1;
    endV2('artist', 25, 20);
    toast('Artwork saved.');
    const colors = new Set(game.pixels.filter(Boolean));
    const mirrored = game.pixels.every((value, i) => value === game.pixels[i + 7 - 2 * (i % 8)]);
    circuitSubmit('pixel', [game.pixels.filter(Boolean).length >= 16, colors.size >= 3, mirrored]);
    return;
  }
  if (cmd === 'v2artclear' && game?.type === 'art2') {
    game.pixels.fill(0);
    game.pixels.forEach((v, j) => (state.counts['artcell' + j] = v));
    save();
    artDraw();
    return;
  }
  if (cmd === 'v2roompick' && catalog[x]?.[3] === 'room') {
    roomSelected = x;
    rerender();
    return;
  }
  if (cmd === 'v2roomslot') {
    roomPlace(i);
    return;
  }
  if (cmd === 'v2roomcancel') {
    roomSelected = '';
    rerender();
    return;
  }
  if (cmd === 'v2roomremove' && roomSelected) {
    state.room = state.room.filter((k) => k !== roomSelected);
    delete state.counts['roompos_' + roomSelected];
    roomSelected = '';
    save();
    rerender();
    return;
  }
  if (cmd === 'v2theme' && i >= 0 && i <= 3) {
    state.counts.roomtheme = i;
    save();
    rerender();
    return;
  }
  if (cmd === 'v2pet' && state.pets[x]) {
    clearGame();
    pet = x;
    rerender();
    return;
  }
  if (cmd === 'v2petback') {
    clearGame();
    rerender();
    return;
  }
  if (cmd === 'v2feed') {
    state.pets[pet].food = 100;
    sound(590);
    reward(10, 8, 'pet');
    rerender();
    toast(pet + ' says yum! 💗');
    return;
  }
  if (cmd === 'v2fetch') {
    fetchStart();
    return;
  }
  if (cmd === 'v2fetchball') {
    fetchTap();
    return;
  }
  if (cmd === 'v2bath') {
    bathStart();
    return;
  }
  if (cmd === 'v2soap') {
    bathTap(i);
    return;
  }
  if (cmd === 'v2cakemode' && ['free', 'order'].includes(x)) {
    cakeMode = x;
    rerender();
    return;
  }
  if (cmd === 'v2cake' && flavors[x]?.some((a) => a[1] === y)) {
    bake[x] = y;
    sound(620);
    rerender();
    return;
  }
  if (cmd === 'v2randomcake') {
    for (let k of Object.keys(flavors)) bake[k] = flavors[k][Math.floor(Math.random() * 3)][1];
    rerender();
    return;
  }
  if (cmd === 'v2serve') {
    cakeDefault();
    if (cakeMode === 'order') {
      if (Object.keys(order).every((k) => order[k] === bake[k])) {
        cakeCustomer++;
        endV2('bakery', 50, 25);
        newOrder();
        rerender();
        $('#bakefeedback').innerHTML =
          '<div class="notice success">Delicious! Your next customer is here.</div>';
      } else {
        $('#bakefeedback').innerHTML =
          '<div class="notice">Almost! Look at the customer’s cupcake and change the ingredients.</div>';
      }
    } else {
      for (let k of Object.keys(flavors))
        state.counts['cake_' + k] = flavors[k].findIndex((a) => a[1] === bake[k]) + 1;
      state.counts.cake_saved = 1;
      save();
      confetti();
      sound(780);
      rerender();
      toast('💗 Your cupcake is saved!');
    }
    return;
  }
  if (cmd === 'v2runway') {
    let e = $('#runway');
    if (e) {
      e.classList.remove('showtime');
      void e.offsetWidth;
      e.classList.add('showtime');
    }
    sound(800);
    confetti();
    toast('✨ Beautiful runway look!');
    return;
  }
  if (cmd === 'v2gym') {
    gym2Start(x === 'free' ? 'free' : 'guided');
    return;
  }
  if (cmd === 'v2gymtap') {
    gym2Tap(i);
    return;
  }
  if (cmd === 'v2gymback') {
    clearGame();
    rerender();
    return;
  }
  if (cmd === 'v2sound') {
    state.counts.muteV2 = count('muteV2') ? 0 : 1;
    save();
    rerender();
    return;
  }
};
document.addEventListener('keydown', (e) => {
  if (
    !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) ||
    /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')
  )
    return;
  if (game?.type === 'dash2' && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    game.lane = Math.max(0, Math.min(2, game.lane + (e.key === 'ArrowLeft' ? -1 : 1)));
    dashDraw();
  }
  if (game?.type === 'maze2') {
    e.preventDefault();
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -game.size, ArrowDown: game.size };
    mazeMove(game.pos + d[e.key]);
  }
});
// Rori's old footer links are still available through the home and gear menu.

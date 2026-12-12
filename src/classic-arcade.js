function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function memoryStart() {
  clearGame();
  game = {
    type: 'memory',
    cards: shuffle(['🌈', '🐾', '🦋', '⭐', '🍓', '💎', '🌈', '🐾', '🦋', '⭐', '🍓', '💎']),
    open: [],
    matched: [],
    moves: 0,
    locked: false,
  };
  memoryDraw();
}
function memoryDraw() {
  let g = game;
  if (!g || g.type !== 'memory') return;
  $('#arcgame').innerHTML =
    `<div class="minihead"><h2>Memory Match</h2><span class="pill">${g.matched.length / 2}/6 pairs · ${g.moves} moves</span></div><div class="memory">${g.cards
      .map((c, i) => {
        let m = g.matched.includes(i),
          o = g.open.includes(i);
        return `<button data-act="flip:${i}" class="${m ? 'matched' : o ? 'open' : ''}" aria-label="${m || o ? c : 'Hidden card ' + (i + 1)}" ${m || o || g.locked ? 'disabled' : ''}>${m || o ? c : '✦'}</button>`;
      })
      .join(
        '',
      )}</div>${g.matched.length === 12 ? `<div class="notice success">You matched them all! ${btn('Play again', 'arc:memory', 'secondary')}</div>` : ''}`;
}
function flip(i) {
  let g = game;
  if (!g || g.type !== 'memory' || g.locked || g.open.includes(i) || g.matched.includes(i) || !g.cards[i])
    return;
  g.open.push(i);
  if (g.open.length === 2) {
    g.moves++;
    g.locked = true;
    memoryDraw();
    later(() => {
      if (game !== g) return;
      if (g.cards[g.open[0]] === g.cards[g.open[1]]) g.matched.push(...g.open);
      g.open = [];
      g.locked = false;
      if (g.matched.length === 12) {
        reward(55, 40, 'memory');
        state.counts.memoryBest = Math.min(count('memoryBest') || g.moves, g.moves);
        save();
        confetti();
      }
      memoryDraw();
    }, 650);
  } else memoryDraw();
}
function bubbleStart() {
  clearGame();
  game = { type: 'bubble', score: 0, remaining: 20, ends: Date.now() + 20000, used: false };
  let g = game;
  $('#arcgame').innerHTML =
    `<div class="minihead"><h2>Bubble Pop</h2><span class="pill" id="bubscore">0 pops · 20s</span></div><div class="bubblegame" id="bubblefield"></div><p class="small">Tap the bubbles before they float away!</p>`;
  function spawn() {
    if (game !== g) return;
    let field = $('#bubblefield');
    if (!field) return;
    field.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      let b = document.createElement('button');
      b.className = 'pop';
      b.style.left = 5 + ((i * 23 + Math.random() * 12) % 78) + '%';
      b.style.top = 5 + Math.random() * 64 + '%';
      b.dataset.act = 'pop';
      b.setAttribute('aria-label', 'Pop bubble');
      b.textContent = ['⭐', '💗', '🌈', '🦋'][i];
      field.append(b);
    }
  }
  spawn();
  intervals.push(setInterval(spawn, 1250));
  intervals.push(
    setInterval(() => {
      if (game !== g) return;
      g.remaining = Math.max(0, Math.ceil((g.ends - Date.now()) / 1000));
      $('#bubscore').textContent = `${g.score} pops · ${g.remaining}s`;
      if (!g.remaining) {
        let score = g.score;
        clearGame();
        reward(Math.min(65, score * 3), 20, score >= 10 ? 'bubble' : null);
        state.counts.bubbleBest = Math.max(count('bubbleBest'), score);
        save();
        $('#arcgame').innerHTML =
          `<div class="notice success">🫧 You popped ${score} bubbles!</div>${btn('Play again', 'arc:bubble')}`;
      }
    }, 200),
  );
}
function rhythmStart() {
  clearGame();
  game = { type: 'rhythm', start: performance.now(), tries: 0, hits: 0, pos: 0 };
  let g = game;
  $('#arcgame').innerHTML =
    `<div class="minihead"><h2>Rhythm Stars</h2><span class="pill" id="rhscore">0/8 stars</span></div><div class="beat-track"><div class="beat-zone"></div><div class="beat-dot" id="beatdot"></div></div>${btn('Tap the star!', 'rhythmtap', 'full')}<p id="rhnotice" class="notice">Tap when the moving dot reaches the green zone.</p>`;
  intervals.push(
    setInterval(() => {
      if (game !== g) return;
      let t = ((performance.now() - g.start) % 2400) / 1200;
      g.pos = (t <= 1 ? t : 2 - t) * 100;
      $('#beatdot').style.left = g.pos + '%';
    }, 30),
  );
}
function rhythmTap() {
  let g = game;
  if (!g || g.type !== 'rhythm' || g.cool) return;
  g.cool = true;
  later(() => {
    if (game === g) g.cool = false;
  }, 350);
  g.tries++;
  let hit = g.pos >= 38 && g.pos <= 62;
  if (hit) g.hits++;
  $('#rhscore').textContent = `${g.hits} stars · ${g.tries}/8 taps`;
  $('#rhnotice').textContent = hit ? '⭐ Great timing!' : 'Keep trying!';
  if (g.tries === 8) {
    let h = g.hits;
    clearGame();
    reward(15 + h * 5, 25, 'rhythm');
    state.counts.rhythmBest = Math.max(count('rhythmBest'), h);
    save();
    $('#arcgame').innerHTML =
      `<div class="notice success">🎵 ${h} of 8 stars! Great work.</div>${btn('Play again', 'arc:rhythm')}`;
  }
}

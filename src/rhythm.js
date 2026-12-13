const rhythmKeys = ['D', 'F', 'J', 'K'];
const rhythmPitch = [392, 494, 587, 784];
const rhythmCharts = {
  pulse: {
    name: 'Pulse',
    beat: 575,
    window: 155,
    notes: [
      [0, 1],
      [1, 2],
      [2, 1],
      [3, 0],
      [4, 2],
      [5, 3],
      [6, 2],
      [7, 1],
      [8, 0],
      [9, 2],
      [10, 3],
      [11, 1],
    ],
  },
  syncopation: {
    name: 'Syncopation',
    beat: 480,
    window: 108,
    notes: [
      [0, 0],
      [1, 3],
      [1.5, 1],
      [2, 2],
      [3, 0],
      [3.75, 2],
      [4.5, 3],
      [5, 1],
      [6, 2],
      [6.5, 0],
      [7, 3],
      [7.75, 1],
      [8.5, 0],
      [9, 2],
      [10, 1],
      [10.5, 3],
    ],
  },
};
const rhythmTravel = 1100;
const rhythmFirstBeat = 1500;
const rhythmTarget = 80;
const rhythmRecord = (id) => count('rhythmScore_' + id);

function rhythmStart(selected = 'pulse') {
  clearGame();
  const box = $('#arcgame');
  if (!box) return;
  box.innerHTML = `<section class="rhythm-stage">
    <div class="minihead"><div><h2>Rhythm Stars</h2><p>Hit the matching lane as its star crosses the line.</p></div></div>
    <div class="rhythm-results">
      ${Object.entries(rhythmCharts)
        .map(
          ([id, chart]) =>
            `<div ${id === selected ? 'class="rhythm-selected"' : ''}><strong>${chart.name}</strong><small>${chart.notes.length} notes · ${Math.round(60000 / chart.beat)} BPM</small><small>Best ${rhythmRecord(id).toLocaleString()}</small>${btn('Play ' + chart.name, 'r10play:' + id, id === selected ? 'gold' : 'secondary')}</div>`,
        )
        .join('')}
    </div><p class="small">Tap the lanes or use D, F, J, K.</p></section>`;
}

function rhythmPlay(id) {
  const box = $('#arcgame');
  const chart = rhythmCharts[id];
  if (!box?.isConnected || page !== 'arcade' || !Object.hasOwn(rhythmCharts, id)) return;
  clearGame();
  const g = {
    type: 'rhythm',
    id,
    chart,
    score: 0,
    combo: 0,
    bestCombo: 0,
    hits: 0,
    judged: 0,
    flashLane: -1,
    flashUntil: 0,
  };
  game = g;
  box.innerHTML = `<section class="rhythm-stage">
    <div class="minihead"><h2>${chart.name}</h2><span class="pill" id="rhscore">0 pts · 0 combo</span></div>
    <div class="rhythm-feedback"><strong id="rhnotice" role="status">Get ready</strong><span id="rhcount">0 / ${chart.notes.length}</span></div>
    <div class="rhythm-field" aria-label="Rhythm lanes">
      ${rhythmKeys.map((key, lane) => `<button class="rhythm-lane" data-act="r10tap:${lane}" aria-label="Hit lane ${lane + 1} (${key})"><i class="rhythm-line" aria-hidden="true"></i><kbd>${key}</kbd></button>`).join('')}
    </div>
    <div class="rhythm-foot"><span>Tap a lane or use D · F · J · K.</span>${btn('Change track', 'r10lobby:' + id, 'secondary')}</div>
  </section>`;
  g.pads = [...box.querySelectorAll('.rhythm-lane')];
  g.notice = $('#rhnotice');
  g.points = $('#rhscore');
  g.counter = $('#rhcount');
  g.notes = chart.notes.map(([beat, lane]) => {
    const star = document.createElement('span');
    star.className = 'rhythm-note';
    star.setAttribute('aria-hidden', 'true');
    star.textContent = '★';
    star.hidden = true;
    g.pads[lane].append(star);
    return { time: rhythmFirstBeat + beat * chart.beat, lane, star, judged: false };
  });
  g.start = performance.now();
  box.scrollIntoView({ block: 'start' });
  g.pads[0].focus({ preventScroll: true });

  const tick = () => {
    if (game !== g || !box.isConnected || !g.pads[0].isConnected) return;
    rhythmAdvance(g, performance.now() - g.start);
    if (game === g) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function rhythmAdvance(g, now) {
  for (const note of g.notes) {
    if (note.judged) continue;
    const remaining = note.time - now;
    if (remaining < -g.chart.window) {
      rhythmJudge(g, note, 'Miss', now);
    } else if (remaining <= rhythmTravel) {
      note.star.hidden = false;
      note.star.style.top = `${rhythmTarget * (1 - remaining / rhythmTravel)}%`;
      note.star.classList.toggle('in-window', Math.abs(remaining) <= g.chart.window);
    }
  }
  if (g.flashUntil && g.flashUntil < now) {
    g.pads[g.flashLane].removeAttribute('data-grade');
    g.flashUntil = 0;
  }
  if (g.judged === g.notes.length && now >= g.notes.at(-1).time + 450) rhythmFinish(g);
}

function rhythmJudge(g, note, grade, now, lane = note.lane) {
  if (g.flashUntil) g.pads[g.flashLane].removeAttribute('data-grade');
  const hit = grade === 'Perfect' || grade === 'Good';
  if (note) {
    note.judged = true;
    note.star.remove();
    g.judged++;
  }
  if (hit) {
    g.hits++;
    g.combo++;
    g.bestCombo = Math.max(g.combo, g.bestCombo);
    g.score += (grade === 'Perfect' ? 100 : 65) + (g.combo - 1) * 5;
    sound(rhythmPitch[lane]);
  } else {
    g.combo = 0;
  }
  g.pads[lane].dataset.grade = hit ? 'hit' : 'miss';
  g.flashLane = lane;
  g.flashUntil = now + 160;
  g.notice.textContent = grade;
  g.notice.dataset.grade = hit ? 'hit' : 'miss';
  g.points.textContent = `${g.score.toLocaleString()} pts · ${g.combo} combo`;
  g.counter.textContent = `${g.judged} / ${g.notes.length}`;
}

function rhythmTap(lane) {
  const g = game;
  if (g?.type !== 'rhythm' || !g.pads[lane]) return;
  const now = performance.now() - g.start;
  rhythmAdvance(g, now);
  if (game !== g) return;
  const note = g.notes.find((candidate) => !candidate.judged);
  if (!note || now < rhythmFirstBeat - rhythmTravel) return;
  const delta = Math.abs(note.time - now);
  if (delta > g.chart.window) rhythmJudge(g, null, 'Early', now, lane);
  else if (note.lane !== lane) rhythmJudge(g, note, 'Wrong lane', now, lane);
  else rhythmJudge(g, note, delta <= g.chart.window * 0.42 ? 'Perfect' : 'Good', now);
}

function rhythmFinish(g) {
  clearGame();
  const key = 'rhythmScore_' + g.id;
  const medal =
    g.hits === g.notes.length ? 'Full clear' : g.hits >= g.notes.length * 0.75 ? 'Clear' : 'Track complete';
  state.counts[key] = Math.max(rhythmRecord(g.id), g.score);
  if (g.hits) reward(g.hits * 5, 20, 'rhythm');
  if (g.id === 'syncopation') circuitRecord('rhythm', g.bestCombo);
  save();
  $('#arcgame').innerHTML = `<section class="rhythm-stage">
    <h2>${medal}</h2><p>${g.chart.name} · ${g.score.toLocaleString()} points</p>
    <div class="rhythm-results"><div><strong>${g.hits}/${g.notes.length}</strong><small>Notes hit</small></div><div><strong>${g.bestCombo}</strong><small>Best combo</small></div><div><strong>${rhythmRecord(g.id).toLocaleString()}</strong><small>Personal best</small></div></div>
    <div class="rhythm-foot">${btn('Replay ' + g.chart.name, 'r10play:' + g.id, 'gold')}${btn('Change track', 'r10lobby:' + g.id, 'secondary')}</div>
  </section>`;
}

registerActivityActions('r10', (action) => {
  const [command, value] = action.split(':');
  if (command === 'r10play') rhythmPlay(value);
  if (command === 'r10lobby') rhythmStart(value);
  if (command === 'r10tap') rhythmTap(Number(value));
});
document.addEventListener('keydown', (event) => {
  if (
    game?.type !== 'rhythm' ||
    event.repeat ||
    !modal.hidden ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  )
    return;
  const lane = rhythmKeys.indexOf(event.key.toUpperCase());
  if (lane < 0) return;
  event.preventDefault();
  rhythmTap(lane);
});

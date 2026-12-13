function clawRound(prizes) {
  const places = shuffle([
    [19, 22],
    [50, 24],
    [81, 23],
    [20, 50],
    [82, 49],
    [18, 77],
    [51, 76],
    [82, 78],
  ]);
  const stock = [...prizes, ['', '🪨', 'Decoy'], ['', '🪨', 'Decoy'], ['', '🪨', 'Decoy']];
  return {
    prizes: stock.map(([id, icon, name], i) => {
      const [x, y] = places[i];
      return { id, icon, name, x, y, range: i < 2 ? 9 : 6, value: 100 + 25 * i, removed: false };
    }),
    x: 50,
    y: 51,
    drops: 5,
    score: 0,
    busy: false,
    grip: 0,
    message: 'Aim the crosshair over a prize.',
  };
}

function clawCabinet(g) {
  const arrows = [
    ['←', '-3,0', 'left'],
    ['↑', '0,-3', 'back'],
    ['↓', '0,3', 'forward'],
    ['→', '3,0', 'right'],
  ];
  return `<section class="claw-cabinet">
    <div class="claw-display"><strong>${g.drops} ${g.drops === 1 ? 'drop' : 'drops'} left</strong><span>${g.score} pts · Best ${count('clawScore')}</span></div>
    <div class="claw-field" id="claw-field" role="img" aria-label="Prize floor. Aim by tapping the floor or using the arrow keys.">
      ${g.prizes
        .filter((prize) => !prize.removed)
        .map(
          (prize) =>
            `<div class="claw-prize${prize.id ? '' : ' decoy'}" data-prize="${prize.id}" style="left:${prize.x}%;top:${prize.y}%"><b>${prize.icon}</b><span>${prize.id ? prize.value + ' pts' : 'Decoy'}</span></div>`,
        )
        .join('')}
      <div class="claw-head" id="claw-head" aria-hidden="true" style="left:${g.x}%;top:${g.y}%"><span id="claw-grab"></span><svg viewBox="0 0 48 44"><rect x="18" y="2" width="12" height="12" rx="3"/><path d="M19 13L7 23l5 13 6-6M29 13l12 10-5 13-6-6"/></svg></div>
      <div class="claw-chute" id="claw-chute">${g.lastIcon || 'Chute'}</div>
    </div>
    <div class="claw-grip">
      <span>Grip timing</span><div class="claw-gauge" id="claw-gauge"><i></i><b></b></div><strong id="claw-aim" aria-live="polite"></strong>
    </div>
    <div class="claw-controls">
      ${g.drops ? `${arrows.map(([icon, delta, direction]) => `<button class="secondary" data-act="a9shift:${delta}" aria-label="Move ${direction}">${icon}</button>`).join('')}${btn('Drop claw', 'a9drop', 'gold')}` : btn('New round', 'a9play:claw', 'gold')}
    </div>
    <strong class="claw-message" id="claw-message" role="status">${g.message}</strong>
    <p class="small">Tap the floor or use the arrows. Drop when the marker is inside the lit band. Higher point prizes have tighter grips.</p>
  </section>`;
}

function clawTarget(g) {
  return g.prizes.find((prize) => !prize.removed && Math.hypot(g.x - prize.x, g.y - prize.y) <= prize.range);
}

function clawMove(g, x, y) {
  if (!g || g.busy || !g.drops || !Number.isFinite(x) || !Number.isFinite(y)) return;
  g.x = Math.max(6, Math.min(94, x));
  g.y = Math.max(9, Math.min(89, y));
  const head = $('#claw-head');
  head.style.left = g.x + '%';
  head.style.top = g.y + '%';
  updateClawTarget(g);
}

function updateClawTarget(g) {
  const target = clawTarget(g);
  const range = target?.id && target.value > 125 ? 11 : 19;
  const gauge = $('#claw-gauge');
  gauge.style.setProperty('--band', `${range * 2}%`);
  gauge.dataset.aim = target?.id ? 'ready' : '';
  $('#claw-head').dataset.aim = target?.id ? 'ready' : '';
  const label = target?.name || 'No prize aligned';
  if ($('#claw-aim').textContent !== label) $('#claw-aim').textContent = label;
}

function playClawMeter(g) {
  const gauge = $('#claw-gauge');
  if (!g || !gauge) return;
  updateClawTarget(g);
  if (!g.drops) return;
  const start = performance.now();
  const tick = (now) => {
    if (!gauge.isConnected || g.busy) return;
    const cycle = ((now - start) % 1500) / 750;
    g.grip = (cycle < 1 ? cycle : 2 - cycle) * 100;
    gauge.style.setProperty('--grip', g.grip + '%');
    requestAnimationFrame(tick);
  };
  g.grip = 0;
  gauge.style.setProperty('--grip', '0%');
  requestAnimationFrame(tick);
}

function clawDrop(g, stillPlaying, unlock, refresh) {
  g.busy = true;
  g.drops--;
  const target = clawTarget(g);
  const range = target?.value > 125 ? 11 : 19;
  const caught = target?.id && Math.abs(g.grip - 50) <= range;
  const precision = Math.abs(g.grip - 50) <= 4 ? 25 : 0;
  const head = $('#claw-head');
  const message = $('#claw-message');
  const chute = $('#claw-chute');
  const payload = $('#claw-grab');
  document.querySelectorAll('.claw-controls button').forEach((button) => (button.disabled = true));
  head.dataset.motion = 'lowering';
  message.textContent = 'Lowering…';
  later(() => {
    if (!stillPlaying()) return;
    head.dataset.motion = 'lifting';
    if (caught) {
      target.removed = true;
      payload.textContent = target.icon;
      $('#claw-field [data-prize="' + target.id + '"]').hidden = true;
      message.textContent = 'Prize secured. Moving to chute…';
      sound(520);
    }
    later(() => {
      if (!stillPlaying()) return;
      if (caught) {
        head.style.left = '50%';
        head.style.top = '94%';
      }
      later(() => {
        if (!stillPlaying()) return;
        if (caught) {
          chute.textContent = target.icon;
          g.lastIcon = target.icon;
          g.score += target.value + precision;
          g.message = `${target.name} secured · +${target.value + precision} pts`;
          unlock(target);
          sound(780);
        } else {
          g.message = !target
            ? 'Missed the prize. Center the crosshair.'
            : !target.id
              ? 'That was a decoy.'
              : 'The prize slipped. Drop inside the grip band.';
          sound(260);
        }
        if (!g.drops) {
          state.counts.clawScore = Math.max(count('clawScore'), g.score);
          circuitRecord('claw', g.score);
          g.message += ' · Round complete';
        }
        g.busy = false;
        refresh();
      }, 350);
    }, 300);
  }, 350);
}

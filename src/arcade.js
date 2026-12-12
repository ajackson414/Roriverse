(function installArcade9() {
  const previousArc = arcade,
    previousInventory = inventory;
  const friends = ['Aisy', 'Ryah', 'Ivy', 'Jackson', 'Shaelyn', 'Mom', 'Dad', 'Noni'];
  const opponent = () => friends[count('arc9op') % friends.length];
  const prizes = [
    ['arcBow', '🎀', 'Galaxy velvet bow'],
    ['arcPurse', '👜', 'Crystal moon purse'],
    ['arcNeck', '📿', 'Aurora crystal necklace'],
    ['arcRing', '💍', 'Rainbow crystal ring'],
    ['arcWrist', '✨', 'Starlight charm bracelet'],
  ];
  const unlocked = (k) => count('prize9_' + k) > 0;
  const clamp9 = (v, a, b) => Math.max(a, Math.min(v, b));
  const machines = [
    ['claw', '🕹️', 'Crystal Claw', 14, 23],
    ['dash', '🚀', 'Sky Dash', 38, 23],
    ['gem', '💎', 'Gem Garden', 63, 23],
    ['darts', '🎯', 'Darts', 86, 23],
    ['pool', '🎱', 'Pool', 51, 50],
    ['trail', '🗝️', 'Treasure Trail', 16, 72],
    ['memory', '🃏', 'Memory', 84, 72],
    ['bubble', '🫧', 'Bubble Pop', 15, 47],
    ['rhythm', '🎵', 'Rhythm Stars', 85, 47],
  ];
  let mode = '',
    near = '',
    pos = { x: 50, y: 94 },
    round = null,
    token = 0,
    raf = 0,
    clawX = 50,
    clawBusy = false,
    clawTarget = 2,
    clawMsg = 'Choose a prize and line up the claw!';
  const heading = (title, desc, back = 'go:world') =>
    `<div class="a9head">${btn('‹ Back', back, 'secondary')}<div><h1>${title}</h1><p class="small">${desc}</p></div></div>`;
  const selection = () =>
    `<div class="a9friends">${friends.map((n, i) => `<button class="${n === opponent() ? 'on' : ''}" data-act="a9buddy:${i}" aria-pressed="${n === opponent()}">${img(n)}${n}</button>`).join('')}</div>`;
  const collection = () =>
    `<div class="a9collection">${prizes.map(([k, e, n]) => `<div class="${unlocked(k) ? '' : 'locked'}"><b>${e}</b>${n}<br><span class="small">${unlocked(k) ? 'In wardrobe!' : 'Win in claw'}</span></div>`).join('')}</div>`;
  function machine(id, e) {
    if (id === 'pool')
      return `<svg viewBox="0 0 170 105"><path d="M12 65L7 100H17L29 65M143 65L154 100H165L159 65" fill="#67485b"/><rect x="3" y="7" width="164" height="69" rx="10" fill="#b37b53" stroke="#f2c493" stroke-width="4"/><rect x="13" y="17" width="144" height="49" rx="4" fill="#299e7b" stroke="#245e58" stroke-width="3"/>${[
        [14, 18],
        [85, 18],
        [156, 18],
        [14, 65],
        [85, 65],
        [156, 65],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#242031"/>`)
        .join(
          '',
        )}<circle cx="49" cy="43" r="6" fill="#fff"/><circle cx="112" cy="39" r="5" fill="#ffd367"/><circle cx="124" cy="45" r="5" fill="#f691bf"/><path d="M25 56L55 43" stroke="#ffe4b4" stroke-width="3"/></svg>`;
    if (id === 'darts')
      return `<svg viewBox="0 0 95 108"><rect x="9" y="2" width="77" height="102" rx="9" fill="#5c3d86" stroke="#f0c3e7" stroke-width="4"/><circle cx="48" cy="42" r="33" fill="#30273b" stroke="#ffe0a4" stroke-width="3"/><circle cx="48" cy="42" r="26" fill="#efe4b9"/><circle cx="48" cy="42" r="20" fill="#6b5782"/><circle cx="48" cy="42" r="12" fill="#75c9ac"/><circle cx="48" cy="42" r="5" fill="#ef6c98"/><rect x="21" y="83" width="54" height="9" rx="3" fill="#f4c3e3"/></svg>`;
    if (id === 'claw')
      return `<svg viewBox="0 0 100 115"><rect x="3" y="3" width="94" height="109" rx="8" fill="#de81cd" stroke="#fff0b4" stroke-width="4"/><rect x="10" y="8" width="80" height="14" rx="3" fill="#623b9b"/><text x="50" y="18" font-size="9" text-anchor="middle" fill="#fff2b6">PRIZE CLAW</text><rect x="11" y="26" width="78" height="54" rx="4" fill="#a6dfec" stroke="#fff" stroke-width="3"/><path d="M50 28V44m-12 10 12-10 12 10m-24 0 5 8m19-8-5 8" stroke="#69587e" stroke-width="3" fill="none"/><text x="50" y="75" text-anchor="middle" font-size="17">🎀💍👜</text><rect x="10" y="84" width="80" height="13" rx="4" fill="#f7d4f3"/><circle cx="30" cy="90" r="5" fill="#ffd073"/><circle cx="68" cy="90" r="4" fill="#8ad6c1"/><rect x="34" y="101" width="32" height="6" rx="3" fill="#49306e"/></svg>`;
    return `<svg viewBox="0 0 100 115"><path d="M16 3H84L92 15V110H8V15Z" fill="${id === 'gem' ? '#8874df' : id === 'dash' ? '#4c9dc7' : '#d47dbb'}" stroke="#fff4df" stroke-width="3"/><rect x="16" y="9" width="68" height="14" rx="3" fill="#47336c"/><rect x="17" y="28" width="66" height="45" rx="5" fill="#42326b" stroke="#dbc1f6" stroke-width="3"/><text x="50" y="60" text-anchor="middle" font-size="29">${e}</text><path d="M9 79H91L85 93H15Z" fill="#f6c7df"/><circle cx="30" cy="85" r="6" fill="#6b439c"/><circle cx="64" cy="85" r="4" fill="#f580b4"/><circle cx="76" cy="85" r="4" fill="#ffd375"/><rect x="27" y="98" width="46" height="6" rx="3" fill="#452969"/></svg>`;
  }
  function doll(n, id, x, y) {
    return `<div class="a9person" id="${id}" style="left:${x}%;top:${y}%">${img(n)}<svg viewBox="0 0 70 60"><path d="M22 2H48L63 22L55 29L47 18V37H23V18L15 29L7 22Z" fill="${n === 'Rori' ? '#f38bbd' : '#a5a5eb'}" stroke="#fff" stroke-width="2"/><path d="M24 36H46L49 53H38L35 45L32 53H21Z" fill="#7766ac"/><rect x="17" y="51" width="16" height="8" rx="4" fill="#fff8e9"/><rect x="37" y="51" width="16" height="8" rx="4" fill="#fff8e9"/></svg><b>${n}</b></div>`;
  }
  function stationStatus(machine) {
    if (!machine) return '<strong>Tap a machine to walk over.</strong>';
    const [id, , title] = machine;
    return `<strong>Ready at ${title}!</strong>${btn('Play ' + title, 'a9play:' + id, 'gold')}`;
  }

  function room() {
    const selected = machines.find(([id]) => id === near);
    const stations = machines
      .map(
        ([id, icon, title, x, y]) => `
      <button class="a9station ${near === id ? 'on' : ''}" data-station="${id}" data-act="a9walk:${id}"
        style="left:${x}%;top:${y}%" aria-label="Walk to ${title}">
        ${machine(id, icon)}<b>${title}</b>
      </button>`,
      )
      .join('');
    const games = machines
      .map(
        ([id, icon, title]) => `
      <button class="a9-game-link" data-act="a9launch:${id}">
        <span aria-hidden="true">${icon}</span>${title}
      </button>`,
      )
      .join('');
    return `<section class="a9">
      ${heading('🎮 Starlight Arcade', 'Walk around or choose a game from the list.')}
      <div class="a9box"><strong>Choose your friend</strong>${selection()}</div>
      <div class="a9room" id="a9room">
        <div class="a9sign" aria-hidden="true">★ STARLIGHT ARCADE ★</div>
        <div class="a9entrance">🚪 Entrance</div>
        ${stations}
        ${doll(opponent(), 'a9friend', clamp9(pos.x + 11, 8, 94), pos.y)}
        ${doll('Rori', 'a9rori', pos.x, pos.y)}
      </div>
      <div class="a9status" id="a9status">${stationStatus(selected)}</div>
      <div class="a9box"><h2>All arcade games</h2><div class="a9-game-list">${games}</div></div>
      <div class="a9box">
        <h2>🏆 Arcade prize collection</h2>${collection()}${btn('👗 Fashion Studio', 'go:fashion', 'secondary')}
      </div>
    </section>`;
  }
  function walk(x, y, id = '') {
    pos = { x: clamp9(x, 7, 91), y: clamp9(y, 43, 96) };
    near = id;
    for (let [k, xx] of [
      ['a9rori', pos.x],
      ['a9friend', clamp9(pos.x + 11, 8, 94)],
    ]) {
      let e = $('#' + k);
      if (e) {
        e.style.left = xx + '%';
        e.style.top = pos.y + '%';
      }
    }
    document
      .querySelectorAll('.a9station')
      .forEach((b) => b.classList.toggle('on', b.dataset.station === id));
    let m = machines.find((v) => v[0] === id),
      status = $('#a9status');
    if (status) status.innerHTML = stationStatus(m);
  }
  function scores(g) {
    return `<div class="a9score"><div class="${!g.end && !g.turn ? 'on' : ''}">${img('Rori')}Rori<strong>${g.score[0]}</strong></div><div class="${!g.end && g.turn ? 'on' : ''}">${img(opponent())}${opponent()}<strong>${g.score[1]}</strong></div></div>`;
  }
  function stop() {
    token++;
    cancelAnimationFrame(raf);
    round = null;
    mode = '';
    clawBusy = false;
  }
  function refresh() {
    rerender();
    if (mode === 'darts') dartAim();
  }
  function enter(id) {
    stop();
    clearGame();
    arcadeChoice = '';
    mode = id;
    if (id === 'claw') {
      clawX = 50;
      clawTarget = 2;
      clawMsg = 'Choose a prize and line up the claw!';
    }
    if (id === 'pool') initPool();
    if (id === 'darts') initDart();
    refresh();
    window.scrollTo(0, 0);
  }
  arcade = function () {
    return arcadeChoice
      ? previousArc()
      : mode === 'claw'
        ? clawView()
        : mode === 'pool'
          ? poolView()
          : mode === 'darts'
            ? dartView()
            : room();
  };
  navigationHooks.unshift((p) => {
    stop();
    if (p === 'arcade') {
      pos = { x: 50, y: 94 };
      near = '';
    }
  });
  inventory = function () {
    return (
      previousInventory() +
      panel('<h2>🏆 Arcade accessories</h2>' + collection() + btn('Wear prizes', 'go:fashion', 'secondary'))
    );
  };
  function clawView() {
    return `<section class="a9">${heading('🕹️ Crystal Claw Machine', 'Collect five special wardrobe accessories!', 'a9back')}<div class="a9box"><div class="a9cab"><div class="a9marquee">✦ CRYSTAL PRIZES ✦</div><div class="a9glass" id="a9glass"><div class="a9rail"></div><div class="a9claw" id="a9claw" style="left:${clawX}%"><svg viewBox="0 0 55 70"><path d="M27 0V33" stroke="#645978" stroke-width="4"/><rect x="17" y="22" width="20" height="16" rx="5" fill="#fff1c3" stroke="#8b76a3" stroke-width="3"/><path d="M22 38L8 52L15 64M32 38L47 52L40 64" stroke="#645978" stroke-width="5" stroke-linecap="round" fill="none"/></svg><span class="grab" id="a9grab"></span></div><div class="a9prizes">${prizes.map(([k, e, n], i) => `<button class="${unlocked(k) ? 'got' : ''}" data-act="a9aim:${i}" aria-label="Aim for ${n}"><b>${e}</b>${unlocked(k) ? 'Won!' : n}</button>`).join('')}</div></div><div class="a9chute">🎁 PRIZE CHUTE</div></div><div class="a9status"><strong id="a9clawmsg">${clawMsg}</strong></div><div class="a9ctrl">${btn('◀', 'a9shift:-5', 'secondary')}${btn('DROP CLAW', 'a9drop', 'gold')}${btn('▶', 'a9shift:5', 'secondary')}</div><p class="small">Tap a prize to move close to it. Use the arrows to align the claw, then drop. You can keep trying for free!</p>${collection()}${btn('👗 Wear your prizes', 'go:fashion', 'secondary')}</div></section>`;
  }
  function aimClaw(x) {
    clawX = clamp9(x, 6, 94);
    $('#a9claw')?.style.setProperty('left', clawX + '%');
  }
  function drop() {
    if (clawBusy) return;
    clawBusy = true;
    let t = token,
      i = clamp9(Math.round((clawX - 10) / 20), 0, 4),
      p = prizes[i],
      hit = Math.abs(clawX - (10 + i * 20)) <= 6,
      claw = $('#a9claw'),
      msg = $('#a9clawmsg');
    msg.textContent = 'Lowering the claw…';
    claw.classList.add('down');
    document.querySelectorAll('.a9box [data-act^="a9"]').forEach((b) => (b.disabled = true));
    later(() => {
      if (t !== token || mode !== 'claw') return;
      if (hit) {
        $('#a9grab').textContent = p[1];
        claw.classList.add('caught');
      }
      claw.classList.remove('down');
      msg.textContent = 'Lifting the claw…';
      later(() => {
        if (t !== token || mode !== 'claw') return;
        clawBusy = false;
        if (hit && !unlocked(p[0])) {
          state.counts['prize9_' + p[0]] = 1;
          save();
          reward(25, 15, 'claw9');
          confetti();
          clawMsg = '🎉 You won ' + p[2] + '! Find it in Fashion Studio.';
        } else
          clawMsg = hit
            ? 'You caught it again! Try another prize.'
            : 'Almost! Line the claw up closer and try again.';
        refresh();
      }, 720);
    }, 680);
  }
  const pockets = [
    [20, 20],
    [300, 20],
    [580, 20],
    [20, 300],
    [300, 300],
    [580, 300],
  ];
  function initPool() {
    let balls = [{ x: 145, y: 160, n: 0, c: '#fff', vx: 0, vy: 0, live: true }];
    let colors = ['#e9bd48', '#eb729e', '#4d9bd3', '#ae77d8', '#ee974f', '#5bc6a6', '#d35c58', '#433751'];
    for (let i = 0; i < 8; i++) {
      let col = i < 1 ? 0 : i < 3 ? 1 : i < 6 ? 2 : 3,
        row = i < 1 ? 0 : i < 3 ? i - 1 : i < 6 ? i - 3 : i - 6;
      balls.push({
        x: 385 + col * 23,
        y: 160 + (row - col / 2) * 23,
        n: i + 1,
        c: colors[i],
        vx: 0,
        vy: 0,
        live: true,
      });
    }
    round = {
      kind: 'pool',
      balls,
      score: [0, 0],
      turn: 0,
      power: 74,
      aim: { x: 385, y: 160 },
      moving: false,
      shots: 0,
      end: false,
      msg: 'Tap the felt to aim. Set power and shoot.',
    };
  }
  function poolSvg() {
    let g = round,
      b = g.balls[0],
      a = Math.atan2(g.aim.y - b.y, g.aim.x - b.x);
    return `<svg class="a9pool" id="a9pool" viewBox="0 0 600 320"><defs><radialGradient id="a9felt"><stop stop-color="#49b394"/><stop offset="1" stop-color="#267f70"/></radialGradient></defs><rect width="600" height="320" rx="18" fill="#986443"/><rect x="9" y="9" width="582" height="302" rx="12" fill="#d3a177"/><rect x="20" y="20" width="560" height="280" rx="8" fill="url(#a9felt)" stroke="#225b4a" stroke-width="6"/>${pockets.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" fill="#292231" stroke="#533c38" stroke-width="3"/>`).join('')}${g.balls.map((q, i) => `<g id="a9ball${i}" transform="translate(${q.x} ${q.y})" visibility="${q.live ? 'visible' : 'hidden'}"><circle cy="3" r="10.5" fill="#203e4855"/><circle r="10" fill="${q.c}" stroke="#35414e" stroke-width=".8"/><circle cx="-3" cy="-4" r="3" fill="#fff9"/>${i ? `<circle r="4.8" fill="#fffdf0"/><text y="2.6" font-size="7" text-anchor="middle" fill="#3e3654">${q.n}</text>` : ''}</g>`).join('')}<g id="a9cue" visibility="${g.turn || g.moving || g.end ? 'hidden' : 'visible'}" transform="translate(${b.x} ${b.y}) rotate(${(a * 180) / Math.PI})"><path d="M10 0H300" stroke="#fff" stroke-dasharray="5 6" stroke-width="2" opacity=".7"/><path d="M-21 0H-102" stroke="#f7d8a4" stroke-width="5" stroke-linecap="round"/></g></svg>`;
  }
  function poolView() {
    let g = round;
    return `<section class="a9">${heading('🎱 Starlight Pool', 'Pocket the most colored balls in a friendly match.', 'a9back')}<div class="a9box">${scores(g)}${poolSvg()}<div class="a9status"><strong>${g.msg}</strong></div>${g.end ? btn('New match', 'a9play:pool', 'gold') : `<label>Shot power <strong id="a9powerlabel">${g.power}%</strong><input type="range" id="a9power" min="20" max="100" value="${g.power}" ${g.moving || g.turn ? 'disabled' : ''}></label>${btn('🎱 Shoot', 'a9shoot', 'gold full', g.moving || g.turn ? 'disabled' : '')}`}<p class="small">Alternate shots with ${opponent()}. Tap the felt to aim, adjust power, and pocket balls. A cue-ball scratch resets the white ball. Friendly points mode, not official 8-ball rules.</p></div></section>`;
  }
  function poolTick(g) {
    g.balls.forEach((b, i) => {
      let e = $('#a9ball' + i);
      if (e) {
        e.setAttribute('transform', `translate(${b.x} ${b.y})`);
        e.setAttribute('visibility', b.live ? 'visible' : 'hidden');
      }
    });
  }
  function shoot(angle, power) {
    let g = round;
    if (!g || g.kind !== 'pool' || g.moving || g.end) return;
    let t = token,
      cue = g.balls[0];
    g.moving = true;
    g.shots++;
    g.msg = g.turn ? opponent() + ' is shooting…' : 'Watch the balls roll!';
    cue.vx = Math.cos(angle) * power * 0.18;
    cue.vy = Math.sin(angle) * power * 0.18;
    refresh();
    let frame = 0;
    const tick = () => {
      if (token !== t || round !== g || mode !== 'pool') return;
      frame++;
      for (let sub = 0; sub < 3; sub++) {
        for (let b of g.balls) {
          if (!b.live) continue;
          b.x += b.vx / 3;
          b.y += b.vy / 3;
          if (pockets.some(([x, y]) => Math.hypot(b.x - x, b.y - y) < 19)) {
            b.live = false;
            b.vx = b.vy = 0;
            if (b.n) g.score[g.turn]++;
            continue;
          }
          if (b.x < 30 || b.x > 570) {
            b.x = clamp9(b.x, 30, 570);
            b.vx *= -0.87;
          }
          if (b.y < 30 || b.y > 290) {
            b.y = clamp9(b.y, 30, 290);
            b.vy *= -0.87;
          }
        }
        for (let i = 0; i < g.balls.length; i++)
          for (let j = i + 1; j < g.balls.length; j++) {
            let a = g.balls[i],
              b = g.balls[j];
            if (!a.live || !b.live) continue;
            let dx = b.x - a.x,
              dy = b.y - a.y,
              d = Math.hypot(dx, dy);
            if (d < 20 && d > 0.0001) {
              let nx = dx / d,
                ny = dy / d,
                over = (20 - d) / 2;
              a.x -= nx * over;
              a.y -= ny * over;
              b.x += nx * over;
              b.y += ny * over;
              let v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
              if (v > 0) {
                a.vx -= v * nx;
                a.vy -= v * ny;
                b.vx += v * nx;
                b.vy += v * ny;
              }
            }
          }
      }
      for (let b of g.balls) {
        b.vx *= 0.98;
        b.vy *= 0.98;
        if (Math.hypot(b.vx, b.vy) < 0.1) b.vx = b.vy = 0;
      }
      poolTick(g);
      if (frame < 320 && g.balls.some((b) => b.live && Math.hypot(b.vx, b.vy) > 0.1)) {
        raf = requestAnimationFrame(tick);
        return;
      }
      g.balls.forEach((b) => {
        b.vx = b.vy = 0;
      });
      g.moving = false;
      if (!cue.live) {
        cue.live = true;
        cue.x = 145;
        cue.y = 160;
        for (
          let i = 0;
          i < 9 && g.balls.slice(1).some((b) => b.live && Math.hypot(b.x - cue.x, b.y - cue.y) < 23);
          i++
        )
          cue.y = 36 + i * 30;
      }
      if (g.score[0] + g.score[1] === 8 || g.shots >= 40) {
        g.end = true;
        g.msg =
          g.score[0] === g.score[1]
            ? 'It’s a tie!'
            : g.score[0] > g.score[1]
              ? '🎉 Rori wins!'
              : opponent() + ' wins!';
        reward(35, 25, 'pool9');
        if (g.score[0] >= g.score[1]) confetti();
        refresh();
        return;
      }
      g.turn = 1 - g.turn;
      g.msg = g.turn ? opponent() + ' is lining up a shot.' : 'Your turn! Aim and shoot.';
      refresh();
      if (g.turn)
        later(() => {
          if (t !== token || round !== g) return;
          let best = null;
          for (let b of g.balls.filter((x) => x.n && x.live))
            for (let [x, y] of pockets) {
              let d = Math.hypot(x - b.x, y - b.y) || 1,
                tx = b.x - ((x - b.x) * 20) / d,
                ty = b.y - ((y - b.y) * 20) / d,
                dist = Math.hypot(tx - cue.x, ty - cue.y) + d * 0.7;
              if (!best || dist < best.dist) best = { tx, ty, dist };
            }
          if (best)
            shoot(
              Math.atan2(best.ty - cue.y, best.tx - cue.x) + (Math.random() - 0.5) * 0.09,
              75 + Math.random() * 25,
            );
        }, 600);
    };
    raf = requestAnimationFrame(tick);
  }
  function initDart() {
    round = {
      kind: 'darts',
      score: [0, 0],
      hits: [],
      turn: 0,
      n: 0,
      x: 200,
      y: 200,
      cx: 200,
      cy: 200,
      end: false,
      msg: 'Tap the board to aim. Throw as the crosshair passes the bullseye.',
    };
  }
  function dartView() {
    let g = round;
    return `<section class="a9">${heading('🎯 Darts Challenge', 'Six darts each. Aim and time your throw.', 'a9back')}<div class="a9box">${scores(g)}<svg id="a9dart" class="a9dart" viewBox="0 0 400 400"><circle cx="200" cy="200" r="194" fill="#382a4b" stroke="#cba46a" stroke-width="5"/>${Array.from(
      { length: 20 },
      (_, i) => {
        let a = (i * Math.PI) / 10,
          b = a + Math.PI / 10;
        return `<path d="M200 200L${200 + 168 * Math.cos(a)} ${200 + 168 * Math.sin(a)}A168 168 0 0 1 ${200 + 168 * Math.cos(b)} ${200 + 168 * Math.sin(b)}Z" fill="${i % 2 ? '#eadbb2' : '#65526b'}" stroke="#463b55" stroke-width=".7"/>`;
      },
    ).join(
      '',
    )}<circle cx="200" cy="200" r="146" fill="none" stroke="#79be92" stroke-width="14"/><circle cx="200" cy="200" r="89" fill="none" stroke="#d57793" stroke-width="12"/><circle cx="200" cy="200" r="27" fill="#68c09a" stroke="#f9eac2" stroke-width="2"/><circle cx="200" cy="200" r="12" fill="#ed5578" stroke="#ffedb0" stroke-width="2"/>${g.hits.map((h) => `<g transform="translate(${h.x} ${h.y})"><path d="M0 0L-15 -15" stroke="${h.p ? '#ffda77' : '#8be5ff'}" stroke-width="5" stroke-linecap="round"/><circle r="4" fill="${h.p ? '#fff1bd' : '#b7eeff'}"/></g>`).join('')}<g id="a9cross" visibility="${g.turn || g.end ? 'hidden' : 'visible'}" transform="translate(${g.cx} ${g.cy})" stroke="#fff" stroke-width="3" fill="none"><circle r="13"/><path d="M-20 0H20M0-20V20"/></g></svg><div class="a9status"><strong>${g.msg}</strong><span class="pill">${Math.ceil(g.n / 2)}/6 rounds</span></div>${g.end ? btn('New match', 'a9play:darts', 'gold') : btn('🎯 THROW', 'a9throw', 'gold full', g.turn ? 'disabled' : '')}<p class="small">Bullseye 50 · inner bull 25 · inner zone 20 · middle 10 · outer 5. Blue is Rori, gold is ${opponent()}.</p></div></section>`;
  }
  function dartAim() {
    cancelAnimationFrame(raf);
    let g = round,
      t = token;
    if (!g || g.kind !== 'darts' || g.turn || g.end) return;
    const tick = (now) => {
      if (t !== token || round !== g || g.turn || g.end || mode !== 'darts') return;
      g.cx = clamp9(g.x + Math.sin(now / 480) * 45, 10, 390);
      g.cy = clamp9(g.y + Math.sin(now / 610) * 38, 10, 390);
      $('#a9cross')?.setAttribute('transform', `translate(${g.cx} ${g.cy})`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  const dartScore = (x, y) => {
    let r = Math.hypot(x - 200, y - 200);
    return r <= 12 ? 50 : r <= 27 ? 25 : r <= 95 ? 20 : r <= 153 ? 10 : r <= 168 ? 5 : 0;
  };
  function throwDart() {
    let g = round;
    if (!g || g.kind !== 'darts' || g.turn || g.end) return;
    cancelAnimationFrame(raf);
    let t = token,
      s = dartScore(g.cx, g.cy);
    g.hits.push({ x: g.cx, y: g.cy, p: 0 });
    g.score[0] += s;
    g.n++;
    g.turn = 1;
    g.msg = 'You scored ' + s + '! ' + opponent() + ' is up.';
    sound(670);
    refresh();
    later(() => {
      if (t !== token || round !== g) return;
      let a = Math.random() * Math.PI * 2,
        r = 12 + Math.random() * 130,
        x = 200 + Math.cos(a) * r,
        y = 200 + Math.sin(a) * r,
        s = dartScore(x, y);
      g.hits.push({ x, y, p: 1 });
      g.score[1] += s;
      g.n++;
      g.turn = 0;
      g.msg = opponent() + ' scored ' + s + '! Your turn.';
      if (g.n === 12) {
        g.end = true;
        g.msg =
          g.score[0] === g.score[1]
            ? 'It’s a tie!'
            : g.score[0] > g.score[1]
              ? '🎉 Rori wins!'
              : opponent() + ' wins!';
        reward(35, 25, 'darts9');
        if (g.score[0] >= g.score[1]) confetti();
      }
      refresh();
    }, 780);
  }
  function svgPoint(e, s) {
    let p = s.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    return p.matrixTransform(s.getScreenCTM().inverse());
  }
  document.addEventListener('pointerdown', (e) => {
    if (page !== 'arcade' || arcadeChoice) return;
    if (!mode) {
      let r = $('#a9room');
      if (r?.contains(e.target) && !e.target.closest('button')) {
        let b = r.getBoundingClientRect();
        walk(((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100);
      }
      return;
    }
    if (mode === 'pool' && round && !round.moving && !round.turn && !round.end) {
      let s = $('#a9pool');
      if (s?.contains(e.target)) {
        let p = svgPoint(e, s),
          b = round.balls[0];
        round.aim = { x: p.x, y: p.y };
        $('#a9cue')?.setAttribute(
          'transform',
          `translate(${b.x} ${b.y}) rotate(${(Math.atan2(p.y - b.y, p.x - b.x) * 180) / Math.PI})`,
        );
      }
    }
    if (mode === 'darts' && round && !round.turn && !round.end) {
      let s = $('#a9dart');
      if (s?.contains(e.target)) {
        let p = svgPoint(e, s);
        round.x = clamp9(p.x, 10, 390);
        round.y = clamp9(p.y, 10, 390);
      }
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'a9power' && round?.kind === 'pool') {
      round.power = Number(e.target.value);
      $('#a9powerlabel').textContent = round.power + '%';
    }
  });
  document.addEventListener('keydown', (e) => {
    if (
      page === 'arcade' &&
      !mode &&
      !arcadeChoice &&
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) &&
      !e.target.matches('input,button,textarea')
    ) {
      e.preventDefault();
      walk(
        pos.x + (e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0),
        pos.y + (e.key === 'ArrowDown' ? 5 : e.key === 'ArrowUp' ? -5 : 0),
      );
    }
  });
  registerActivityActions('a9', (action, el) => {
    const [c, x] = action.split(':');
    if (page !== 'arcade') return;
    if (c === 'a9buddy' && friends[Number(x)]) {
      state.counts.arc9op = Number(x);
      save();
      refresh();
      return;
    }
    if (c === 'a9walk') {
      let m = machines.find((v) => v[0] === x);
      if (m) walk(m[3], m[4] + 19, x);
      return;
    }
    if (c === 'a9back') {
      stop();
      clearGame();
      refresh();
      return;
    }
    if (c === 'a9play' || c === 'a9launch') {
      if (['claw', 'pool', 'darts'].includes(x)) enter(x);
      else if (games2[x]) {
        stop();
        dispatchAction('v2arc:' + x, el);
      }
      return;
    }
    if (c === 'a9aim' && mode === 'claw' && !clawBusy) {
      clawTarget = Number(x);
      aimClaw(10 + 20 * clawTarget + (Math.random() < 0.5 ? -5 : 5));
      return;
    }
    if (c === 'a9shift' && mode === 'claw' && !clawBusy) {
      aimClaw(clawX + Number(x));
      return;
    }
    if (c === 'a9drop' && mode === 'claw') {
      drop();
      return;
    }
    if (c === 'a9shoot' && mode === 'pool' && round && !round.turn && !round.moving && !round.end) {
      let b = round.balls[0];
      shoot(Math.atan2(round.aim.y - b.y, round.aim.x - b.x), round.power);
      return;
    }
    if (c === 'a9throw' && mode === 'darts') throwDart();
  });
})();

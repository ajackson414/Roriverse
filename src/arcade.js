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
    ['pool', '🎱', 'Pool', 38, 50],
    ['studio', '🎧', 'Music Studio', 62, 48],
    ['trail', '🗝️', 'Treasure Trail', 16, 72],
    ['memory', '🃏', 'Memory', 84, 72],
    ['bubble', '🫧', 'Bubble Pop', 12, 47],
    ['rhythm', '🎵', 'Rhythm Stars', 85, 47],
  ];
  let mode = '',
    pos = { x: 50, y: 94 },
    round = null,
    token = 0,
    raf = 0,
    claw = null;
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
  function room() {
    const stations = machines
      .map(
        ([id, icon, title, x, y]) => `
      <button class="a9station" data-station="${id}" data-act="a9launch:${id}"
        style="left:${x}%;top:${y}%" aria-label="Play ${title}">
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
      ${heading('🎮 Starlight Arcade', 'Pick a game.')}
      <div class="a9box"><strong>Choose your friend</strong>${selection()}</div>
      <div class="a9room" id="a9room">
        <div class="a9sign" aria-hidden="true">★ STARLIGHT ARCADE ★</div>
        <div class="a9entrance">🚪 Entrance</div>
        ${stations}
        ${doll(opponent(), 'a9friend', clamp9(pos.x + 11, 8, 94), pos.y)}
        ${doll('Rori', 'a9rori', pos.x, pos.y)}
      </div>
      <div class="a9box"><h2>All arcade games</h2><div class="a9-game-list">${games}</div></div>
      <div class="a9box">
        <h2>🏆 Arcade prize collection</h2>${collection()}${btn('👗 Fashion Studio', 'go:fashion', 'secondary')}
      </div>
    </section>`;
  }
  function walk(x, y) {
    pos = { x: clamp9(x, 7, 91), y: clamp9(y, 43, 96) };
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
  }
  function scores(g) {
    return `<div class="a9score"><div class="${!g.end && !g.turn ? 'on' : ''}">${img('Rori')}Rori<strong>${g.score[0]}</strong></div><div class="${!g.end && g.turn ? 'on' : ''}">${img(opponent())}${opponent()}<strong>${g.score[1]}</strong></div></div>`;
  }
  function stop() {
    token++;
    cancelAnimationFrame(raf);
    round = null;
    mode = '';
    claw = null;
  }
  function refresh() {
    rerender();
    if (mode === 'darts') dartAim();
    if (mode === 'claw') playClawMeter(claw);
  }
  function enter(id) {
    stop();
    clearGame();
    arcadeChoice = '';
    mode = id;
    if (id === 'claw') claw = clawRound(prizes);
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
    }
  });
  inventory = function () {
    return (
      previousInventory() +
      panel('<h2>🏆 Arcade accessories</h2>' + collection() + btn('Wear prizes', 'go:fashion', 'secondary'))
    );
  };
  function clawView() {
    return `<section class="a9">${heading('Crystal Claw', 'Choose a target. Line up the claw and time the grip.', 'a9back')}
      ${clawCabinet(claw)}<details class="a9box"><summary>Wardrobe prizes</summary>${collection()}${btn('Wear prizes', 'go:fashion', 'secondary')}</details></section>`;
  }
  function moveClaw(x, y) {
    clawMove(claw, x, y);
  }
  function drop() {
    const active = claw;
    if (!active || active.busy || !active.drops) return;
    clawDrop(
      active,
      () => active === claw && mode === 'claw',
      (prize) => {
        if (!unlocked(prize.id)) {
          state.counts['prize9_' + prize.id] = 1;
          reward(25, 15, 'claw9');
        }
      },
      refresh,
    );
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
    const colors = ['#ffc309', '#1251c8', '#e12529', '#7725a9', '#ff7306', '#008753', '#911c37', '#151621'];
    const rack = [[1], [10, 3], [4, 8, 12], [13, 6, 15, 2], [7, 9, 5, 11, 14]];
    rack.forEach((column, col) => {
      column.forEach((n, row) => {
        balls.push({
          x: 385 + col * 19,
          y: 160 + (row - col / 2) * 22,
          n,
          c: colors[(n - 1) % 8],
          vx: 0,
          vy: 0,
          live: true,
        });
      });
    });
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
  function poolGuide(g) {
    const cue = g.balls[0];
    const angle = Math.atan2(g.aim.y - cue.y, g.aim.x - cue.x);
    const reflect = (x, y, dx, dy) => {
      const tx = Math.abs(dx) > 0.00001 ? ((dx > 0 ? 570 : 30) - x) / dx : Infinity;
      const ty = Math.abs(dy) > 0.00001 ? ((dy > 0 ? 290 : 30) - y) / dy : Infinity;
      const wall = Math.min(tx, ty);
      const approach = (centerX, centerY, radius) => {
        const vx = centerX - x,
          vy = centerY - y;
        const along = vx * dx + vy * dy;
        const offset = vx * dy - vy * dx;
        return along > 0 && Math.abs(offset) < radius
          ? along - Math.sqrt(radius * radius - offset * offset)
          : Infinity;
      };
      const hits = g.balls
        .slice(1)
        .filter((ball) => ball.live)
        .map((ball) => approach(ball.x, ball.y, 20));
      const holes = pockets.map(([px, py]) => approach(px, py, 19));
      const travel = Math.max(0, Math.min(wall, ...hits, ...holes));
      return { x: x + travel * dx, y: y + travel * dy, wall: travel === wall, side: tx < ty };
    };
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    const first = reflect(cue.x, cue.y, dx, dy);
    const second = first.wall
      ? reflect(first.x, first.y, first.side ? -dx : dx, first.side ? dy : -dy)
      : null;
    return `<path id="a9line" d="M${cue.x} ${cue.y}L${first.x} ${first.y}${second ? `L${second.x} ${second.y}` : ''}" stroke="#f4ffe5" stroke-dasharray="5 6" stroke-width="2" fill="none"/><circle cx="${(second || first).x}" cy="${(second || first).y}" r="10" fill="none" stroke="#f4ffe5" opacity=".8"/>`;
  }

  function poolBall(q, i) {
    const stripe = q.n > 8;
    return `<g id="a9ball${i}" transform="translate(${q.x} ${q.y})" visibility="${q.live ? 'visible' : 'hidden'}">
      <circle cy="3" r="10.5" fill="#203e4855"/>
      <circle r="10" fill="${stripe ? '#fffdf0' : q.c}" stroke="#35414e" stroke-width=".8"/>
      ${stripe ? `<path d="M-8.66 -5H8.66A10 10 0 0 1 8.66 5H-8.66A10 10 0 0 1-8.66 -5" fill="${q.c}"/>` : ''}
      <ellipse cx="-4" cy="-7" rx="2.3" ry="1" fill="#fff9"/>
      ${q.n ? `<circle r="5.9" fill="#fffdf0"/><text y="3" font-family="Arial,sans-serif" font-weight="bold" font-size="${q.n > 9 ? 8 : 9}" text-anchor="middle" fill="#141322">${q.n}</text>` : ''}
    </g>`;
  }
  function poolSvg() {
    let g = round,
      b = g.balls[0],
      a = Math.atan2(g.aim.y - b.y, g.aim.x - b.x);
    return `<svg class="a9pool" id="a9pool" viewBox="0 0 600 320"><defs><radialGradient id="a9felt"><stop stop-color="#49b394"/><stop offset="1" stop-color="#267f70"/></radialGradient></defs><rect width="600" height="320" rx="18" fill="#986443"/><rect x="9" y="9" width="582" height="302" rx="12" fill="#d3a177"/><rect x="20" y="20" width="560" height="280" rx="8" fill="url(#a9felt)" stroke="#225b4a" stroke-width="6"/>${pockets.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" fill="#292231" stroke="#533c38" stroke-width="3"/>`).join('')}${g.balls.map(poolBall).join('')}<g id="a9guide" visibility="${g.turn || g.moving || g.end ? 'hidden' : 'visible'}">${poolGuide(g)}</g><g id="a9cue" visibility="${g.turn || g.moving || g.end ? 'hidden' : 'visible'}" transform="translate(${b.x} ${b.y}) rotate(${(a * 180) / Math.PI})"><path d="M-21 0H-102" stroke="#f7d8a4" stroke-width="5" stroke-linecap="round"/></g></svg>`;
  }
  function poolView() {
    let g = round;
    return `<section class="a9">${heading('🎱 Starlight Pool', 'Read the guide, set power, and keep shooting while you pocket balls.', 'a9back')}<div class="a9box">${scores(g)}${poolSvg()}<div class="a9status"><strong>${g.msg}</strong></div>${g.end ? btn('New match', 'a9play:pool', 'gold') : `<label>Shot power <strong id="a9powerlabel">${g.power}%</strong><input type="range" id="a9power" min="20" max="100" value="${g.power}" ${g.moving || g.turn ? 'disabled' : ''}></label>${btn('🎱 Shoot', 'a9shoot', 'gold full', g.moving || g.turn ? 'disabled' : '')}`}<p class="small">One point per colored ball. Pocket one to keep your turn. A scratch resets the cue ball and passes the turn.</p></div></section>`;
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
    const before = g.score[g.turn];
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
      const scratched = !cue.live;
      if (scratched) {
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
      if (g.score[0] + g.score[1] === g.balls.length - 1 || g.shots >= 40) {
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
      const continues = !scratched && g.score[g.turn] > before;
      if (!continues) g.turn = 1 - g.turn;
      g.msg = scratched
        ? 'Scratch. Cue ball reset and turn passed.'
        : g.turn
          ? opponent() + (continues ? ' pocketed a ball and shoots again.' : ' is lining up a shot.')
          : continues
            ? 'Ball down. Shoot again.'
            : 'Your turn. Aim and shoot.';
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
  const dartNumbers = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const dartStep = Math.PI / 10;
  const dartAngle = (index) => index * dartStep - Math.PI / 2;
  function dartPosition(radius, angle) {
    return [200 + radius * Math.cos(angle), 200 + radius * Math.sin(angle)];
  }
  function dartWedge(index, width = 168) {
    const a = dartAngle(index) - dartStep / 2;
    const b = a + dartStep;
    return `M200 200L${dartPosition(width, a).join(' ')}A${width} ${width} 0 0 1 ${dartPosition(width, b).join(' ')}Z`;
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
      targets: shuffle([20, 18, 13, 16, 14, 8]),
      phase: performance.now(),
      aimed: false,
      msg: 'Time the sweep or tap any sector to aim.',
    };
  }
  function dartView() {
    let g = round;
    const target = g.targets[Math.floor(g.n / 2)];
    return `<section class="a9">${heading('Darts Challenge', 'Six rounds. Aim for the featured sector or risk a multiplier.', 'a9back')}<div class="a9box">${scores(g)}${g.end ? '' : `<p class="a9status"><strong>Featured sector ${target}</strong><span>+15 points on a hit</span></p>`}<svg id="a9dart" class="a9dart" viewBox="0 0 400 400" aria-label="Numbered dartboard with a highlighted bonus sector"><circle cx="200" cy="200" r="194" fill="#352d42" stroke="#cba46a" stroke-width="5"/>${dartNumbers
      .map((number, index) => {
        const [tx, ty] = dartPosition(181, dartAngle(index));
        return `<path d="${dartWedge(index)}" fill="${number === target ? '#c39955' : index % 2 ? '#efe5c9' : '#564e5f'}" stroke="#372f42" stroke-width="1"/><text x="${tx}" y="${ty}" fill="${number === target ? '#ffdd8d' : '#fff5e4'}" text-anchor="middle" dominant-baseline="central" font-weight="800" font-size="16">${number}</text>`;
      })
      .join(
        '',
      )}<circle cx="200" cy="200" r="159" fill="none" stroke="#79be92" stroke-opacity=".83" stroke-width="14"/><circle cx="200" cy="200" r="98" fill="none" stroke="#d57793" stroke-opacity=".85" stroke-width="12"/><circle cx="200" cy="200" r="27" fill="#68c09a" stroke="#f9eac2" stroke-width="2"/><circle cx="200" cy="200" r="12" fill="#ed5578" stroke="#ffedb0" stroke-width="2"/>${g.hits.map((h) => `<g transform="translate(${h.x} ${h.y})"><path d="M0 0L-15 -15" stroke="${h.p ? '#ffda77' : '#8be5ff'}" stroke-width="5" stroke-linecap="round"/><circle r="4" fill="${h.p ? '#fff1bd' : '#b7eeff'}"/></g>`).join('')}<g id="a9cross" visibility="${g.turn || g.end ? 'hidden' : 'visible'}" transform="translate(${g.cx} ${g.cy})" stroke="#fff" stroke-width="3" fill="none"><circle r="13"/><path d="M-20 0H20M0-20V20"/></g></svg><div class="a9status"><strong>${g.msg}</strong><span class="pill">${Math.ceil(g.n / 2)}/6 rounds</span></div>${g.end ? btn('New match', 'a9play:darts', 'gold') : btn('🎯 THROW', 'a9throw', 'gold full', g.turn ? 'disabled' : '')}<p class="small">Outer ring doubles · inner ring triples · bull 25 or 50. The highlighted sector adds 15 points.</p></div></section>`;
  }
  function dartAim() {
    cancelAnimationFrame(raf);
    let g = round,
      t = token;
    if (!g || g.kind !== 'darts' || g.turn || g.end) return;
    const tick = (now) => {
      if (t !== token || round !== g || g.turn || g.end || mode !== 'darts') return;
      const time = now - g.phase;
      const radius = 84 + Math.sin(time / 395) * 84;
      const [x, y] = g.aimed
        ? [g.x + Math.sin(time / 148) * 17, g.y + Math.sin(time / 197) * 15]
        : dartPosition(radius, time / 610 - Math.PI / 2);
      g.cx = clamp9(x, 10, 390);
      g.cy = clamp9(y, 10, 390);
      $('#a9cross')?.setAttribute('transform', `translate(${g.cx} ${g.cy})`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  function dartScore(x, y, target) {
    const radius = Math.hypot(x - 200, y - 200);
    if (radius <= 12) return 50;
    if (radius <= 27) return 25;
    if (radius > 166) return 0;
    const angle = Math.atan2(y - 200, x - 200) + Math.PI / 2;
    const index = (Math.round(angle / dartStep) + 20) % 20;
    const number = dartNumbers[index];
    const multiplier = radius >= 152 ? 2 : radius >= 92 && radius <= 104 ? 3 : 1;
    return number * multiplier + (number === target ? 15 : 0);
  }
  function throwDart() {
    let g = round;
    if (!g || g.kind !== 'darts' || g.turn || g.end) return;
    cancelAnimationFrame(raf);
    let t = token,
      target = g.targets[Math.floor(g.n / 2)],
      s = dartScore(g.cx, g.cy, target);
    g.hits.push({ x: g.cx, y: g.cy, p: 0 });
    g.score[0] += s;
    g.n++;
    g.turn = 1;
    g.msg = 'You scored ' + s + '! ' + opponent() + ' is up.';
    sound(670);
    refresh();
    later(() => {
      if (t !== token || round !== g) return;
      const angle = dartAngle(dartNumbers.indexOf(target)) + (Math.random() - 0.5) * 0.56;
      const [x, y] = dartPosition(72 + Math.random() * 79, angle);
      const s = dartScore(x, y, target);
      g.hits.push({ x, y, p: 1 });
      g.score[1] += s;
      g.n++;
      g.turn = 0;
      g.aimed = false;
      g.phase = performance.now();
      g.msg = opponent() + ' scored ' + s + '! Your turn.';
      if (g.n === 12) {
        g.end = true;
        g.msg =
          g.score[0] === g.score[1]
            ? 'It’s a tie!'
            : g.score[0] > g.score[1]
              ? '🎉 Rori wins!'
              : opponent() + ' wins!';
        state.counts.dartsScore = Math.max(count('dartsScore'), g.score[0]);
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
    if (mode === 'claw' && !e.target.closest('button')) {
      const field = $('#claw-field');
      if (field?.contains(e.target)) {
        const rect = field.getBoundingClientRect();
        moveClaw(((e.clientX - rect.left) / rect.width) * 100, ((e.clientY - rect.top) / rect.height) * 100);
      }
    }
    if (mode === 'pool' && round && !round.moving && !round.turn && !round.end) {
      let s = $('#a9pool');
      if (s?.contains(e.target)) {
        let p = svgPoint(e, s),
          b = round.balls[0];
        round.aim = { x: p.x, y: p.y };
        $('#a9guide').innerHTML = poolGuide(round);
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
        round.aimed = true;
        round.phase = performance.now();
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
    if (page === 'arcade' && mode === 'claw' && claw && modal.hidden) {
      const shift = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
      if (shift) {
        e.preventDefault();
        moveClaw(claw.x + shift[0], claw.y + shift[1]);
      }
    }
    if (
      page === 'arcade' &&
      !mode &&
      !arcadeChoice &&
      !e.target.closest('dialog') &&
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
  registerActivityActions('a9', (action) => {
    const [c, x] = action.split(':');
    if (page !== 'arcade') return;
    if (c === 'a9buddy' && friends[Number(x)]) {
      state.counts.arc9op = Number(x);
      save();
      refresh();
      return;
    }
    if (c === 'a9back') {
      stop();
      clearGame();
      refresh();
      return;
    }
    if (c === 'a9play' || c === 'a9launch') {
      if (x === 'studio') return dispatchAction('m12open');
      if (['claw', 'pool', 'darts'].includes(x)) enter(x);
      else if (Object.hasOwn(games2, x)) {
        stop();
        openArc(x);
        if (x === 'rhythm') rhythmPlay('pulse');
        if (x === 'dash') dashStart(750);
      }
      return;
    }
    if (c === 'a9shift' && mode === 'claw' && claw) {
      const [dx, dy] = x.split(',').map(Number);
      moveClaw(claw.x + dx, claw.y + dy);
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

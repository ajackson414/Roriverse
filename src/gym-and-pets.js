(function installAdventure6() {
  // RoriVerse 6.0 — original illustrated activity scenes. All rewards are optional; no fees.
  const originalPets = pets,
    originalIsland = island,
    originalHandle = handle;
  people.Aisy = ['Cousin', 'Let’s explore, bake and play together!'];
  if (!people3.includes('Aisy')) people3.push('Aisy');
  const svg6 = (content, v = '0 0 900 480', cls = 'rv6-bg') =>
    `<svg class="${cls}" viewBox="${v}" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
  const b6 = (label, action, active = false, disabled = false) =>
    `<button class="rv6-choice${active ? ' on' : ''}" data-act="${action}" ${disabled ? 'disabled' : ''}>${label}</button>`;
  const header6 = (title, sub, back = 'go:world') =>
    `<div class="rv6-header">${btn('‹ Back', back, 'secondary')}<div><h1>${title}</h1><p>${sub}</p></div></div>`;
  const person6 = (name, style = 'gym') =>
    `<div class="rv6-person-art ${style}"><svg viewBox="0 0 100 146" aria-hidden="true"><g stroke="#d69f80" stroke-width="10" stroke-linecap="round" fill="none"><path class="rv6-arm-l" d="M37 55L18 76L10 69"/><path class="rv6-arm-r" d="M63 55L82 76L90 68"/><path class="rv6-leg-l" d="M44 91L39 116L35 136"/><path class="rv6-leg-r" d="M56 91L61 116L65 136"/></g><path d="M36 47Q50 54 64 47L70 85Q61 94 50 96Q39 94 30 85Z" fill="${style === 'thrower' ? '#67c8c5' : '#d66eaf'}" stroke="#fff1f8" stroke-width="3"/><path d="M50 57l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff0b0"/><path d="M30 137h13m14 0h13" stroke="#fff8f2" stroke-width="8" stroke-linecap="round"/></svg><img src="${ART[name] || ART.Rori}" alt="" draggable="false"></div>`;
  // Gymnastics: five real apparatus, actual animated actions and separate guided/free routines.
  const stations = {
    floor: {
      name: 'Floor',
      icon: '🤸',
      desc: 'Choose a tumbling move on the spring floor.',
      moves: [
        ['cartwheel', '🤸', 'Cartwheel'],
        ['jump', '⭐', 'Star jump'],
        ['turn', '🌀', 'Turn'],
        ['balance', '🦋', 'Finish pose'],
      ],
      routine: ['cartwheel', 'jump', 'balance'],
    },
    beam: {
      name: 'Balance beam',
      icon: '⚖️',
      desc: 'Walk, balance and dismount onto the soft mat.',
      moves: [
        ['walk', '👣', 'Beam walk'],
        ['balance', '🦩', 'Balance'],
        ['turn', '🌀', 'Turn'],
        ['dismount', '✨', 'Dismount'],
      ],
      routine: ['walk', 'balance', 'dismount'],
    },
    bars: {
      name: 'Uneven bars',
      icon: '🏅',
      desc: 'Hold the bar, swing and land on the mat.',
      moves: [
        ['hang', '🙌', 'Hang'],
        ['swing', '🔄', 'Swing'],
        ['dismount', '✨', 'Dismount'],
      ],
      routine: ['hang', 'swing', 'dismount'],
    },
    vault: {
      name: 'Vault',
      icon: '🏃',
      desc: 'Run up, leap across the table, and stick the landing.',
      moves: [
        ['run', '👟', 'Run up'],
        ['vault', '🤸', 'Vault over'],
        ['balance', '⭐', 'Stick landing'],
      ],
      routine: ['run', 'vault', 'balance'],
    },
    spring: {
      name: 'Springboard',
      icon: '🦘',
      desc: 'Bounce and jump onto the soft landing mat.',
      moves: [
        ['bounce', '🦘', 'Bounce'],
        ['jump', '⭐', 'Star jump'],
        ['balance', '🎀', 'Finish pose'],
      ],
      routine: ['bounce', 'jump', 'balance'],
    },
  };
  function gymBackground(k) {
    const mat = (x, y, w, h, c) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${c}" stroke="#fff4fd" stroke-width="5"/><path d="M${x + 8} ${y + h - 11}h${w - 16}" stroke="#000" opacity=".10" stroke-width="5" stroke-linecap="round"/>`;
    let e = '';
    if (k === 'floor')
      e =
        mat(85, 280, 730, 165, '#b6a4e6') +
        '<rect x="111" y="299" width="678" height="125" rx="8" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="22 8"/>';
    if (k === 'beam')
      e =
        mat(90, 374, 720, 72, '#8cc8dc') +
        '<path d="M240 247L216 392M660 247L684 392" stroke="#8b79a7" stroke-width="18" stroke-linecap="round"/><rect x="155" y="224" width="590" height="36" rx="15" fill="#d0aa83" stroke="#a77d65" stroke-width="4"/><path d="M170 231H730" stroke="#f5d7b8" stroke-width="7" stroke-linecap="round"/>';
    if (k === 'bars')
      e =
        mat(100, 370, 700, 76, '#a0cce8') +
        '<g stroke="#887aa7" stroke-width="15" stroke-linecap="round"><path d="M190 378V123M530 378V123M375 378V212M720 378V212"/></g><g stroke="#edd6af" stroke-width="14" stroke-linecap="round"><path d="M178 123H542M365 212H730"/></g><g stroke="#c4aedb" stroke-width="5"><path d="M190 378L98 440M530 378L595 440M375 378L292 440M720 378L810 440"/></g>';
    if (k === 'vault')
      e =
        mat(490, 350, 345, 91, '#9bd8ce') +
        '<path d="M45 386H435V426H45Z" fill="#d994c1" stroke="#fff" stroke-width="5"/><path d="M310 386Q351 358 407 371L429 389H310Z" fill="#77b5d1" stroke="#527e9e" stroke-width="4"/><path d="M490 264H562L584 369H470Z" fill="#b3a5ca" stroke="#80759d" stroke-width="5"/><rect x="434" y="234" width="182" height="48" rx="24" fill="#d7a477" stroke="#ac795e" stroke-width="5"/>';
    if (k === 'spring')
      e =
        mat(475, 327, 343, 117, '#80d2c5') +
        '<path d="M127 379Q230 324 428 352L447 376H127Z" fill="#9db4e5" stroke="#7d84b6" stroke-width="5"/><path d="M148 383q18 40 35 0t35 0t35 0t35 0t35 0t35 0t35 0" fill="none" stroke="#ad87bd" stroke-width="7"/><rect x="120" y="414" width="339" height="15" rx="7" fill="#b9a4d6"/>';
    return svg6(
      `<rect width="900" height="480" fill="#f3e1f4"/><rect y="266" width="900" height="214" fill="#dec5d6"/><path d="M0 267H900" stroke="#bd97bd" stroke-width="5"/><g fill="#d0eaf4" stroke="#fffaf8" stroke-width="9"><rect x="45" y="27" width="238" height="142" rx="18"/><rect x="617" y="27" width="238" height="142" rx="18"/></g><g stroke="#fffaf8" stroke-width="7"><path d="M164 30V165M49 99H279M736 30V165M621 99H851"/></g><g fill="#f5cd78"><path d="M338 45l19 13 19-13v83l-19 15-19-15z"/><path d="M524 45l19 13 19-13v83l-19 15-19-15z"/></g><rect x="384" y="36" width="132" height="108" rx="18" fill="#a882c6" stroke="#fff" stroke-width="4"/><text x="450" y="80" font-size="39" text-anchor="middle" fill="#fff4a2">★</text><text x="450" y="111" font-family="sans-serif" font-weight="800" font-size="15" text-anchor="middle" fill="white">RORI GYM</text><g stroke="#b18fae" stroke-width="3" opacity=".35">${[0, 1, 2, 3, 4].map((i) => `<path d="M${i * 225} 270L${i * 280 - 100} 480"/>`).join('')}</g>${e}`,
    );
  }
  function gymState() {
    if (game?.type !== 'gym6')
      game = {
        type: 'gym6',
        station: 'floor',
        mode: 'guided',
        at: 0,
        busy: false,
        last: '',
        total: 0,
        done: false,
      };
    return game;
  }
  const gymPosition = { floor: [43, 75], beam: [34, 49], bars: [38, 40], vault: [19, 75], spring: [25, 72] };
  const gymCharacter = () => (count('a9gymAisy') ? 'Aisy' : 'Rori');
  const petCharacter = () => (count('a9petAisy') ? 'Aisy' : 'Rori');
  const petSwitcher = (disabled) =>
    characterSwitcher(petCharacter(), 'Play with pets as', 'r6cast:pets', disabled);
  gym = function () {
    let g = gymState(),
      s = stations[g.station],
      xy = gymPosition[g.station];
    let next = g.mode === 'guided' && !g.done ? s.routine[g.at] : null;
    return `<section class="rv6">${header6('🤸 Rori’s Gymnastics Studio', 'Pick an apparatus and perform a routine.')}${characterSwitcher(gymCharacter(), 'Gymnast', 'r6cast:gym', g.busy)}<div class="rv6-stations">${Object.entries(
      stations,
    )
      .map(([id, t]) => b6(`<b>${t.icon}</b>${t.name}`, 'r6station:' + id, id === g.station, g.busy))
      .join(
        '',
      )}</div><div class="rv6-row">${b6('🏅 Guided routine', 'r6gymmode:guided', g.mode === 'guided', g.busy)}${b6('💃 Free practice', 'r6gymmode:free', g.mode === 'free', g.busy)}</div><div class="rv6-scene rv6-gym-scene">${gymBackground(g.station)}<div class="rv6-gym-person ${g.busy ? 'doing move-' + g.last : ''}" style="left:${xy[0]}%;top:${xy[1]}%">${person6(count('a9gymAisy') ? 'Aisy' : 'Rori')}</div><div class="rv6-scene-label">${s.icon} ${s.name}</div>${g.busy ? '<div class="rv6-spark">✦ ✨ ✦</div>' : ''}</div><div class="rv6-tip" role="status">${g.done ? '🏅 Beautiful routine! Choose another apparatus or practice again.' : g.busy ? '✨ Watch ' + (count('a9gymAisy') ? 'Aisy' : 'Rori') + ' perform!' : g.mode === 'guided' ? `Tap the highlighted move: ${s.moves.find((m) => m[0] === next)?.[2] || 'Finish'}.` : 'Pick any move! Practice as long as you like.'}</div>${g.mode === 'guided' ? `<div class="rv6-progress">${s.routine.map((m, i) => `<span class="${i < g.at ? 'done' : i === g.at && !g.done ? 'next' : ''}">${i < g.at ? '✓' : s.moves.find((a) => a[0] === m)?.[1]} ${s.moves.find((a) => a[0] === m)?.[2]}</span>`).join('')}</div>` : ''}<div class="rv6-moves">${s.moves.map(([id, e, label]) => b6(`<b>${e}</b>${label}`, 'r6move:' + id, id === next, g.busy || g.done)).join('')}</div>${g.done ? btn('Practice this routine again', 'r6gymagain', 'gold full') : g.mode === 'free' ? btn('🏅 Finish my routine', 'r6gymfinish', 'gold full', g.total && !g.busy ? '' : 'disabled') : ''}<p class="small">${s.desc} Virtual play only; try real gymnastics with a coach.</p></section>`;
  };
  function playGym(id) {
    let g = gymState(),
      s = stations[g.station];
    if (g.busy || g.done || !s.moves.some((m) => m[0] === id)) return;
    if (g.mode === 'guided' && s.routine[g.at] !== id) {
      toast('Try the glowing move!');
      return;
    }
    g.last = id;
    g.busy = true;
    rerender();
    sound(600);
    later(() => {
      if (page !== 'gym' || game !== g) return;
      g.busy = false;
      g.total++;
      if (g.mode === 'guided') {
        g.at++;
        if (g.at === s.routine.length) {
          g.done = true;
          endV2('gym', 45, 30);
        } else sound(720);
      } else sound(720);
      rerender();
    }, 1450);
  }
  // Island paths. Completion lives in the existing backed-up counts map (bit flags).
  const landmarks = {
    beach: {
      name: 'Shell Cove',
      icon: '🐚',
      x: 18,
      y: 67,
      need: [],
      artifact: 'Pearl shell',
      prize: '🐚',
      hint: 'Look around the beach and collect three special shells.',
      tasks: [
        ['🐚', 'Pink shell', 20, 72],
        ['🌀', 'Spiral shell', 69, 75],
        ['⭐', 'Star shell', 46, 52],
      ],
    },
    forest: {
      name: 'Whispering Woods',
      icon: '🌳',
      x: 37,
      y: 42,
      need: ['beach'],
      artifact: 'Enchanted leaf',
      prize: '🍃',
      hint: 'Find three hidden forest treasures among the trees.',
      tasks: [
        ['🍄', 'Magic mushroom', 23, 70],
        ['🍃', 'Golden leaf', 71, 47],
        ['🗝️', 'Tiny key', 51, 78],
      ],
    },
    camp: {
      name: 'Secret Campground',
      icon: '⛺',
      x: 45,
      y: 76,
      need: ['beach'],
      artifact: 'Explorer badge',
      prize: '🏕️',
      hint: 'Set up your campsite: pitch the tent, lay out a sleeping bag, and make a pretend campfire.',
      tasks: [
        ['⛺', 'Pitch tent', 27, 53],
        ['🛏️', 'Roll out sleeping bag', 56, 79],
        ['🔥', 'Set up pretend campfire', 80, 68],
      ],
    },
    falls: {
      name: 'Rainbow Falls',
      icon: '🌈',
      x: 66,
      y: 32,
      need: ['forest'],
      artifact: 'Rainbow crystal',
      prize: '💎',
      hint: 'Find the three colorful crystals near the waterfall.',
      tasks: [
        ['💎', 'Blue crystal', 24, 70],
        ['🔮', 'Purple crystal', 74, 67],
        ['✨', 'Golden crystal', 50, 52],
      ],
    },
    ruins: {
      name: 'Ancient Ruins',
      icon: '🏛️',
      x: 76,
      y: 68,
      need: ['camp'],
      artifact: 'Ancient compass',
      prize: '🧭',
      hint: 'Explore the ruins and find the three missing pieces of the compass.',
      tasks: [
        ['🧩', 'Compass piece 1', 24, 69],
        ['🧩', 'Compass piece 2', 55, 47],
        ['🧩', 'Compass piece 3', 78, 75],
      ],
    },
    lighthouse: {
      name: 'Starlight Lighthouse',
      icon: '🏮',
      x: 88,
      y: 25,
      need: ['falls', 'ruins'],
      artifact: 'Island star',
      prize: '🌟',
      hint: 'Light the lighthouse by finding its three glowing stars.',
      tasks: [
        ['⭐', 'First star', 20, 72],
        ['⭐', 'Second star', 73, 52],
        ['⭐', 'Third star', 56, 82],
      ],
    },
  };
  let islandView = 'map',
    islandLoc = 'beach';
  const mask6 = (id) => count('island6_' + id) & 7,
    done6 = (id) => mask6(id) === 7,
    accessible6 = (id) => landmarks[id]?.need.every(done6);
  const buddyList = ['Rori', 'Ryah', 'Ivy', 'Aisy', 'Dad', 'Mom'],
    islandBuddy = () => buddyList[count('islandBuddy6') % buddyList.length];
  const trail = (a, b) =>
    `<path d="M${a.x * 9} ${a.y * 4.8} Q${(a.x + b.x) * 4.5 + 20} ${(a.y + b.y) * 2.4 - 22} ${b.x * 9} ${b.y * 4.8}" stroke="#a98058" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${a.x * 9} ${a.y * 4.8} Q${(a.x + b.x) * 4.5 + 20} ${(a.y + b.y) * 2.4 - 22} ${b.x * 9} ${b.y * 4.8}" stroke="#f7df9d" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="14 5"/>`;
  function palm(x, y, scale = 1) {
    return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0 57Q10 22 5 0" stroke="#a47d5a" stroke-width="10" fill="none" stroke-linecap="round"/><g fill="#4caa85" stroke="#399575" stroke-width="2"><path d="M5 0Q-45-25-65 2Q-35-3 5 0"/><path d="M5 0Q-32-44-49-24Q-10-23 5 0"/><path d="M5 0Q38-39 57-14Q30-18 5 0"/><path d="M5 0Q51-17 69 13Q30 2 5 0"/></g><circle cx="7" cy="3" r="7" fill="#aa7651"/></g>`;
  }
  function pine(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="4" width="10" height="36" rx="3" fill="#a17c60"/><path d="M0-62L-25-17H-15L-36 9H36L15-17H25Z" fill="#488f76" stroke="#d4e5a1" stroke-width="3"/><path d="M0-62L0 9H36L15-17H25Z" fill="#63ae85"/></g>`;
  }
  function islandMap6() {
    let paths = '';
    for (let [id, l] of Object.entries(landmarks))
      if (accessible6(id)) for (let dep of l.need) paths += trail(landmarks[dep], l);
    return svg6(
      `<defs><pattern id="waves6" width="95" height="60" patternUnits="userSpaceOnUse"><path d="M10 20q15-9 30 0t30 0" fill="none" stroke="#e2fafd" stroke-width="3" opacity=".55"/></pattern></defs><rect width="900" height="480" fill="#72cbd9"/><rect width="900" height="480" fill="url(#waves6)"/><path d="M85 319Q32 238 98 162Q155 94 258 108Q314 30 409 66Q472 10 562 67Q661 34 728 84Q819 49 854 123Q914 217 858 311Q843 396 750 399Q696 477 598 438Q487 471 408 431Q322 480 243 423Q139 435 85 319Z" fill="#f7dca1" stroke="#f6f6da" stroke-width="10"/><path d="M112 302Q77 243 130 178Q187 125 276 142Q331 65 416 102Q480 48 562 99Q663 67 733 116Q805 82 831 148Q879 222 826 300Q818 365 733 368Q682 437 596 406Q490 435 407 399Q317 448 252 388Q154 402 112 302Z" fill="#aad28e" stroke="#8bbb82" stroke-width="5"/><path d="M510 103Q600 53 670 115L715 187Q660 164 620 201L568 184Z" fill="#9bc3a9"/><path d="M632 98Q656 146 625 195Q599 227 626 273" stroke="#80d8ed" stroke-width="27" fill="none" stroke-linecap="round"/><path d="M632 98Q656 146 625 195Q599 227 626 273" stroke="#d7faff" stroke-width="5" fill="none" stroke-linecap="round"/><g>${[
        [-1, 0],
        [0, 1],
        [1, 0],
        [2, 1],
      ]
        .map(([a, b], i) => pine(266 + i * 39, 148 + b * 42, 0.75))
        .join(
          '',
        )}${palm(151, 260, 0.8)}${palm(97, 357, 0.65)}${palm(421, 377, 0.75)}${pine(535, 190, 0.7)}${pine(575, 158, 0.7)}${palm(808, 332, 0.8)}</g>${paths}<path d="M26 414l47-18-8 23 27 5-66 8z" fill="#fef0cb" stroke="#b99069" stroke-width="3"/><path d="M55 400V361l31 39Z" fill="#e9a0b8"/><circle cx="74" cy="74" r="37" fill="#fff5c7"/><path d="M74 43v62m-31-31h62" stroke="#caa577" stroke-width="2"/><text x="74" y="36" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#715e64">N</text>`,
    );
  }
  function challengeBackground(id) {
    let sky =
      '<rect width="900" height="480" fill="#b9e6f1"/><circle cx="740" cy="70" r="46" fill="#fff3b4"/><g fill="#fff" opacity=".75"><ellipse cx="156" cy="80" rx="72" ry="25"/><ellipse cx="202" cy="68" rx="43" ry="31"/></g>';
    let ground =
      '<path d="M0 230Q190 168 370 230T900 219V480H0Z" fill="#b2d596"/><path d="M0 345Q230 303 450 348T900 324V480H0Z" fill="#d9e9a5"/>';
    let art = '';
    if (id === 'beach') {
      ground =
        '<path d="M0 188Q300 142 520 203T900 181V480H0Z" fill="#77cbdc"/><path d="M0 292Q220 245 446 298T900 282V480H0Z" fill="#f9dfa9"/><path d="M0 291Q220 245 446 298T900 282" fill="none" stroke="#fff9e9" stroke-width="12"/>';
      art = palm(94, 265, 1.4) + palm(831, 244, 1.3);
    }
    if (id === 'forest')
      art =
        [70, 170, 265, 650, 750, 835].map((x, i) => pine(x, 237 + (i % 2) * 42, 1.8)).join('') +
        '<path d="M420 480Q410 360 460 292T510 182" fill="none" stroke="#ecd29c" stroke-width="50"/>';
    if (id === 'camp')
      art =
        [95, 210, 710, 840].map((x, i) => pine(x, 222 + (i % 2) * 18, 1.6)).join('') +
        '<g fill="#a3b97a"><ellipse cx="240" cy="318" rx="108" ry="55"/><ellipse cx="506" cy="379" rx="109" ry="36"/><ellipse cx="720" cy="330" rx="84" ry="49"/></g><path d="M166 310l77-132 76 132z" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="14 10"/><ellipse cx="713" cy="345" rx="71" ry="39" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="13 9"/>';
    if (id === 'falls')
      art =
        '<path d="M290 70L410 142 480 54 660 212 730 345H190Z" fill="#97aeb5" stroke="#839aa6" stroke-width="6"/><path d="M480 68Q530 150 480 220T470 375" fill="none" stroke="#b9f1fc" stroke-width="90"/><path d="M474 76Q510 150 468 220T465 360" fill="none" stroke="#f2feff" stroke-width="14"/><ellipse cx="475" cy="383" rx="250" ry="70" fill="#79cddd"/><path d="M130 240Q450-80 770 240" fill="none" stroke="#f4a4bd" stroke-width="13"/><path d="M145 247Q450-61 755 247" fill="none" stroke="#ffdf8e" stroke-width="13"/><path d="M160 254Q450-42 740 254" fill="none" stroke="#c3b7eb" stroke-width="13"/>';
    if (id === 'ruins')
      art =
        '<g fill="#d3c2a4" stroke="#b1a084" stroke-width="5"><path d="M150 325V170H320V325H278V213H196V325Z"/><path d="M560 330V130H750V330H700V180H610V330Z"/><path d="M110 170L235 105 355 170Z"/><path d="M540 130L655 69 774 130Z"/><rect x="80" y="326" width="300" height="30" rx="8"/><rect x="533" y="330" width="263" height="30" rx="8"/></g>';
    if (id === 'lighthouse')
      art =
        '<path d="M330 356L380 99H520L575 356Z" fill="#fff7e8" stroke="#b89b9b" stroke-width="6"/><path d="M366 182H535L549 233H354Z" fill="#d990ad"/><rect x="376" y="64" width="148" height="66" rx="10" fill="#f8df91" stroke="#9d86a1" stroke-width="8"/><path d="M350 63L450 9 550 63Z" fill="#ab8bc8"/><path d="M426 354V290H476V354" fill="#a98fc6"/><path d="M377 95L20 44V139ZM524 95L880 44V139Z" fill="#ffefb1" opacity=".55"/>';
    return svg6(sky + ground + art);
  }
  function artifactBook() {
    let done = Object.entries(landmarks).filter(([id]) => done6(id));
    return `<div class="rv6-book"><div class="rv6-row spread"><strong>📖 Explorer’s artifact book</strong><span>${done.length}/${Object.keys(landmarks).length}</span></div><div class="rv6-artifacts">${Object.entries(
      landmarks,
    )
      .map(
        ([id, l]) =>
          `<div class="${done6(id) ? 'found' : ''}"><b>${done6(id) ? l.prize : '❔'}</b><small>${done6(id) ? l.artifact : 'Mystery artifact'}</small></div>`,
      )
      .join(
        '',
      )}</div>${done.length === 6 ? '<p>🏆 You explored the whole island! Revisit any favorite place or build your own town.</p>' : ''}</div>`;
  }
  island = function () {
    if (islandView === 'build')
      return (
        `<div class="rv6-row">${btn('🗺️ Back to adventure map', 'r6island:map', 'gold full')}</div>` +
        originalIsland()
      );
    let companion = islandBuddy();
    if (islandView === 'place' && accessible6(islandLoc)) {
      let l = landmarks[islandLoc],
        m = mask6(islandLoc);
      return `<section class="rv6">${header6(l.icon + ' ' + l.name, 'Island exploration', 'r6island:map')}<div class="rv6-tip">${done6(islandLoc) ? '🏆 You discovered ' + l.artifact + '! Explore again or follow another trail.' : l.hint}</div><div class="rv6-scene rv6-island-scene">${challengeBackground(islandLoc)}<div class="rv6-explorer">${person6(companion)}<small>${companion}</small></div>${l.tasks.map(([e, n, x, y], i) => `<button class="rv6-prop ${m & (1 << i) ? 'collected' : ''}" style="left:${x}%;top:${y}%" data-act="r6task:${i}" ${m & (1 << i) ? 'disabled' : ''} aria-label="${n}"><b>${m & (1 << i) ? (islandLoc === 'camp' ? e : '✓') : islandLoc === 'camp' ? '＋' : e}</b><span>${m & (1 << i) ? (islandLoc === 'camp' ? 'Ready!' : 'Found!') : n}</span></button>`).join('')}</div><div class="rv6-progress">${l.tasks.map((t, i) => `<span class="${m & (1 << i) ? 'done' : ''}">${m & (1 << i) ? '✓' : t[0]} ${t[1]}</span>`).join('')}</div>${done6(islandLoc) ? btn('🗺️ Follow the next trail', 'r6island:map', 'gold full') : btn('🗺️ Return to the map', 'r6island:map', 'secondary full')}${artifactBook()}</section>`;
    }
    return `<section class="rv6">${header6('🏝️ Rori’s Adventure Island', 'Follow the winding trails and discover secret places.')}<div class="rv6-row">${b6('🗺️ Explore the island', 'r6island:map', true)}${b6('🏡 Build my town', 'r6island:build')}</div><div class="rv6-tip">Tap a place on the map. Complete its challenge to discover the next trail. All adventures are free!</div><div class="rv6-scene rv6-map">${islandMap6()}${Object.entries(
      landmarks,
    )
      .map(
        ([id, l]) =>
          `<button class="rv6-map-pin ${done6(id) ? 'found' : accessible6(id) ? 'open' : 'unknown'}" style="left:${l.x}%;top:${l.y}%" data-act="r6place:${id}" aria-label="${accessible6(id) ? l.name : 'Undiscovered location'}" ${accessible6(id) ? '' : 'disabled'}><b>${accessible6(id) ? l.icon : '?'}</b><span>${accessible6(id) ? l.name : 'Unknown'}</span>${done6(id) ? '<i>✓</i>' : ''}</button>`,
      )
      .join(
        '',
      )}</div><div class="rv6-row spread"><strong>Who is exploring with you?</strong><small>Choose a friend</small></div><div class="rv6-buddies">${buddyList.map((n, i) => b6(`${img(n)}${n}`, 'r6islandbuddy:' + i, n === companion)).join('')}</div>${artifactBook()}</section>`;
  };
  // Fetch: animated throw, airborne toy, dog chase, pick-up and return. No timer or losses.
  const toys6 = {
    ball: ['🎾', 'Tennis ball'],
    disc: ['🥏', 'Frisbee'],
    bone: ['🦴', 'Squeaky bone'],
    stick: ['🪵', 'Stick'],
  };
  function garden6() {
    return svg6(
      `<rect width="900" height="480" fill="#c2e9f5"/><circle cx="755" cy="72" r="46" fill="#fff1a3"/><g fill="#fff" opacity=".85"><ellipse cx="135" cy="75" rx="70" ry="23"/><ellipse cx="185" cy="63" rx="40" ry="32"/></g><path d="M0 227Q210 140 435 210T900 185V480H0Z" fill="#91cb9e"/><path d="M0 287Q220 245 435 284T900 260V480H0Z" fill="#bce4a6"/><path d="M0 350Q230 311 450 350T900 330V480H0Z" fill="#d1eab1"/><g stroke="#f7f4dc" stroke-width="9" stroke-linecap="round"><path d="M0 249H900M0 278H900"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 60} 231V302"/>`).join('')}</g>${palm(44, 232, 1.1)}${pine(851, 210, 1.6)}<g fill="#f6a5c8">${[22, 76, 812, 864].map((x, i) => `<circle cx="${x}" cy="${430 + (i % 2) * 15}" r="11"/>`).join('')}</g><g fill="#fff0ac">${[22, 76, 812, 864].map((x, i) => `<circle cx="${x}" cy="${430 + (i % 2) * 15}" r="4"/>`).join('')}</g>`,
    );
  }
  function dogArt6(n, toy) {
    let coat = n === 'Lily' ? '#39353e' : '#4b423d';
    return `<div class="rv6-dog-art"><svg viewBox="0 0 190 122" aria-hidden="true"><g fill="none" stroke="${coat}" stroke-linecap="round"><path class="rv6-tail" d="M43 56Q8 51 15 20" stroke-width="12"/><path class="rv6-dog-leg one" d="M56 83L47 109H34" stroke-width="13"/><path class="rv6-dog-leg two" d="M77 84L80 111H94" stroke-width="13"/><path class="rv6-dog-leg three" d="M119 81L112 111H100" stroke-width="13"/><path class="rv6-dog-leg four" d="M137 78L145 108H159" stroke-width="13"/></g><ellipse cx="94" cy="68" rx="58" ry="28" fill="${coat}"/><ellipse cx="124" cy="65" rx="15" ry="26" fill="${n === 'Lily' ? '#fff6e9' : '#b39479'}" opacity=".65"/><path d="M134 52L142 82" stroke="${n === 'Lily' ? '#d78cae' : '#81b6de'}" stroke-width="8" stroke-linecap="round"/></svg><img src="${ART[n]}" alt="" draggable="false"><span class="rv6-carry">${toys6[toy][0]}</span></div>`;
  }
  function fetchGame6() {
    clearGame();
    game = { type: 'fetch6', pet, toy: 'ball', at: 0, busy: false, land: 72, landY: 72 };
    rerender();
  }
  function fetchView6() {
    let g = game,
      t = toys6[g.toy];
    return `<section class="rv6">${header6('🐾 Fetch with ' + g.pet, 'Play together in the dog park.', 'v2petback')}${petSwitcher(g.busy)}<div class="rv6-row">${Object.entries(
      toys6,
    )
      .map(([k, v]) => b6(`<b>${v[0]}</b>${v[1]}`, 'r6toy:' + k, g.toy === k, g.busy))
      .join(
        '',
      )}</div><div class="rv6-scene rv6-fetch-scene ${g.busy ? 'throwing' : ''}" style="--land:${g.land}%;--land-y:${g.landY}%">${garden6()}<div class="rv6-thrower">${person6(count('a9petAisy') ? 'Aisy' : 'Rori', 'thrower')}<small>${count('a9petAisy') ? 'Aisy' : 'Rori'}</small></div><div class="rv6-fetch-dog ${g.busy ? 'running' : ''}">${dogArt6(g.pet, g.toy)}</div><button class="rv6-flying ${g.busy ? 'flying' : ''}" data-act="r6throw:mid" data-flick6="true" aria-label="Throw ${t[1]}" ${g.busy ? 'disabled' : ''}>${t[0]}</button>${[
      ['near', 55, 70],
      ['mid', 72, 72],
      ['far', 86, 69],
    ]
      .map(
        ([id, x, y]) =>
          `<button class="rv6-landing" data-act="r6throw:${id}" style="left:${x}%;top:${y}%" ${g.busy ? 'disabled' : ''} aria-label="Throw ${id}">${id === 'near' ? 'Near' : id === 'mid' ? 'Middle' : 'Far'}<span>◎</span></button>`,
      )
      .join(
        '',
      )}</div><div class="rv6-tip" role="status">${g.busy ? `Watch ${g.pet} run after the ${t[1].toLowerCase()} and bring it back!` : g.at ? `💗 ${g.pet} brought it back! Choose another toy or throw again.` : `Tap a target on the grass, tap Throw, or flick the toy toward the park.`}</div><div class="rv6-row">${btn('Throw ' + t[0], 'r6throw:mid', 'gold full', g.busy ? 'disabled' : '')}${btn('Back to garden', 'v2petback', 'secondary')}</div><div class="rv6-row spread"><strong>🐾 Fetches: ${g.at}</strong><span>${g.at >= 6 ? '🏅 Great team! Keep playing.' : 'No timer · no misses'}</span></div>${meter(Math.min(g.at, 6), 6)}</section>`;
  }
  pets = function () {
    return game?.type === 'fetch6' ? fetchView6() : originalPets(petSwitcher(false));
  };
  function throw6(which) {
    let g = game;
    if (page !== 'pets' || g?.type !== 'fetch6' || g.busy) return;
    let loc = { near: [55, 70], mid: [72, 72], far: [86, 69] }[which];
    if (!loc) return;
    [g.land, g.landY] = loc;
    g.busy = true;
    rerender();
    sound(530);
    later(() => {
      if (game === g && page === 'pets') sound(740);
    }, 1150);
    later(() => {
      if (game !== g || page !== 'pets') return;
      g.busy = false;
      g.at++;
      state.pets[g.pet].fun = 100;
      save();
      if (g.at % 6 === 0) {
        state.counts.pet = count('pet') + 1;
        endV2('fetch', 45, 25);
      } else sound(680);
      rerender();
    }, 3000);
  }
  let flick = null,
    flickBlock = 0;
  document.addEventListener('pointerdown', (e) => {
    if (page === 'pets' && game?.type === 'fetch6' && !game.busy && e.target.closest?.('[data-flick6]')) {
      flick = { id: e.pointerId, x: e.clientX, y: e.clientY };
      try {
        e.target.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
  });
  document.addEventListener('pointerup', (e) => {
    if (!flick || flick.id !== e.pointerId) return;
    let dx = e.clientX - flick.x,
      dy = e.clientY - flick.y;
    flick = null;
    if (Math.hypot(dx, dy) > 18 && page === 'pets' && game?.type === 'fetch6') {
      flickBlock = Date.now() + 500;
      throw6(Math.abs(dx) > 125 ? 'far' : Math.abs(dx) > 55 ? 'mid' : 'near');
    }
  });
  document.addEventListener('pointercancel', () => {
    flick = null;
  });
  document.addEventListener(
    'click',
    (e) => {
      if (Date.now() < flickBlock && e.target.closest?.('[data-flick6]')) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    { capture: true },
  );
  navigationHooks.unshift((p) => {
    flick = null;
    if (p === 'island' && page !== p) islandView = 'map';
  });
  handle = function (action, el) {
    const [cmd, x] = action.split(':');
    if (cmd === 'r6cast' && x === page && !game?.busy && (page === 'gym' || page === 'pets')) {
      const key = page === 'gym' ? 'a9gymAisy' : 'a9petAisy';
      state.counts[key] = count(key) ? 0 : 1;
      save();
      rerender();
      return;
    }
    if (cmd === 'v2fetch' && page === 'pets') {
      fetchGame6();
      return;
    }
    if (cmd === 'r6toy') {
      if (game?.type === 'fetch6' && !game.busy && toys6[x]) {
        game.toy = x;
        rerender();
      }
      return;
    }
    if (cmd === 'r6throw') {
      throw6(x);
      return;
    }
    if (cmd === 'r6station' && page === 'gym' && stations[x]) {
      let g = gymState();
      if (!g.busy) {
        game = {
          type: 'gym6',
          station: x,
          mode: g.mode,
          at: 0,
          total: 0,
          busy: false,
          last: '',
          done: false,
        };
        rerender();
      }
      return;
    }
    if (cmd === 'r6gymmode' && page === 'gym' && ['guided', 'free'].includes(x)) {
      let g = gymState();
      if (!g.busy) {
        game = {
          type: 'gym6',
          station: g.station,
          mode: x,
          at: 0,
          total: 0,
          busy: false,
          last: '',
          done: false,
        };
        rerender();
      }
      return;
    }
    if (cmd === 'r6move' && page === 'gym') {
      playGym(x);
      return;
    }
    if (cmd === 'r6gymagain' && page === 'gym') {
      let g = gymState();
      if (!g.busy) {
        g.at = 0;
        g.total = 0;
        g.done = false;
        g.last = '';
        rerender();
      }
      return;
    }
    if (cmd === 'r6gymfinish' && page === 'gym') {
      let g = gymState();
      if (g.mode === 'free' && g.total && !g.busy) {
        g.total = 0;
        g.done = true;
        endV2('gym', 45, 30);
        rerender();
      }
      return;
    }
    if (cmd === 'r6island' && page === 'island' && ['map', 'build'].includes(x)) {
      islandView = x;
      rerender();
      return;
    }
    if (cmd === 'r6islandbuddy' && page === 'island') {
      let i = Number(x);
      if (Number.isInteger(i) && buddyList[i]) {
        state.counts.islandBuddy6 = i;
        save();
        rerender();
      }
      return;
    }
    if (cmd === 'r6place' && page === 'island' && accessible6(x)) {
      islandLoc = x;
      islandView = 'place';
      sound(620);
      rerender();
      return;
    }
    if (cmd === 'r6task' && page === 'island' && islandView === 'place' && accessible6(islandLoc)) {
      let i = Number(x),
        m = mask6(islandLoc);
      if (Number.isInteger(i) && i >= 0 && i < 3 && !(m & (1 << i))) {
        state.counts['island6_' + islandLoc] = m | (1 << i);
        save();
        sound(680 + i * 60);
        if (done6(islandLoc)) {
          endV2('islandExplore', 50, 30);
          toast('🎉 Found: ' + landmarks[islandLoc].artifact + '!');
        }
        rerender();
      }
      return;
    }
    return originalHandle(action, el);
  };
  installExpeditionIsland({ pine, palm, person6, challengeBackground, buddyList, originalIsland });
})();

(function installGymnastics() {
  const stations = {
    floor: {
      name: 'Floor',
      icon: '🤸',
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
      moves: [
        ['bounce', '🦘', 'Bounce'],
        ['jump', '⭐', 'Star jump'],
        ['balance', '🎀', 'Finish pose'],
      ],
      routine: ['bounce', 'jump', 'balance'],
    },
  };
  function gymApparatus(k) {
    const mat = (x, y, w, h, c) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${c}" stroke="#fff4fd" stroke-width="5"/><path d="M${x + 8} ${y + h - 11}h${w - 16}" stroke="#000" opacity=".10" stroke-width="5" stroke-linecap="round"/>`;
    let e = '';
    if (k === 'floor')
      e =
        mat(85, 280, 730, 165, '#5154a6') +
        '<rect x="111" y="299" width="678" height="125" rx="8" fill="none" stroke="#b7dbfd" stroke-width="3" stroke-dasharray="20 10"/>';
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
    return e;
  }

  const wardrobe = [
    { name: 'Aurora', base: '#7054ed', accent: '#a8f9eb', shine: '#e7d9ff', design: 'bolt' },
    { name: 'Rose Gold', base: '#c83e7e', accent: '#ffd498', shine: '#fff0d7', design: 'petal' },
    { name: 'Ocean', base: '#1c75ca', accent: '#62eddf', shine: '#dcfffa', design: 'wave' },
    { name: 'Comet', base: '#192765', accent: '#ffbd51', shine: '#ffebbf', design: 'bolt' },
    { name: 'Orchid', base: '#9638aa', accent: '#faa4ed', shine: '#ffe6fb', design: 'petal' },
    { name: 'Mint', base: '#087f72', accent: '#c8ff8a', shine: '#f0ffe6', design: 'wave' },
  ];
  const designs = {
    bolt: 'M-19-27L9-36L4-24L20-26L-9 3L-4-12L-19-8Z',
    wave: 'M-19-24Q-7-14 3-23T19-29V-19Q8-17 1-11T-19-14Z',
    petal: 'M0-6C-18-11-20-25-11-25Q-4-25 0-18Q4-25 11-25C20-25 18-11 0-6Z',
  };
  const leotardShape =
    'M-7-47Q0-39 7-47Q15-47 19-40L16-30Q12-24 12-18Q12-11 16-5Q17 1 11 5L0 8L-11 5Q-17 1-16-5Q-12-11-12-18Q-12-24-16-30L-19-40Q-15-47-7-47Z';
  const gymnastPortraits = {
    Rori: {
      crop: 'M-20-66C-21-81-9-89 3-87C14-87 20-78 19-68L16-56Q11-47 2-44Q-8-44-14-52Q-20-59-20-66Z',
      x: -24,
      y: -87,
      size: 45,
      skin: '#eeb08d',
      shade: '#c98868',
    },
    Aisy: {
      crop: 'M-18-66Q-20-77-12-83Q-7-89 4-86Q18-83 19-71L18-62Q15-53 8-49Q2-46-5-50L-13-52Q-20-46-22-55Q-21-61-18-66Z',
      x: -27,
      y: -88,
      size: 54,
      skin: '#efb694',
      shade: '#ce9174',
    },
  };
  const startingPoints = {
    floor: [286, 346],
    beam: [260, 167],
    bars: [358, 200],
    vault: [174, 345],
    spring: [256, 330],
  };
  // Joint angles for each upper and lower limb, measured from straight down.
  const poses = {
    ready: [-23, -31, 23, 31, -6, -4, 6, 4],
    raise: [-150, -165, 150, 165, -8, -5, 8, 5],
    bend: [-33, -95, 33, 95, -22, 29, 22, -29],
    reach: [-112, -128, 139, 155, -18, 12, 23, 32],
    split: [-127, -141, 127, 141, -55, -64, 55, 64],
    star: [-111, -118, 111, 118, -52, -59, 52, 59],
    hold: [-165, -173, 165, 173, -4, -5, 4, 5],
    tuck: [-58, -34, 58, 34, -58, 102, 58, -102],
    stretch: [-125, -140, 120, 138, -12, -8, 54, 93],
    stride: [-40, -97, 65, 100, -39, 17, 31, -24],
    strideBack: [-65, -100, 40, 97, -31, 24, 39, -17],
    balance: [-84, -94, 84, 94, -5, -3, 70, 116],
    salute: [-132, -147, 132, 147, -15, -9, 15, 9],
  };
  // Motion keyframes pair a ground path with coordinated arm and leg positions.
  const moves = {
    cartwheel: {
      ms: 1120,
      distance: 155,
      frames: [
        [0.16, 0.12, 5, 0, 'reach'],
        [0.36, 0.3, -9, 99, 'split'],
        [0.58, 0.57, -24, 184, 'split'],
        [0.79, 0.82, -12, 284, 'stretch'],
        [1, 1, 0, 360, 'salute'],
      ],
    },
    jump: {
      ms: 870,
      distance: 60,
      frames: [
        [0.2, 0.05, 12, 0, 'bend'],
        [0.51, 0.48, -94, -5, 'star'],
        [0.77, 0.83, -23, 3, 'raise'],
        [0.91, 1, 9, 0, 'bend'],
        [1, 1, 0, 0, 'salute'],
      ],
    },
    turn: {
      ms: 760,
      distance: 28,
      frames: [
        [0.2, 0.17, -7, 8, 'raise', 0.45],
        [0.46, 0.44, -8, -4, 'balance', 0.96],
        [0.72, 0.72, -6, 6, 'raise', 0.42],
        [1, 1, 0, 0, 'salute'],
      ],
    },
    balance: {
      ms: 780,
      distance: 0,
      frames: [
        [0.4, 0, -2, -10, 'balance'],
        [0.7, 0, -2, -10, 'balance'],
        [1, 0, 0, 0, 'salute'],
      ],
    },
    walk: {
      ms: 1000,
      distance: 126,
      frames: [
        [0.2, 0.17, -4, -4, 'stride'],
        [0.46, 0.46, -1, 2, 'strideBack'],
        [0.73, 0.75, -4, -3, 'stride'],
        [1, 1, 0, 0, 'balance'],
      ],
    },
    dismount: {
      ms: 1080,
      distance: 145,
      land: 343,
      frames: [
        [0.19, 0.04, 8, 0, 'bend'],
        [0.45, 0.42, -72, 64, 'tuck'],
        [0.7, 0.78, -48, 244, 'tuck'],
        [0.93, 1, 5, 358, 'bend'],
        [1, 1, 0, 360, 'salute'],
      ],
    },
    hang: {
      ms: 740,
      distance: 0,
      land: 200,
      frames: [
        [0.43, 0, -15, 0, 'hold'],
        [1, 0, 0, 0, 'hold'],
      ],
    },
    swing: {
      ms: 1120,
      distance: 0,
      land: 200,
      frames: [
        [0.3, 0, -8, -53, 'hold'],
        [0.58, 0, 0, 3, 'hold'],
        [0.79, 0, -9, 57, 'hold'],
        [1, 0, 0, 0, 'hold'],
      ],
    },
    run: {
      ms: 850,
      distance: 180,
      frames: [
        [0.17, 0.12, -6, 10, 'stride'],
        [0.36, 0.34, -2, 10, 'strideBack'],
        [0.56, 0.54, -7, 10, 'stride'],
        [0.76, 0.78, -2, 10, 'strideBack'],
        [1, 1, 0, 0, 'reach'],
      ],
    },
    vault: {
      ms: 1120,
      distance: 248,
      land: 305,
      frames: [
        [0.16, 0.19, -9, 18, 'reach'],
        [0.39, 0.5, -113, 86, 'raise'],
        [0.6, 0.66, -106, 224, 'tuck'],
        [0.9, 0.98, 5, 358, 'bend'],
        [1, 1, 0, 360, 'salute'],
      ],
    },
    bounce: {
      ms: 820,
      distance: 125,
      land: 304,
      frames: [
        [0.19, 0.05, 10, 0, 'bend'],
        [0.51, 0.55, -85, 7, 'raise'],
        [0.89, 0.98, 8, 0, 'bend'],
        [1, 1, 0, 0, 'salute'],
      ],
    },
  };

  const character = () => (count('a9gymAisy') ? 'Aisy' : 'Rori');
  const wardrobeKey = () => 'gymLeo' + character();
  const selectedLeotard = () => wardrobe[count(wardrobeKey())] || wardrobe[0];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let animationFrame = 0;
  let cueFrame = 0;
  const cueDuration = 1640;
  const cueTargets = [0.52, 0.65, 0.58];
  const targetRadius = 0.115;
  const meetLocked = (g) => !!g.active || !!g.meet.cue;
  const meetBestKey = (g) => 'gymMeetBest_' + g.station;

  function readyPosition(station) {
    const [x, y] = startingPoints[station];
    return { x, y, rotation: 0, width: 1, joints: station === 'bars' ? poses.hold : poses.ready };
  }

  function session(station = 'floor', mode = 'meet') {
    return {
      type: 'gymnastics',
      station,
      mode,
      step: 0,
      total: 0,
      complete: false,
      position: readyPosition(station),
      active: null,
      queue: [],
      auto: false,
      feedback: '',
      meet: { cue: null, marks: [], score: 0, streak: 0, result: null },
    };
  }

  function currentSession() {
    if (game?.type !== 'gymnastics') game = session();
    return game;
  }

  const moveName = (station, id) => station.moves.find(([move]) => move === id)[2];
  const number = (value) => Math.round(value * 10) / 10;

  function limbPath(x, y, upper, lower, firstAngle, secondAngle, widths) {
    const radians = (angle) => (angle * Math.PI) / 180;
    const first = radians(firstAngle);
    const second = radians(secondAngle);
    const joint = [x + Math.sin(first) * upper, y + Math.cos(first) * upper];
    const end = [joint[0] + Math.sin(second) * lower, joint[1] + Math.cos(second) * lower];
    const start = [x, y];
    const offset = ([x, y], angle, width) =>
      `${number(x + Math.cos(angle) * width)} ${number(y - Math.sin(angle) * width)}`;
    const tip = `${number(end[0] + Math.sin(second) * (widths[2] + 2))} ${number(end[1] + Math.cos(second) * (widths[2] + 2))}`;
    const middle = Math.atan2(Math.sin(first) + Math.sin(second), Math.cos(first) + Math.cos(second));
    return `M${offset(start, first, widths[0])} Q${offset(joint, first, widths[1])} ${offset(joint, middle, widths[1])}
      L${offset(end, second, widths[2])} Q${tip} ${offset(end, second, -widths[2])}
      L${offset(joint, middle, -widths[1])} Q${offset(joint, first, -widths[1])} ${offset(start, first, -widths[0])}Z`;
  }

  function limbs(joints) {
    const arm = [4.75, 3.1, 2.5];
    const leg = [5.8, 4.15, 3];
    return [
      limbPath(-16, -39, 21, 18, joints[0], joints[1], arm),
      limbPath(16, -39, 21, 18, joints[2], joints[3], arm),
      limbPath(-8, -1, 27, 27, joints[4], joints[5], leg),
      limbPath(8, -1, 27, 27, joints[6], joints[7], leg),
    ];
  }

  function leotardArt(outfit, paint = outfit.base) {
    return `<path d="${leotardShape}" fill="${paint}" stroke="${outfit.shine}" stroke-width="2"/>
      <path d="${designs[outfit.design]}" transform="translate(0 -3) scale(.79 1)" fill="${outfit.accent}"/>
      <path d="M-7-47Q0-39 7-47" fill="none" stroke="${outfit.shine}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="-10" cy="-20" r="1.25" fill="${outfit.shine}"/><circle cx="8" cy="-22" r="1.25" fill="${outfit.shine}"/>`;
  }

  function athleteTransform(pose) {
    return `translate(${number(pose.x)} ${number(pose.y)}) rotate(${number(pose.rotation)}) scale(${number(pose.width)} 1)`;
  }

  // Follow the gymnast within the apparatus, keeping the mat and the full silhouette in frame.
  const cameraBox = (x) => `${number(Math.max(0, Math.min(240, x - 310)))} 30 660 430`;
  const audience = Array.from({ length: 48 }, (_, i) => {
    const row = Math.floor(i / 16);
    const x = 14 + (i % 16) * 57 + (row % 2 ? 22 : 0);
    return `<path d="M${x} ${128 + row * 21}h29" stroke="${['#4b528d', '#316283', '#646395'][i % 3]}" stroke-width="4" stroke-linecap="round"/>`;
  }).join('');

  function arenaScore(g) {
    if (g.mode !== 'meet')
      return `<div class="gym-scoreboard gym-practice-hud">
      <div><span>Gymnast</span><strong>${character()}</strong></div>
      <div><span>Leotard</span><strong>${selectedLeotard().name}</strong></div>
      <div><span>Skills</span><strong>${g.total}</strong></div>
    </div>`;
    const best = count(meetBestKey(g));
    const stage = Math.min(g.meet.marks.length + (g.active ? 0 : 1), 3);
    return `<div class="gym-scoreboard">
      <div><span>Skill</span><strong>${String(stage).padStart(2, '0')}<small> / 03</small></strong></div>
      <div class="gym-score-current"><span>Score</span><strong>${g.meet.score}<small> / 300</small></strong></div>
      <div><span>Personal best</span><strong>${best} ${best >= 110 ? medal(best).symbol : ''}</strong></div>
    </div>`;
  }

  function arena(g) {
    const outfit = selectedLeotard();
    const apparel = stations[g.station];
    const gymnast = character();
    const portrait = gymnastPortraits[gymnast];
    const apparatus = gymApparatus(g.station);
    const mark = g.mode === 'meet' && g.active ? g.meet.marks.at(-1) : null;
    return `<div class="gym-arena ${meetLocked(g) ? 'is-playing' : ''}" id="gym-arena" tabindex="-1">
      ${arenaScore(g)}
      <div class="gym-field">
      <div class="gym-field-caption"><b>${apparel.name}</b><span>${gymnast} · ${outfit.name}</span></div>
      ${
        g.active
          ? `<div class="gym-stage-move">${moveName(apparel, g.active)}
        ${g.mode === 'meet' && g.meet.streak > 1 ? `<span class="gym-combo">×${g.meet.streak} streak</span>` : ''}
      </div>`
          : ''
      }
      <svg class="gym-stage" viewBox="${cameraBox(g.position.x)}" role="img" aria-label="${character()} on ${apparel.name} wearing the ${outfit.name} leotard">
        <defs>
          <linearGradient id="gym-wall" x2="0" y2="1"><stop stop-color="#10152f"/><stop offset="1" stop-color="#283960"/></linearGradient>
          <linearGradient id="gym-ground" x2="0" y2="1"><stop stop-color="#364567"/><stop offset="1" stop-color="#111a37"/></linearGradient>
          <linearGradient id="gym-kit" x2="1" y2="1"><stop stop-color="${outfit.base}"/><stop offset=".56" stop-color="${outfit.base}"/><stop offset="1" stop-color="${outfit.accent}"/></linearGradient>
          <linearGradient id="gym-skin" x2="1" y2="0"><stop stop-color="${portrait.skin}"/><stop offset=".75" stop-color="${portrait.skin}"/><stop offset="1" stop-color="${portrait.shade}"/></linearGradient>
          <clipPath id="gym-portrait"><path d="${portrait.crop}"/></clipPath>
          <pattern id="gym-wall-panels" width="92" height="210" patternUnits="userSpaceOnUse"><path d="M92 0V210" stroke="#a4b1ee" stroke-opacity=".14" stroke-width="2"/></pattern>
        </defs>
        <path d="M0 0H900V400H0Z" fill="url(#gym-wall)"/>
        <path d="M0 0H900V212H0Z" fill="url(#gym-wall-panels)"/>
        <path d="M0 212H900V480H0Z" fill="url(#gym-ground)"/>
        <path d="M0 275H900M0 342H900M0 423H900M160 212L50 480M370 212L337 480M550 212L591 480M740 212L868 480" fill="none" stroke="#98acda" opacity=".2" stroke-width="2"/>
        <path d="M0 58H900M0 96H900M0 198H900" stroke="#101a38" stroke-width="11"/>
        <path d="M0 99H900M0 201H900" stroke="#9fccfc" stroke-width="2" opacity=".54"/>
        <g opacity=".8">${audience}</g>
        <g fill="#bed6ff" opacity=".08"><path d="M50 32H142L373 340H162Z"/><path d="M773 32H858L740 328H514Z"/></g>
        <g stroke="#aaebec" stroke-width="4" stroke-linecap="round"><path d="M64 63H137M218 63H292M374 63H448M526 63H600M681 63H755M820 63H864"/></g>
        <path d="M0 212H900" stroke="#b18cf4" stroke-width="4" opacity=".75"/>
        ${apparatus}
        <ellipse data-gym-shadow cx="${g.position.x}" cy="${g.position.y + 56}" rx="32" ry="8" fill="#101630" opacity=".35"/>
        <g data-gym-athlete transform="${athleteTransform(g.position)}">
          <g fill="url(#gym-skin)" stroke="${portrait.shade}" stroke-width=".7" stroke-linejoin="round">
            ${limbs(g.position.joints)
              .map((path) => `<path data-gym-limb d="${path}"/>`)
              .join('')}
          </g>
          <path data-gym-neck d="M-5.5-63Q0-60 5.5-63L6.5-49Q7-45 14-43L0-37L-14-43Q-7-45-6.5-49Z" fill="url(#gym-skin)"/>
          ${leotardArt(outfit, 'url(#gym-kit)')}
          <g transform="translate(0 -11) scale(.92)"><image href="${ART[gymnast]}" x="${portrait.x}" y="${portrait.y}" width="${portrait.size}" height="${portrait.size}" clip-path="url(#gym-portrait)"/></g>
        </g>
        ${
          mark && mark.points >= 70
            ? `<g data-gym-hit transform="translate(${g.position.x} ${Math.max(120, g.position.y - 105)})" aria-hidden="true">
          <g class="gym-hit-burst">
            <path d="M-68 0l-14 10m14-26-14-8m150 24 14 10m-14-26 14-8" fill="none" stroke="#a2ffe6" stroke-width="3" stroke-linecap="round"/>
            <text text-anchor="middle" y="5" fill="#b8ffeb" stroke="#182847" stroke-width="7" paint-order="stroke" font-family="system-ui" font-size="20" font-weight="950">${mark.points === 100 ? 'PERFECT' : 'GREAT'} +${mark.points}</text>
          </g>
        </g>`
            : ''
        }
      </svg>
      </div>
      ${g.mode === 'meet' ? meetControls(g) : ''}
    </div>`;
  }

  function control(label, action, classes, options = {}) {
    const selected = options.selected === undefined ? '' : `aria-pressed="${options.selected}"`;
    return `<button type="button" class="${classes}" data-act="${action}" ${options.name ? `aria-label="${options.name}"` : ''} ${selected} ${options.disabled ? 'disabled' : ''}>${label}</button>`;
  }

  function status(g) {
    if (g.complete)
      return g.mode === 'guided'
        ? 'Routine complete! You earned 45 coins.'
        : 'Practice complete! You earned 45 coins.';
    if (g.active)
      return g.queue.length
        ? `${moveName(stations[g.station], g.active)} · ${g.queue.length} up next`
        : `${character()} is practicing ${moveName(stations[g.station], g.active).toLowerCase()}.`;
    if (g.feedback) return g.feedback;
    if (g.mode === 'guided')
      return `Next move: ${moveName(stations[g.station], stations[g.station].routine[g.step])}.`;
    return g.total
      ? `${g.total} ${g.total === 1 ? 'move' : 'moves'} practiced. Try another move or finish.`
      : 'Pick a move. Tap more moves to link them together.';
  }

  function medal(score) {
    if (score >= 270) return { name: 'Gold medal', symbol: '🥇', tier: 'gold' };
    if (score >= 195) return { name: 'Silver medal', symbol: '🥈', tier: 'silver' };
    if (score >= 110) return { name: 'Bronze medal', symbol: '🥉', tier: 'bronze' };
    return { name: 'Routine complete', symbol: '⭐', tier: 'finish' };
  }

  function meetControls(g) {
    const { cue, marks, result, score } = g.meet;
    const target = cue?.target ?? cueTargets[Math.min(marks.length, cueTargets.length - 1)];
    const latest = marks.at(-1);
    const prompt = cue
      ? 'Wait…'
      : g.active
        ? latest.label + ' +' + latest.points
        : result
          ? result.name + ' · ' + score
          : 'Tap in the green zone';
    return `<div class="gym-arena-controls">
      <div class="gym-beat-readout">
        <div class="gym-beat" style="--target:${target * 100}%; --zone:${targetRadius * 200}%" aria-hidden="true">
          <span class="gym-beat-zone"><i>✦</i></span>
          <span class="gym-beat-marker" data-gym-marker ${cue ? '' : 'hidden'}></span>
        </div>
        <p class="gym-beat-signal" data-gym-signal aria-hidden="true">${prompt}</p>
      </div>
      ${
        cue
          ? control('Do the move', 'g1beat', 'gym-primary gym-beat-tap')
          : g.active
            ? control('Performing…', 'g1beat', 'gym-primary gym-beat-tap', { disabled: true })
            : control(result ? 'Try again' : 'Start challenge', 'g1meet', 'gym-primary gym-beat-tap')
      }
    </div>`;
  }

  function meetTraining(g, station) {
    const meet = g.meet;
    const cue = meet.cue;
    const activeIndex = meet.marks.length;
    const activeMove = g.active || station.routine[activeIndex];
    const latest = meet.marks.at(-1);
    const running = !!cue || !!g.active;
    return `<section class="gym-meet" aria-label="Timing challenge">
      <ol class="gym-timeline gym-meet-timeline" aria-label="Challenge moves">
        ${station.routine
          .map((id, index) => {
            const mark = meet.marks[index];
            return `<li ${index === activeIndex && !g.complete ? 'aria-current="step"' : ''} class="${mark ? 'done' : ''}">
            <span aria-hidden="true">${mark ? '✓' : index + 1}</span><b>${moveName(station, id)}</b>
            ${mark ? `<small>+${mark.points}</small>` : ''}
          </li>`;
          })
          .join('')}
      </ol>
      ${
        meet.result
          ? `<div class="gym-meet-result" data-tier="${meet.result.tier}" role="status">
        <span aria-hidden="true">${meet.result.symbol}</span>
        <div><strong>${meet.result.name}</strong><p>${meet.score} points${meet.result.record ? ' · New personal best!' : ''}</p></div>
      </div>`
          : `<p class="gym-status gym-meet-status" role="status">
        ${
          cue
            ? `Time your ${moveName(station, activeMove).toLowerCase()}. Tap when you see “Now!” or the marker enters the green zone.`
            : g.active
              ? `${latest.label} · +${latest.points} points`
              : 'Time three skills to win a medal. Tap on “Now!” or aim for the star in the green zone.'
        }
      </p>`
      }
      ${running ? `<div class="gym-meet-actions">${control('End challenge', 'g1stopmeet', 'gym-mode')}</div>` : ''}
    </section>`;
  }

  function training(g, station) {
    const next = g.mode === 'guided' && !g.complete ? station.routine[g.step] : '';
    return `<section class="gym-panel gym-training" aria-labelledby="gym-training-title">
      <div class="gym-panel-heading"><h2 id="gym-training-title">${g.mode === 'meet' ? 'Routine card' : 'Practice moves'}</h2>
      </div>
      ${
        g.mode === 'meet'
          ? meetTraining(g, station)
          : `
      ${
        g.mode === 'guided'
          ? `<ol class="gym-timeline" aria-label="Routine steps">${station.routine
              .map(
                (id, index) =>
                  `<li class="${index < g.step ? 'done' : ''}" ${index === g.step && !g.complete ? 'aria-current="step"' : ''}>
          <span aria-hidden="true">${index < g.step ? '✓' : index + 1}</span>${moveName(station, id)}
        </li>`,
              )
              .join('')}</ol>`
          : ''
      }
      <p class="gym-status" id="gym-status" role="status">${status(g)}</p>
      <div class="gym-move-grid" role="group" aria-label="Gymnastics moves">
        ${station.moves
          .map(([id, icon, label]) =>
            control(
              `<span aria-hidden="true">${icon}</span>${label}`,
              'g1move:' + id,
              `gym-move ${id === next ? 'is-next' : ''} ${id === g.active ? 'is-performing' : ''}`,
              { disabled: g.complete || (!!g.active && g.mode === 'guided') },
            ),
          )
          .join('')}
      </div>
      <div class="gym-training-actions">
        ${
          g.complete
            ? control('Practice again', 'g1again', 'gym-primary')
            : g.mode === 'guided'
              ? control(g.step ? 'Play remaining moves' : 'Play full routine', 'g1auto', 'gym-primary', {
                  disabled: !!g.active,
                })
              : control('Finish practice', 'g1finish', 'gym-primary', { disabled: !g.total || !!g.active })
        }
      </div>`
      }
    </section>`;
  }

  function locker(g) {
    return `<section class="gym-panel gym-locker" id="gym-locker" aria-labelledby="gym-locker-title" tabindex="-1">
      <div class="gym-panel-heading"><h2 id="gym-locker-title">Locker room</h2>${control('Back to apparatus', 'g1arena', 'gym-mode gym-jump-link')}</div>
      ${characterSwitcher(character(), 'Gymnast', 'g1cast', meetLocked(g))}
      <div class="gym-outfits" role="group" aria-label="Leotards">
        ${wardrobe
          .map((outfit, index) =>
            control(
              `<svg viewBox="-27 -45 54 61" aria-hidden="true">${leotardArt(outfit)}</svg><span>${outfit.name}</span>`,
              'g1leotard:' + index,
              'gym-outfit',
              { selected: outfit === selectedLeotard(), disabled: meetLocked(g) },
            ),
          )
          .join('')}
      </div>
      <p class="gym-locker-note">Each gymnast keeps her own leotard.</p>
    </section>`;
  }

  gym = function () {
    const g = currentSession();
    const stationLabels = { floor: 'Floor', beam: 'Beam', bars: 'Bars', vault: 'Vault', spring: 'Spring' };
    return `<section class="gym-studio">
      <header class="gym-heading">
        ${go('‹ World', 'world')}
        <h1>Gymnastics Studio</h1>
        ${control('Locker', 'g1locker', 'gym-mode gym-jump-link', { disabled: meetLocked(g) })}
      </header>
      <div class="gym-selectors">
        <div class="gym-modes" role="group" aria-label="Training mode">
          ${[
            ['meet', 'Gym Meet'],
            ['guided', 'Guided'],
            ['free', 'Free practice'],
          ]
            .map(([mode, label]) =>
              control(label, 'g1mode:' + mode, 'gym-mode', {
                selected: g.mode === mode,
                disabled: meetLocked(g),
              }),
            )
            .join('')}
        </div>
        <div class="gym-stations" role="group" aria-label="Apparatus">
          ${Object.entries(stations)
            .map(([id, station]) =>
              control(stationLabels[id], 'g1station:' + id, 'gym-station', {
                name: station.name,
                selected: id === g.station,
                disabled: meetLocked(g),
              }),
            )
            .join('')}
        </div>
      </div>
      <div class="gym-workspace">
        ${arena(g)}
        <div class="gym-sidebar">
          ${training(g, stations[g.station])}
          ${locker(g)}
        </div>
      </div>
    </section>`;
  };

  function redraw() {
    const action = document.activeElement?.dataset.act;
    rerender();
    if (action)
      document.querySelector(`.gym-studio [data-act="${action}"]:enabled`)?.focus({ preventScroll: true });
  }

  function drawPose(pose, ground) {
    const actor = $('[data-gym-athlete]');
    if (!actor) return;
    actor.setAttribute('transform', athleteTransform(pose));
    $('.gym-stage').setAttribute('viewBox', cameraBox(pose.x));
    $('[data-gym-hit]')?.setAttribute(
      'transform',
      `translate(${number(pose.x)} ${number(Math.max(120, pose.y - 105))})`,
    );
    const paths = limbs(pose.joints);
    actor.querySelectorAll('[data-gym-limb]').forEach((limb, index) => limb.setAttribute('d', paths[index]));
    const shadow = $('[data-gym-shadow]');
    shadow.setAttribute('cx', number(pose.x));
    shadow.setAttribute('cy', number(ground + 56));
    shadow.setAttribute('rx', number(Math.max(13, 32 - (ground - pose.y) * 0.12)));
  }

  function createMotion(from, move, apparatus) {
    const direction = from.x + move.distance > 756 ? -1 : 1;
    const targetY = move.land ?? from.y;
    const frames = move.frames.map(([time, travel, lift, turn, pose, width = 1]) => {
      const x = from.x + direction * move.distance * travel;
      const y = from.y + (targetY - from.y) * time + lift;
      return { time, x, y, rotation: direction * turn, width, joints: poses[pose] };
    });
    if (apparatus === 'bars' && move === moves.swing) {
      // Rotate around the grip rather than the gymnast's hips.
      for (const frame of frames) {
        const angle = (frame.rotation * Math.PI) / 180;
        frame.x -= Math.sin(angle) * 77;
        frame.y += Math.cos(angle) * 77 - 77;
      }
    }
    return [{ ...from, time: 0 }, ...frames];
  }

  function sampleMotion(frames, time) {
    const index = frames.findIndex((frame, index) => index && time <= frame.time);
    if (index < 0) return frames.at(-1);
    const from = frames[index - 1];
    const to = frames[index];
    const progress = (time - from.time) / (to.time - from.time);
    const blend = (a, b) => a + (b - a) * progress;
    const poseProgress = 0.75 * progress + 0.25 * progress * progress * (3 - 2 * progress);
    return {
      x: blend(from.x, to.x),
      y: blend(from.y, to.y),
      rotation: blend(from.rotation, to.rotation),
      width: blend(from.width, to.width),
      joints: from.joints.map((angle, index) => angle + (to.joints[index] - angle) * poseProgress),
    };
  }

  function startCue(g) {
    const cue = { target: cueTargets[g.meet.marks.length], started: performance.now() };
    g.meet.cue = cue;
    redraw();
    $('[data-act="g1beat"]')?.focus({ preventScroll: true });
    const marker = $('[data-gym-marker]');
    const signal = $('[data-gym-signal]');
    const track = marker.parentElement;
    function tick(now) {
      if (page !== 'gym' || game !== g || g.meet.cue !== cue) return;
      const progress = Math.min(1, Math.max(0, (now - cue.started) / cueDuration));
      marker.style.left = progress * 100 + '%';
      const isInZone = Math.abs(progress - cue.target) <= targetRadius;
      track.classList.toggle('on-target', isInZone);
      const prompt = isInZone ? 'Now!' : progress < cue.target ? 'Wait…' : 'Too late';
      if (signal.textContent !== prompt) signal.textContent = prompt;
      if (progress < 1) cueFrame = requestAnimationFrame(tick);
    }
    cueFrame = requestAnimationFrame(tick);
    later(() => {
      if (page === 'gym' && game === g && g.meet.cue === cue) scoreCue(g, true);
    }, cueDuration + 170);
  }

  function scoreCue(g, expired = false) {
    const cue = g.meet.cue;
    if (!cue) return;
    const progress = (performance.now() - cue.started) / cueDuration;
    const error = Math.abs(progress - cue.target);
    const mark =
      expired || progress > 1
        ? { points: 0, label: 'Missed the cue' }
        : error <= 0.045
          ? { points: 100, label: 'Perfect timing!' }
          : error <= targetRadius
            ? { points: 70, label: 'Great timing!' }
            : { points: 35, label: progress < cue.target ? 'A little early' : 'A little late' };
    cancelAnimationFrame(cueFrame);
    g.meet.cue = null;
    const id = stations[g.station].routine[g.meet.marks.length];
    g.meet.marks.push(mark);
    g.meet.score += mark.points;
    g.meet.streak = mark.points >= 70 ? g.meet.streak + 1 : 0;
    playMove(g, id);
  }

  function finishMeet(g) {
    const score = g.meet.score;
    const key = meetBestKey(g);
    const record = score > count(key);
    if (record) state.counts[key] = score;
    g.meet.result = { ...medal(score), record };
    g.complete = true;
    endV2('gym', 25 + Math.floor(score / 10), 30);
    circuitRecord(
      'gym',
      Object.keys(stations).filter((station) => count('gymMeetBest_' + station) >= 195).length,
    );
    redraw();
    $('[data-act="g1meet"]')?.focus({ preventScroll: true });
  }

  function complete(g) {
    g.complete = true;
    g.auto = false;
    endV2('gym', 45, 30);
  }

  function playMove(g, id) {
    const move = moves[id];
    if (g.station === 'bars' && (id === 'hang' || id === 'swing') && g.position.y > 260) {
      g.position = readyPosition('bars');
    }
    if (g.station === 'beam' && g.position.y > 260) g.position = readyPosition('beam');
    if (g.station === 'vault' && id === 'run') g.position = readyPosition('vault');
    if (g.station === 'vault' && id === 'vault') {
      g.position = { ...readyPosition('vault'), x: 354, joints: poses.reach };
    }
    if (g.station === 'spring' && id === 'bounce') g.position = readyPosition('spring');
    const frames = createMotion(g.position, move, g.station);
    const endpoint = frames.at(-1);
    const duration = reduceMotion.matches ? 180 : move.ms;
    g.active = id;
    g.feedback = '';
    redraw();
    const points = g.mode === 'meet' ? g.meet.marks.at(-1).points : 70;
    sound(points === 100 ? 870 : points >= 70 ? 600 : 400);
    if (!reduceMotion.matches) {
      const start = performance.now();
      function tick(now) {
        if (page !== 'gym' || game !== g || g.active !== id) return;
        const time = Math.min(1, Math.max(0, (now - start) / duration));
        const ground = g.position.y + (endpoint.y - g.position.y) * time;
        drawPose(sampleMotion(frames, time), ground);
        if (time < 1) animationFrame = requestAnimationFrame(tick);
      }
      animationFrame = requestAnimationFrame(tick);
    }
    later(() => {
      if (page !== 'gym' || game !== g) return;
      cancelAnimationFrame(animationFrame);
      g.position = { ...endpoint, rotation: endpoint.rotation % 360 };
      g.active = null;
      g.total++;
      if (g.mode === 'meet') {
        if (g.meet.marks.length === stations[g.station].routine.length) finishMeet(g);
        else startCue(g);
        return;
      }
      if (g.mode === 'guided') {
        const routine = stations[g.station].routine;
        g.step++;
        if (g.step === routine.length) complete(g);
        else if (g.auto) {
          playMove(g, routine[g.step]);
          return;
        }
      } else if (g.queue.length) {
        playMove(g, g.queue.shift());
        return;
      }
      if (!g.complete) sound(720);
      redraw();
      if (g.complete) $('.gym-training-actions button')?.focus({ preventScroll: true });
      else if (g.mode === 'guided') $('.gym-move.is-next')?.focus({ preventScroll: true });
    }, duration);
  }

  function requestMove(g, id) {
    const station = stations[g.station];
    if (!station.moves.some(([move]) => move === id) || g.complete) return;
    if (g.active) {
      if (g.mode === 'free' && g.queue.length < 3) {
        g.queue.push(id);
        $('#gym-status').textContent = status(g);
      }
      return;
    }
    if (g.mode === 'guided' && station.routine[g.step] !== id) {
      g.feedback = `Try ${moveName(station, station.routine[g.step])} to follow the routine.`;
      $('#gym-status').textContent = status(g);
      return;
    }
    playMove(g, id);
  }

  navigationHooks.unshift(() => {
    cancelAnimationFrame(animationFrame);
    cancelAnimationFrame(cueFrame);
  });

  registerActivityActions('g1', (action) => {
    if (page !== 'gym') return;
    const [command, value] = action.split(':');
    const g = currentSession();
    if (command === 'g1move') {
      if (g.mode !== 'meet') requestMove(g, value);
      return;
    }
    if (command === 'g1locker' || command === 'g1arena') {
      const target = command === 'g1locker' ? $('#gym-locker') : $('#gym-arena');
      if (command === 'g1arena') $('.gym-stations').scrollIntoView({ block: 'start' });
      else target.scrollIntoView({ block: 'start' });
      target.focus({ preventScroll: true });
      return;
    }
    if (g.mode === 'meet') {
      if (command === 'g1beat') {
        scoreCue(g);
        return;
      }
      if (command === 'g1stopmeet') {
        cancelAnimationFrame(cueFrame);
        cancelAnimationFrame(animationFrame);
        game = session(g.station, 'meet');
        redraw();
        return;
      }
    }
    if (meetLocked(g)) return;
    switch (command) {
      case 'g1meet':
        if (g.mode !== 'meet') return;
        game = session(g.station, 'meet');
        startCue(game);
        return;
      case 'g1station':
        if (!Object.hasOwn(stations, value) || value === g.station) return;
        game = session(value, g.mode);
        break;
      case 'g1mode':
        if (!['guided', 'free', 'meet'].includes(value) || value === g.mode) return;
        game = session(g.station, value);
        break;
      case 'g1cast':
        state.counts.a9gymAisy = count('a9gymAisy') ? 0 : 1;
        save();
        break;
      case 'g1leotard':
        if (!wardrobe[Number(value)]) return;
        state.counts[wardrobeKey()] = Number(value);
        save();
        break;
      case 'g1auto':
        if (g.mode !== 'guided' || g.complete) return;
        g.auto = true;
        playMove(g, stations[g.station].routine[g.step]);
        return;
      case 'g1finish':
        if (g.mode !== 'free' || !g.total || g.complete) return;
        complete(g);
        break;
      case 'g1again':
        game = session(g.station, g.mode);
        break;
      default:
        return;
    }
    redraw();
    if (command === 'g1mode' && value === 'meet') $('[data-act="g1meet"]')?.focus();
  });
})();

const salonSequence = [
  { id: 'brush', label: 'Brush', icon: '▤', help: 'Drag the brush over each section of the coat.' },
  { id: 'wash', label: 'Shampoo', icon: '🫧', help: 'Rub shampoo into all three sections of the coat.' },
  { id: 'rinse', label: 'Rinse', icon: '🚿', help: 'Sweep the spray over each patch of suds.' },
  { id: 'dry', label: 'Dry', icon: '▧', help: 'Sweep the towel over the wet coat.' },
];
const salonCoat = [
  { label: 'Shoulders', x: 102, y: 96, rx: 20, ry: 25 },
  { label: 'Back', x: 151, y: 100, rx: 27, ry: 24 },
  { label: 'Hindquarters', x: 207, y: 102, rx: 24, ry: 27 },
];
const newGroom = () => ({ step: 0, coverage: [0, 0, 0] });
let salonPointer = null;

function salonDogArt(name, session) {
  const lily = name === 'Lily';
  const coat = lily ? '#302b2c' : '#24262d';
  const trim = lily ? '#f2dfc9' : '#b87645';
  const color = lily ? '#d870aa' : '#529be2';
  return `<svg class="salon-dog" viewBox="0 0 300 193" role="group" aria-label="${name}, full body">
    <ellipse cx="152" cy="174" rx="119" ry="9" fill="#111d2e" opacity=".22"/>
    <g stroke="#1a2028" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M225 91Q246 88 260 77Q278 61 279 42Q279 35 285 39Q292 59 281 78Q267 101 236 109Z" fill="${coat}"/>
      <path d="M101 114q16 5 16 26l5 23q1 9-9 9H94q-9-1-6-10l4-22-6-21zM208 115q14 4 15 27l13 20q4 9-6 11h-20q-11 0-11-10l-10-31z" fill="#21242b"/>
      <path d="M88 70Q110 64 128 76Q150 82 174 75Q212 61 228 79Q248 93 232 129L216 148L220 164Q222 173 211 174H194q-12 0-10-10l5-31q-28 12-61 3l-11-8-4 36q-1 10-13 10H82q-9-2-6-10l7-28Q65 116 72 97Z" fill="${coat}"/>
      <path d="M79 103q14 5 22 25l3 34q-1 7-8 8H82q-7-1-3-9l5-26q-9-12-9-23zM186 145q12 4 26-2l-2 12 7 11q2 6-8 6h-14q-9 0-9-7z" fill="${trim}" stroke="none"/>
      <path d="M38 60q1-25 24-31 15-5 30 4 10 7 12 26l1 21q-4 14-23 18-14 3-24-8-17 0-27-9-7-11 7-21z" fill="${coat}"/>
      <path d="M39 63q5-9 10-11l10 2 6 13 4 13q-10 9-23 4l-11-6z" fill="${trim}" stroke="none"/>
      ${lily ? '<path d="M62 36Q54 46 52 52l-9 12 12 2 10-12 3-17Z" fill="#f5e8d6" stroke="none"/>' : '<path d="M48 47q3-5 8-3l5 4-3 3-9-1z" fill="#d7995d" stroke="none"/>'}
      <path d="M71 42q11-9 22-4 13 11 11 35-6 16-17 8-7-7-11-25z" fill="#212028"/>
      <path d="M31 70q4-4 12-2 6 3 2 8-9 6-14-1z" fill="#181920"/>
      <ellipse cx="56" cy="54" rx="4" ry="4.5" fill="#b9875c" stroke="#171a20"/>
      <circle cx="55" cy="53" r="1.1" fill="#fff1db" stroke="none"/>
      <path d="M55 83q5 3 10 0" fill="none" stroke-width="1.8"/>
      <path d="M70 89q11 9 31 2l4 9q-15 9-31 1z" fill="${color}"/>
      <circle cx="84" cy="102" r="4.4" fill="#f5d48c"/>
      <path d="M117 84q24 9 49 4m25-8q17-3 27 8" stroke="#ffffff29" fill="none" stroke-width="4"/>
    </g>
    ${salonCoat
      .map(
        (zone, index) => `<g class="salon-coat-zone">
      <ellipse class="salon-zone-line" data-salon-zone="${index}" cx="${zone.x}" cy="${zone.y}" rx="${zone.rx}" ry="${zone.ry}" tabindex="0" role="slider" aria-label="${zone.label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(session.coverage[index])}" aria-valuetext="${Math.round(session.coverage[index])}% complete"/>
      <g class="salon-suds" data-salon-suds="${index}" aria-hidden="true" opacity="0">
        <circle cx="${zone.x - 10}" cy="${zone.y - 3}" r="7"/><circle cx="${zone.x + 4}" cy="${zone.y + 6}" r="9"/><circle cx="${zone.x + 11}" cy="${zone.y - 8}" r="5"/>
      </g>
      <g class="salon-drops" data-salon-drops="${index}" aria-hidden="true" opacity="0">
        <path d="M-5 1Q-4-3 0-8Q4-3 5 1A5 5 0 1 1-5 1Z" transform="translate(${zone.x - 9} ${zone.y + 6})"/>
        <path d="M-5 1Q-4-3 0-8Q4-3 5 1A5 5 0 1 1-5 1Z" transform="translate(${zone.x + 10} ${zone.y - 3}) scale(.7)"/>
      </g>
    </g>`,
      )
      .join('')}
  </svg>`;
}

function salonSession() {
  if (game?.type !== 'salon') {
    game = {
      type: 'salon',
      tab: 'bowls',
      Lily: newGroom(),
      Thor: newGroom(),
      message: '',
    };
  }
  return game;
}

function bowlKey(dog, kind) {
  return 'salonBowl_' + dog + '_' + kind;
}

function petBowl(kind, petName) {
  const water = kind === 'water';
  const filled = count(bowlKey(petName, kind)) > 0;
  const fillAction = water ? 'Pour water' : 'Scoop food';
  const serving = water ? 'Give water' : 'Give food';
  return `<section class="salon-bowl-card">
    <div class="salon-bowl ${water ? 'water' : 'food'} ${filled ? 'full' : ''}" aria-hidden="true"><i></i></div>
    <h3>${water ? 'Water bowl' : 'Food bowl'}</h3><p>${filled ? 'Ready to serve' : 'Empty bowl'}</p>
    ${btn(filled ? serving : fillAction, 'c7bowl:' + kind, filled ? 'gold' : 'secondary')}
  </section>`;
}

function salonGroomView(g) {
  const stateOfDog = g[pet];
  const station = salonSequence[stateOfDog.step];
  if (!station)
    return `<div class="salon-finish">
    <h2>Coat finished</h2><p>${pet} is brushed, washed, rinsed and dry.</p>
    <div class="row">${btn('Choose a treat', 'c7tab:treats', 'gold')}${btn('Start another groom', 'c7reset', 'secondary')}</div>
  </div>`;
  return `<section class="salon-workbench">
    <ol class="salon-groom-steps" aria-label="Grooming stations">${salonSequence
      .map(
        ({ label }, index) =>
          `<li class="${index < stateOfDog.step ? 'done' : ''}" ${index === stateOfDog.step ? 'aria-current="step"' : ''}>${label}</li>`,
      )
      .join('')}</ol>
    <div class="salon-pad" data-salon-pad data-station="${station.id}">
      ${salonDogArt(pet, stateOfDog)}
      <div class="salon-contact" aria-hidden="true">${station.icon}</div>
    </div>
    <p>${station.help}</p>
    <div class="salon-work-footer">
       <progress id="salon-meter" max="100" value="${stateOfDog.coverage.reduce((sum, value) => sum + value, 0) / salonCoat.length}" aria-label="${station.label} progress"></progress>
       <span id="salon-sections">${stateOfDog.coverage.filter((value) => value >= 100).length}/3 sections</span>
    </div>
  </section>`;
}

function petSalonView(switcher) {
  const g = salonSession();
  const current = state.pets[pet];
  const tabs = [
    ['bowls', 'Food & water'],
    ['groom', 'Grooming'],
    ['beds', 'Beds'],
    ['treats', 'Treats'],
  ];
  return `<section class="pet-salon">
    <header class="circuit-title">${go('‹ World', 'world')}<div><h1>Dog Salon</h1><p>Care for Lily and Thor, then head outside for a fetch relay.</p></div></header>
    <div class="salon-cast">
      <div class="salon-dogs" role="group" aria-label="Choose a dog">
        ${['Lily', 'Thor'].map((name) => `<button data-act="c7dog:${name}" aria-pressed="${pet === name}">${img(name)}<b>${name}</b></button>`).join('')}
      </div>
      <div class="salon-stats">
        ${[
          ['food', 'Food'],
          ['water', 'Water'],
          ['clean', 'Coat'],
          ['fun', 'Energy'],
        ]
          .map(
            ([key, label]) =>
              `<label>${label}<progress value="${current[key]}" max="100"></progress></label>`,
          )
          .join('')}
      </div>
    </div>
    <div class="salon-tabs" role="group" aria-label="Salon stations">${tabs
      .map(
        ([id, name]) =>
          `<button class="btn secondary" data-act="c7tab:${id}" aria-pressed="${g.tab === id}">${name}</button>`,
      )
      .join('')}</div>
    <div class="salon-content">
      ${
        g.tab === 'bowls'
          ? `<h2>${pet}’s feeding station</h2><div class="salon-bowls">${petBowl('food', pet)}${petBowl('water', pet)}</div>`
          : g.tab === 'groom'
            ? salonGroomView(g)
            : g.tab === 'beds'
              ? `<h2>Rest area</h2>
        <div class="salon-beds">${['Lily', 'Thor']
          .map(
            (name) => `<section class="salon-bed">
          ${img(name)}<h3>${name}’s bed</h3>${btn(count('salonRest_' + name) ? 'Call ' + name : 'Let ' + name + ' rest', 'c7bed:' + name, 'secondary')}
        </section>`,
          )
          .join('')}</div>`
              : `<h2>Treat counter</h2><p>Choose a reward for ${pet}.</p>
        <div class="row">${btn('Dog biscuit', 'c7treat:biscuit', 'secondary')}${btn('Training bite', 'c7treat:bite', 'secondary')}</div>`
      }
      <p class="salon-status" role="status">${g.message || ''}</p>
    </div>
    <section class="salon-yard"><div><h2>Training yard</h2>${switcher}</div>
      <div class="row">${btn('Fetch practice', 'v2fetch', 'secondary')}${btn('Fetch Relay', 'r6relay', 'gold')}</div>
      ${state.stars.includes('pets') ? '' : btn('★ Check the yard', 'star:pets', 'secondary', 'aria-label="Hidden star"')}
    </section>
  </section>`;
}

function redrawCoat(g) {
  const session = g[pet];
  const pad = $('[data-salon-pad]');
  if (!pad) return;
  session.coverage.forEach((value, index) => {
    const zone = pad.querySelector(`[data-salon-zone="${index}"]`);
    zone.setAttribute('aria-valuenow', Math.round(value));
    zone.setAttribute('aria-valuetext', Math.round(value) + '% complete');
    zone.classList.toggle('done', value >= 100);
    zone.style.setProperty('--coverage', value / 100);
    const suds = session.step === 1 ? value / 100 : session.step === 2 ? 1 - value / 100 : 0;
    pad.querySelector(`[data-salon-suds="${index}"]`).setAttribute('opacity', suds);
    pad
      .querySelector(`[data-salon-drops="${index}"]`)
      .setAttribute('opacity', session.step === 3 ? 1 - value / 100 : 0);
  });
  $('#salon-meter').value = session.coverage.reduce((sum, value) => sum + value, 0) / salonCoat.length;
  $('#salon-sections').textContent = session.coverage.filter((value) => value >= 100).length + '/3 sections';
}

function finishCoatStep(g, fromKeyboard = false) {
  const session = g[pet];
  if (session.coverage.some((value) => value < 100)) return;
  salonPointer = null;
  session.step++;
  session.coverage.fill(0);
  if (session.step === salonSequence.length) {
    state.pets[pet].clean = 100;
    reward(30, 20, 'pet');
    g.message = pet + ' finished the groom.';
  } else g.message = 'Next station · ' + salonSequence[session.step].label;
  rerender();
  redrawCoat(g);
  if (fromKeyboard) $('[data-salon-zone], .salon-finish button')?.focus({ preventScroll: true });
}

function salonSvgPoint(pad, event) {
  const svg = pad.querySelector('.salon-dog');
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(svg.getScreenCTM().inverse());
}

document.addEventListener('pointerdown', (event) => {
  const pad = event.target.closest?.('[data-salon-pad]');
  if (!pad || event.button !== 0 || salonPointer || game?.type !== 'salon') return;
  event.preventDefault();
  pad.setPointerCapture(event.pointerId);
  salonPointer = { id: event.pointerId, last: salonSvgPoint(pad, event), pad };
});
document.addEventListener('pointermove', (event) => {
  if (!salonPointer || salonPointer.id !== event.pointerId || game?.type !== 'salon') return;
  const { last, pad } = salonPointer;
  if (!pad.isConnected) return;
  const point = salonSvgPoint(pad, event);
  const travel = Math.hypot(point.x - last.x, point.y - last.y);
  if (travel < 1.5) return;
  salonPointer.last = point;
  const samples = Math.ceil(travel / 5);
  const coverage = game[pet].coverage;
  for (let i = 1; i <= samples; i++) {
    const x = last.x + (point.x - last.x) * (i / samples);
    const y = last.y + (point.y - last.y) * (i / samples);
    const region = salonCoat.findIndex(
      (zone) => Math.hypot((x - zone.x) / zone.rx, (y - zone.y) / zone.ry) <= 1,
    );
    if (region >= 0) coverage[region] = Math.min(100, coverage[region] + travel / samples);
  }
  const box = pad.getBoundingClientRect();
  pad.style.setProperty('--tool-x', event.clientX - box.left + 'px');
  pad.style.setProperty('--tool-y', event.clientY - box.top + 'px');
  pad.classList.add('working');
  redrawCoat(game);
  finishCoatStep(game);
});
function endSalonPointer(event) {
  if (salonPointer?.id !== event.pointerId) return;
  salonPointer.pad.classList.remove('working');
  salonPointer = null;
}
document.addEventListener('pointerup', endSalonPointer);
document.addEventListener('pointercancel', endSalonPointer);
document.addEventListener('lostpointercapture', endSalonPointer);
document.addEventListener('keydown', (event) => {
  const zone = event.target.closest?.('[data-salon-zone]');
  if (!zone || game?.type !== 'salon' || game.tab !== 'groom' || !event.key.startsWith('Arrow')) return;
  const index = Number(zone.dataset.salonZone);
  const coverage = game[pet].coverage;
  event.preventDefault();
  coverage[index] = Math.min(100, coverage[index] + 20);
  redrawCoat(game);
  finishCoatStep(game, true);
});
navigationHooks.push(() => {
  salonPointer = null;
});

registerActivityActions('c7', (action) => {
  if (page !== 'pets' || game?.type !== 'salon') return;
  const [command, value] = action.split(':');
  const g = game;
  if (command === 'c7dog' && ['Lily', 'Thor'].includes(value)) {
    pet = value;
    g.message = '';
  } else if (command === 'c7tab' && ['bowls', 'groom', 'beds', 'treats'].includes(value)) {
    g.tab = value;
    g.message = '';
  } else if (command === 'c7reset' && g.tab === 'groom') g[pet] = newGroom();
  else if (command === 'c7bowl' && g.tab === 'bowls' && ['food', 'water'].includes(value)) {
    const key = bowlKey(pet, value);
    if (!count(key)) {
      state.counts[key] = 1;
      g.message = pet + '’s ' + value + ' bowl is ready.';
    } else {
      state.counts[key] = 0;
      state.pets[pet][value] = 100;
      sound(580);
      g.message = pet + (value === 'water' ? ' drank the water.' : ' ate the food.');
    }
  } else if (command === 'c7bed' && g.tab === 'beds' && ['Lily', 'Thor'].includes(value)) {
    const key = 'salonRest_' + value;
    state.counts[key] = count(key) ? 0 : 1;
    if (count(key)) state.pets[value].fun = 100;
    g.message = value + (count(key) ? ' settled into bed.' : ' is ready to play.');
  } else if (command === 'c7treat' && g.tab === 'treats' && ['biscuit', 'bite'].includes(value)) {
    state.pets[pet].fun = 100;
    sound(720);
    g.message = pet + (value === 'biscuit' ? ' took the biscuit.' : ' took the training bite.');
  } else return;
  salonPointer = null;
  save();
  rerender();
  if (g.tab === 'groom') redrawCoat(g);
  document.querySelector(`[data-act="${action}"]:enabled`)?.focus({ preventScroll: true });
});

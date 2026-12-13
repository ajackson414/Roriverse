const salonSequence = [
  {
    id: 'brush',
    label: 'Brush',
    action: 'Brush coat',
    help: 'Sweep across the coat to smooth it before washing.',
  },
  {
    id: 'wash',
    label: 'Shampoo',
    action: 'Work in shampoo',
    help: 'Massage shampoo across the coat, leaving the face clear.',
  },
  {
    id: 'rinse',
    label: 'Rinse',
    action: 'Rinse coat',
    help: 'Move the spray across the coat to clear the suds.',
  },
  { id: 'dry', label: 'Dry', action: 'Dry coat', help: 'Towel-dry the coat until the moisture is gone.' },
];
let salonPointer = null;

function salonSession() {
  if (game?.type !== 'salon') {
    game = {
      type: 'salon',
      tab: 'bowls',
      Lily: { step: 0, work: 0 },
      Thor: { step: 0, work: 0 },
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
      <div class="salon-lights" aria-hidden="true"></div>
      ${img(pet)}
      <span class="salon-pad-label">${station.label} station</span>
      <div class="salon-contact" aria-hidden="true"></div>
    </div>
    <p>${station.help}</p>
    <div class="salon-work-footer">
       <progress id="salon-meter" max="100" value="${stateOfDog.work}" aria-label="${station.label} progress"></progress>
       ${btn(station.action, 'c7work', 'secondary')}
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
      <div class="row">${btn('Free fetch', 'v2fetch', 'secondary')}${btn('Fetch Relay', 'r6relay', 'gold')}</div>
      ${state.stars.includes('pets') ? '' : btn('★ Check the yard', 'star:pets', 'secondary', 'aria-label="Hidden star"')}
    </section>
  </section>`;
}

function workCoat(g, amount) {
  const session = g[pet];
  if (session.step >= salonSequence.length) return;
  session.work = Math.min(100, session.work + amount);
  const meter = $('#salon-meter');
  if (meter) meter.value = session.work;
  if (session.work < 100) return;
  salonPointer = null;
  session.step++;
  session.work = 0;
  if (session.step === salonSequence.length) {
    state.pets[pet].clean = 100;
    reward(30, 20, 'pet');
    g.message = pet + ' finished the groom.';
  } else g.message = 'Next station · ' + salonSequence[session.step].label;
  rerender();
  $('[data-act="c7work"]')?.focus({ preventScroll: true });
}

document.addEventListener('pointerdown', (event) => {
  const pad = event.target.closest?.('[data-salon-pad]');
  if (!pad || event.button !== 0 || salonPointer || game?.type !== 'salon') return;
  event.preventDefault();
  pad.setPointerCapture(event.pointerId);
  salonPointer = { id: event.pointerId, x: event.clientX, y: event.clientY, pad };
});
document.addEventListener('pointermove', (event) => {
  if (!salonPointer || salonPointer.id !== event.pointerId || game?.type !== 'salon') return;
  const { x, y, pad } = salonPointer;
  const delta = Math.hypot(event.clientX - x, event.clientY - y);
  if (delta < 7) return;
  salonPointer.x = event.clientX;
  salonPointer.y = event.clientY;
  const box = pad.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    return;
  pad.style.setProperty('--tool-x', (100 * (event.clientX - box.left)) / box.width + '%');
  pad.style.setProperty('--tool-y', (100 * (event.clientY - box.top)) / box.height + '%');
  pad.classList.add('working');
  workCoat(game, Math.min(15, (130 * delta) / box.width));
});
function endSalonPointer(event) {
  if (salonPointer?.id !== event.pointerId) return;
  salonPointer.pad.classList.remove('working');
  salonPointer = null;
}
document.addEventListener('pointerup', endSalonPointer);
document.addEventListener('pointercancel', endSalonPointer);
navigationHooks.push(() => {
  salonPointer = null;
});

registerActivityActions('c7', (action) => {
  if (page !== 'pets' || game?.type !== 'salon') return;
  const [command, value] = action.split(':');
  const g = game;
  if (command === 'c7work' && g.tab === 'groom') {
    workCoat(g, 25);
    return;
  }
  if (command === 'c7dog' && ['Lily', 'Thor'].includes(value)) {
    pet = value;
    g.message = '';
  } else if (command === 'c7tab' && ['bowls', 'groom', 'beds', 'treats'].includes(value)) {
    g.tab = value;
    g.message = '';
  } else if (command === 'c7reset' && g.tab === 'groom') g[pet] = { step: 0, work: 0 };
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
  save();
  rerender();
  document.querySelector(`[data-act="${action}"]:enabled`)?.focus({ preventScroll: true });
});

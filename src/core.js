const $ = (s) => document.querySelector(s),
  app = $('#app'),
  nav = $('#nav'),
  modal = $('#modal');
let page = 'world',
  parentOpen = false,
  game = null,
  pet = 'Lily',
  filter = 'outfit',
  islandChoice = 'tree',
  bake = { base: '', icing: '', top: '' },
  roomChoice = '',
  toastTimer,
  intervals = [],
  timers = [];
function later(fn, ms) {
  let t = setTimeout(fn, ms);
  timers.push(t);
  return t;
}
function clearGame() {
  intervals.forEach(clearInterval);
  timers.forEach(clearTimeout);
  intervals = [];
  timers = [];
  game = null;
}
const people = {
  Rori: ['Main adventurer', 'Every adventure starts with you!'],
  Ryah: ['Best friend', 'Let’s make something amazing together!'],
  Ivy: ['Best friend', 'I know there’s a surprise around here somewhere!'],
  Mom: ['Mission maker', 'I’m so proud of you! Remember to be kind and curious.'],
  Dad: ['Island builder', 'Let’s build something awesome!'],
  Jackson: ['Arcade champion', 'Think you can beat your high score?'],
  Shaelyn: ['Fashion helper', 'Let’s try a new style!'],
  Noni: ['Crafting buddy', 'Let’s make a little magic with our hands.'],
  Lily: ['1 year old · girl', 'Woof! Play with me!'],
  Thor: ['7 years old · boy', 'Woof! Can you find my hidden stars?'],
};
const places = [
  ['house', '🏡', 'My House', 'Decorate your own room', 'peach'],
  ['pets', '🐾', 'Pet Resort', 'Care for Lily & Thor', 'green'],
  ['gym', '🤸', 'Gymnastics', 'Learn a routine', 'blue'],
  ['bakery', '🧁', 'My Bakery', 'Make delicious orders', 'pink'],
  ['fashion', '👗', 'Fashion Studio', 'Create your look', 'purple'],
  ['quests', '🔎', 'Secret Missions', 'Discover hidden treasures', 'gold'],
  ['island', '🏝️', 'Rori’s Island', 'Build your dream island', 'green'],
  ['arcade', '🎮', 'Arcade', 'Play and earn coins', 'blue'],
  ['club', '🦋', 'Best Friends Club', 'Adventures with Ivy & Ryah', 'pink'],
  ['mystery', '🔮', 'Mystery World', 'Unlock a magical portal', 'purple'],
];
const navs = [
  ['world', '🌎', 'World'],
  ['arcade', '🎮', 'Play'],
  ['house', '🏡', 'Home'],
  ['fashion', '👗', 'Dress up'],
  ['circuit', '◆', 'Circuit'],
];
const catalog = {
  rainbow: ['👚', 'Rainbow adventure top', 0, 'outfit'],
  christmas: ['👗', 'Red Christmas dress', 40, 'outfit'],
  pajamas: ['🧸', 'Cozy holiday pajamas', 35, 'outfit'],
  gymfit: ['🤸', 'Gymnastics leotard', 45, 'outfit'],
  princess: ['👑', 'Sparkle gown', 85, 'outfit'],
  popstar: ['🎤', 'Pop star outfit', 70, 'outfit'],
  denim: ['🧥', 'Denim adventure jacket', 55, 'outfit'],
  none: ['', 'No accessory', 0, 'accessory'],
  bow: ['🎀', 'Pink bow', 15, 'accessory'],
  crown: ['👑', 'Golden crown', 50, 'accessory'],
  bag: ['🎒', 'Star backpack', 30, 'accessory'],
  glasses: ['🕶️', 'Cool sunglasses', 25, 'accessory'],
  sneakers: ['👟', 'Sneakers', 0, 'shoes'],
  boots: ['🥾', 'Adventure boots', 30, 'shoes'],
  flats: ['🩰', 'Sparkle flats', 25, 'shoes'],
  bed: ['🛏️', 'Cozy bed', 0, 'room'],
  plant: ['🪴', 'Houseplant', 0, 'room'],
  lamp: ['💡', 'Fairy lamp', 20, 'room'],
  books: ['📚', 'Bookshelf', 35, 'room'],
  teddy: ['🧸', 'Teddy bear', 20, 'room'],
  rug: ['🌈', 'Rainbow rug', 35, 'room'],
  art: ['🖼️', 'Art wall', 45, 'room'],
  desk: ['🪑', 'Craft desk', 40, 'room'],
};
const buildings = {
  tree: ['🌳', 'Tree', 15],
  flowers: ['🌷', 'Flower garden', 20],
  house: ['🏠', 'Cottage', 65],
  pool: ['🏊', 'Pool', 80],
  cafe: ['☕', 'Café', 70],
  castle: ['🏰', 'Castle', 140],
  pond: ['🦆', 'Duck pond', 45],
  park: ['🎡', 'Play park', 90],
};
const trophies = [
  ['star', '⭐', 'Star detective', 'Find all three daily stars', () => state.counts.star >= 1],
  ['pet', '🐾', 'Pet superstar', 'Care for the dogs 6 times', () => state.counts.pet >= 6],
  ['baker', '🧁', 'Cupcake chef', 'Complete 3 bakery orders', () => state.counts.bakery >= 3],
  ['gym', '🤸', 'Gymnastics star', 'Finish 2 routines', () => state.counts.gym >= 2],
  ['memory', '🧠', 'Memory master', 'Win a matching game', () => state.counts.memory >= 1],
  ['bubble', '🫧', 'Bubble champion', 'Pop 10 bubbles in one game', () => state.counts.bubble >= 1],
  ['style', '👗', 'Fashion designer', 'Try 3 wardrobe items', () => state.counts.style >= 3],
  [
    'builder',
    '🏝️',
    'Island architect',
    'Build 4 island plots',
    () => state.island.filter(Boolean).length >= 4,
  ],
  ['friends', '💞', 'Best friend forever', 'Finish 3 club adventures', () => state.counts.club >= 3],
  ['kind', '💜', 'Kindness hero', 'Get a parent mission approved', () => state.counts.kind >= 1],
  ['mystery', '🔮', 'Portal explorer', 'Solve the portal puzzle', () => state.counts.mystery >= 1],
];
const level = () => 1 + Math.floor(state.xp / 100),
  count = (k) => state.counts[k] || 0,
  owned = (k) => state.inventory.includes(k) || catalog[k]?.[2] === 0;
const img = (p, cls = '') => `<img class="${cls}" src="${ART[p] || ART.Rori}" alt="${safeText(p)}">`;
const btn = (label, action, cls = '', attrs = '') =>
  `<button class="btn ${cls}" data-act="${action}" ${attrs}>${label}</button>`;
const go = (label, p, cls = 'secondary') => btn(label, 'go:' + p, cls);
function characterSwitcher(character, label, action, disabled = false) {
  const nextCharacter = character === 'Rori' ? 'Aisy' : 'Rori';
  return `<div class="character-switch">
    ${img(character)}<strong>${label} ${character}</strong>
    ${btn('Switch to ' + nextCharacter, action, 'secondary', disabled ? 'disabled' : '')}
  </div>`;
}

function toast(t) {
  const el = $('#toast');
  el.textContent = t;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2500);
}
function confetti() {
  let c = $('#confetti');
  c.innerHTML = Array.from(
    { length: 26 },
    (_, i) =>
      `<i style="left:${(i * 37) % 100}%;background:${['#f6abda', '#e5b849', '#ab75e0', '#83d7bc'][i % 4]};--drift:${(i % 2 ? 1 : -1) * (20 + i * 4)}px;animation-delay:${(i % 6) * 0.045}s"></i>`,
  ).join('');
  setTimeout(() => (c.innerHTML = ''), 1700);
}
function checkAwards() {
  let newly = [];
  for (const [id, em, name, desc, ok] of trophies)
    if (ok() && !state.awards.includes(id)) {
      state.awards.push(id);
      state.gems++;
      newly.push(name);
    }
  if (newly.length) toast('🏆 ' + newly.join(' · '));
  save();
}
function reward(coins, xp, k) {
  const old = level();
  state.coins += coins;
  state.xp += xp;
  if (k) state.counts[k] = count(k) + 1;
  checkAwards();
  save();
  if (level() > old) {
    confetti();
    toast('✨ Level ' + level() + '! You earned ' + coins + ' coins!');
  } else toast('+' + coins + ' coins! ✨');
  updateHUD();
}
function spend(n) {
  return true;
} // Free play: coins are rewards, never required.
function updateHUD() {
  document.querySelectorAll('[data-coins]').forEach((x) => {
    x.textContent =
      x.closest('.live-art') && state.coins >= 1000000
        ? (state.coins / 1000000).toLocaleString(undefined, { maximumFractionDigits: 2 }) + 'M'
        : state.coins.toLocaleString();
    x.title = state.coins.toLocaleString() + ' coins';
  });
  document.querySelectorAll('[data-gems]').forEach((x) => (x.textContent = state.gems));
  document.querySelectorAll('[data-level]').forEach((x) => (x.textContent = level()));
}
function header() {
  return `<div class="hud"><button class="brand" data-act="go:world">${img('Rori')}<span>RoriVerse</span></button><div class="hud-right"><span class="pill">⭐ <span data-level>${level()}</span></span><span class="pill coin">🪙 <span data-coins>${state.coins}</span></span><span class="pill wallet-gem">💎 <span data-gems>${state.gems}</span></span><button class="iconbutton" aria-label="Settings" data-act="go:settings">⚙️</button></div></div>`;
}
function head(title, desc) {
  return `<div class="page-head">${go('‹ World', 'world', 'back')}<div><h1>${title}</h1><p class="small">${desc}</p></div></div>`;
}
const panel = (s, cls = '') => `<section class="panel ${cls}">${s}</section>`;
function avatar(p) {
  return img(p, 'avatar');
}
function speech(p, txt) {
  return `<div class="row" style="flex-wrap:nowrap">${avatar(p)}<div class="bubble"><strong>${p}</strong><br>${safeText(txt || people[p][1])}</div></div>`;
}
function starProp(id, style = '') {
  return !state.stars.includes(id)
    ? `<button class="prop starhidden" style="${style}" data-act="star:${id}" aria-label="Hidden golden star">⭐<span>Shiny!</span></button>`
    : '';
}
function sceneProp(emoji, label, act, style = '') {
  return `<button class="prop" style="${style}" data-act="${act}">${emoji}<span>${label}</span></button>`;
}
function navRender() {
  nav.innerHTML = navs
    .map(
      ([id, icon, label]) =>
        `<button data-act="go:${id}" class="${page === id ? 'on' : ''}" ${page === id ? 'aria-current="page"' : ''}>
      <span aria-hidden="true">${icon}</span>${label}
    </button>`,
    )
    .join('');
}
const navigationHooks = [];
const beforeRenderHooks = [];
const afterRenderHooks = [];

function navigate(destination) {
  for (const hook of navigationHooks) hook(destination);
  clearGame();
  parentOpen = false;
  modal.hidden = true;
  page = destination;
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function render() {
  for (const hook of beforeRenderHooks) hook();
  syncDay();
  document.body.classList.toggle('home', page === 'world');
  document.body.classList.toggle('circuit-page', page === 'circuit');
  document.body.dataset.destination = page;
  let views = {
    world,
    circuit: circuitView,
    house,
    pets,
    gym,
    bakery,
    fashion,
    quests,
    island,
    arcade,
    club,
    mystery,
    inventory,
    awards,
    messages: messageView,
    surprises,
    settings,
    parent,
    people: family,
  };
  app.innerHTML =
    header() +
    (page === 'world' ? '' : '<div class="page">') +
    circuitBrief(page) +
    (game?.type === 'circuitPuzzle' && ['island', 'mystery'].includes(page)
      ? circuitPuzzleView()
      : (views[page] || world)() + circuitDestination(page)) +
    (page === 'world' ? '' : '</div>');
  navRender();
  updateHUD();
  if (!storageOK)
    app.insertAdjacentHTML(
      'beforeend',
      '<p class="notice">This browser is blocking saved progress. Ask Mom to export a backup in Settings.</p>',
    );
  for (const hook of afterRenderHooks) hook();
}
function family() {
  return (
    head('Your people & pups', 'Meet your adventure team.') +
    panel(
      `<div class="person-grid">${Object.entries(people)
        .map(
          ([p, [role]]) =>
            `<button class="person" data-act="person:${p}">${img(p)}<strong>${p}</strong><span class="small">${role}</span></button>`,
        )
        .join('')}</div>`,
    )
  );
}
function house() {
  return (
    head('🏡 My House', 'Make this room your own with Noni.') +
    panel(speech('Noni', 'Pick decorations and make your very own cozy room.')) +
    panel(
      `<div class="scene room"><span class="scene-name">Rori’s room</span>${img('Rori', 'scene-avatar')}${state.room.map((id, i) => (catalog[id] ? sceneProp(catalog[id][0], catalog[id][1], 'roomtap:' + id, `left:${[5, 73, 5, 73, 24, 57, 25, 57][i % 8]}%;top:${[12, 12, 57, 57, 5, 5, 68, 68][i % 8]}%`) : '')).join('')}${starProp('house', 'left:43%;top:6%')}</div><div class="section"><h2>Decorations</h2><span class="small">Tap an item to add or remove it</span></div><div class="choicegrid">${Object.entries(
        catalog,
      )
        .filter(([k, v]) => v[3] === 'room')
        .map(
          ([k, [e, n, c]]) =>
            `<button class="choice ${state.room.includes(k) ? 'chosen' : ''}" data-act="decor:${k}"><span class="big">${e}</span>${n}<span class="small">${state.room.includes(k) ? 'In room' : owned(k) ? 'Add' : c + ' coins'}</span></button>`,
        )
        .join('')}</div>`,
    )
  );
}
function pets() {
  let p = state.pets[pet];
  return (
    head('🐾 Pet Resort', 'Lily and Thor are ready to play!') +
    panel(
      `<div class="row">${['Lily', 'Thor'].map((n) => btn(n === pet ? '💜 ' + n : n, 'petpick:' + n, n === pet ? '' : 'secondary')).join('')}</div><div class="scene pet-scene" style="margin-top:12px"><span class="scene-name">${pet}’s garden</span>${img(pet, 'scene-avatar')}${sceneProp('🥣', 'Feed', 'care:food', 'left:5%;top:30%')}${sceneProp('🎾', 'Play', 'care:fun', 'right:5%;top:30%')}${sceneProp('🫧', 'Wash', 'care:clean', 'right:5%;bottom:5%')}${starProp('pets', 'left:8%;bottom:5%')}</div><div class="cols" style="margin-top:12px"><div><strong>${pet} · ${people[pet][0]}</strong>${['food', 'fun', 'clean'].map((k, i) => `<div class="small">${['🍽️ Full tummy', '🎾 Happiness', '🫧 Clean coat'][i]} · ${p[k]}%</div><div class="meter"><i style="width:${p[k]}%"></i></div>`).join('')}</div><div>${speech(pet, p.food === 100 && p.fun === 100 && p.clean === 100 ? 'Thank you, Rori! I feel amazing!' : people[pet][1])}<p class="small" style="margin-top:10px">Take care of your dogs to earn coins. They never get sick or sad when you’re away.</p></div></div>`,
    )
  );
}
const poses = [
  ['🤸', 'Cartwheel'],
  ['🌀', 'Twirl'],
  ['⭐', 'Star jump'],
  ['🧘', 'Balance'],
];
function gym() {
  return (
    head('🤸 Gymnastics', 'Memorize a routine and perform it on the virtual stage.') +
    panel(speech('Rori', 'Ready for a gold medal routine? Watch the moves, then repeat them!')) +
    panel(
      `<div class="stage scene"><span class="scene-name">Sparkle gymnastics arena</span>${img('Rori', 'scene-avatar')}<div style="position:absolute;bottom:8%;color:white;font-weight:900">✨ Practice makes progress ✨</div></div><div id="gymgame"><div class="section"><h2>Choose your challenge</h2></div><div class="choicegrid">${[3, 4, 5].map((n, i) => `<button class="choice" data-act="gymstart:${n}"><span class="big">${['🌟', '🏅', '🏆'][i]}</span>${['Beginner', 'Silver', 'Gold'][i]}<span class="small">${n} moves</span></button>`).join('')}</div></div>`,
    )
  );
}
function gymStart(n) {
  clearGame();
  game = {
    type: 'gym',
    seq: Array.from({ length: n }, () => Math.floor(Math.random() * 4)),
    at: 0,
    ready: false,
  };
  let g = game;
  let el = $('#gymgame');
  el.innerHTML = `<h2>Watch carefully!</h2><div class="sequence">${g.seq.map((_, i) => `<div class="seq" id="seq${i}">?</div>`).join('')}</div><div id="gymhint" class="notice">Get ready...</div><div class="choicegrid">${poses.map(([e, t], i) => `<button class="choice" data-act="gymtap:${i}" disabled><span class="big">${e}</span>${t}</button>`).join('')}</div>`;
  g.seq.forEach((v, i) =>
    later(
      () => {
        if (game !== g) return;
        let s = $('#seq' + i);
        s.textContent = poses[v][0];
        s.classList.add('lit');
        later(() => {
          if (game === g) {
            s.textContent = '?';
            s.classList.remove('lit');
          }
        }, 650);
      },
      500 + i * 900,
    ),
  );
  later(
    () => {
      if (game !== g) return;
      g.ready = true;
      $('#gymhint').textContent = 'Your turn! Tap the moves in order.';
      el.querySelectorAll('button').forEach((b) => (b.disabled = false));
    },
    500 + g.seq.length * 900,
  );
}
function gymTap(n) {
  let g = game;
  if (!g || g.type !== 'gym' || !g.ready) return;
  if (g.seq[g.at] !== n) {
    g.ready = false;
    $('#gymhint').innerHTML =
      'Good try! You can practice again. ' + btn('Try again', 'gymstart:' + g.seq.length, 'secondary');
    $('#gymgame')
      .querySelectorAll('[data-act^="gymtap"]')
      .forEach((b) => (b.disabled = true));
    return;
  }
  $('#seq' + g.at).textContent = poses[n][0];
  $('#seq' + g.at).classList.add('lit');
  g.at++;
  if (g.at === g.seq.length) {
    g.ready = false;
    reward(20 + g.seq.length * 5, 35, 'gym');
    confetti();
    $('#gymhint').innerHTML = '🏅 Wonderful routine! ' + btn('New routine', 'go:gym', 'secondary');
    $('#gymgame')
      .querySelectorAll('[data-act^="gymtap"]')
      .forEach((b) => (b.disabled = true));
  } else $('#gymhint').textContent = `Great! Move ${g.at + 1} of ${g.seq.length}`;
}
const flavors = {
  base: [
    ['🍫', 'Chocolate'],
    ['🍓', 'Strawberry'],
    ['🍰', 'Vanilla'],
  ],
  icing: [
    ['💗', 'Pink'],
    ['💜', 'Purple'],
    ['💛', 'Yellow'],
  ],
  top: [
    ['⭐', 'Stars'],
    ['🍒', 'Cherry'],
    ['🌈', 'Rainbow'],
  ],
};
let order = null;
function newOrder() {
  order = Object.fromEntries(
    Object.entries(flavors).map(([k, a]) => [k, a[Math.floor(Math.random() * a.length)][1]]),
  );
  bake = { base: '', icing: '', top: '' };
}
function bakery() {
  if (!order) newOrder();
  return (
    head('🧁 My Bakery', 'Decorate cupcakes for your favorite people.') +
    panel(speech('Shaelyn', 'Look at the order, then choose the matching cake, frosting and topping!')) +
    panel(
      `<div class="minihead"><h2>Customer’s order</h2><span class="pill coin">🪙 35</span></div><div class="order-preview">${Object.entries(
        order,
      )
        .map(
          ([k, n]) =>
            `<div style="text-align:center">${flavors[k].find((a) => a[1] === n)[0]}<div class="small">${n}</div></div>`,
        )
        .join(
          '',
        )}</div><div class="scene bake-scene" style="min-height:150px;align-items:center"><div style="font-size:3.8rem">🧁 ${bake.icing ? flavors.icing.find((a) => a[1] === bake.icing)[0] : ''} ${bake.top ? flavors.top.find((a) => a[1] === bake.top)[0] : ''}</div>${starProp('bakery', 'right:4%;top:8%')}</div>${Object.entries(
        flavors,
      )
        .map(
          ([k, a]) =>
            `<div class="section"><h3>${{ base: 'Cake flavor', icing: 'Frosting', top: 'Topping' }[k]}</h3></div><div class="choicegrid">${a.map(([e, n]) => `<button class="choice ${bake[k] === n ? 'chosen' : ''}" data-act="bake:${k}:${n}"><span class="big">${e}</span>${n}</button>`).join('')}</div>`,
        )
        .join(
          '',
        )}${btn('Serve cupcake!', 'serve', 'full', Object.values(bake).every(Boolean) ? '' : 'disabled')}<div id="bakefeedback"></div>`,
    )
  );
}
function fashion() {
  let chosen = state[filter];
  return (
    head('👗 Fashion Studio', 'Create a new look for Rori.') +
    panel(speech('Shaelyn', 'Mix outfits, accessories and shoes. Your favorite look is saved!')) +
    panel(
      `<div class="wardrobe-preview"><div class="doll">${img('Rori')}<span class="outfit">${catalog[state.outfit]?.[0] || '👚'}</span><span class="accessory">${catalog[state.accessory]?.[0] || ''}</span><span class="shoes">${catalog[state.shoes]?.[0] || '👟'}</span></div><span class="portrait-tag" style="position:absolute;bottom:10px;left:10px">${safeText(catalog[state.outfit]?.[1] || 'Adventure outfit')}</span></div><div class="row" style="margin-top:14px">${['outfit', 'accessory', 'shoes'].map((k) => btn({ outfit: 'Outfits', accessory: 'Accessories', shoes: 'Shoes' }[k], 'filter:' + k, filter === k ? '' : 'secondary')).join('')}</div><div class="choicegrid">${Object.entries(
        catalog,
      )
        .filter(([k, v]) => v[3] === filter)
        .map(
          ([k, [e, n, c]]) =>
            `<button class="choice ${chosen === k ? 'chosen' : ''}" data-act="wear:${k}"><span class="big">${e || '✨'}</span>${n}<span class="small">${chosen === k ? 'Wearing' : owned(k) ? 'Wear' : c + ' coins'}</span></button>`,
        )
        .join('')}</div>`,
    )
  );
}
function quests() {
  let complete = state.stars.length >= 3,
    claimed = state.dailyClaim === day();
  return (
    head('Secret Missions', 'Daily contracts, hidden stars and missions from Mom.') +
    panel(
      `<div class="minihead"><div><h2>Daily contract</h2><p>${circuitChallenges[circuitDaily()].name}</p></div>${go('Open challenge board', 'circuit')}</div>`,
    ) +
    panel(
      `<div class="minihead"><h2>Thor’s hidden stars</h2><span class="score">${state.stars.length}/3</span></div><div class="progress"><i style="width:${(state.stars.length / 3) * 100}%"></i></div><div class="choicegrid">${[
        ['house', '🏡', 'My House'],
        ['pets', '🐾', 'Dog Salon'],
        ['bakery', '🧁', 'Bakery'],
      ]
        .map(
          ([id, e, n]) =>
            `<button class="choice" data-act="go:${id}"><span class="big">${state.stars.includes(id) ? '⭐' : e}</span>${n}<span class="small">${state.stars.includes(id) ? 'Found!' : 'Look inside'}</span></button>`,
        )
        .join(
          '',
        )}</div>${btn(claimed ? 'Reward collected!' : complete ? 'Claim 100 coins!' : 'Find all 3 stars', 'claimstar', 'gold full', complete && !claimed ? '' : 'disabled')}`,
    ) +
    panel(
      `<h2>💌 Missions from Mom</h2>${state.custom.length ? state.custom.map((m) => `<div class="item" style="margin-top:8px"><div class="info"><strong>${safeText(m.title)}</strong><p>${safeText(m.detail)}</p><p>🪙 ${m.reward} · ${m.status === 'approved' ? 'Reward collected' : m.status === 'done' ? 'Waiting for Mom' : 'Ready to play'}</p></div>${m.status === 'pending' ? btn('I did it!', 'done:' + encodeURIComponent(m.id), 'secondary') : ''}</div>`).join('') : '<p class="small">Mom can leave a real-world treasure hunt or kindness challenge in the parent portal.</p>'}`,
    )
  );
}
function island() {
  return (
    head('🏝️ Rori’s Island', 'Build your own town with Dad.') +
    panel(speech('Dad', 'Choose something to build, then tap an empty piece of land.')) +
    panel(
      `<div class="island-grid">${state.island.map((id, i) => `<button class="plot ${id ? 'built' : ''}" data-act="plot:${i}"><span>${buildings[id]?.[0] || '🌱'}</span>${buildings[id]?.[1] || 'Build here'}</button>`).join('')}</div><h2>Build something</h2><div class="choicegrid">${Object.entries(
        buildings,
      )
        .map(
          ([k, [e, n, c]]) =>
            `<button class="choice ${islandChoice === k ? 'chosen' : ''}" data-act="buildpick:${k}"><span class="big">${e}</span>${n}<span class="small">${c} coins</span></button>`,
        )
        .join(
          '',
        )}</div><p class="small">Tap an existing building to swap it or remove it. Removed buildings return half their cost.</p>`,
    )
  );
}
function arcade() {
  return (
    head('🎮 Arcade', 'Play with Jackson and earn coins for your world.') +
    panel(speech('Jackson', 'Beat your own score! Pick a game to get started.')) +
    panel(
      `<div class="tiles">${[
        ['memory', '🧠', 'Memory Match', 'Find the matching pairs'],
        ['bubble', '🫧', 'Bubble Pop', 'Pop colorful bubbles'],
        ['rhythm', '🎵', 'Rhythm Stars', 'Hit falling notes on four lanes'],
      ]
        .map(
          ([id, e, n, d]) =>
            `<button class="tile" data-tone="purple" data-act="arc:${id}"><span class="emoji">${e}</span><strong>${n}</strong><span class="small">${d}</span></button>`,
        )
        .join(
          '',
        )}</div><div id="arcgame" style="margin-top:14px"><p class="small">Select a game above. No time pressure in Memory Match.</p></div>`,
    )
  );
}
const clubTasks = [
  [
    '🌈',
    'Rainbow scavenger hunt',
    'Which color belongs in a rainbow?',
    ['Purple', 'Black', 'Gray'],
    'Purple',
  ],
  ['🎨', 'Art studio', 'What do blue and yellow paint make?', ['Green', 'Orange', 'Pink'], 'Green'],
  [
    '🐾',
    'Pet kindness',
    'What should you do if a dog needs water?',
    ['Fill its bowl', 'Hide its bowl', 'Take its toy'],
    'Fill its bowl',
  ],
  [
    '🦋',
    'Butterfly garden',
    'What do butterflies drink from flowers?',
    ['Nectar', 'Milk', 'Juice'],
    'Nectar',
  ],
  [
    '🎁',
    'Friendship surprise',
    'How can you help a friend who is sad?',
    ['Listen and be kind', 'Ignore them', 'Laugh at them'],
    'Listen and be kind',
  ],
  ['⭐', 'Star treasure', 'You find 2 stars and Ivy finds 3. How many?', ['4', '5', '6'], '5'],
];
let clubTask = 0,
  clubDone = false;
function club() {
  let t = clubTasks[clubTask % clubTasks.length];
  return (
    head('💞 Best Friends Club', 'Pick an adventure buddy and complete a challenge.') +
    panel(
      `<div class="person-grid">${['Ryah', 'Ivy', 'Aisy'].map((p) => `<button class="person" data-act="buddy:${p}" style="border:3px solid ${state.buddy === p ? '#b35bd2' : '#ebd8f5'}">${img(p)}<strong>${p}</strong><span class="small">${state.buddy === p ? 'Your buddy' : 'Choose buddy'}</span></button>`).join('')}</div>`,
    ) +
    panel(speech(state.buddy === 'Ivy' ? 'Ivy' : 'Ryah', 'Let’s do a mini adventure together!')) +
    panel(
      `<div class="scene garden" style="min-height:145px;align-items:center"><span style="font-size:4rem">${t[0]}</span></div><h2 style="margin-top:14px">${t[1]}</h2><p>${t[2]}</p><div class="choicegrid">${t[3].map((a, i) => `<button class="choice" data-act="clubanswer:${i}" ${clubDone ? 'disabled' : ''}>${a}</button>`).join('')}</div><div id="clubfeedback">${clubDone ? '<div class="notice success">Great job, friends!</div>' : ''}</div>${btn('Another adventure', 'clubnext', 'secondary full')}`,
    )
  );
}
const puzzle = [
  ['🌙', 'What lights the sky at night?', ['Moon', 'Chair', 'Cupcake'], 0],
  ['🦋', 'What grows from a caterpillar?', ['Puppy', 'Butterfly', 'Tree'], 1],
  ['🔑', 'What opens a locked door?', ['Spoon', 'Cloud', 'Key'], 2],
  ['🌈', 'What appears when sun and rain meet?', ['Rainbow', 'Snowman', 'Boat'], 0],
];
let puzzleAt = 0,
  puzzleDone = false;
function mystery() {
  let locked = false;
  let q = puzzle[puzzleAt % puzzle.length];
  return (
    head('🔮 Mystery World', 'Discover what’s beyond the magical portal.') +
    panel(
      `<div class="scene stage" style="min-height:210px;align-items:center"><span style="font-size:7rem;filter:drop-shadow(0 0 16px #ffbfed)">🔮</span></div>${locked ? `<div class="notice">Unlock this world at level 2 or by finding Thor’s three stars.</div>${go('Find stars', 'quests')}` : puzzleDone ? `<div class="notice success">✨ You opened the magical portal!</div>${btn('Explore again', 'puzzlereset')}` : `<div class="section"><h2>Portal puzzle ${puzzleAt + 1}/4</h2></div><p>${q[0]} ${q[1]}</p><div class="choicegrid">${q[2].map((a, i) => `<button class="choice" data-act="puzzle:${i}">${a}</button>`).join('')}</div>`}`,
    )
  );
}
function inventory() {
  return (
    head('🎒 Inventory', 'All your collected treasures.') +
    panel(
      `<h2>Wardrobe & room items</h2><div class="choicegrid">${Object.entries(catalog)
        .filter(([k, v]) => owned(k) && k !== 'none')
        .map(
          ([k, [e, n, c, kind]]) =>
            `<button class="choice" data-act="go:${kind === 'room' ? 'house' : 'fashion'}"><span class="big">${e}</span>${n}</button>`,
        )
        .join(
          '',
        )}</div><h2>Special treasures</h2><p>💎 ${state.gems} gems · ⭐ ${state.stars.length} stars today · 🏆 ${state.awards.length} trophies</p>`,
    )
  );
}
function awards() {
  return (
    head('Awards & Records', 'Review personal bests, Circuit progress, and earned awards.') +
    panel(
      `<div class="minihead"><div><h2>${circuitRank()}</h2><p>${circuitTotal()} of ${circuitKeys.length} challenges cleared</p></div>${go('Open challenge board', 'circuit')}</div>`,
    ) +
    panel(
      `<div class="minihead"><h2>Level ${level()}</h2><span class="small">${state.xp % 100}/100 XP</span></div><div class="progress"><i style="width:${state.xp % 100}%"></i></div><div class="choicegrid">${trophies.map(([id, e, n, d]) => `<div class="choice ${state.awards.includes(id) ? 'chosen' : ''}"><span class="big" style="${state.awards.includes(id) ? '' : 'filter:grayscale(1);opacity:.55'}">${e}</span>${n}<span class="small">${state.awards.includes(id) ? 'Earned!' : d}</span></div>`).join('')}</div><h2>Arcade records</h2><p>🧠 Memory:  ${count('memoryMoves_8') || '—'} moves (8 pairs) · 🫧 Bubbles: ${count('bubbleBest')} · 🎵 Pulse: ${rhythmRecord('pulse').toLocaleString()} · Syncopation: ${rhythmRecord('syncopation').toLocaleString()}</p>`,
    )
  );
}
function messages() {
  return [
    {
      id: 'hello',
      from: 'Mom',
      text: 'Welcome to your very own world, Rori! I made this for you. Love you so much!',
    },
    {
      id: 'thor',
      from: 'Thor',
      text: 'Woof! Find my three golden stars in the house, pet resort and bakery.',
    },
    { id: 'ryah', from: 'Ryah', text: 'Come visit the Best Friends Club with me and Ivy!' },
    ...state.notes.map((n) => ({ ...n, from: 'Mom' })),
  ];
}
function messageView() {
  let list = messages();
  return (
    head('Messages', 'Notes from the crew and family.') +
    panel(
      list
        .map(
          (m) =>
            `<div class="item" style="margin:9px 0;align-items:flex-start">${img(m.from, 'avatar')}<div class="info"><strong>${m.from} ${state.read.includes(m.id) ? '' : ' · New!'}</strong><p style="font-size:.95rem;color:var(--ink)">${safeText(m.text)}</p>${state.read.includes(m.id) ? '' : btn('Mark as read', 'read:' + encodeURIComponent(m.id), 'secondary')}</div></div>`,
        )
        .join(''),
    )
  );
}
function surprises() {
  let done = state.lastGift === day();
  return (
    head('Surprises', 'Collect today’s supply drop.') +
    panel(
      `<div class="supply-card"><div><h2>${done ? 'Supply drop collected' : 'Daily supply drop'}</h2><p class="small">${done ? 'A new drop is available tomorrow.' : 'Claim 45 coins and 20 XP.'}</p></div>${btn(done ? 'Collected' : 'Collect reward', 'gift', 'gold full', done ? 'disabled' : '')}</div>`,
    ) +
    panel(
      `<h2>More adventures</h2><div class="row">${go('🔎 Missions', 'quests')}${go('💞 Best Friends Club', 'club')}${go('🔮 Mystery World', 'mystery')}</div>`,
    )
  );
}
function parent() {
  if (!parentOpen) return settings();
  return (
    head('🔐 Parent portal', 'Create surprises and approve real-world missions.') +
    panel(
      `<h2>New secret mission</h2><form id="missionform"><div class="field"><label for="mt">Mission title</label><input id="mt" maxlength="80" required placeholder="Find the hidden Christmas clue"></div><div class="field"><label for="md">Instructions</label><textarea id="md" maxlength="400" required placeholder="Look somewhere that keeps your feet warm..."></textarea></div><div class="field"><label for="mr">Coin reward</label><input id="mr" type="number" min="1" max="500" value="50" required></div><button class="btn full" type="submit">Send mission to Rori</button></form>`,
    ) +
    panel(
      `<h2>Manage missions</h2>${state.custom.length ? state.custom.map((m) => `<div class="item"><div class="info"><strong>${safeText(m.title)}</strong><p>${safeText(m.status)} · ${m.reward} coins</p></div>${m.status === 'done' ? btn('Approve', 'approve:' + encodeURIComponent(m.id), 'gold') : ''}${btn('Remove', 'remove:' + encodeURIComponent(m.id), 'danger')}</div>`).join('') : '<p class="small">No custom missions yet.</p>'}`,
    ) +
    panel(
      `<h2>Send a message</h2><form id="noteform"><div class="field"><label for="nt">Message from Mom</label><textarea id="nt" maxlength="400" required placeholder="I love you! Have fun exploring!"></textarea></div><button class="btn full" type="submit">Send message</button></form>`,
    ) +
    panel(
      `<h2>Progress & controls</h2><p>Level ${level()} · ${state.coins} coins · ${state.awards.length} awards</p><div class="row" style="margin-top:12px">${btn('Give 50 coins', 'parentcoins', 'secondary')}${btn('Change PIN', 'changepin', 'secondary')}${btn('Export backup', 'export', 'secondary')}${btn('Reset progress', 'reset', 'danger')}${btn('Lock portal', 'parentlock')}</div>`,
    )
  );
}
let modalTrigger;
function openModal(title, body, initialFocus = 'input') {
  if (modal.hidden) modalTrigger = document.activeElement;
  modal.hidden = false;
  modal.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${safeText(title)}"><div class="row spread"><h2>${title}</h2><button class="iconbutton" data-act="closemodal" aria-label="Close">×</button></div>${body}</div>`;
  const target = modal.querySelector(initialFocus) || modal.querySelector('[data-act="closemodal"]');
  target?.focus({ preventScroll: true });
}

function closeModal() {
  modal.hidden = true;
  if (modalTrigger?.isConnected) modalTrigger.focus({ preventScroll: true });
  modalTrigger = null;
}
function pinModal(change = false) {
  openModal(
    change ? 'Change parent PIN' : state.pin ? 'Enter parent PIN' : 'Create a parent PIN',
    `<p class="small">${state.pin && !change ? 'Enter the PIN you chose.' : 'Choose 4–8 digits. Keep it somewhere safe.'}</p><form id="pinform" data-change="${change}"><div class="field"><label for="pininput">PIN</label><input id="pininput" type="password" inputmode="numeric" pattern="[0-9]{4,8}" minlength="4" maxlength="8" required autocomplete="off"></div><div id="pinerror" class="small" role="status"></div><button class="btn full" type="submit">${state.pin && !change ? 'Unlock' : 'Save PIN'}</button></form>`,
  );
}
function exportBackup() {
  let b = new Blob([JSON.stringify({ app: 'RoriVerse', state }, null, 2)], { type: 'application/json' }),
    url = URL.createObjectURL(b),
    a = document.createElement('a');
  a.href = url;
  a.download = 'RoriVerse-backup-' + day() + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Backup created');
}
function uid() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}
function rerender() {
  render();
}
function handle(a, el) {
  let [cmd, x, y] = a.split(':');
  if (cmd === 'go') {
    navigate(x);
    return;
  }
  if (cmd === 'closemodal') {
    closeModal();
    return;
  }
  if (cmd === 'person') {
    openModal(
      x,
      `<div style="max-width:230px;margin:10px auto">${img(x)}</div><p><strong>${people[x][0]}</strong></p><p>${people[x][1]}</p>${['Lily', 'Thor'].includes(x) ? btn('Visit pet resort', 'go:pets', 'full') : ['Ryah', 'Ivy', 'Aisy'].includes(x) ? btn('Visit clubhouse', 'go:club', 'full') : ''}`,
    );
    return;
  }
  if (cmd === 'star' && ['house', 'pets', 'bakery'].includes(x)) {
    syncDay();
    if (!state.stars.includes(x)) {
      state.stars.push(x);
      save();
      toast('⭐ You found a golden star!');
      confetti();
      rerender();
    }
    return;
  }
  if (cmd === 'claimstar' && state.stars.length === 3 && state.dailyClaim !== day()) {
    state.dailyClaim = day();
    reward(100, 70, 'star');
    confetti();
    rerender();
    return;
  }
  if (cmd === 'roomtap') {
    toast(catalog[x]?.[1] || 'Your decoration');
    return;
  }
  if (cmd === 'decor' && catalog[x]?.[3] === 'room') {
    if (state.room.includes(x)) {
      state.room = state.room.filter((k) => k !== x);
    } else {
      if (!owned(x)) {
        if (!spend(catalog[x][2])) return;
        state.inventory.push(x);
      }
      state.room.push(x);
    }
    save();
    rerender();
    return;
  }
  if (cmd === 'petpick' && state.pets[x]) {
    pet = x;
    rerender();
    return;
  }
  if (cmd === 'care' && ['food', 'fun', 'clean'].includes(x)) {
    let p = state.pets[pet];
    if (p[x] >= 100) {
      toast(pet + ' is already happy with that!');
      return;
    }
    p[x] = Math.min(100, p[x] + 20);
    for (let k of Object.keys(p)) if (k !== x) p[k] = Math.max(40, p[k] - 4);
    reward(8, 8, 'pet');
    rerender();
    return;
  }
  if (cmd === 'gymstart') {
    gymStart(Math.max(3, Math.min(5, Number(x))));
    return;
  }
  if (cmd === 'gymtap') {
    gymTap(Number(x));
    return;
  }
  if (cmd === 'bake' && flavors[x]?.some((a) => a[1] === y)) {
    bake[x] = y;
    rerender();
    return;
  }
  if (cmd === 'serve') {
    if (!order || !Object.values(bake).every(Boolean)) return;
    if (Object.keys(order).every((k) => order[k] === bake[k])) {
      reward(35, 25, 'bakery');
      confetti();
      newOrder();
      rerender();
      $('#bakefeedback').innerHTML = '<div class="notice success">Delicious! A new customer is ready.</div>';
    } else {
      $('#bakefeedback').innerHTML =
        '<div class="notice">Almost! Compare your choices to the order above.</div>';
    }
    return;
  }
  if (cmd === 'filter' && ['outfit', 'accessory', 'shoes'].includes(x)) {
    filter = x;
    rerender();
    return;
  }
  if (cmd === 'wear' && catalog[x] && ['outfit', 'accessory', 'shoes'].includes(catalog[x][3])) {
    if (!owned(x)) {
      if (!spend(catalog[x][2])) return;
      state.inventory.push(x);
      state.counts.style = count('style') + 1;
      checkAwards();
    }
    state[catalog[x][3]] = x;
    save();
    rerender();
    return;
  }
  if (cmd === 'done') {
    let m = state.custom.find((m) => m.id === decodeURIComponent(x));
    if (m && m.status === 'pending') {
      m.status = 'done';
      save();
      rerender();
      toast('Mom will check your mission!');
    }
    return;
  }
  if (cmd === 'buildpick' && buildings[x]) {
    islandChoice = x;
    rerender();
    return;
  }
  if (cmd === 'plot') {
    let i = Number(x);
    if (!Number.isInteger(i) || i < 0 || i > 8) return;
    let old = state.island[i];
    if (old) {
      openModal(
        'Change this plot?',
        `<p>Remove ${safeText(buildings[old]?.[1] || 'building')} for ${Math.floor((buildings[old]?.[2] || 0) / 2)} coins, or replace it with ${buildings[islandChoice][1]}.</p><div class="row">${btn('Remove', 'demolish:' + i, 'danger')}${btn('Replace', 'replace:' + i)}</div>`,
      );
      return;
    }
    if (spend(buildings[islandChoice][2])) {
      state.island[i] = islandChoice;
      state.xp += 10;
      checkAwards();
      save();
      rerender();
    }
    return;
  }
  if (cmd === 'demolish' || cmd === 'replace') {
    let i = Number(x);
    if (i < 0 || i > 8 || !state.island[i]) return;
    let refund = Math.floor((buildings[state.island[i]]?.[2] || 0) / 2);
    if (cmd === 'replace' && state.coins + refund < buildings[islandChoice][2]) {
      toast('Not enough coins yet!');
      return;
    }
    state.coins += refund;
    state.island[i] = '';
    if (cmd === 'replace') {
      state.coins -= buildings[islandChoice][2];
      state.island[i] = islandChoice;
    }
    modal.hidden = true;
    checkAwards();
    save();
    rerender();
    return;
  }
  if (cmd === 'arc') {
    if (x === 'memory') memoryStart();
    if (x === 'bubble') bubbleStart();
    if (x === 'rhythm') rhythmStart();
    return;
  }
  if (cmd === 'flip') {
    flip(Number(x));
    return;
  }
  if (cmd === 'pop' && game?.type === 'bubble') {
    game.pop(x, el);
    return;
  }
  if (cmd === 'buddy' && ['Ryah', 'Ivy', 'Aisy'].includes(x)) {
    state.buddy = x;
    save();
    rerender();
    return;
  }
  if (cmd === 'clubanswer' && !clubDone) {
    let t = clubTasks[clubTask % clubTasks.length];
    if (t[3][Number(x)] === t[4]) {
      clubDone = true;
      reward(25, 20, 'club');
      confetti();
      rerender();
    } else $('#clubfeedback').innerHTML = '<div class="notice">Good try! Pick another answer.</div>';
    return;
  }
  if (cmd === 'clubnext') {
    clubTask = (clubTask + 1) % clubTasks.length;
    clubDone = false;
    rerender();
    return;
  }
  if (cmd === 'puzzle' && !puzzleDone) {
    if (Number(x) === puzzle[puzzleAt][3]) {
      puzzleAt++;
      if (puzzleAt === puzzle.length) {
        puzzleDone = true;
        reward(80, 45, 'mystery');
        confetti();
      }
      rerender();
    } else toast('Try another answer!');
    return;
  }
  if (cmd === 'puzzlereset') {
    puzzleAt = 0;
    puzzleDone = false;
    rerender();
    return;
  }
  if (cmd === 'read') {
    let id = decodeURIComponent(x);
    if (messages().some((m) => m.id === id) && !state.read.includes(id)) {
      state.read.push(id);
      save();
      rerender();
    }
    return;
  }
  if (cmd === 'gift' && state.lastGift !== day()) {
    state.lastGift = day();
    reward(45, 20, 'gift');
    confetti();
    rerender();
    return;
  }
  if (cmd === 'parentopen') {
    pinModal();
    return;
  }
  if (cmd === 'parentlock') {
    parentOpen = false;
    navigate('settings');
    return;
  }
  if (cmd === 'changepin' && parentOpen) {
    pinModal(true);
    return;
  }
  if (cmd === 'parentcoins' && parentOpen) {
    reward(50, 0);
    rerender();
    return;
  }
  if (cmd === 'approve' && parentOpen) {
    let m = state.custom.find((m) => m.id === decodeURIComponent(x));
    if (m?.status === 'done') {
      m.status = 'approved';
      reward(m.reward, 30, 'kind');
      rerender();
    }
    return;
  }
  if (cmd === 'remove' && parentOpen) {
    state.custom = state.custom.filter((m) => m.id !== decodeURIComponent(x));
    save();
    rerender();
    return;
  }
  if (cmd === 'export') {
    exportBackup();
    return;
  }
  if (cmd === 'import') {
    let f = $('#importfile');
    if (f) f.click();
    return;
  }
  if (cmd === 'reset' && parentOpen) {
    openModal(
      'Reset all progress?',
      `<p>This deletes coins, outfits, missions and decorations. Export a backup first if you want to keep them.</p><div class="row">${btn('Cancel', 'closemodal', 'secondary')}${btn('Reset everything', 'confirmreset', 'danger')}</div>`,
    );
    return;
  }
  if (cmd === 'confirmreset' && parentOpen) {
    let pin = state.pin;
    state = fresh();
    state.pin = pin;
    syncDay();
    save();
    navigate('world');
    toast('A fresh adventure!');
    return;
  }
}
const activityActions = new Map();

function registerActivityActions(prefix, listener) {
  if (activityActions.has(prefix)) throw new Error('Duplicate activity action prefix ' + prefix);
  activityActions.set(prefix, listener);
}

function dispatchAction(action, button) {
  const prefix = action.match(/^[a-z][0-9]+/)?.[0];
  const listener = activityActions.get(prefix);
  if (listener) listener(action, button);
  else handle(action, button);
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-act]');
  if (button && !button.disabled) {
    event.preventDefault();
    dispatchAction(button.dataset.act, button);
  } else if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (modal.hidden) return;
  if (event.key === 'Escape') {
    closeModal();
    return;
  }
  if (event.key !== 'Tab') return;
  const controls = [
    ...modal.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])',
    ),
  ];
  const first = controls[0];
  const last = controls.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  let f = e.target;
  if (f.id === 'pinform') {
    let pin = $('#pininput').value,
      change = f.dataset.change === 'true';
    if (!/^\d{4,8}$/.test(pin)) return;
    if (state.pin && !change && pin !== state.pin) {
      $('#pinerror').textContent = 'That PIN does not match.';
      return;
    }
    if (change && !parentOpen) return;
    if (!state.pin || change) {
      state.pin = pin;
      save();
    }
    parentOpen = true;
    modal.hidden = true;
    page = 'parent';
    rerender();
    window.scrollTo(0, 0);
    return;
  }
  if (!parentOpen) return;
  if (f.id === 'missionform') {
    let title = $('#mt').value.trim(),
      detail = $('#md').value.trim();
    if (!title || !detail) return;
    state.custom.push({ id: uid(), title, detail, reward: num($('#mr').value, 50, 500), status: 'pending' });
    save();
    rerender();
    toast('Mission sent!');
  }
  if (f.id === 'noteform') {
    let t = $('#nt').value.trim();
    if (!t) return;
    state.notes.push({ id: uid(), text: t });
    save();
    rerender();
    toast('Message sent!');
  }
});
document.addEventListener('change', async (e) => {
  if (e.target.id !== 'importfile' || !e.target.files[0]) return;
  try {
    let data = JSON.parse(await e.target.files[0].text());
    if (data.app !== 'RoriVerse' || !data.state || data.state.version !== 1) throw Error('Not a backup');
    openModal(
      'Restore this backup?',
      `<p>Replace the current progress with the saved backup?</p><div class="row">${btn('Cancel', 'closemodal', 'secondary')}<button class="btn" id="restorebtn">Restore</button></div>`,
    );
    $('#restorebtn').addEventListener(
      'click',
      () => {
        state = normalize(data.state);
        syncDay();
        save();
        navigate('world');
        toast('Progress restored!');
      },
      { once: true },
    );
  } catch (err) {
    toast('That file is not a valid RoriVerse backup.');
  }
  e.target.value = '';
});

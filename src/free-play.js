// No purchase gates; all old currency and progress are preserved.
for (const value of Object.values(catalog)) value[2] = 0;
for (const value of Object.values(buildings)) value[2] = 0;
const prevHandle4 = handle,
  prevFashion4 = fashion,
  prevBakery4 = bakery;
let focus4 = false,
  category4 = 'room',
  selected4 = '',
  gesture4 = null,
  clickBlock4 = 0,
  history4 = [],
  stateRef4 = state,
  seq4 = 0,
  islandErase4 = false,
  islandHistory4 = [];
const roomTitle4 = playhouseRooms;
const cat4 = {
  room: ['🏠', 'This room', null],
  furniture: [
    '🛋️',
    'Furniture',
    [
      'bed',
      'sofa',
      'chair3',
      'beanbag3',
      'table3',
      'desk',
      'vanity',
      'rug',
      'lamp',
      'books',
      'shelf3',
      'plant',
      'flowers',
      'nightstand',
      'wardrobe',
      'coffeeTable',
      'armchair',
      'sinkVanity',
      'craftTable',
      'picnicBench',
    ],
  ],
  people: ['👧', 'People', null],
  kitchen: [
    '🍳',
    'Kitchen',
    [
      'fridge3',
      'stove3',
      'counter3',
      'table3',
      'chair3',
      'cake3',
      'juice3',
      'mixer',
      'teaSet',
      'fruitBowl',
      'breadBox',
    ],
  ],
  toys: [
    '🧸',
    'Toys',
    [
      'teddy',
      'ball3',
      'dogbed3',
      'swing3',
      'slide3',
      'piano',
      'tv',
      'aquarium',
      'tent',
      'giftbox',
      'balloons',
      'computer',
      'art',
      'rubberDuck',
      'trainSet',
      'rockingHorse',
      'buildingBlocks',
      'toyChest',
      'drumKit',
      'keyboard',
    ],
  ],
  decor: [
    '🌼',
    'Decor',
    [
      'moonLamp',
      'pillows',
      'bathMat',
      'towels',
      'mirror',
      'birdhouse',
      'planter',
      'stageMat',
      'art',
      'plant',
      'flowers',
    ],
  ],
  all: ['📦', 'All', null],
};
const food4 = ['cake3', 'juice3'],
  seats4 = [
    'bed',
    'sofa',
    'chair3',
    'beanbag3',
    'dogbed3',
    'swing3',
    'slide3',
    'armchair',
    'picnicBench',
    'tub',
    'rockingHorse',
    'playhouseTent',
  ];
const activityPieces4 = ['swing3', 'slide3', 'tub', 'rockingHorse'];
const napPieces4 = ['bed', 'dogbed3', 'playhouseTent'];
const interactivePieces4 = [
  'lamp',
  'tv',
  'fridge3',
  'giftbox',
  'moonLamp',
  'fireplace',
  'wardrobe',
  'toyChest',
];
const instruments4 = {
  piano: 523,
  keyboard: 659,
  drumKit: 160,
  guitarStand: 392,
  microphone: 587,
  recordPlayer: 440,
};
function ident4(r) {
  let s;
  do {
    s = 'p' + Date.now().toString(36) + '_' + (++seq4).toString(36);
  } while (r.items.some((o) => o.uid === s));
  return s;
}
function room4() {
  if (state !== stateRef4) {
    stateRef4 = state;
    history4 = [];
    islandHistory4 = [];
    selected4 = '';
  }
  let r = room3(),
    seen = new Set();
  for (let o of r.items) {
    if (!o.uid || seen.has(o.uid)) o.uid = ident4(r);
    seen.add(o.uid);
    if (typeof o.on !== 'boolean') o.on = false;
  }
  return r;
}
function persist4() {
  let st = studio3();
  if (st.rooms.bedroom) state.room = [...new Set(st.rooms.bedroom.items.map((o) => o.id))];
  save();
}
function snapshot4() {
  let st = studio3();
  history4.push({ room: st.room, rooms: clone3(st.rooms) });
  if (history4.length > 18) history4.shift();
}
function undoRoom4() {
  if (!history4.length) {
    toast('Nothing to undo yet.');
    return false;
  }
  let h = history4.pop(),
    st = studio3();
  st.room = h.room;
  st.rooms = h.rooms;
  selected4 = '';
  persist4();
  refreshRoom4();
  return true;
}
function lookup4(key, r = room4()) {
  if (key?.startsWith('p_')) return r.people[key.slice(2)] || null;
  if (key?.startsWith('f_')) return r.items.find((o) => o.uid === key.slice(2)) || null;
  return null;
}
function keyName4(key, r = room4()) {
  if (key?.startsWith('p_')) return playhouseName(key.slice(2));
  let o = lookup4(key, r);
  return catalog[o?.id]?.[1] || 'Item';
}
function clampPos4(key, x, y, r = room4()) {
  let o = lookup4(key, r),
    person = key.startsWith('p_'),
    w = person ? (['Lily', 'Thor'].includes(key.slice(2)) ? 14 : 16) : size3(o?.id);
  let edge = Math.max(6, w * 0.34);
  return { x: clamp3(x, edge, 100 - edge), y: clamp3(y, 18, 96) };
}
function place4(kind, id, x = 50, y = 80, record = true) {
  let r = room4();
  if (kind === 'f') {
    if (catalog[id]?.[3] !== 'room') return null;
    if (r.items.length >= 60) {
      toast('This room is full. Drag an item into storage to make space.');
      return null;
    }
    if (record) snapshot4();
    let o = { uid: ident4(r), id, x, y, on: false };
    r.items.push(o);
    if (!state.inventory.includes(id)) state.inventory.push(id);
    selected4 = 'f_' + o.uid;
    Object.assign(o, clampPos4(selected4, x, y, r));
  } else if (kind === 'p' && (people3.includes(id) || Object.hasOwn(studio3().dolls, id))) {
    if (record) snapshot4();
    r.people[id] = { ...(r.people[id] || {}), x: clamp3(x, 7, 93), y: clamp3(y, 18, 96), pose: '' };
    selected4 = 'p_' + id;
  } else return null;
  persist4();
  return selected4;
}
function remove4(key, record = true) {
  let r = room4();
  if (!lookup4(key, r)) return false;
  if (record) snapshot4();
  if (key.startsWith('p_')) delete r.people[key.slice(2)];
  else r.items = r.items.filter((o) => o.uid !== key.slice(2));
  if (selected4 === key) selected4 = '';
  persist4();
  return true;
}
function switchRoom4(k) {
  if (!roomTitle4[k]) return;
  studio3().room = k;
  selected4 = '';
  category4 = 'room';
  room4();
  persist4();
  refreshRoom4();
}
function transfer4(key, k) {
  let st = studio3(),
    from = room4(),
    o = lookup4(key, from),
    old = st.room;
  if (!o || !roomTitle4[k] || k === old) return false;
  snapshot4();
  let isP = key.startsWith('p_'),
    copy = clone3(o);
  st.room = k;
  let dest = room4();
  if (!isP && dest.items.length >= 60) {
    st.room = old;
    history4.pop();
    toast('That room is full.');
    return false;
  }
  if (isP) {
    let n = key.slice(2);
    delete from.people[n];
    dest.people[n] = { ...copy, x: 50, y: 84, pose: '' };
    selected4 = key;
  } else {
    from.items = from.items.filter((i) => i.uid !== copy.uid);
    if (dest.items.some((i) => i.uid === copy.uid)) copy.uid = ident4(dest);
    dest.items.push({ ...copy, x: 50, y: 76 });
    selected4 = 'f_' + copy.uid;
  }
  persist4();
  refreshRoom4();
  tip4(keyName4(selected4) + ' moved to the ' + roomTitle4[k][1].toLowerCase() + '!');
  return true;
}
function furniture4(o) {
  let a = furnitureSVG3(o.id);
  if (o.id === 'tv' && !o.on)
    a = a.replace(
      '</svg>',
      '<rect x="15" y="16" width="90" height="45" rx="6" fill="#625977"/><circle cx="60" cy="39" r="4" fill="#9b91b3"/></svg>',
    );
  if (o.id === 'fridge3' && o.on)
    a = a.replace(
      '</svg>',
      '<rect x="34" y="9" width="43" height="68" rx="5" fill="#e7f6ff" stroke="#89b3c9" stroke-width="2"/><path d="M37 31h37M37 54h37" stroke="#a3c9db" stroke-width="2"/><circle cx="47" cy="23" r="6" fill="#ec86af"/><rect x="59" y="16" width="8" height="12" rx="3" fill="#efd190"/><rect x="42" y="40" width="11" height="12" rx="3" fill="#f6c981"/><circle cx="66" cy="47" r="6" fill="#92cba9"/><rect x="44" y="60" width="24" height="10" rx="4" fill="#d8b3eb"/></svg>',
    );
  if (o.id === 'giftbox' && o.on)
    a = a.replace(
      '</svg>',
      '<path d="M20 30h80v13H20z" fill="#d49ac9"/><path d="M60 37l6-11 9 5-5 8z" fill="#fff0ad"/><circle cx="42" cy="36" r="6" fill="#c3def6"/></svg>',
    );
  return a;
}
function layer4(key, o) {
  let isP = key.startsWith('p_');
  return o.id === 'rug' ? 1 : Math.round(o.y) + (isP ? 3 : 0);
}
function objects4() {
  let r = room4();
  return (
    r.items
      .map((o) => {
        let k = 'f_' + o.uid;
        return `<button class="rv4-object ${selected4 === k ? 'selected4' : ''} ${['lamp', 'moonLamp', 'fireplace'].includes(o.id) && o.on ? 'glow4' : ''}" data-object4="${k}" data-act="v4select:${k}" aria-label="${safeText(catalog[o.id][1])}, drag to move" style="left:${o.x}%;top:${o.y}%;width:${size3(o.id)}%;z-index:${layer4(k, o)}">${furniture4(o)}</button>`;
      })
      .join('') +
    Object.entries(r.people)
      .map(([n, o]) => {
        let k = 'p_' + n;
        return `<button class="rv4-object person4 ${['Lily', 'Thor'].includes(n) ? 'dog4' : ''} ${o.pose === 'sit' ? 'sit4' : o.pose === 'sleep' ? 'sleep4' : ''} ${selected4 === k ? 'selected4' : ''}" data-object4="${k}" data-act="v4select:${k}" aria-label="${safeText(playhouseName(n))}, drag to move" style="left:${o.x}%;top:${o.y}%;width:${['Lily', 'Thor'].includes(n) ? 14 : 16}%;z-index:${layer4(k, o)}">${playhouseDollArt(n, o.pose)}</button>`;
      })
      .join('')
  );
}
function scene4() {
  let st = studio3(),
    r = room4(),
    [e, n] = roomTitle4[st.room];
  return (
    roomBackdrop3(st.room, r.theme, r.finishes) +
    `<span class="rv4-scene-badge">${e} ${n}</span>${objects4()}${state.stars.includes('house') ? '' : `<button class="rv4-star" data-act="star:house" aria-label="Find Thor’s hidden star">⭐</button>`}`
  );
}
function tip4(s) {
  let e = $('#rv4status');
  if (e) e.textContent = s;
}
function sceneRefresh4() {
  let e = $('#room4');
  if (e) e.innerHTML = scene4();
  let b = $('#rv4store');
  if (b) b.disabled = !selected4;
  let u = $('#rv4undo');
  if (u) u.disabled = !history4.length;
  const edit = $('#playhouse-edit');
  if (edit) updatePlayhouseEdit(edit);
}
function refreshRoom4() {
  let tray = $('#rv4tray'),
    x = tray?.scrollLeft || 0,
    y = tray?.scrollTop || 0;
  const finishesOpen = $('#playhouse-finishes')?.open;
  rerender();
  if (finishesOpen && $('#playhouse-finishes')) $('#playhouse-finishes').open = true;
  let nt = $('#rv4tray');
  if (nt) {
    nt.scrollLeft = x;
    nt.scrollTop = y;
  }
}
function effect4(x, y, emoji = '✨', key = '') {
  let sc = $('#room4');
  if (!sc) return;
  let fx = document.createElement('span');
  fx.className = 'rv4-fx';
  fx.textContent = emoji;
  fx.style.left = x + '%';
  fx.style.top = Math.max(7, y - 20) + '%';
  sc.append(fx);
  if (key) {
    let el = [...sc.querySelectorAll('[data-object4]')].find((b) => b.dataset.object4 === key);
    if (el) {
      el.classList.add('bounce4');
      setTimeout(() => el.classList.remove('bounce4'), 560);
    }
  }
  setTimeout(() => fx.remove(), 950);
}
function closest4(r, x, y, list, kind) {
  let best = null,
    dist = 1e9;
  for (let it of list) {
    let p = kind === 'person' ? it[1] : it;
    let d = Math.hypot(x - p.x, (y - p.y) * 0.85);
    let radius = kind === 'person' ? 13 : Math.max(12, size3(p.id) * 0.4);
    if (d < radius && d < dist) {
      best = it;
      dist = d;
    }
  }
  return best;
}
function interactDrop4(key, x, y) {
  let r = room4(),
    o = lookup4(key, r);
  if (!o) return '';
  Object.assign(o, clampPos4(key, x, y, r));
  if (key.startsWith('p_')) {
    o.pose = '';
    let n = playhouseName(key.slice(2)),
      t = closest4(
        r,
        o.x,
        o.y,
        r.items.filter((it) => seats4.includes(it.id)),
        'furniture',
      );
    if (t) {
      o.x = t.x;
      o.y = clamp3(t.y + 2, 18, 96);
      o.pose = napPieces4.includes(t.id) ? 'sleep' : activityPieces4.includes(t.id) ? 'play' : 'sit';
      return (
        n +
        (o.pose === 'sleep' ? ' is taking a nap!' : o.pose === 'sit' ? ' is sitting down!' : ' is playing!')
      );
    }
  } else if (food4.includes(o.id)) {
    let t = closest4(r, o.x, o.y, Object.entries(r.people), 'person');
    if (t) {
      let n = playhouseName(t[0]);
      r.items = r.items.filter((it) => it.uid !== o.uid);
      selected4 = 'p_' + n;
      return n + (o.id === 'cake3' ? ' says yum! 🧁' : ' enjoyed the juice! 🧃');
    }
  } else if (o.id === 'ball3') {
    let t = closest4(
      r,
      o.x,
      o.y,
      Object.entries(r.people).filter(([n]) => n === 'Lily' || n === 'Thor'),
      'person',
    );
    if (t) {
      selected4 = 'p_' + t[0];
      return t[0] + ' caught the ball! 🎾';
    }
  }
  return 'Move anything you like. Everything is free.';
}
function move4(key, x, y) {
  if (!lookup4(key)) return false;
  snapshot4();
  selected4 = key;
  let t = interactDrop4(key, x, y);
  persist4();
  sceneRefresh4();
  tip4(t);
  if (t !== 'Move anything you like. Everything is free.')
    effect4(
      x,
      y,
      t.includes('yum') ? '💗' : t.includes('ball') ? '🎾' : t.includes('nap') ? '💤' : '✨',
      selected4,
    );
  return true;
}
function tapItem4(key) {
  let r = room4(),
    o = lookup4(key, r);
  if (!o) return;
  selected4 = key;
  let t = keyName4(key);
  if (key.startsWith('p_')) {
    if (o.pose) {
      snapshot4();
      o.pose = '';
      persist4();
    }
    sceneRefresh4();
    tip4('Drag ' + t + ' to a chair, bed, or toy!');
    effect4(o.x, o.y, '💗', key);
    sound(600);
    return;
  }
  if (instruments4[o.id]) {
    sound(instruments4[o.id]);
    sceneRefresh4();
    tip4(t + ' is playing!');
    effect4(o.x, o.y, '♫');
    return;
  }
  if (interactivePieces4.includes(o.id)) {
    snapshot4();
    o.on = !o.on;
    persist4();
    sceneRefresh4();
    tip4(t + (o.on ? ' is open / on!' : ' is closed / off!'));
    effect4(o.x, o.y, o.on ? '✨' : '💫');
    sound(570);
    return;
  }
  let m = {
    piano: 'Play a little music!',
    aquarium: 'Look at the fish!',
    teddy: 'Give someone a teddy hug!',
    swing3: 'Drag a friend onto the swing!',
    slide3: 'Drag a friend onto the slide!',
    bed: 'Drag a friend onto the bed!',
    sofa: 'Drag a friend onto the couch!',
    dogbed3: 'Drag a pup onto its bed!',
    cake3: 'Drag the cupcake to a friend to feed them.',
    juice3: 'Drag the juice to a friend.',
    ball3: 'Drag the ball to Lily or Thor.',
  };
  sceneRefresh4();
  tip4(m[o.id] || 'Drag ' + t + ' anywhere, or tap an empty spot.');
  effect4(o.x, o.y, o.id === 'piano' ? '🎵' : '✨');
  sound(o.id === 'piano' ? 440 : 650);
}
function updatePlayhouseEdit(button) {
  const id = selected4.startsWith('p_') ? selected4.slice(2) : '';
  button.hidden = !Object.hasOwn(studio3().dolls, id);
  button.dataset.act = 'h5edit:' + id;
}

function tray4() {
  const room = room4();
  const isPeople = category4 === 'people';
  const ids = isPeople
    ? [...people3, ...Object.keys(studio3().dolls)]
    : category4 === 'room'
      ? playhouseRooms[studio3().room][2]
      : cat4[category4]?.[2] || Object.keys(catalog).filter((id) => catalog[id][3] === 'room');
  return ids
    .map((id) => {
      const kind = isPeople ? 'p' : 'f';
      const label = isPeople ? playhouseName(id) : catalog[id][1];
      const countHere = isPeople
        ? Number(!!room.people[id])
        : room.items.filter((item) => item.id === id).length;
      const portrait = studio3().dolls[id]
        ? playhouseDollArt(id, '', studio3().dolls[id])
        : `<img src="${ART[id]}" alt="" draggable="false">`;
      return `<button data-tray4="${kind}:${id}" data-act="v4add:${kind}:${id}" aria-label="${safeText(label)}, tap or drag into room">
      ${isPeople ? portrait : furnitureSVG3(id)}${safeText(label)}
      <small>${isPeople ? (countHere ? 'Here' : 'Invite') : countHere ? countHere + ' here' : 'Add'}</small>
    </button>`;
    })
    .join('');
}
house = function () {
  const st = studio3(),
    r = room4();
  const editId = selected4.startsWith('p_') ? selected4.slice(2) : '';
  return `<section class="rv4-studio playhouse-expanded"><div class="rv4-roomhead"><button class="btn secondary" data-act="go:world" aria-label="Back to world">‹ World</button><div><h1>Rori’s Playhouse</h1></div>${btn(focus4 ? 'Exit large view' : '⛶ Large view', 'v4focus', 'secondary')}</div><div class="rv4-rooms">${Object.entries(
    roomTitle4,
  )
    .map(
      ([k, [e, n]]) =>
        `<button class="${st.room === k ? 'on' : ''}" data-roomdrop4="${k}" data-act="v4room:${k}" aria-pressed="${st.room === k}" aria-label="${n}, drag objects here to move them"><b>${e}</b>${n}</button>`,
    )
    .join(
      '',
    )}</div><div class="rv4-roommain"><div class="rv4-left"><div class="rv4-scene" id="room4" aria-label="Move and play with the objects in your dollhouse">${scene4()}</div><div class="rv4-tools"><button id="rv4undo" data-act="v4undo" ${history4.length ? '' : 'disabled'}>↶ Undo</button><button class="rv4-store" id="rv4store" data-storage4="true" data-act="v4store" ${selected4 ? '' : 'disabled'}>📦 Put away</button><button id="playhouse-edit" data-act="h5edit:${editId}" ${Object.hasOwn(st.dolls, editId) ? '' : 'hidden'}>Edit person</button>${st.room === 'musicroom' ? '<button data-act="c8loft">Submit soundstage</button>' : ''}</div><div id="rv4status" class="rv4-status" role="status">${selected4 ? 'Drag your item, or tap a new spot.' : '👆 Drag furniture and friends anywhere. Tap toys to play.'}</div>${st.room === 'garden' ? '' : playhouseFinishes(r)}</div><div class="rv4-right"><div class="rv4-drawerhead"><strong>Pieces & people</strong><button class="playhouse-create" type="button" data-act="h5create">＋ Make a person</button></div><div class="rv4-categories">${Object.entries(
    cat4,
  )
    .map(
      ([k, [e, n]]) =>
        `<button class="${category4 === k ? 'on' : ''}" data-act="v4cat:${k}" aria-pressed="${category4 === k}"><b>${e}</b>${n}</button>`,
    )
    .join(
      '',
    )}</div><div id="rv4tray" class="rv4-tray" aria-label="Free furniture and characters">${tray4()}</div><p class="small" style="font-size:.73rem;margin-top:3px">Tap to add, or drag into the room.</p></div></div></section>`;
};
function within4(rect, x, y) {
  return !!rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}
function ptRoom4(e, sc) {
  let r = sc.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / Math.max(1, r.width)) * 100,
    y: ((e.clientY - r.top) / Math.max(1, r.height)) * 100,
  };
}
function ghost4(d, e) {
  let g = document.createElement('div');
  g.className = 'rv4-ghost' + (d.kind === 'stamp' ? ' stampghost4' : '');
  let width =
    d.kind === 'stamp'
      ? 58
      : Math.max(
          48,
          Math.min(
            230,
            d.scene.getBoundingClientRect().width * (d.kind === 'p' ? 0.16 : size3(d.item) / 100),
          ),
        );
  g.style.width = width + 'px';
  g.innerHTML =
    d.kind === 'stamp'
      ? decorKinds3.find((x) => x[0] === d.item)?.[1] || '⭐'
      : d.kind === 'p'
        ? playhouseDollArt(d.item)
        : furnitureSVG3(d.item);
  document.body.append(g);
  d.ghost = g;
  moveGhost4(d, e);
}
function moveGhost4(d, e) {
  if (d.ghost) {
    d.ghost.style.left = e.clientX + 'px';
    d.ghost.style.top = e.clientY + 'px';
  }
}
function clearTargets4() {
  document.querySelectorAll('.drop4').forEach((el) => el.classList.remove('drop4'));
}
function target4(e) {
  let q = document.elementFromPoint?.(e.clientX, e.clientY),
    b = q?.closest?.('[data-roomdrop4],[data-storage4]');
  if (b) return b;
  let candidates = [...document.querySelectorAll('[data-roomdrop4],[data-storage4]')];
  return candidates.find((t) => within4(t.getBoundingClientRect(), e.clientX, e.clientY)) || null;
}
function clearGesture4() {
  let d = gesture4;
  gesture4 = null;
  if (!d) return;
  d.ghost?.remove();
  d.el?.classList.remove('lift4');
  clearTargets4();
}
function begin4(e) {
  if (gesture4 || e.button !== 0) return;
  let el = e.target.closest?.('[data-object4],[data-tray4],[data-stamp4]');
  if (!el) return;
  let room = page === 'house',
    stamp = page === 'bakery' && bakeryMode3 === 'design' && el.dataset.stamp4;
  if (!room && !stamp) return;
  let sc = $(room ? '#room4' : '#dessert3');
  if (!sc) return;
  let k = el.dataset.object4,
    p = k ? lookup4(k) : null;
  if (k && !p) return;
  let [kind, item] = stamp ? ['stamp', el.dataset.stamp4] : el.dataset.tray4?.split(':') || [];
  if (!k && !kind) return;
  let tray = el.closest?.('#rv4tray');
  gesture4 = {
    id: e.pointerId,
    el,
    scene: sc,
    key: k || '',
    kind,
    item,
    start: p ? { ...p } : null,
    sx: e.clientX,
    sy: e.clientY,
    mode: 'pending',
    tray,
    sLeft: tray?.scrollLeft || 0,
    sTop: tray?.scrollTop || 0,
    axis: tray && tray.scrollWidth > tray.clientWidth + 4 ? 'x' : 'y',
    preview: null,
  };
  try {
    el.setPointerCapture(e.pointerId);
  } catch (err) {}
  e.preventDefault();
  e.stopImmediatePropagation?.();
}
function progress4(e) {
  let d = gesture4;
  if (!d || d.id !== e.pointerId) return;
  e.preventDefault();
  e.stopImmediatePropagation?.();
  let dx = e.clientX - d.sx,
    dy = e.clientY - d.sy,
    rect = d.scene.getBoundingClientRect();
  if (d.mode === 'pending' && Math.hypot(dx, dy) < 5) return;
  if (d.mode === 'pending') {
    let along = d.axis === 'x' ? Math.abs(dx) > Math.abs(dy) * 1.35 : Math.abs(dy) > Math.abs(dx) * 1.35;
    d.mode = !d.key && d.tray && along && !within4(rect, e.clientX, e.clientY) ? 'scroll' : 'drag';
    if (d.mode === 'drag') {
      if (d.key) d.el.classList.add('lift4');
      else ghost4(d, e);
    }
  }
  if (d.mode === 'scroll') {
    if (within4(rect, e.clientX, e.clientY)) {
      d.mode = 'drag';
      ghost4(d, e);
    } else {
      if (d.axis === 'x') d.tray.scrollLeft = d.sLeft - dx;
      else d.tray.scrollTop = d.sTop - dy;
      return;
    }
  }
  if (d.key) {
    let p = clampPos4(
      d.key,
      d.start.x + (dx / Math.max(1, rect.width)) * 100,
      d.start.y + (dy / Math.max(1, rect.height)) * 100,
    );
    d.preview = p;
    d.el.style.left = p.x + '%';
    d.el.style.top = p.y + '%';
    d.el.style.zIndex = '160';
  } else moveGhost4(d, e);
  clearTargets4();
  if (d.kind !== 'stamp') {
    let t = target4(e);
    if (t) t.classList.add('drop4');
  }
}
function finish4(e, cancel = false) {
  let d = gesture4;
  if (!d || d.id !== e.pointerId) return;
  e.preventDefault();
  e.stopImmediatePropagation?.();
  let mode = d.mode;
  let rect = d.scene.getBoundingClientRect(),
    inside = within4(rect, e.clientX, e.clientY),
    t = cancel ? null : target4(e);
  clearGesture4();
  clickBlock4 = Date.now() + 350;
  if (cancel) {
    if (d.key) sceneRefresh4();
    return;
  }
  if (mode === 'scroll') return;
  if (mode === 'pending') {
    if (d.key) tapItem4(d.key);
    else if (d.kind === 'stamp') prevHandle4('v3stamp:' + d.item, d.el);
    else {
      let r = room4(),
        n = r.items.length + Object.keys(r.people).length,
        k = place4(d.kind, d.item, 35 + (n % 4) * 12, 73 + (n % 3) * 7);
      if (k) {
        refreshRoom4();
        tip4('Added! Drag it wherever you want.');
      }
    }
    return;
  }
  if (d.kind === 'stamp') {
    if (inside) {
      let p = dessertPoint3(d.scene, e);
      if (
        insideDessert3(draft3(), p) &&
        appendMark3({ t: 'stamp', kind: d.item, c: penColor3, x: p[0], y: p[1], size: 24 })
      ) {
        stampKind3 = d.item;
        refreshMarks3();
        save();
        sound(650);
      }
    }
    return;
  }
  if (d.key && t?.dataset?.storage4) {
    remove4(d.key);
    refreshRoom4();
    tip4('Put away! You can add it again for free.');
    return;
  }
  if (d.key && t?.dataset?.roomdrop4 && t.dataset.roomdrop4 !== studio3().room) {
    if (!transfer4(d.key, t.dataset.roomdrop4)) sceneRefresh4();
    return;
  }
  if (inside) {
    if (d.key) {
      let p = d.preview || ptRoom4(e, d.scene);
      move4(d.key, p.x, p.y);
    } else {
      let p = ptRoom4(e, d.scene),
        k = place4(d.kind, d.item, p.x, Math.min(96, p.y + 4));
      if (k) {
        let msg = interactDrop4(k, lookup4(k)?.x ?? p.x, lookup4(k)?.y ?? p.y);
        persist4();
        refreshRoom4();
        tip4(msg);
        if (msg.includes('yum') || msg.includes('ball') || msg.includes('nap'))
          effect4(p.x, p.y, '💗', selected4);
      }
    }
  } else if (d.key) sceneRefresh4();
}
// Capture touch gestures before old click handlers. Horizontal swipes scroll the drawer; dragging toward the room picks up an item.
document.addEventListener('pointerdown', begin4, { capture: true, passive: false });
document.addEventListener('pointermove', progress4, { capture: true, passive: false });
document.addEventListener('pointerup', (e) => finish4(e), { capture: true, passive: false });
document.addEventListener('pointercancel', (e) => finish4(e, true), { capture: true, passive: false });
document.addEventListener(
  'click',
  (e) => {
    if (
      Date.now() < clickBlock4 &&
      e.target.closest?.('[data-object4],[data-tray4],[data-stamp4],#room4') &&
      e.detail !== 0
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  { capture: true },
);
document.addEventListener('click', (e) => {
  if (page !== 'house' || Date.now() < clickBlock4 || !selected4) return;
  let sc = $('#room4');
  if (sc && sc.contains(e.target) && !e.target.closest?.('button')) {
    let p = ptRoom4(e, sc);
    move4(selected4, p.x, p.y);
  }
});
document.addEventListener('dragstart', (e) => {
  if (e.target.closest?.('#room4,#rv4tray,.rv4-ghost')) e.preventDefault();
});
// Free island building: a single tap replaces a plot; no purchase, refund or confirmation screens.
function plot4(i, id = islandErase4 ? '' : islandChoice) {
  if (!Number.isInteger(i) || i < 0 || i >= state.island.length || (id && !buildings[id])) return false;
  if (state.island[i] === id) return true;
  islandHistory4.push([...state.island]);
  if (islandHistory4.length > 18) islandHistory4.shift();
  state.island[i] = id;
  checkAwards();
  save();
  return true;
}
island = function () {
  return (
    head('🏝️ Rori’s Island', 'Make your own town. Every building is free!') +
    `<section class="rv4-studio"><div class="rv4-free">🌈 Choose a building, then tap any spot. Change it as often as you like.</div><div class="rv4-islandtop">${state.island.map((id, i) => `<button class="rv4-plot ${id ? 'built4' : ''}" data-act="v4plot:${i}" aria-label="${id ? buildings[id]?.[1] || 'Building' : 'Empty island plot ' + (i + 1)}"><b>${buildings[id]?.[0] || '🌱'}</b>${buildings[id]?.[1] || 'Build here'}</button>`).join('')}</div><div class="row spread"><strong>${islandErase4 ? 'Tap a spot to clear it' : 'Selected: ' + (buildings[islandChoice]?.[1] || 'Tree')}</strong><div class="row">${btn(islandErase4 ? '✓ Eraser' : '🧽 Eraser', 'v4erase', 'secondary')}${btn('↶ Undo', 'v4islandundo', 'secondary', islandHistory4.length ? '' : 'disabled')}</div></div><div class="rv4-buildinggrid" style="margin-top:12px">${Object.entries(
      buildings,
    )
      .map(
        ([id, [e, n]]) =>
          `<button class="${!islandErase4 && islandChoice === id ? 'on' : ''}" data-act="v4build:${id}"><b>${e}</b>${n}<span class="small" style="font-size:.67rem">Free</span></button>`,
      )
      .join('')}</div></section>`
  );
};
// Use one consistent reward-only wallet, with no buy screens.
fashion = function () {
  return prevFashion4()
    .replaceAll('Owned', 'Free')
    .replace(
      'Create a look, then show it on the runway!',
      'All clothes and accessories are free. Create any look!',
    );
};
bakery = function () {
  let out = prevBakery4();
  return out
    .replaceAll('data-act="v3stamp:', 'data-stamp4="__STAMP__" data-act="v3stamp:')
    .replace(/data-stamp4="__STAMP__" data-act="v3stamp:([a-z]+)"/g, 'data-stamp4="$1" data-act="v3stamp:$1"')
    .replace(
      'Choose a decoration, then tap anywhere on your dessert to place it.',
      'Tap a decoration, then tap the dessert — or drag the decoration straight onto it.',
    )
    .replace(
      'Bake, frost and design whatever you imagine.',
      'Make anything you like. All colors and decorations are free!',
    );
};
// Update only the active icing path during finger drawing, rather than rebuilding all previous decorations.
refreshMarks3 = function () {
  let e = $('#marks3');
  if (!e) return;
  if (paint3?.m?.t === 'line' && e._activeStroke4 === paint3.m && e._activePath4) {
    let pts = paint3.m.pts,
      p =
        pts.map((a, i) => (i ? 'L' : 'M') + a[0].toFixed(1) + ' ' + a[1].toFixed(1)).join(' ') +
        (pts.length === 1 ? ' l.01 0' : '');
    e._activePath4.setAttribute('d', p);
  } else {
    e.innerHTML = marksSvg3(draft3());
    e._activeStroke4 = paint3?.m || null;
    e._activePath4 = paint3?.m ? e.lastElementChild : null;
  }
};
afterRenderHooks.push(() => {
  document.body.classList.toggle('rv4-house', page === 'house');
  document.body.classList.toggle('rv4-focus', page === 'house' && focus4);
});
navigationHooks.unshift((p) => {
  clearGesture4();
  if (p !== 'house') {
    focus4 = false;
    selected4 = '';
  }
  if (p === 'house' && page !== 'house') {
    category4 = 'room';
  }
});
handle = function (a, el) {
  let [cmd, x, y] = a.split(':'),
    i = Number(x);
  // Also intercept older actions, including those triggered by saved or cached UI.
  if (cmd === 'wear' && catalog[x] && ['outfit', 'accessory', 'shoes'].includes(catalog[x][3])) {
    if (!state.inventory.includes(x)) state.inventory.push(x);
    if (x !== 'none' && !count('worn4_' + x)) {
      state.counts['worn4_' + x] = 1;
      state.counts.style = count('style') + 1;
      checkAwards();
    }
    state[catalog[x][3]] = x;
    save();
    rerender();
    return;
  }
  if (cmd === 'plot' || cmd === 'replace' || cmd === 'demolish') {
    if (plot4(i, cmd === 'demolish' ? '' : islandChoice)) {
      modal.hidden = true;
      rerender();
    }
    return;
  }
  if (cmd === 'v4focus') {
    focus4 = !focus4;
    refreshRoom4();
    window.scrollTo(0, 0);
    return;
  }
  if (cmd === 'v4room') {
    switchRoom4(x);
    return;
  }
  if (cmd === 'v4cat' && cat4[x]) {
    category4 = x;
    rerender();
    return;
  }
  if (cmd === 'v4add' && ['p', 'f'].includes(x)) {
    if (place4(x, y, 48, 80)) {
      refreshRoom4();
      tip4('Added! Drag it wherever you want.');
    }
    return;
  }
  if (cmd === 'v4select') {
    tapItem4(x);
    return;
  }
  if (cmd === 'v4undo') {
    undoRoom4();
    return;
  }
  if (cmd === 'v4store') {
    if (selected4 && remove4(selected4)) {
      refreshRoom4();
      tip4('Put away! Add it again any time.');
    }
    return;
  }
  if (cmd === 'v4build' && buildings[x]) {
    islandChoice = x;
    islandErase4 = false;
    rerender();
    return;
  }
  if (cmd === 'v4plot') {
    if (plot4(i)) rerender();
    return;
  }
  if (cmd === 'v4erase') {
    islandErase4 = !islandErase4;
    rerender();
    return;
  }
  if (cmd === 'v4islandundo') {
    if (islandHistory4.length) {
      state.island = islandHistory4.pop();
      save();
      rerender();
    }
    return;
  }
  return prevHandle4(a, el);
};

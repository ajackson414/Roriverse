// Clean, bounded save format. This declaration is hoisted so old backups can migrate before startup.
function cleanStudio3(raw) {
  const safeObj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}),
    safeArr = (x) => (Array.isArray(x) ? x : []),
    clip = (x, lo, hi, d) => (Number.isFinite(Number(x)) ? Math.max(lo, Math.min(hi, Number(x))) : d);
  const colors = [
    '#fff7e5',
    '#f5c782',
    '#996042',
    '#f49abf',
    '#d95474',
    '#af83e3',
    '#79b5ef',
    '#74d7c4',
    '#9ed17c',
    '#ffdc63',
    '#f89b57',
    '#4d365d',
  ];
  const types = ['cupcake', 'cookie', 'cake'],
    rooms = Object.keys(playhouseRooms),
    cast = ['Rori', 'Ryah', 'Ivy', 'Mom', 'Dad', 'Jackson', 'Shaelyn', 'Noni', 'Lily', 'Thor', 'Aisy'];
  const things = [
    'bed',
    'plant',
    'lamp',
    'books',
    'teddy',
    'rug',
    'art',
    'desk',
    'sofa',
    'vanity',
    'piano',
    'tv',
    'flowers',
    'aquarium',
    'tent',
    'giftbox',
    'balloons',
    'computer',
    'table3',
    'chair3',
    'fridge3',
    'stove3',
    'swing3',
    'ball3',
    'dogbed3',
    'counter3',
    'shelf3',
    'slide3',
    'beanbag3',
    'cake3',
    'juice3',
    ...Object.keys(playhousePieces),
  ];
  const x = safeObj(raw);
  const color = (v, d) => (colors.includes(v) ? v : d);
  const mark = (m) => {
    m = safeObj(m);
    if (m.t === 'line') {
      let pts = safeArr(m.pts)
        .slice(0, 220)
        .filter((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))
        .map((p) => [clip(p[0], 0, 420, 0), clip(p[1], 0, 320, 0)]);
      return pts.length ? { t: 'line', c: color(m.c, colors[0]), w: clip(m.w, 4, 24, 12), pts } : null;
    }
    if (m.t === 'stamp' && ['star', 'heart', 'sprinkle', 'cherry', 'flower', 'pearl', 'bow'].includes(m.kind))
      return {
        t: 'stamp',
        kind: m.kind,
        c: color(m.c, colors[3]),
        x: clip(m.x, 0, 420, 210),
        y: clip(m.y, 0, 320, 160),
        size: clip(m.size, 12, 38, 24),
      };
    return null;
  };
  const dessert = (v, type) => {
    v = safeObj(v);
    return {
      type,
      base: color(v.base, type === 'cookie' ? colors[1] : colors[2]),
      icing: color(v.icing, type === 'cake' ? colors[0] : colors[3]),
      iced: typeof v.iced === 'boolean' ? v.iced : type !== 'cookie',
      marks: safeArr(v.marks).slice(0, 100).map(mark).filter(Boolean),
    };
  };
  let out = {
    room: rooms.includes(x.room) ? x.room : 'bedroom',
    type: types.includes(x.type) ? x.type : 'cupcake',
    rooms: {},
    dolls: cleanPlayhouseDolls(x.dolls),
    drafts: {},
    gallery: [],
  };
  for (let k of rooms) {
    let r = safeObj(safeObj(x.rooms)[k]);
    if (Array.isArray(r.items)) {
      let seen = new Set();
      out.rooms[k] = {
        theme: Math.floor(clip(r.theme, 0, 3, 0)),
        items: r.items
          .slice(0, 60)
          .filter((i) => i && things.includes(i.id))
          .map((i, j) => {
            let key =
              typeof i.uid === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(i.uid) && !seen.has(i.uid)
                ? i.uid
                : 'migrated_' + j;
            while (seen.has(key)) key += 'x';
            seen.add(key);
            return {
              id: i.id,
              uid: key,
              x: clip(i.x, 6, 94, 50),
              y: clip(i.y, 18, 96, 70),
              on: i.on === true,
            };
          }),
        people: {},
      };
      for (const n of [...cast, ...Object.keys(out.dolls)]) {
        let p = safeObj(safeObj(r.people)[n]);
        if (Number.isFinite(p.x) && Number.isFinite(p.y))
          out.rooms[k].people[n] = {
            x: clip(p.x, 6, 94, 50),
            y: clip(p.y, 18, 96, 75),
            pose: ['sit', 'sleep', 'play'].includes(p.pose) ? p.pose : '',
          };
      }
    }
  }
  for (let t of types) out.drafts[t] = dessert(safeObj(x.drafts)[t], t);
  out.gallery = safeArr(x.gallery)
    .slice(0, 12)
    .filter((g) => g && types.includes(g.type))
    .map((g) => dessert(g, g.type));
  return out;
}
const oldHouse3 = house,
  oldBakery3 = bakery,
  oldArcade3 = arcade,
  oldHandle3 = handle,
  oldGemStart3 = gemStart,
  oldMazeDraw3 = mazeDraw,
  oldMazeMove3 = mazeMove;
const c3 = [
  '#fff7e5',
  '#f5c782',
  '#996042',
  '#f49abf',
  '#d95474',
  '#af83e3',
  '#79b5ef',
  '#74d7c4',
  '#9ed17c',
  '#ffdc63',
  '#f89b57',
  '#4d365d',
];
const cNames3 = [
  'Vanilla',
  'Golden',
  'Chocolate',
  'Pink',
  'Berry red',
  'Lavender',
  'Sky blue',
  'Mint',
  'Green',
  'Lemon',
  'Orange',
  'Plum',
];
const roomNames3 = Object.fromEntries(
  Object.entries(playhouseRooms).map(([key, [icon, title]]) => [key, icon + ' ' + title]),
);
const people3 = ['Rori', 'Ryah', 'Ivy', 'Mom', 'Dad', 'Jackson', 'Shaelyn', 'Noni', 'Lily', 'Thor'];
const shirts3 = ['#e786ba', '#b194dd', '#ffc0d6', '#ca85b9', '#80b9d4', '#617da9', '#efb5c2', '#dfc393'];
Object.assign(catalog, {
  table3: ['🪑', 'Dining table', 75, 'room'],
  chair3: ['🪑', 'Pink chair', 30, 'room'],
  fridge3: ['🧊', 'Refrigerator', 95, 'room'],
  stove3: ['🍳', 'Stove', 90, 'room'],
  swing3: ['🛝', 'Garden swing', 80, 'room'],
  ball3: ['🎾', 'Dog ball', 15, 'room'],
  dogbed3: ['🐾', 'Pet bed', 40, 'room'],
  counter3: ['🧁', 'Kitchen counter', 80, 'room'],
  shelf3: ['🪵', 'Display shelf', 45, 'room'],
  slide3: ['🛝', 'Slide', 95, 'room'],
  beanbag3: ['🛋️', 'Bean bag', 35, 'room'],
  cake3: ['🧁', 'Cupcake', 15, 'room'],
  juice3: ['🧃', 'Juice', 15, 'room'],
});
for (const [id, [icon, title]] of Object.entries(playhousePieces)) catalog[id] = [icon, title, 0, 'room'];
let studioRef3 = null,
  roomSel3 = '',
  roomMode3 = 'decorate',
  shopGroup3 = 'all',
  character3 = 'Rori',
  drag3 = null,
  suppress3 = 0;
let bakeryMode3 = 'design',
  paintTool3 = 'icing',
  penColor3 = c3[0],
  penSize3 = 12,
  stampKind3 = 'star',
  paint3 = null,
  undo3 = [];
function studio3() {
  if (!state.studio3 || state.studio3 !== studioRef3) {
    state.studio3 = cleanStudio3(state.studio3);
    studioRef3 = state.studio3;
  }
  return studioRef3;
}
const clamp3 = (x, a, b) => Math.max(a, Math.min(b, x));
const clone3 = (x) => JSON.parse(JSON.stringify(x));
function setRoom3(k) {
  if (!roomNames3[k]) return;
  studio3().room = k;
  roomSel3 = '';
  shopGroup3 = 'all';
  save();
  rerender();
}
const initial3 = {
  bedroom: [
    ['bed', 19, 65],
    ['plant', 87, 43],
    ['rug', 53, 85],
    ['lamp', 41, 50],
  ],
  living: [
    ['sofa', 27, 64],
    ['tv', 78, 47],
    ['rug', 52, 89],
    ['plant', 92, 59],
  ],
  kitchen: [
    ['fridge3', 16, 63],
    ['stove3', 82, 63],
    ['counter3', 50, 62],
    ['table3', 54, 86],
    ['cake3', 52, 72],
  ],
  garden: [
    ['swing3', 24, 61],
    ['slide3', 80, 70],
    ['dogbed3', 17, 89],
    ['ball3', 70, 89],
    ['flowers', 51, 47],
  ],
  bathroom: [
    ['tub', 22, 72],
    ['sinkVanity', 60, 61],
    ['mirror', 60, 39],
    ['towels', 82, 75],
    ['rubberDuck', 18, 65],
  ],
  artroom: [
    ['easel', 25, 67],
    ['craftTable', 59, 86],
    ['paintCart', 77, 71],
    ['paperRack', 13, 52],
  ],
  playroom: [
    ['playhouseTent', 23, 66],
    ['trainSet', 58, 89],
    ['toyChest', 81, 66],
    ['buildingBlocks', 36, 91],
  ],
  musicroom: [
    ['drumKit', 34, 66],
    ['keyboard', 66, 68],
    ['microphone', 52, 84],
    ['speaker', 84, 78],
    ['stageMat', 49, 92],
  ],
};
function room3() {
  let st = studio3(),
    k = st.room;
  if (!st.rooms[k]) {
    let items = initial3[k].map(([id, x, y]) => ({ id, x, y }));
    if (k === 'bedroom' && state.room.length) {
      items = state.room
        .filter((id) => catalog[id]?.[3] === 'room')
        .slice(0, 24)
        .map((id, i) => {
          let n = count('roompos_' + id) - 1;
          let base = initial3.bedroom.find((a) => a[0] === id);
          return {
            id,
            x: n >= 0 ? 14 + (n % 4) * 24 : base ? base[1] : 18 + (i % 4) * 22,
            y: n >= 0 ? 43 + Math.floor(n / 4) * 23 : base ? base[2] : 49 + (Math.floor(i / 4) % 3) * 20,
          };
        });
    }
    let cast =
      k === 'garden'
        ? { Rori: { x: 45, y: 89 }, Lily: { x: 32, y: 91 }, Thor: { x: 64, y: 87 } }
        : k === 'kitchen'
          ? { Rori: { x: 43, y: 89 }, Noni: { x: 72, y: 87 } }
          : { Rori: { x: 43, y: 88 }, Ryah: { x: 62, y: 89 }, Ivy: { x: 82, y: 86 } };
    st.rooms[k] = { theme: 0, items, people: cast };
    for (let it of items) if (!owned(it.id)) state.inventory.push(it.id);
    save();
  }
  return st.rooms[k];
}
function syncRoom3() {
  if (studio3().room === 'bedroom') state.room = room3().items.map((o) => o.id);
  save();
}
function object3(key) {
  let r = room3();
  if (key.startsWith('p_')) return r.people[key.slice(2)];
  if (key.startsWith('f_')) return r.items.find((o) => o.id === key.slice(2));
  return null;
}
function moveObject3(key, x, y) {
  let o = object3(key);
  if (!o) return false;
  o.x = clamp3(x, 6, 94);
  o.y = clamp3(y, 26, 95);
  return true;
}
function addFurniture3(id) {
  let r = room3();
  if (catalog[id]?.[3] !== 'room') return false;
  if (!r.items.some((o) => o.id === id)) {
    if (r.items.length >= 30) {
      toast('Put one item away to make more space.');
      return false;
    }
    if (!owned(id)) {
      if (!spend(catalog[id][2])) return false;
      state.inventory.push(id);
    }
    let n = r.items.length;
    r.items.push({ id, x: 44 + (n % 3) * 9, y: 76 + (n % 2) * 8 });
  }
  roomSel3 = 'f_' + id;
  roomMode3 = 'decorate';
  syncRoom3();
  return true;
}
function removeFurniture3() {
  let r = room3();
  if (!roomSel3) return;
  if (roomSel3.startsWith('p_')) {
    let n = roomSel3.slice(2);
    if (n !== 'Rori') delete r.people[n];
    if (character3 === n) character3 = 'Rori';
  } else r.items = r.items.filter((o) => o.id !== roomSel3.slice(2));
  roomSel3 = '';
  syncRoom3();
}
function furnitureSVG3(id) {
  if (Object.hasOwn(playhousePieces, id)) return playhousePieceArt(id);
  let sh = '';
  const outline = '#8c648e',
    wood = '#d6a27c',
    pale = '#fff0db',
    pink = '#ed9fc6',
    purple = '#b79be0',
    blue = '#a9d9ef',
    mint = '#9ad3b6';
  const rect = (x, y, w, h, r, fill, stroke = outline, sw = 2) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const ellipse = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  if (id === 'bed') {
    sh =
      rect(12, 11, 22, 58, 8, purple) +
      rect(14, 44, 91, 32, 7, wood) +
      rect(16, 35, 88, 30, 9, pink) +
      rect(19, 36, 27, 17, 6, pale) +
      rect(44, 38, 57, 27, 7, '#e7b4e2') +
      '<path d="M49 48h44M49 57h44" stroke="#fff9" stroke-width="3"/>' +
      rect(17, 69, 9, 13, 3, wood) +
      rect(94, 69, 9, 13, 3, wood);
  } else if (id === 'sofa' || id === 'beanbag3' || id === 'chair3') {
    if (id === 'beanbag3')
      sh =
        '<path d="M17 66Q9 28 40 14Q76 2 94 39Q123 63 95 76Q62 89 17 66Z" fill="#e3a1ce" stroke="#966694" stroke-width="3"/><path d="M31 55Q55 41 92 59" fill="none" stroke="#fff8" stroke-width="5"/>';
    else {
      let chair = id === 'chair3',
        x = chair ? 32 : 8,
        w = chair ? 56 : 104;
      sh =
        rect(x + 5, 13, w - 10, 46, 15, purple) +
        rect(x, 40, w, 33, 10, pink) +
        rect(x, 32, 20, 41, 10, '#cf8fc9') +
        rect(x + w - 20, 32, 20, 41, 10, '#cf8fc9') +
        rect(x + 21, 47, w - 42, 18, 6, '#f5c2de') +
        rect(x + 12, 71, 8, 12, 3, wood) +
        rect(x + w - 20, 71, 8, 12, 3, wood);
    }
  } else if (['table3', 'desk', 'counter3', 'vanity'].includes(id)) {
    sh = rect(13, 36, 94, 13, 5, wood) + rect(18, 48, 9, 33, 3, wood) + rect(93, 48, 9, 33, 3, wood);
    if (id === 'counter3')
      sh += rect(25, 49, 67, 30, 4, pale) + rect(30, 53, 27, 22, 3, purple) + rect(62, 53, 25, 22, 3, mint);
    if (id === 'vanity') sh = rect(32, 5, 56, 34, 15, blue) + sh + rect(41, 51, 37, 16, 4, pink);
    if (id === 'desk') sh += rect(28, 50, 22, 24, 3, pale) + rect(73, 16, 24, 19, 3, blue);
  } else if (id === 'fridge3') {
    sh =
      rect(29, 4, 62, 78, 10, blue) +
      rect(32, 7, 56, 27, 8, '#caeaf8') +
      rect(32, 37, 56, 42, 8, '#caeaf8') +
      rect(77, 17, 5, 12, 2, outline) +
      rect(77, 46, 5, 18, 2, outline);
  } else if (id === 'stove3') {
    sh =
      rect(20, 26, 80, 56, 7, pale) +
      rect(19, 18, 82, 19, 5, '#a6a1c6') +
      ellipse(36, 26, 10, 4, '#67567e') +
      ellipse(79, 26, 10, 4, '#67567e') +
      rect(33, 44, 54, 29, 5, '#8b809f') +
      rect(39, 49, 42, 18, 3, blue) +
      ellipse(30, 39, 3, 3, outline) +
      ellipse(90, 39, 3, 3, outline);
  } else if (['books', 'shelf3', 'computer'].includes(id)) {
    sh = rect(20, 6, 80, 76, 5, wood);
    if (id === 'computer') {
      sh =
        rect(17, 58, 87, 12, 4, wood) +
        rect(25, 69, 7, 13, 2, wood) +
        rect(87, 69, 7, 13, 2, wood) +
        rect(29, 11, 62, 40, 5, outline) +
        rect(34, 16, 52, 30, 3, blue) +
        rect(54, 50, 11, 8, 2, outline);
    } else {
      for (let y of [12, 36, 60]) {
        sh += rect(26, y, 68, 18, 2, pale);
        for (let i = 0; i < 5; i++)
          sh += rect(29 + i * 12, y + 3, 9, 14, 1, [pink, blue, purple, mint, '#f6d085'][i], outline, 1);
      }
    }
  } else if (id === 'rug') {
    sh =
      ellipse(60, 56, 55, 24, '#b691de') +
      ellipse(60, 56, 45, 18, '#e8bded') +
      ellipse(60, 56, 32, 12, '#f5d5ed') +
      '<path d="M24 56Q60 30 96 56Q60 82 24 56Z" fill="#fff7" stroke="#fff" stroke-width="2"/>';
  } else if (id === 'lamp') {
    sh =
      rect(57, 33, 6, 39, 3, wood) +
      ellipse(60, 76, 24, 6, wood) +
      '<path d="M39 10H81L93 42H27Z" fill="#f8c36c" stroke="#be8d65" stroke-width="2"/><path d="M34 38h52" stroke="#fff5d5" stroke-width="3"/>';
  } else if (id === 'plant' || id === 'flowers') {
    sh =
      '<path d="M59 56Q47 30 22 31Q28 55 59 61M60 55Q68 20 99 19Q92 49 61 62M60 48Q40 10 61 5Q81 21 60 48" fill="#81c59c" stroke="#559d79" stroke-width="2"/><path d="M60 56V19" stroke="#5f9d71" stroke-width="3"/><path d="M37 55H83L75 82H45Z" fill="#dda783" stroke="#b37e70" stroke-width="2"/>';
    if (id === 'flowers')
      sh += ellipse(28, 23, 12, 9, pink) + ellipse(91, 16, 10, 9, purple) + ellipse(61, 9, 12, 8, '#f4cf6c');
  } else if (id === 'tv') {
    sh =
      rect(9, 10, 102, 59, 9, outline) +
      rect(15, 16, 90, 45, 6, blue) +
      '<path d="M18 47Q44 18 60 37T103 30V59H18Z" fill="#a1d3aa"/>' +
      ellipse(87, 27, 9, 9, '#ffe59c') +
      rect(54, 69, 12, 9, 2, outline) +
      rect(36, 78, 48, 5, 2, outline);
  } else if (id === 'piano') {
    sh = rect(15, 12, 90, 56, 7, purple) + rect(18, 40, 84, 27, 3, pale);
    for (let i = 0; i < 12; i++) sh += rect(20 + i * 6.6, 42, 5, 21, 1, '#fff', outline, 1);
    for (let i of [0, 1, 3, 4, 5, 7, 8, 10]) sh += rect(24 + i * 6.6, 41, 4, 12, 1, outline, outline, 0);
    sh += rect(21, 67, 7, 15, 2, wood) + rect(92, 67, 7, 15, 2, wood);
  } else if (id === 'aquarium') {
    sh =
      rect(11, 12, 98, 67, 10, blue) +
      rect(16, 20, 88, 48, 7, '#c1e9f7') +
      '<path d="M20 65Q30 48 35 65M90 65Q78 42 75 65" stroke="#72bca0" stroke-width="5" fill="none"/><ellipse cx="61" cy="43" rx="14" ry="8" fill="#f5af64"/><path d="M49 43l-12-9v18z" fill="#f5af64"/><circle cx="68" cy="41" r="2" fill="#6e4f70"/>' +
      rect(12, 12, 96, 9, 3, outline);
  } else if (id === 'swing3' || id === 'slide3') {
    sh =
      id === 'swing3'
        ? '<path d="M14 80L39 10H81L106 80M40 10H80" fill="none" stroke="#b596d6" stroke-width="7" stroke-linecap="round"/><path d="M48 12V60M72 12V60" stroke="#a88874" stroke-width="3"/>' +
          rect(43, 59, 34, 11, 5, pink)
        : '<path d="M16 79V19H45V79M20 36H43M20 55H43" stroke="#8ccac0" stroke-width="6" fill="none"/><path d="M36 20Q51 20 56 43Q68 75 108 76" stroke="#e9a3cb" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M38 16Q54 18 60 41Q72 72 110 72" stroke="#ffe2ef" stroke-width="5" fill="none" stroke-linecap="round"/>';
  } else if (id === 'dogbed3') {
    sh =
      ellipse(60, 57, 53, 25, purple) +
      ellipse(60, 52, 43, 17, pink) +
      ellipse(60, 49, 35, 12, '#ffe3ef') +
      '<g fill="#fff8"><circle cx="56" cy="47" r="3"/><circle cx="64" cy="47" r="3"/><ellipse cx="60" cy="53" rx="6" ry="4"/></g>';
  } else if (id === 'ball3') {
    sh =
      ellipse(60, 46, 29, 29, '#cbe76f') +
      '<path d="M41 23Q72 46 42 69M80 23Q48 46 80 69" fill="none" stroke="#fff6cf" stroke-width="4"/>';
  } else if (id === 'tent') {
    sh =
      '<path d="M12 78L60 5L108 78Z" fill="#e8a7d8" stroke="#a773b8" stroke-width="3"/><path d="M43 78L60 27L77 78Z" fill="#fff2ce"/><path d="M60 7V27" stroke="#a773b8" stroke-width="3"/>';
  } else if (id === 'teddy') {
    sh =
      ellipse(60, 57, 22, 25, '#dbac84') +
      ellipse(43, 24, 10, 10, '#dbac84') +
      ellipse(77, 24, 10, 10, '#dbac84') +
      ellipse(60, 35, 24, 23, '#e6bd96') +
      ellipse(60, 43, 13, 9, pale) +
      ellipse(53, 32, 3, 3, outline) +
      ellipse(67, 32, 3, 3, outline) +
      ellipse(60, 40, 4, 3, outline) +
      ellipse(40, 63, 11, 13, '#d6a27c') +
      ellipse(80, 63, 11, 13, '#d6a27c');
  } else if (id === 'giftbox') {
    sh =
      rect(20, 30, 80, 49, 6, pink) +
      rect(15, 22, 90, 15, 5, '#efbfdc') +
      rect(54, 22, 12, 57, 0, '#f6d67d', 'none', 0) +
      '<path d="M60 24Q19 -1 32 15Q42 28 60 24Q101 -1 88 15Q78 28 60 24Z" fill="#f6d67d" stroke="#d7ac65" stroke-width="2"/>';
  } else if (id === 'balloons') {
    sh =
      '<path d="M60 81L35 31M60 81L61 19M60 81L86 33" stroke="#9a79a6" stroke-width="2"/>' +
      ellipse(35, 27, 16, 22, pink) +
      ellipse(61, 22, 16, 22, purple) +
      ellipse(86, 29, 16, 22, blue);
  } else if (id === 'cake3') {
    sh =
      '<path d="M29 42H91L80 78H40Z" fill="#e7bc80" stroke="#b48175" stroke-width="2"/><path d="M26 44Q14 27 43 24Q45 12 60 12Q75 13 77 24Q106 30 94 44Z" fill="#ed9fc6" stroke="#bc7eaa" stroke-width="2"/><circle cx="60" cy="10" r="7" fill="#d95474"/>';
  } else if (id === 'juice3') {
    sh =
      '<path d="M40 24H80L75 78H45Z" fill="#f6b96d" stroke="#c88e77" stroke-width="2"/><path d="M58 28V8H72" fill="none" stroke="#c38dd1" stroke-width="5"/><circle cx="60" cy="51" r="12" fill="#fff3b7"/>';
  } else {
    sh =
      rect(24, 12, 72, 62, 10, pale) +
      rect(30, 18, 60, 50, 8, purple) +
      '<path d="M36 58L53 35 64 49 76 28 84 58Z" fill="#e9d3ef"/><circle cx="43" cy="29" r="7" fill="#ffdf90"/>';
  }
  return `<svg viewBox="0 0 120 90" aria-hidden="true">${sh}</svg>`;
}
function roomBackdrop3(k, theme) {
  let palettes = [
      ['#f1d1ef', '#f2cba8'],
      ['#c9e5f9', '#efcfb0'],
      ['#cce9d6', '#ebc9a7'],
      ['#ded1f4', '#f2c4d8'],
    ],
    p =
      palettes[
        ((theme || 0) + ({ bathroom: 1, artroom: 2, playroom: 3, musicroom: 1 }[k] || 0)) % palettes.length
      ],
    g = k === 'garden';
  return `<svg class="room-bg" viewBox="0 0 800 500" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="rv3wall" x2="0" y2="1"><stop stop-color="${p[0]}"/><stop offset="1" stop-color="#fff6ee"/></linearGradient><linearGradient id="rv3floor" x2="0" y2="1"><stop stop-color="${p[1]}"/><stop offset="1" stop-color="#f5dec7"/></linearGradient></defs>${g ? `<rect width="800" height="300" fill="#b9e8fa"/><circle cx="670" cy="82" r="43" fill="#ffefab"/><g fill="#fff9"><ellipse cx="110" cy="65" rx="65" ry="23"/><ellipse cx="155" cy="52" rx="40" ry="29"/><ellipse cx="450" cy="85" rx="62" ry="20"/></g><path d="M0 265Q130 140 270 252T520 230T800 248V500H0Z" fill="#a0d7a5"/><path d="M0 332Q220 260 420 332T800 308V500H0Z" fill="#bde5ab"/><path d="M320 500Q400 370 420 325Q495 375 560 500Z" fill="#f6dfb5"/><g fill="#86c896"><circle cx="46" cy="215" r="65"/><circle cx="755" cy="206" r="70"/></g><path d="M45 230v99M755 225v100" stroke="#c39a79" stroke-width="15" stroke-linecap="round"/>` : `<rect width="800" height="320" fill="url(#rv3wall)"/><path d="M0 320H800V500H0Z" fill="url(#rv3floor)"/><path d="M0 318H800" stroke="#fff9" stroke-width="9"/><g stroke="#bb977f" stroke-width="2" opacity=".24"><path d="M0 370H800M0 432H800M120 320L0 500M250 320L190 500M400 320V500M550 320L610 500M680 320L800 500"/></g>${playhouseWallArt(k)}<rect x="286" y="32" width="228" height="156" rx="20" fill="#fff8ea" stroke="#c8a5d7" stroke-width="6"/><rect x="299" y="46" width="202" height="130" rx="13" fill="#b5def5"/><path d="M299 131Q355 76 402 135T501 118V176H299Z" fill="#a1d1a2"/><circle cx="465" cy="74" r="19" fill="#fff1ac"/><path d="M400 46V176M299 111H501" stroke="#fff8ea" stroke-width="7"/><path d="M279 30Q247 112 277 191L316 191Q290 106 319 30M481 30Q510 106 484 191L523 191Q553 112 521 30" fill="#efb6d8" stroke="#d3a2d0" stroke-width="3"/><rect x="710" y="132" width="60" height="180" rx="13" fill="#f0d9bc" stroke="#d0b493" stroke-width="3"/><circle cx="721" cy="230" r="5" fill="#bd987c"/>`}</svg>`;
}
const size3 = (id) =>
  playhousePieces[id]?.[2] ||
  {
    bed: 33,
    sofa: 32,
    beanbag3: 19,
    chair3: 20,
    table3: 30,
    desk: 26,
    vanity: 23,
    counter3: 32,
    fridge3: 20,
    stove3: 25,
    books: 23,
    shelf3: 23,
    computer: 23,
    rug: 38,
    lamp: 13,
    plant: 14,
    flowers: 13,
    tv: 25,
    piano: 28,
    aquarium: 22,
    swing3: 32,
    slide3: 32,
    dogbed3: 23,
    ball3: 11,
    tent: 25,
    teddy: 12,
    giftbox: 15,
    balloons: 14,
    art: 16,
    cake3: 10,
    juice3: 9,
  }[id] ||
  19;
const characterArt3 = (n) =>
  `<img src="${ART[n] || ART.Rori}" alt="" draggable="false"><svg class="body3" viewBox="0 0 100 82" aria-hidden="true"><path d="M30 8Q50 1 70 8L87 30 76 40 68 28V60H32V28L24 40 13 30Z" fill="${shirts3[people3.indexOf(n)] || '#bea3e4'}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M34 58H66L70 73H55L50 65 45 73H30Z" fill="#7f6c9c"/><rect x="25" y="71" width="23" height="9" rx="4" fill="#fff4e6"/><rect x="52" y="71" width="23" height="9" rx="4" fill="#fff4e6"/><path d="M50 19l4 7 8 1-6 5 2 7-8-4-8 4 2-7-6-5 8-1z" fill="#fff9"/></svg><span class="name3">${n}</span>`;
function renderObjects3() {
  let r = room3();
  return (
    r.items
      .map(
        (o) =>
          `<button class="rv3-object ${roomSel3 === 'f_' + o.id ? 'active' : ''}" data-object3="f_${o.id}" data-act="v3select:f_${o.id}" aria-label="Move ${safeText(catalog[o.id][1])}" style="left:${o.x}%;top:${o.y}%;width:${size3(o.id)}%;z-index:${o.id === 'rug' ? 1 : Math.round(o.y)}">${furnitureSVG3(o.id)}</button>`,
      )
      .join('') +
    Object.entries(r.people)
      .map(
        ([n, o]) =>
          `<button class="rv3-object rv3-character ${['Lily', 'Thor'].includes(n) ? 'rv3-dog' : ''} ${roomSel3 === 'p_' + n ? 'active' : ''}" data-object3="p_${n}" data-act="v3select:p_${n}" aria-label="Move ${n}" style="left:${o.x}%;top:${o.y}%;width:${['Lily', 'Thor'].includes(n) ? 13 : 15}%;z-index:${Math.round(o.y) + 1}">${characterArt3(n)}</button>`,
      )
      .join('')
  );
}
function redrawRoom3() {
  let e = $('#room3');
  if (e) e.innerHTML = roomBackdrop3(studio3().room, room3().theme) + renderObjects3();
}
function roomTip3(t) {
  let el = $('#roomtip3');
  if (el) el.innerHTML = '<b>👆</b><span>' + safeText(t) + '</span>';
}
function selectRoom3(key) {
  if (!object3(key)) return;
  roomSel3 = key;
  if (key.startsWith('p_')) character3 = key.slice(2);
  let n = key.startsWith('p_') ? key.slice(2) : catalog[key.slice(2)]?.[1];
  if (roomMode3 === 'play' && key.startsWith('f_')) {
    playRoom3(key.slice(2));
    return;
  }
  rerender();
  roomTip3(n + ' selected! Drag it, or tap an empty spot.');
}
function playRoom3(id) {
  let r = room3(),
    it = r.items.find((o) => o.id === id);
  if (!it) return;
  if (!r.people[character3]) character3 = 'Rori';
  if (!r.people[character3]) r.people[character3] = { x: 50, y: 88 };
  moveObject3('p_' + character3, it.x, Math.min(94, it.y + 8));
  syncRoom3();
  redrawRoom3();
  let msgs = {
    bed: 'Time for a cozy nap!',
    sofa: 'Movie night!',
    tv: 'The show is starting!',
    cake3: 'Yum! A delicious cupcake.',
    juice3: 'A refreshing juice!',
    ball3: 'Fetch!',
    swing3: 'Wheee! Swing time!',
    slide3: 'Wheee! Down the slide!',
    dogbed3: 'A cozy place for the pups.',
    stove3: 'Something delicious is cooking.',
    fridge3: 'Snack time!',
    piano: 'Play a little music!',
    lamp: 'Let’s brighten the room.',
    books: 'Story time!',
    teddy: 'A big teddy hug!',
    giftbox: 'A surprise for you!',
    aquarium: 'Look at the fish!',
    flowers: 'Beautiful flowers!',
    plant: 'Let’s water the plant!',
  };
  roomTip3(character3 + ': ' + (msgs[id] || 'This is fun!'));
  let el = $('#room3');
  if (el) {
    let b = [...el.querySelectorAll('[data-object3]')].find((x) => x.dataset.object3 === 'p_' + character3);
    if (b) b.classList.add('hop');
    let fx = document.createElement('span');
    fx.className = 'rv3-move-effect';
    fx.textContent = ['ball3', 'swing3', 'slide3'].includes(id) ? '⭐' : id === 'cake3' ? '💗' : '✨';
    fx.style.left = it.x + '%';
    fx.style.top = Math.max(8, it.y - 25) + '%';
    el.append(fx);
    setTimeout(() => fx.remove(), 950);
  }
  sound(660);
}
const groups3 = {
  all: null,
  furniture: [
    'bed',
    'sofa',
    'beanbag3',
    'chair3',
    'table3',
    'desk',
    'vanity',
    'rug',
    'lamp',
    'books',
    'shelf3',
    'plant',
    'flowers',
  ],
  kitchen: ['fridge3', 'stove3', 'counter3', 'table3', 'chair3', 'cake3', 'juice3'],
  fun: [
    'tv',
    'piano',
    'aquarium',
    'tent',
    'teddy',
    'giftbox',
    'balloons',
    'computer',
    'swing3',
    'slide3',
    'dogbed3',
    'ball3',
    'art',
  ],
};
house = function () {
  let st = studio3(),
    r = room3(),
    ids = groups3[shopGroup3] || Object.keys(catalog).filter((k) => catalog[k][3] === 'room');
  return (
    head('🏡 Rori’s Playhouse', 'Your rooms, your stories. Move everything!') +
    `<section class="rv3-studio"><div class="rv3-tabs">${Object.entries(roomNames3)
      .map(([k, n]) => `<button class="${st.room === k ? 'on' : ''}" data-act="v3room:${k}">${n}</button>`)
      .join(
        '',
      )}</div><div class="rv3-tabs"><button class="${roomMode3 === 'decorate' ? 'on' : ''}" data-act="v3mode:decorate">🪑 Decorate</button><button class="${roomMode3 === 'play' ? 'on' : ''}" data-act="v3mode:play">💗 Play with friends</button></div><div class="rv3-tip" id="roomtip3"><b>👆</b><span>${roomMode3 === 'decorate' ? 'Tap furniture in the shop to add it. <strong>Drag it anywhere in your room.</strong>' : 'Choose a friend below, then tap a bed, toy or snack to play!'}</span></div><div class="rv3-room" id="room3" aria-label="Interactive dollhouse room">${roomBackdrop3(st.room, r.theme)}${renderObjects3()}</div><div class="rv3-room-action">${btn('🎨 Change walls', 'v3wall', 'secondary')}${btn('📦 Put away selected', 'v3putaway', 'secondary', roomSel3 ? '' : 'disabled')}${state.stars.includes('house') ? '' : btn('⭐ Find star', 'star:house', 'gold')}</div><div class="rv3-subhead"><h3>Friends & family</h3><span class="small">Tap to bring them in →</span></div><div class="rv3-tray">${people3.map((n) => `<button class="${r.people[n] ? 'on' : ''}" data-act="v3cast:${n}"><img src="${ART[n] || ART.Rori}" alt="">${n}<small>${r.people[n] ? 'In room' : 'Invite'}</small></button>`).join('')}</div><div class="rv3-subhead"><h3>Furniture shop</h3><span class="small">Tap to add · drag to move</span></div><div class="rv3-tabs">${[
      ['all', 'All'],
      ['furniture', 'Furniture'],
      ['kitchen', 'Kitchen'],
      ['fun', 'Toys & fun'],
    ]
      .map(([k, n]) => `<button class="${shopGroup3 === k ? 'on' : ''}" data-act="v3shop:${k}">${n}</button>`)
      .join(
        '',
      )}</div><div class="rv3-tray">${ids.map((id) => `<button class="${r.items.some((o) => o.id === id) ? 'on' : ''}" data-act="v3add:${id}">${furnitureSVG3(id)}${safeText(catalog[id][1])}<small>${r.items.some((o) => o.id === id) ? 'Move' : owned(id) ? 'Owned' : '🪙 ' + catalog[id][2]}</small></button>`).join('')}</div></section>`
  );
};
// The actual dessert and icing change color. Every freehand stroke and stamp is clipped to the dessert.
const typeNames3 = { cupcake: 'Cupcake', cookie: 'Cookie', cake: 'Cake' };
function draft3() {
  let st = studio3();
  return st.drafts[st.type];
}
const geometry3 = {
  cupcake: {
    base: 'M136 166H284L262 275Q210 290 158 275Z',
    icing:
      'M134 169Q109 156 124 134Q128 117 155 111Q150 91 178 82Q173 57 210 38Q247 57 242 82Q270 91 265 111Q292 117 296 134Q311 156 286 169Z',
  },
  cookie: { base: 'M210 43A117 117 0 1 1 209.99 43Z', icing: 'M210 57A103 103 0 1 1 209.99 57Z' },
  cake: {
    base: 'M80 183Q80 166 105 166H315Q340 166 340 183V267Q210 294 80 267Z M130 104Q130 86 155 86H265Q290 86 290 104V185Q210 207 130 185Z',
    icing:
      'M80 183Q210 205 340 183V205Q327 219 313 205Q300 240 281 207Q265 225 248 211Q231 237 214 213Q197 239 180 212Q163 224 146 208Q130 238 113 206Q97 219 80 205Z M130 104Q210 119 290 104V127Q277 145 264 126Q251 156 237 128Q223 143 210 131Q196 156 182 128Q168 145 154 126Q141 140 130 127Z',
  },
};
function stampSvg3(m) {
  let s = m.size,
    c = m.c,
    kind = m.kind;
  let art =
    kind === 'star'
      ? `<path d="M0 -12L3.5 -3.5 12 -3 5.5 2.5 8 11 0 6 -8 11 -5.5 2.5 -12 -3 -3.5 -3.5Z" fill="${c}" stroke="#fff8" stroke-width="1.2"/>`
      : kind === 'heart'
        ? `<path d="M0 11C-5 6 -15 0 -11 -7Q-6 -14 0 -5Q6 -14 11 -7C15 0 5 6 0 11Z" fill="${c}" stroke="#fff8" stroke-width="1"/>`
        : kind === 'sprinkle'
          ? `<g stroke="${c}" stroke-width="3.5" stroke-linecap="round"><path d="M-9 -7l5 3M4 -9l-2 5M-4 5l5 4M8 3l3-4"/></g>`
          : kind === 'cherry'
            ? `<path d="M0 -2Q-1 -14 11 -13" fill="none" stroke="#60926a" stroke-width="2.5"/><circle cx="0" cy="2" r="9" fill="${c}"/><circle cx="-3" cy="-1" r="2" fill="#fff9"/>`
            : kind === 'flower'
              ? `<g fill="${c}"><circle cx="0" cy="-7" r="6"/><circle cx="7" cy="-1" r="6"/><circle cx="4" cy="7" r="6"/><circle cx="-4" cy="7" r="6"/><circle cx="-7" cy="-1" r="6"/></g><circle r="4" fill="#fff0a0"/>`
              : kind === 'bow'
                ? `<path d="M0 0Q-19 -15 -12 0Q-19 15 0 0Q19 15 12 0Q19 -15 0 0Z" fill="${c}" stroke="#fff8" stroke-width="1"/><circle r="3" fill="#fff7dd"/>`
                : `<circle r="7" fill="${c}" stroke="#fff8" stroke-width="1.5"/><circle cx="-2.5" cy="-2.5" r="2" fill="#fff9"/>`;
  return `<g transform="translate(${m.x} ${m.y}) scale(${s / 24})">${art}</g>`;
}
function lineSvg3(m) {
  let path = m.pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  if (m.pts.length === 1) path += ' l.01 0';
  return `<path d="${path}" fill="none" stroke="${m.c}" stroke-width="${m.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const marksSvg3 = (d) => d.marks.map((m) => (m.t === 'line' ? lineSvg3(m) : stampSvg3(m))).join('');
function dessertSVG3(d, key = 'live3', interactive = false) {
  let g = geometry3[d.type] || geometry3.cupcake,
    clip = 'rv3clip' + key,
    extra =
      d.type === 'cake'
        ? `<ellipse cx="210" cy="183" rx="130" ry="23" fill="${d.iced ? d.icing : d.base}" opacity=".94"/><ellipse cx="210" cy="104" rx="80" ry="17" fill="${d.iced ? d.icing : d.base}" opacity=".97"/>`
        : '',
    detail =
      d.type === 'cupcake'
        ? '<path d="M152 177L169 267M181 177L189 278M239 177L231 278M268 177L251 267" stroke="#fff7" stroke-width="6" stroke-linecap="round"/><path d="M143 138Q210 158 277 138M169 106Q210 119 251 106M185 76Q210 86 235 76" stroke="#fff5" stroke-width="4" stroke-linecap="round" fill="none"/>'
        : d.type === 'cookie'
          ? '<circle cx="210" cy="160" r="108" fill="none" stroke="#fff5" stroke-width="3"/>'
          : '<path d="M92 248Q210 271 328 248M141 165Q210 184 279 165" stroke="#fff6" stroke-width="4" fill="none"/>';
  return `<svg ${interactive ? 'id="dessert3" class="rv3-dessert" data-draw3="yes" tabindex="0" role="img" aria-label="Decorate your ' + typeNames3[d.type] + '"' : 'aria-hidden="true"'} viewBox="0 0 420 320" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${clip}"><path d="${g.base}"/>${d.type === 'cupcake' ? `<path d="${g.icing}"/>` : ''}</clipPath></defs><ellipse cx="210" cy="296" rx="150" ry="13" fill="#a0789f22"/><ellipse cx="210" cy="289" rx="151" ry="18" fill="#fff5e6" stroke="#e0b9d4" stroke-width="3"/><path d="${g.base}" fill="${d.base}" stroke="#a66d8955" stroke-width="2.5" stroke-linejoin="round"/>${extra}${d.type === 'cupcake' || d.iced ? `<path d="${g.icing}" fill="${d.iced ? d.icing : d.base}" stroke="#fff5" stroke-width="2" stroke-linejoin="round"/>` : ''}${detail}<g ${interactive ? 'id="marks3"' : ''} clip-path="url(#${clip})">${marksSvg3(d)}</g></svg>`;
}
function checkpoint3() {
  undo3.push({ type: studio3().type, draft: clone3(draft3()) });
  if (undo3.length > 24) undo3.shift();
}
function fill3(c) {
  if (!c3.includes(c)) return;
  let d = draft3();
  penColor3 = c;
  if (paintTool3 === 'base') {
    checkpoint3();
    d.base = c;
  } else if (paintTool3 === 'icing') {
    checkpoint3();
    d.icing = c;
    d.iced = true;
  }
  save();
}
function appendMark3(m) {
  let d = draft3();
  if (d.marks.length >= 100) {
    toast('Your dessert is full! Use Undo or clear decorations.');
    return false;
  }
  checkpoint3();
  d.marks.push(m);
  return true;
}
function undoMark3() {
  while (undo3.length) {
    let x = undo3.pop();
    if (x.type === studio3().type) {
      studio3().drafts[x.type] = x.draft;
      save();
      return true;
    }
  }
  return false;
}
function saveDessert3() {
  let st = studio3();
  st.gallery.unshift(clone3(draft3()));
  st.gallery = st.gallery.slice(0, 12);
  save();
  confetti();
  sound(830);
}
const paintTips3 = {
  base: 'Choose a color below. The cake or cookie itself changes color.',
  icing: 'Choose a frosting color below to cover your treat.',
  pipe: 'Choose an icing color and size. Draw directly on your dessert with your finger!',
  stamp: 'Choose a decoration, then tap anywhere on your dessert to place it.',
};
const decorKinds3 = [
  ['star', '⭐'],
  ['heart', '💗'],
  ['sprinkle', '🎉'],
  ['cherry', '🍒'],
  ['flower', '🌸'],
  ['pearl', '⚪'],
  ['bow', '🎀'],
];
function bakerDesign3() {
  let st = studio3(),
    d = draft3(),
    activeColor = paintTool3 === 'base' ? d.base : paintTool3 === 'icing' ? d.icing : penColor3;
  return (
    head('🧁 Rori’s Bakery Studio', 'Bake, frost and design whatever you imagine.') +
    `<section class="rv3-studio"><div class="rv3-tabs"><button class="on" data-act="v3bakeview:design">🎨 Design bakery</button><button data-act="v3bakeview:orders">🛎️ Customer orders</button></div><div class="rv3-tabs">${Object.entries(
      typeNames3,
    )
      .map(
        ([k, n], i) =>
          `<button class="${st.type === k ? 'on' : ''}" data-act="v3type:${k}">${['🧁', '🍪', '🎂'][i]} ${n}</button>`,
      )
      .join(
        '',
      )}</div><div class="rv3-tip"><b>👇</b><span>${paintTips3[paintTool3]}</span></div><div class="rv3-surface"><span class="surface-label">YOUR ${typeNames3[st.type].toUpperCase()}</span>${dessertSVG3(d, 'live3', true)}</div><div class="rv3-painttools">${[
      ['base', '🍪', 'Cake color'],
      ['icing', '🎨', 'Frosting'],
      ['pipe', '✍️', 'Pipe icing'],
      ['stamp', '✨', 'Decorate'],
    ]
      .map(
        ([k, e, n]) =>
          `<button class="${paintTool3 === k ? 'on' : ''}" data-act="v3tool:${k}"><b>${e}</b>${n}</button>`,
      )
      .join(
        '',
      )}</div><div class="rv3-subhead"><h3>${paintTool3 === 'base' ? 'Pick the treat color' : paintTool3 === 'icing' ? 'Pick a frosting color' : 'Choose a decorating color'}</h3><span class="small">${cNames3[c3.indexOf(activeColor)] || ''}</span></div><div class="rv3-colors">${c3.map((c, i) => `<button class="${activeColor === c ? 'on' : ''}" data-act="v3color:${i}" aria-label="${cNames3[i]}" style="background:${c}">${activeColor === c ? '✓' : ''}</button>`).join('')}</div>${
      paintTool3 === 'pipe'
        ? `<div class="rv3-picks">${[
            [5, 'Thin'],
            [12, 'Medium'],
            [22, 'Thick'],
          ]
            .map(
              ([w, n]) =>
                `<button class="${penSize3 === w ? 'on' : ''}" data-act="v3width:${w}">${n}</button>`,
            )
            .join('')}</div>`
        : ''
    }${paintTool3 === 'stamp' ? `<div class="rv3-picks">${decorKinds3.map(([k, e]) => `<button class="${stampKind3 === k ? 'on' : ''}" data-act="v3stamp:${k}" aria-label="${k}">${e}</button>`).join('')}</div>` : ''}<div class="rv3-room-action">${btn('↶ Undo', 'v3undo', 'secondary')}${btn('Clear decorations', 'v3clear', 'secondary')}${btn('💗 Save creation', 'v3savecake', 'gold')}${state.stars.includes('bakery') ? '' : btn('⭐ Shiny star', 'star:bakery', 'gold')}</div><div class="rv3-subhead"><h3>My bakery display</h3><span class="small">${st.gallery.length} saved</span></div><div class="rv3-gallery">${st.gallery.length ? st.gallery.map((g, i) => `<button data-act="v3loadcake:${i}" aria-label="Open saved ${typeNames3[g.type]} ${i + 1}">${dessertSVG3(g, 'saved' + i)}${typeNames3[g.type]}</button>`).join('') : '<span class="empty">Your saved cupcakes, cookies and cakes will appear here.</span>'}</div></section>`
  );
}
bakery = function () {
  if (bakeryMode3 === 'orders')
    return (
      `<div class="rv3-tabs"><button data-act="v3bakeview:design">‹ Decorating studio</button><button class="on" data-act="v3bakeview:orders">🛎️ Customer orders</button></div>` +
      oldBakery3()
    );
  return bakerDesign3();
};
function dessertPoint3(svg, e) {
  try {
    let p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    let q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [clamp3(q.x, 0, 420), clamp3(q.y, 0, 320)];
  } catch (err) {
    let r = svg.getBoundingClientRect();
    return [
      clamp3(((e.clientX - r.left) / r.width) * 420, 0, 420),
      clamp3(((e.clientY - r.top) / r.height) * 320, 0, 320),
    ];
  }
}
function insideDessert3(d, p) {
  let [x, y] = p;
  if (d.type === 'cookie') return Math.hypot(x - 210, y - 160) <= 117;
  if (d.type === 'cake')
    return (x >= 80 && x <= 340 && y >= 174 && y <= 278) || (x >= 130 && x <= 290 && y >= 90 && y <= 200);
  return (
    (y >= 166 && y <= 282 && x >= 136 + (y - 166) * 0.17 && x <= 284 - (y - 166) * 0.17) ||
    (y >= 38 &&
      y <= 171 &&
      Math.abs(x - 210) < (y < 82 ? (y - 38) * 0.85 + 8 : y < 116 ? 40 + (y - 82) * 1.15 : 90))
  );
}
function refreshMarks3() {
  let el = $('#marks3');
  if (el) el.innerHTML = marksSvg3(draft3());
}
// Pointer controls: touch, pen and mouse; no drag-and-drop HTML API needed on iOS.
function roomPoint3(e, scene) {
  let r = scene.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
}
function updateObjectElement3(el, key) {
  let p = object3(key);
  if (p && el) {
    el.style.left = p.x + '%';
    el.style.top = p.y + '%';
    el.style.zIndex = key === 'f_rug' ? 1 : String(Math.round(p.y) + (key.startsWith('p_') ? 1 : 0));
  }
}
document.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  let obj = e.target.closest?.('[data-object3]');
  if (page === 'house' && obj) {
    let sc = $('#room3'),
      key = obj.dataset.object3,
      p = object3(key);
    if (!sc || !p) return;
    drag3 = {
      id: e.pointerId,
      key,
      el: obj,
      scene: sc,
      sx: e.clientX,
      sy: e.clientY,
      start: { ...p },
      moved: false,
    };
    try {
      obj.setPointerCapture(e.pointerId);
    } catch (err) {}
    return;
  }
  let svg = e.target.closest?.('[data-draw3]');
  if (page === 'bakery' && bakeryMode3 === 'design' && svg && ['pipe', 'stamp'].includes(paintTool3)) {
    let p = dessertPoint3(svg, e);
    if (!insideDessert3(draft3(), p)) return;
    e.preventDefault();
    if (paintTool3 === 'stamp') {
      if (appendMark3({ t: 'stamp', kind: stampKind3, c: penColor3, x: p[0], y: p[1], size: 24 })) {
        refreshMarks3();
        save();
        sound(650);
      }
      return;
    }
    let m = { t: 'line', c: penColor3, w: penSize3, pts: [p] };
    if (!appendMark3(m)) return;
    paint3 = { id: e.pointerId, svg, m };
    try {
      svg.setPointerCapture(e.pointerId);
    } catch (err) {}
    refreshMarks3();
  }
});
document.addEventListener(
  'pointermove',
  (e) => {
    if (drag3 && e.pointerId === drag3.id) {
      let d = drag3,
        r = d.scene.getBoundingClientRect(),
        dx = e.clientX - d.sx,
        dy = e.clientY - d.sy;
      if (Math.abs(dx) + Math.abs(dy) > 5) {
        d.moved = true;
        d.el.classList.add('dragging');
      }
      if (d.moved) {
        e.preventDefault();
        moveObject3(d.key, d.start.x + (dx / r.width) * 100, d.start.y + (dy / r.height) * 100);
        updateObjectElement3(d.el, d.key);
        d.el.style.zIndex = '120';
      }
      return;
    }
    if (paint3 && e.pointerId === paint3.id) {
      e.preventDefault();
      let p = dessertPoint3(paint3.svg, e),
        pts = paint3.m.pts,
        last = pts.at(-1);
      if (pts.length < 220 && Math.hypot(p[0] - last[0], p[1] - last[1]) >= 1.5) {
        pts.push(p);
        refreshMarks3();
      }
    }
  },
  { passive: false },
);
function endPointer3(e) {
  if (drag3 && drag3.id === e.pointerId) {
    let d = drag3;
    drag3 = null;
    d.el.classList.remove('dragging');
    if (d.moved) {
      suppress3 = Date.now() + 400;
      roomSel3 = d.key;
      if (d.key.startsWith('p_')) character3 = d.key.slice(2);
      syncRoom3();
      updateObjectElement3(d.el, d.key);
      redrawRoom3();
      roomTip3('Great! Move anything else you like.');
    }
  }
  if (paint3 && paint3.id === e.pointerId) {
    paint3 = null;
    save();
    sound(610);
  }
}
document.addEventListener('pointerup', endPointer3);
document.addEventListener('pointercancel', endPointer3);
document.addEventListener('click', (e) => {
  if (page !== 'house' || Date.now() < suppress3) return;
  let sc = $('#room3');
  if (!sc || !sc.contains(e.target) || e.target.closest?.('[data-object3]') || !roomSel3) return;
  let p = roomPoint3(e, sc);
  moveObject3(roomSel3, p.x, p.y);
  syncRoom3();
  redrawRoom3();
  roomTip3('Moved! Drag or tap another spot.');
});
// Show an illustrated how-to before the game ever starts.
const teach3 = {
  gem: {
    demo: '💎 💗 💎 💎',
    steps: [
      ['👀', 'Find three gems that could line up.'],
      ['👆', 'Tap one of the glowing gems, then the other.'],
      ['✨', 'Three matching gems disappear. Collect 36 to win!'],
    ],
    brief: 'Tap two neighboring gems to make a line of three. Hint highlights a working swap.',
  },
  dash: {
    demo: '⭐　☁️　⭐',
    steps: [
      ['⬇️', 'Watch the stars move down toward Rori.'],
      ['👆', 'Tap Left, Middle or Right to move into that lane.'],
      ['🌈', 'Catch stars until you reach the rainbow.'],
    ],
    brief: 'Tap one of the three lanes to catch the falling stars. There is no penalty for a miss.',
  },
  trail: {
    demo: '👧　·　💎　🚪',
    steps: [
      ['💎', 'Tap a treasure or a path square to walk there.'],
      ['🗝️', 'Collect all three treasures.'],
      ['🌈', 'Tap the rainbow door to finish.'],
    ],
    brief: 'Tap a path square or treasure and Rori will walk there. Find all three, then go to the door.',
  },
  memory: {
    demo: '🌈　❔　🌈',
    steps: [
      ['👆', 'Tap one card to turn it over.'],
      ['👆', 'Tap another card. Find two pictures that match.'],
      ['🏆', 'Remember the pictures and find all six pairs.'],
    ],
    brief: 'Turn over two cards at a time. Match all six pairs.',
  },
  bubble: {
    demo: '🫧　🫧　🫧',
    steps: [
      ['👀', 'Look for the bubbles in the play area.'],
      ['👆', 'Tap a bubble to pop it. More appear!'],
      ['⭐', 'Pop as many as you want in 20 seconds.'],
    ],
    brief: 'Tap the floating bubbles! The clock starts only when you press Play.',
  },
  rhythm: {
    demo: '🟣　🟩　⭐',
    steps: [
      ['👀', 'Watch the dot move along the bar.'],
      ['👆', 'Tap the big button when the dot is inside the green area.'],
      ['🎵', 'Try eight times and collect your stars.'],
    ],
    brief: 'Tap the button when the moving dot reaches the green area.',
  },
};
function lesson3(id) {
  if (!teach3[id]) return;
  clearGame();
  arcadeChoice = id;
  page = 'arcade';
  render();
  let z = zone(),
    a = $('#arcgame'),
    t = teach3[id];
  if (a) a.style.display = 'none';
  if (z)
    z.innerHTML = `<div class="rv3-how"><h2>${games2[id][0]} ${games2[id][1]}</h2><p class="small">Here’s how to play.</p><div class="demo">${t.demo}</div><div class="steps">${t.steps.map(([e, n], i) => `<div class="step"><b>${e}</b><span>${i + 1}. ${n}</span></div>`).join('')}</div>${btn('▶ Let’s try it!', 'v3start:' + id, 'gold full')}${btn('Choose a different game', 'v2arcback', 'secondary full')}</div>`;
  window.scrollTo(0, 0);
}
arcade = function () {
  let out = oldArcade3();
  if (arcadeChoice && teach3[arcadeChoice])
    out = out.replace(
      '<div class="v2-panel" id="playzone">',
      `<div class="rv3-helpbar"><span>${teach3[arcadeChoice].brief}</span>${btn('💡 Show me', 'v3how:' + arcadeChoice, 'secondary')}</div><div class="v2-panel" id="playzone">`,
    );
  return out;
};
gemStart = function () {
  oldGemStart3();
  if (game?.type === 'gem2') {
    game.hint = gemHint(game.board) || [];
    game.message = 'First move: tap the two glowing gems, one after the other.';
    gemDraw();
  }
};
function route3(g, target) {
  let seen = new Set([g.pos]),
    q = [[g.pos]];
  while (q.length) {
    let p = q.shift(),
      at = p.at(-1);
    if (at === target) return p.slice(1);
    for (let k of [at - 7, at + 7, at - 1, at + 1])
      if (near(at, k, 7) && g.cells[k] && !seen.has(k)) {
        seen.add(k);
        q.push([...p, k]);
      }
  }
  return [];
}
let walk3 = 0;
mazeMove = function (i) {
  let g = game;
  if (g?.type !== 'maze2' || !Number.isInteger(i) || !g.cells[i] || i === g.pos) return;
  let seq = route3(g, i);
  if (!seq.length) return;
  let token = ++walk3;
  function step() {
    if (game !== g || walk3 !== token || !seq.length) return;
    oldMazeMove3(seq.shift());
    if (seq.length && game === g) later(step, 125);
  }
  step();
};
mazeDraw = function () {
  oldMazeDraw3();
  let g = game,
    z = zone();
  if (g?.type !== 'maze2' || !z) return;
  let text =
    g.got.length === 3
      ? 'All treasures found! Tap the rainbow door.'
      : 'Tap a treasure, or any path square, and your friend will walk there.';
  let msg = z.querySelector('.play-info');
  if (msg) msg.textContent = text;
  z.insertAdjacentHTML(
    'beforeend',
    `<div class="big-controls">${btn('💡 Show next step', 'v3mazehint', 'secondary')}</div>`,
  );
};
navigationHooks.unshift((p) => {
  if (page !== p) {
    drag3 = null;
    paint3 = null;
    walk3++;
    if (p === 'bakery') bakeryMode3 = 'design';
    if (p === 'house') roomSel3 = '';
  }
});
handle = function (a, el) {
  let [cmd, x] = a.split(':'),
    i = Number(x);
  if (cmd === 'v2arc' && teach3[x] && !arcadeChoice) {
    lesson3(x);
    return;
  }
  if (!cmd.startsWith('v3')) return oldHandle3(a, el);
  if (cmd === 'v3how') {
    lesson3(x);
    return;
  }
  if (cmd === 'v3start' && teach3[x]) {
    oldHandle3('v2arc:' + x, el);
    return;
  }
  if (cmd === 'v3mazehint' && game?.type === 'maze2') {
    let g = game,
      t = g.treasures.find((p) => !g.got.includes(p)) ?? 40,
      steps = route3(g, t);
    if (steps.length) mazeMove(steps[0]);
    return;
  }
  if (cmd === 'v3room') {
    setRoom3(x);
    return;
  }
  if (cmd === 'v3mode' && ['decorate', 'play'].includes(x)) {
    roomMode3 = x;
    roomSel3 = '';
    rerender();
    return;
  }
  if (cmd === 'v3wall') {
    room3().theme = (room3().theme + 1) % 4;
    save();
    rerender();
    return;
  }
  if (cmd === 'v3shop' && Object.prototype.hasOwnProperty.call(groups3, x)) {
    shopGroup3 = x;
    rerender();
    return;
  }
  if (cmd === 'v3add') {
    if (addFurniture3(x)) {
      rerender();
      roomTip3('Drag ' + catalog[x][1] + ' to any spot in your room!');
    }
    return;
  }
  if (cmd === 'v3select') {
    if (Date.now() >= suppress3) selectRoom3(x);
    return;
  }
  if (cmd === 'v3putaway') {
    removeFurniture3();
    rerender();
    return;
  }
  if (cmd === 'v3cast' && people3.includes(x)) {
    let r = room3();
    if (!r.people[x]) r.people[x] = { x: 40 + (Object.keys(r.people).length % 4) * 13, y: 87 };
    roomSel3 = 'p_' + x;
    character3 = x;
    save();
    rerender();
    roomTip3(x + ' is here! Drag them or tap a toy in Play mode.');
    return;
  }
  if (cmd === 'v3bakeview' && ['design', 'orders'].includes(x)) {
    bakeryMode3 = x;
    rerender();
    return;
  }
  if (cmd === 'v3type' && geometry3[x]) {
    studio3().type = x;
    undo3 = [];
    save();
    rerender();
    return;
  }
  if (cmd === 'v3tool' && Object.prototype.hasOwnProperty.call(paintTips3, x)) {
    paintTool3 = x;
    if (x === 'base') penColor3 = draft3().base;
    else if (x === 'icing') penColor3 = draft3().icing;
    rerender();
    return;
  }
  if (cmd === 'v3color' && Number.isInteger(i) && c3[i]) {
    fill3(c3[i]);
    rerender();
    sound(590);
    return;
  }
  if (cmd === 'v3width' && [5, 12, 22].includes(i)) {
    penSize3 = i;
    rerender();
    return;
  }
  if (cmd === 'v3stamp' && decorKinds3.some((k) => k[0] === x)) {
    stampKind3 = x;
    rerender();
    return;
  }
  if (cmd === 'v3undo') {
    if (undoMark3()) rerender();
    else toast('Nothing to undo yet.');
    return;
  }
  if (cmd === 'v3clear') {
    checkpoint3();
    draft3().marks = [];
    save();
    rerender();
    return;
  }
  if (cmd === 'v3savecake') {
    saveDessert3();
    rerender();
    toast('💗 Saved in your bakery display!');
    return;
  }
  if (cmd === 'v3loadcake' && studio3().gallery[i]) {
    let d = clone3(studio3().gallery[i]);
    studio3().type = d.type;
    studio3().drafts[d.type] = d;
    undo3 = [];
    save();
    rerender();
    toast('Ready to decorate again!');
    return;
  }
};

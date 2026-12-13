const KEY = 'roriverse-v1';
const fresh = () => ({
  version: 1,
  coins: 1000000,
  momMillionGift: true,
  gems: 0,
  xp: 0,
  inventory: ['rainbow', 'sneakers'],
  outfit: 'rainbow',
  accessory: 'none',
  shoes: 'sneakers',
  room: ['bed', 'plant'],
  pets: {
    Lily: { food: 65, water: 65, fun: 60, clean: 70 },
    Thor: { food: 65, water: 65, fun: 60, clean: 70 },
  },
  island: Array(9).fill(''),
  awards: [],
  counts: {},
  stars: [],
  missionDay: '',
  dailyClaim: '',
  custom: [],
  notes: [],
  read: [],
  pin: '',
  lastGift: '',
  buddy: 'Ryah',
  created: Date.now(),
});
const safeText = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const day = () => {
  let d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
};
const arr = (x) => (Array.isArray(x) ? x : []),
  obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const num = (x, d = 0, max = 9999999) =>
  Number.isFinite(Number(x)) ? Math.max(0, Math.min(max, Math.floor(Number(x)))) : d;
function normalize(v) {
  let d = fresh(),
    s = obj(v);
  if (Number.isFinite(s.created)) d.created = s.created;
  for (let k of ['coins', 'gems', 'xp']) d[k] = num(s[k], d[k]);
  if (s.momMillionGift !== true) d.coins = Math.max(d.coins, 1000000);
  for (let k of ['inventory', 'room', 'awards', 'stars', 'read'])
    d[k] = arr(s[k])
      .filter((x) => typeof x === 'string')
      .slice(0, 200);
  if (!d.inventory.includes('rainbow')) d.inventory.push('rainbow');
  if (!d.inventory.includes('sneakers')) d.inventory.push('sneakers');
  for (let k of ['outfit', 'accessory', 'shoes', 'missionDay', 'dailyClaim', 'lastGift', 'buddy'])
    if (typeof s[k] === 'string') d[k] = s[k].slice(0, 80);
  d.pin = /^\d{4,8}$/.test(s.pin) ? s.pin : '';
  for (const p of ['Lily', 'Thor'])
    for (const k of ['food', 'water', 'fun', 'clean']) d.pets[p][k] = num(obj(obj(s.pets)[p])[k], 65, 100);
  d.island = Array.from({ length: 9 }, (_, i) => String(arr(s.island)[i] || '').slice(0, 30));
  d.counts = Object.fromEntries(
    Object.entries(obj(s.counts))
      .filter(([k]) => /^[a-zA-Z0-9_-]{1,40}$/.test(k))
      .map(([k, v]) => [k, num(v)]),
  );
  d.custom = arr(s.custom)
    .slice(0, 100)
    .filter((x) => x && typeof x.title === 'string')
    .map((x) => ({
      id: String(x.id).slice(0, 80),
      title: x.title.slice(0, 80),
      detail: String(x.detail || '').slice(0, 400),
      reward: num(x.reward, 30, 500),
      status: ['pending', 'done', 'approved'].includes(x.status) ? x.status : 'pending',
    }));
  d.notes = arr(s.notes)
    .slice(0, 100)
    .filter((x) => x && typeof x.text === 'string')
    .map((x) => ({ id: String(x.id).slice(0, 80), text: x.text.slice(0, 400) }));
  d.studio3 = cleanStudio3(s.studio3);
  d.cooking51 = cleanCook51(s.cooking51);
  d.music = readMusicProjects(s.music);
  d.freeArt = cleanFreeArt(s.freeArt);
  return d;
}
let state = fresh(),
  storageOK = true;
try {
  const raw = localStorage.getItem(KEY);
  if (raw) state = normalize(JSON.parse(raw));
} catch (e) {
  storageOK = false;
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    storageOK = true;
  } catch (e) {
    storageOK = false;
  }
}
function syncDay() {
  if (state.missionDay !== day()) {
    state.missionDay = day();
    state.stars = [];
    save();
  }
}
syncDay();

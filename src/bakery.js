function book51() {
  return {
    vanilla: [
      'Vanilla cupcakes',
      'cupcake',
      '#f5c782',
      ['flour', 'sugar', 'butter', 'egg', 'milk', 'powder', 'vanilla'],
    ],
    chocolate: [
      'Chocolate cupcakes',
      'cupcake',
      '#996042',
      ['flour', 'sugar', 'cocoa', 'butter', 'egg', 'milk', 'powder'],
    ],
    cookie: ['Sugar cookies', 'cookie', '#f5c782', ['flour', 'sugar', 'butter', 'egg', 'vanilla', 'powder']],
    chip: [
      'Chocolate chip cookies',
      'cookie',
      '#f5c782',
      ['flour', 'sugar', 'butter', 'egg', 'vanilla', 'chips'],
    ],
    berry: [
      'Strawberry cake',
      'cake',
      '#f49abf',
      ['flour', 'sugar', 'butter', 'egg', 'milk', 'powder', 'berries'],
    ],
    birthday: [
      'Birthday cake',
      'cake',
      '#f5c782',
      ['flour', 'sugar', 'butter', 'egg', 'milk', 'powder', 'vanilla'],
    ],
  };
}
// Save normalization runs before the bakery module initializes.
function portions51(recipe) {
  return recipe[1] === 'cake' ? 3 : 6;
}
const heat51 = (recipe) => ({ cake: 325, cupcake: 350, cookie: 375 })[recipe[1]];
function cleanCook51(v) {
  let s = v && typeof v === 'object' ? v : {},
    r = book51()[s.recipe];
  if (!Array.isArray(r)) return { recipe: '', step: 'choose', added: [], mix: 0, end: 0, guest: '' };
  let a = [...new Set(Array.isArray(s.added) ? s.added.filter((x) => r[3].includes(x)) : [])],
    m = Number.isFinite(s.mix) ? Math.max(0, Math.min(100, s.mix)) : 0,
    k = ['add', 'mix', 'pour', 'load', 'oven', 'ready', 'cool', 'decorate', 'served'].includes(s.step)
      ? s.step
      : 'add';
  if (a.length < r[3].length) k = 'add';
  else if (k === 'add') k = 'mix';
  if (!['add', 'mix'].includes(k) && m < 100) k = 'mix';
  let end = Number.isFinite(s.end) ? Math.min(s.end, Date.now() + 5000) : 0;
  if (k === 'oven' && end <= Date.now()) k = 'ready';
  return {
    recipe: s.recipe,
    step: k,
    added: a,
    mix: m,
    scraped: m > 50 || s.scraped === true,
    portions: Number.isInteger(s.portions) ? Math.max(0, Math.min(s.portions, portions51(r) - 1)) : 0,
    heat: Number.isInteger(s.heat) && s.heat >= 300 && s.heat <= 400 && s.heat % 25 === 0 ? s.heat : 300,
    cooled: Number.isInteger(s.cooled) ? Math.max(0, Math.min(2, s.cooled)) : 0,
    end,
    guest: ['Mom', 'Dad', 'Noni', 'Jackson', 'Shaelyn', 'Ryah', 'Ivy', 'Aisy'].includes(s.guest)
      ? s.guest
      : '',
  };
}
const oldB51 = bakery,
  bk51 = book51();
const ing51 = {
  flour: ['Flour', '1 cup', '#f7e8cb', '#a7c6df'],
  sugar: ['Sugar', '½ cup', '#fff4e0', '#efb5cf'],
  butter: ['Butter', '¼ cup', '#ffdf8b', '#ecd18d'],
  egg: ['Egg', '1 egg', '#e4b78d', '#c99b84'],
  milk: ['Milk', '½ cup', '#fffaf0', '#9dcde3'],
  powder: ['Baking powder', '1 tsp', '#f9f3ea', '#bba5d7'],
  vanilla: ['Vanilla', '1 tsp', '#b47c56', '#e5c49c'],
  cocoa: ['Cocoa', '¼ cup', '#92624c', '#d4ad96'],
  chips: ['Chocolate chips', '½ cup', '#92604c', '#efcc9a'],
  berries: ['Strawberries', '½ cup', '#e26e8a', '#a7d1a3'],
};
let ref51 = null,
  edit51 = false,
  drag51 = null,
  timer51 = null,
  block51 = 0;
function cook51() {
  if (!state.cooking51 || state.cooking51 !== ref51) {
    ref51 = state.cooking51 = cleanCook51(state.cooking51);
    edit51 = false;
  }
  if (ref51.step === 'oven' && ref51.end <= Date.now()) {
    ref51.step = 'ready';
    save();
  }
  return ref51;
}
const rec51 = () => bk51[cook51().recipe];
function start51(id) {
  if (!Array.isArray(bk51[id])) return false;
  ref51 = state.cooking51 = cleanCook51({ recipe: id });
  edit51 = false;
  save();
  return true;
}
function measure51(id) {
  if (cook51().step !== 'add' || !rec51()[3].includes(id) || cook51().added.includes(id)) return;
  const [name, amount] = ing51[id];
  const choices = id === 'egg'
    ? btn('🥚 Crack on the rim', 'c51crack', 'gold')
    : ['¼ cup', '½ cup', '1 cup', '1 tsp'].map((v, i) =>
        btn(v, 'c51measure:' + id + ':' + i, 'secondary')).join('');
  openModal(name, `<div class="c51measure">${ingredient51(id)}
    <p>${id === 'egg' ? 'Crack one egg into the bowl.' : 'The recipe needs <b>' + amount + '</b>. Pick the matching measure.'}</p>
    <div class="c51actions">${choices}</div><p id="c51hint" role="status"></p></div>`);
}
function add51(id) {
  let b = cook51();
  if (b.step !== 'add' || !rec51()[3].includes(id) || b.added.includes(id)) return false;
  b.added.push(id);
  if (b.added.length === rec51()[3].length) b.step = 'mix';
  save();
  sound(580 + 30 * b.added.length);
  return true;
}
function stir51(n) {
  let b = cook51();
  if (b.step !== 'mix' || !Number.isFinite(n) || n <= 0) return false;
  b.mix = Math.min(b.scraped ? 100 : 50, b.mix + n);
  return true;
}
function finishStir51() {
  let b = cook51();
  if (b.step === 'mix' && b.mix === 50 && !b.scraped) {
    save();
    return true;
  }
  if (b.step === 'mix' && b.mix >= 100) {
    b.step = 'pour';
    save();
    return true;
  }
  save();
  return false;
}
function advance51(a) {
  let b = cook51(),
    r = rec51();
  if (a === 'pour' && b.step === 'pour') {
    if (++b.portions === portions51(r)) b.step = 'load';
  } else if (a === 'load' && b.step === 'load') {
    if (b.heat !== heat51(r)) {
      toast('Set the oven to ' + heat51(r) + '°F first.');
      return false;
    }
    b.step = 'oven';
    b.end = Date.now() + 4500;
  } else if (a === 'take' && b.step === 'ready') {
    b.step = 'cool';
  } else if (a === 'fan' && b.step === 'cool') {
    if (++b.cooled < 3) {
      save();
      sound(490);
      return true;
    }
    let st = studio3(),
      d = st.drafts[r[1]];
    if (
      d?.marks.length &&
      st.gallery.length < 12 &&
      !st.gallery.some((g) => JSON.stringify(g) === JSON.stringify(d))
    )
      st.gallery.unshift(clone3(d));
    st.type = r[1];
    st.drafts[r[1]] = { type: r[1], base: r[2], icing: '#f49abf', iced: false, marks: [] };
    paintTool3 = 'icing';
    penColor3 = '#f49abf';
    undo3 = [];
    b.step = 'decorate';
  } else return false;
  save();
  sound(680);
  return true;
}
function goals51() {
  const dessert = draft3();
  const stamps = new Set(dessert.marks.filter((mark) => mark.t === 'stamp').map((mark) => mark.kind));
  const colors = new Set(dessert.marks.map((mark) => mark.c));
  if (dessert.iced) colors.add(dessert.icing);
  return [dessert.iced, stamps.size >= 2, colors.size >= 3];
}
function checklist51() {
  const goals = goals51();
  return ['Icing', '2 stamp shapes', '3 colors'].map((label, i) =>
    `<span class="${goals[i] ? 'done' : ''}">${goals[i] ? '✓' : '○'} ${label}</span>`).join('');
}
function serve51() {
  let b = cook51();
  if (b.step !== 'decorate' || studio3().type !== rec51()?.[1]) return false;
  const goals = goals51();
  saveDessert3();
  b.step = 'served';
  save();
  reward(60, 35, 'bakery');
  circuitSubmit('bakery', goals);
  return true;
}
const svg51 = (v, c) =>
  `<svg viewBox="${v}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${c}</svg>`;
function bg51() {
  return `<svg class="c51bg" viewBox="0 0 900 470" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="tile51" width="65" height="42" patternUnits="userSpaceOnUse"><rect width="65" height="42" fill="#fff5e7"/><path d="M0 0H65V42H0Z" fill="none" stroke="#e9cdd1" stroke-width="2"/></pattern><linearGradient id="wall51" x2="0" y2="1"><stop stop-color="#edbad0"/><stop offset="1" stop-color="#fff0e3"/></linearGradient></defs><rect width="900" height="470" fill="url(#wall51)"/><rect y="167" width="900" height="178" fill="url(#tile51)"/><rect x="18" y="15" width="252" height="148" rx="13" fill="#b8dfec" stroke="#fff6e6" stroke-width="8"/><path d="M22 119Q91 70 147 119T265 103V160H22Z" fill="#a5cfa6"/><circle cx="221" cy="48" r="18" fill="#fff1aa"/><path d="M144 18V161M20 89H269" stroke="#fff9ef" stroke-width="7"/><path d="M10 9H280V39Q266 60 253 39Q239 60 226 39Q212 60 199 39Q185 60 172 39Q158 60 145 39Q131 60 118 39Q104 60 91 39Q77 60 64 39Q50 60 37 39Q23 60 10 39Z" fill="#e093b6"/><path d="M37 10H64V39Q50 60 37 39ZM91 10H118V39Q104 60 91 39ZM145 10H172V39Q158 60 145 39ZM199 10H226V39Q212 60 199 39ZM253 10H280V39Q266 60 253 39Z" fill="#fff0dc"/><rect x="302" y="15" width="303" height="62" rx="19" fill="#ad6d96" stroke="#fff9e7" stroke-width="4"/><text x="453" y="42" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="25" fill="#fff8ed">Rori’s Bakery</text><text x="453" y="61" text-anchor="middle" font-family="sans-serif" font-size="10" letter-spacing="3" fill="#fff0e3">TEST KITCHEN</text>${Array.from({ length: 6 }, (_, i) => `<g transform="translate(${320 + i * 45} 94)"><rect y="8" width="33" height="49" rx="8" fill="${['#fff2d3', '#acd9e2', '#eab8ce', '#b8ddb8', '#f8d68d', '#d8c3ec'][i]}" stroke="#bb96a8" stroke-width="2"/><rect x="2" width="29" height="13" rx="5" fill="#a892b5"/><rect x="5" y="27" width="23" height="14" rx="4" fill="#fffaf0"/></g>`).join('')}<rect x="303" y="150" width="306" height="14" rx="5" fill="#bb8e80"/><rect x="303" y="230" width="306" height="13" rx="5" fill="#bb8e80"/><path d="M325 187h85q-8 42-42 42t-43-42M427 187h85q-8 42-42 42t-43-42" fill="#c3add9" stroke="#a486b4" stroke-width="3"/><path d="M535 172v46m28-46v46m27-46v46" stroke="#ac899b" stroke-width="7" stroke-linecap="round"/><rect x="635" y="20" width="244" height="300" rx="15" fill="#b2d6ce" stroke="#84b8b2" stroke-width="5"/><rect x="646" y="34" width="106" height="116" rx="8" fill="#c9e7df" stroke="#fff5e5" stroke-width="3"/><rect x="762" y="34" width="106" height="116" rx="8" fill="#c9e7df" stroke="#fff5e5" stroke-width="3"/><path d="M734 79v24m43-24v24" stroke="#b58ca5" stroke-width="6" stroke-linecap="round"/><rect x="647" y="168" width="218" height="132" rx="11" fill="#f2dfdc" stroke="#ad9bab" stroke-width="4"/><rect x="661" y="188" width="190" height="92" rx="10" fill="#78667d"/><rect x="674" y="199" width="164" height="69" rx="7" fill="#a0b9bf"/><path d="M687 219h137m-137 24h137" stroke="#eaf4f0" stroke-width="3"/><rect x="17" y="183" width="257" height="158" rx="15" fill="#d8eef0" stroke="#b8a0b7" stroke-width="5"/><rect x="28" y="195" width="235" height="132" rx="9" fill="#fff" opacity=".46"/><path d="M28 279H263" stroke="#bba1b5" stroke-width="3"/>${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${40 + i * 43} 226)"><path d="M0 13H30L24 34H6Z" fill="#c6a8d8"/><path d="M0 15Q-7 3 6 2Q8-11 15-10Q24-7 24 2Q37 6 30 15Z" fill="${['#e9a4c2', '#fff2d1', '#bfa8e3', '#a3d3c0', '#f7d18a'][i]}"/><circle cx="15" cy="-11" r="4" fill="#d85d79"/></g>`).join('')}<g fill="#dcb17e" stroke="#b88e71" stroke-width="2"><ellipse cx="68" cy="302" rx="27" ry="12"/><ellipse cx="141" cy="302" rx="27" ry="12"/><ellipse cx="216" cy="302" rx="27" ry="12"/></g><rect y="345" width="900" height="125" fill="#c58ba7"/>${[20, 240, 460, 680].map((x) => `<rect x="${x}" y="362" width="200" height="102" rx="11" fill="#e0adc6" stroke="#b67b9e" stroke-width="3"/><path d="M${x + 64} 381h72" stroke="#fff0df" stroke-width="6" stroke-linecap="round"/>`).join('')}<rect y="314" width="900" height="39" rx="7" fill="#e9c3a4" stroke="#fff3df" stroke-width="4"/></svg>`;
}
function ingredient51(id) {
  let [n, , c, a] = ing51[id];
  let art =
    id === 'egg'
      ? '<ellipse cx="42" cy="41" rx="21" ry="30" fill="#f3d4b4" stroke="#c39278" stroke-width="3"/><ellipse cx="79" cy="46" rx="18" ry="25" fill="#e3b997" stroke="#c39278" stroke-width="3"/>'
      : id === 'butter'
        ? '<path d="M10 29L40 12H106L85 35Z" fill="#fff3b2"/><path d="M10 29H85V65H10Z" fill="#ffda80" stroke="#d8ad70" stroke-width="3"/><path d="M85 35L106 12V48L85 65Z" fill="#dcb36e"/>'
        : id === 'berries'
          ? '<g fill="#e66c86" stroke="#b3526d" stroke-width="2"><path d="M30 22Q9 13 10 39Q13 58 31 69Q51 53 51 36Q50 13 30 22Z"/><path d="M82 22Q59 11 58 39Q61 58 82 69Q103 53 102 36Q102 13 82 22Z"/></g><g fill="#79b482"><path d="M15 15l15 6 12-12-1 15 10-1-20 11z"/><path d="M66 15l15 6 12-12-1 15 10-1-20 11z"/></g>'
          : `<path d="M26 9H94L101 21L94 72H26L19 21Z" fill="${c}" stroke="#b59da8" stroke-width="3"/><path d="M26 9H94V22H26Z" fill="${a}"/><rect x="29" y="31" width="62" height="27" rx="5" fill="${a}"/><text x="60" y="46" text-anchor="middle" font-size="${n.length > 10 ? 8 : 11}" font-family="sans-serif" font-weight="bold" fill="#654e64">${n}</text>`;
  return svg51('0 0 120 80', art);
}
function bowl51(b, whisk = false) {
  let r = rec51(),
    n = b.added.length;
  return svg51(
    '0 0 320 210',
    `<ellipse cx="160" cy="194" rx="123" ry="12" fill="#9d6c8333"/><ellipse cx="160" cy="88" rx="143" ry="56" fill="#edb5cf" stroke="#b57ca4" stroke-width="5"/><ellipse cx="160" cy="88" rx="130" ry="44" fill="#fff5ec"/>${n ? `<ellipse id="c51batter" cx="160" cy="92" rx="${76 + (35 * n) / r[3].length}" ry="${20 + (15 * n) / r[3].length}" fill="${b.mix ? r[2] : '#f2d6a1'}"/>${!b.scraped ? b.added.map((x, i) => `<ellipse class="c51dry" cx="${80 + (i % 4) * 48}" cy="${84 + Math.floor(i / 4) * 20}" rx="21" ry="10" fill="${ing51[x][2]}" opacity="${1 - b.mix / 100}"/>`).join('') : ''}<path id="c51swirl" d="M106 91Q127 66 185 81Q225 102 173 114Q131 123 145 95" fill="none" stroke="#fff1dc" stroke-width="5" stroke-linecap="round"/>` : ''}<path d="M18 91Q38 190 160 190Q282 190 302 91Q250 130 160 130Q70 130 18 91Z" fill="#de98bb" stroke="#ad719d" stroke-width="4"/><path d="M33 120Q83 156 160 156Q237 156 287 120" fill="none" stroke="#f9dce7" stroke-width="8" stroke-linecap="round"/><ellipse cx="160" cy="88" rx="143" ry="56" fill="none" stroke="#fff5ed" stroke-width="5"/>${whisk ? '<g id="c51whisk"><path d="M155 94L230 19" stroke="#827087" stroke-width="11" stroke-linecap="round"/><path d="M218 32L248 1" stroke="#bca4d7" stroke-width="17" stroke-linecap="round"/><g fill="none" stroke="#95839c" stroke-width="3"><ellipse cx="148" cy="108" rx="15" ry="35" transform="rotate(43 148 108)"/><ellipse cx="148" cy="108" rx="23" ry="34" transform="rotate(43 148 108)"/><ellipse cx="148" cy="108" rx="30" ry="33" transform="rotate(43 148 108)"/></g></g><ellipse cx="160" cy="88" rx="95" ry="35" fill="none" stroke="#fff" stroke-dasharray="10 8" stroke-width="3"/>' : ''}`,
  );
}
function bakedColor51() {
  return ({ chocolate: '#703c29', berry: '#de827a' })[cook51().recipe] || '#d99144';
}
function pan51(full = false) {
  let r = rec51(),
    count = full ? portions51(r) : cook51().portions,
    c = ['ready', 'cool'].includes(cook51().step) ? bakedColor51() : r[2],
    s =
      r[1] === 'cake'
        ? `<ellipse cx="115" cy="74" rx="83" ry="47" fill="#827b8c" stroke="#e3d6df" stroke-width="5"/><ellipse class="c51bake" cx="115" cy="74" rx="${count * 26}" ry="${count * 14}" fill="${c}"/>`
        : [48, 99]
            .map((y, row) =>
              [48, 115, 182]
                .map(
                  (x, col) =>
                    `<ellipse class="c51bake" cx="${x}" cy="${y}" rx="24" ry="19" fill="${row * 3 + col < count ? c : '#827b8c'}" stroke="#e5d7de" stroke-width="3"/>${row * 3 + col < count && cook51().recipe === 'chip' ? `<g fill="#875443"><circle cx="${x - 7}" cy="${y - 5}" r="3"/><circle cx="${x + 9}" cy="${y + 4}" r="3"/></g>` : ''}`,
                )
                .join(''),
            )
            .join('');
  return svg51(
    '0 0 230 150',
    `<rect x="5" y="13" width="220" height="124" rx="15" fill="#a69bad" stroke="#72697e" stroke-width="4"/><rect x="12" y="20" width="206" height="110" rx="12" fill="#c2b7c7" stroke="#f3e6eb" stroke-width="3"/>${s}`,
  );
}
function oven51(s) {
  return svg51(
    '0 0 250 260',
    `<rect x="15" y="5" width="220" height="244" rx="19" fill="#a8d5cb" stroke="#6ea4a6" stroke-width="4"/><rect x="26" y="16" width="198" height="42" rx="10" fill="#f8e6e1" stroke="#b89cac" stroke-width="3"/><circle cx="54" cy="37" r="12" fill="#bca8d4"/><circle cx="196" cy="37" r="12" fill="#bca8d4"/><rect x="87" y="24" width="76" height="25" rx="6" fill="#69546d"/><text x="125" y="41" text-anchor="middle" font-size="12" font-weight="bold" font-family="sans-serif" fill="#fff0ba">${s === 'oven' ? 'BAKING' : s === 'ready' ? 'READY' : cook51().heat + '°F'}</text><rect x="30" y="68" width="190" height="143" rx="15" fill="${s === 'oven' ? '#efb976' : '#756478'}" stroke="#fff1e7" stroke-width="4"/><path d="M46 173H204M46 183H204" stroke="#e1ced4" stroke-width="4"/>${['oven', 'ready'].includes(s) ? `<g transform="translate(44 106) scale(.7)">${pan51(true).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>` : ''}${s === 'oven' ? '<rect x="40" y="77" width="170" height="124" rx="12" fill="#fff" opacity=".22"/><rect x="72" y="63" width="106" height="10" rx="5" fill="#f7e8de"/>' : '<path d="M30 210L7 247H243L220 210Z" fill="#b8e1d9" stroke="#709ea4" stroke-width="4"/>'}</svg>`,
  );
}
const rack51 = () =>
  svg51(
    '0 0 230 140',
    `<rect x="9" y="21" width="212" height="105" rx="11" fill="#ddd0d9" stroke="#9f8ca2" stroke-width="4"/><g stroke="#9a899e" stroke-width="2">${[24, 48, 72, 96, 120, 144, 168, 192, 216].map((x) => `<path d="M${x} 24V122"/>`).join('')}${[36, 62, 88, 114].map((y) => `<path d="M12 ${y}H218"/>`).join('')}</g>`,
  );
const obj51 = (id, pos, art, lab, drag = '', act = '', target = false) =>
  `<button id="${id}" class="c51obj ${target ? 'target' : ''}" style="left:${pos[0]}%;top:${pos[1]}%;width:${pos[2]}%;height:${pos[3]}%" aria-label="${lab}" ${drag ? `data-c51="${drag}"` : ''} ${act ? `data-act="${act}"` : ''}>${art}</button>`;
const top51 = (sub, extra = '') =>
  `<div class="c51top">${btn('‹ World', 'go:world', 'secondary')}<div><h1>🧁 Rori’s Bakery</h1><p class="small">${sub}</p></div>${extra}</div>`;
const tip51 = (who, s) => `<div class="c51tip">${img(who)}<span>${s}</span></div>`;
const meter51 = (p, id = '') =>
  `<div class="c51meter"><i ${id ? `id="${id}"` : ''} style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
function steps51(k) {
  let i = ['add', 'mix', 'pour', 'load', 'ready', 'decorate'].indexOf(k);
  if (k === 'oven') i = 3;
  if (k === 'cool') i = 4;
  return `<div class="c51steps">${[
    ['🥣', 'Add'],
    ['🥄', 'Stir'],
    ['🫗', 'Pour'],
    ['♨️', 'Bake'],
    ['🍰', 'Cool'],
    ['🎨', 'Decorate'],
  ]
    .map(
      ([e, n], j) =>
        `<b class="${j === i ? 'on' : j < i ? 'done' : ''}"><span>${j < i ? '✓' : e}</span>${n}</b>`,
    )
    .join('')}</div>`;
}
function gallery51() {
  return `<h2>My bakery display</h2><div class="c51gallery">${
    studio3()
      .gallery.map(
        (d, i) =>
          `<button data-act="c51edit:${i}">${dessertSVG3(d, 'c51saved' + i)}${typeNames3[d.type]}</button>`,
      )
      .join('') || '<p class="small" style="grid-column:1/-1">Your finished creations will appear here!</p>'
  }</div>`;
}
const warmth51 = (b) => ['Hot', 'Warm', 'Almost cool'][b.cooled];
function view51() {
  let b = cook51(),
    s = b.step,
    r = rec51(),
    tip = '',
    o = '',
    c = '';
  if (s === 'choose')
    return `<section class="c51">${top51('Recipe selection', state.stars.includes('bakery') ? '' : btn('⭐ Star', 'star:bakery', 'gold'))}<div class="c51scene" style="height:clamp(170px,28dvh,280px)">${bg51()}</div>${tip51('Noni', 'Pick a recipe! We’ll bake from scratch together.')}<h2>Recipe book</h2><div class="c51recipes">${Object.entries(
      bk51,
    )
      .map(
        ([id, v]) =>
          `<button data-act="c51recipe:${id}">${dessertSVG3({ type: v[1], base: v[2], icing: '#f49abf', iced: true, marks: [] }, 'c51recipe' + id)}${v[0]}</button>`,
      )
      .join('')}</div>${gallery51()}</section>`;
  if (s === 'served')
    return `<section class="c51">${top51('Beautiful baking!', btn('New recipe', 'c51new', 'secondary'))}<div class="c51scene" style="height:clamp(160px,25dvh,270px)">${bg51()}</div><div style="max-width:230px;margin:10px auto">${dessertSVG3(studio3().gallery[0] || draft3(), 'c51served')}</div>${tip51('Shaelyn', b.guest ? b.guest + ' loved it! ♥' : 'Who would you like to share your treat with?')}<div class="c51share">${['Noni', 'Mom', 'Dad', 'Ryah', 'Ivy', 'Jackson', 'Shaelyn', 'Aisy'].map((n) => `<button data-act="c51guest:${n}">${img(n)}${n}</button>`).join('')}</div><div class="c51actions">${btn('Bake something else', 'c51new', 'gold')}</div>${gallery51()}</section>`;
  if (s === 'add') {
    tip = 'Tap or drag an ingredient to the bowl, then measure it out.';
    o = obj51('c51bowl', [10, 29, 80, 67], bowl51(b), 'Mixing bowl', '', '', true);
    c = `<div class="c51row"><span>Recipe ingredients</span><span>${b.added.length}/${r[3].length}</span></div>${meter51((b.added.length / r[3].length) * 100)}<div class="c51ings">${r[3].map((id) => `<button data-c51="ingredient:${id}" data-act="c51add:${id}" ${b.added.includes(id) ? 'disabled class="done"' : ''}>${ingredient51(id)}${ing51[id][0]}<small>${b.added.includes(id) ? '✓ Added' : ing51[id][1]}</small></button>`).join('')}</div>`;
  }
  if (s === 'mix' && b.mix === 50 && !b.scraped) {
    tip = 'Flour is stuck on the sides! Scrape it back into the batter.';
    o = obj51('c51bowl', [10, 29, 80, 67], bowl51(b), 'Scrape bowl', '', 'c51scrape', true);
    c = meter51(50) + `<div class="c51actions">${btn('🥄 Scrape the sides', 'c51scrape', 'gold')}</div>`;
  } else if (s === 'mix') {
    tip = b.scraped ? 'Fold in the last bits until smooth.' : 'Stir around the bowl to blend the ingredients.';
    o = obj51('c51bowl', [10, 29, 80, 67], bowl51(b, true), 'Stir with your finger', 'mix', '', true);
    c = `<div class="c51row">Stir until smooth <span id="c51mixnum">${Math.round(b.mix)}%</span></div>${meter51(b.mix, 'c51mixbar')}<div class="c51actions">${btn('🥄 Tap to stir', 'c51stir', 'secondary')}</div>`;
  }
  if (s === 'pour') {
    const unit = { cake: 'Pour a layer', cookie: 'Scoop dough', cupcake: 'Fill a liner' }[r[1]];
    tip = unit + ' by dragging the bowl to the pan or tapping the pan.';
    o =
      obj51('c51bowl', [0, 36, 49, 60], bowl51(b), 'Full mixing bowl', 'pour', 'c51pour') +
      '<span class="c51arr">➜</span>' +
      obj51('c51pan', [51, 53, 48, 43], pan51(), 'Baking pan', '', 'c51pour', true);
    c = `<div class="c51row">Portions <span>${b.portions} / ${portions51(r)}</span></div>${meter51(100*b.portions/portions51(r))}<div class="c51actions">${btn(unit, 'c51pour', 'gold')}</div>`;
  }
  if (s === 'load') {
    tip = 'Set the oven to ' + heat51(r) + '°F, then slide the pan inside.';
    o =
      obj51('c51pan', [1, 54, 48, 42], pan51(true), 'Filled pan', 'load', 'c51load') +
      '<span class="c51arr">➜</span>' +
      obj51('c51oven', [51, 8, 48, 89], oven51(s), 'Open oven', '', 'c51load', true);
    c = `<div class="c51actions">${btn('− 25°', 'c51heat:down', 'secondary', b.heat === 300 ? 'disabled' : '')}<b class="c51temp">${b.heat}°F</b>${btn('+ 25°', 'c51heat:up', 'secondary', b.heat === 400 ? 'disabled' : '')}</div><div class="c51actions">${btn('♨️ Put pan in oven', 'c51load', 'gold')}</div>`;
  }
  if (s === 'oven') {
    tip = 'Watch your treats bake. The oven turns off automatically!';
    o = obj51('c51oven', [19, 8, 62, 89], oven51(s), 'Baking oven');
    c = `<div class="c51row">Baking… <span id="c51left">${Math.ceil(Math.max(0, b.end - Date.now()) / 1000)}s</span></div>${meter51(100 - (b.end - Date.now()) / 45, 'c51ovenbar')}`;
  }
  if (s === 'ready') {
    tip = 'Ding! Drag the tray out of the oven to the cooling rack.';
    o =
      obj51('c51rack', [1, 54, 48, 42], rack51(), 'Cooling rack', '', 'c51take', true) +
      obj51('c51oven', [51, 8, 48, 89], oven51(s), 'Ready tray', 'take', 'c51take');
    c = `<div class="c51actions">${btn('🍰 Move to cooling rack', 'c51take', 'gold')}</div>`;
  }
  if (s === 'cool') {
    tip = 'Swipe across the tray or tap to fan it. Let the steam clear before icing!';
    o = obj51('c51rack', [10, 29, 80, 67], rack51(), 'Cooling rack', '', 'c51fan') +
      obj51('c51tray', [17, 27, 66, 60], pan51(true), 'Fan the treats', 'fan', 'c51fan', true) +
      `<span class="c51steam">${'∿ '.repeat(3 - b.cooled)}</span>`;
    c = `<div class="c51row">Cooling <span id="c51warmth">${warmth51(b)}</span></div>${meter51(b.cooled * 100 / 3, 'c51coolbar')}<div class="c51actions">${btn('💨 Fan the treats', 'c51fan', 'gold')}</div>`;
  }
  return `<section class="c51">${top51(r[0], btn('↻ Recipe', 'c51restart', 'secondary'))}${steps51(s)}${tip51('Noni', tip)}<div class="c51work"><div class="c51scene">${bg51()}${o}</div><div>${c}</div></div></section>`;
}
function decor51() {
  let out = oldB51()
    .replace(/^[\s\S]*?<section class="rv3-studio">/, '<section class="rv3-studio">')
    .replace(/<div class="rv3-tabs">[\s\S]*?<\/div><div class="rv3-tabs">[\s\S]*?<\/div>/, '')
    .replace('<div class="rv3-surface">', '<div class="rv3-surface">' + bg51())
    .replace('data-act="v3savecake"', 'data-act="c51serve"')
    .replace('💗 Save creation', edit51 ? '💗 Save creation' : '💗 Save and serve')
    .replace(/<div class="rv3-subhead"><h3>My bakery display[\s\S]*?<\/section>$/, '</section>');
  return `<div class="c51 c51decor">${top51('Decorating counter', btn(edit51 ? '‹ Display' : '↻ Recipe', edit51 ? 'c51close' : 'c51restart', 'secondary'))}${edit51 ? '' : steps51('decorate') + `<div id="c51goals" aria-label="Optional decorating goals">${checklist51()}</div>`}${out}</div>`;
}
bakery = function () {
  bakeryMode3 = 'design';
  let b = cook51();
  return edit51 || b.step === 'decorate' ? decor51() : view51();
};
function update51() {
  let b = cook51(),
    p = Math.round(b.mix);
  for (let [id, rot] of [
    ['#c51whisk', 13],
    ['#c51swirl', 6],
  ])
    $(id)?.setAttribute('transform', `rotate(${p * rot} 160 93)`);
  let el = $('#c51mixbar'),
    n = $('#c51mixnum');
  if (el) el.style.width = p + '%';
  if (n) n.textContent = p + '%';
  document.querySelectorAll('.c51dry').forEach((bit) => bit.setAttribute('opacity', 1 - p / 100));
  let batter = $('#c51batter');
  if (batter) batter.setAttribute('fill', rec51()[2]);
}
function stop51() {
  if (timer51 !== null) clearInterval(timer51);
  timer51 = null;
}
function tick51() {
  stop51();
  if (page !== 'bakery' || cook51().step !== 'oven') return;
  timer51 = setInterval(() => {
    if (page !== 'bakery') {
      stop51();
      return;
    }
    let b = cook51();
    if (b.step !== 'oven') {
      stop51();
      sound(880);
      rerender();
      return;
    }
    let bar = $('#c51ovenbar'),
      n = $('#c51left');
    const progress = Math.max(0, 1 - (b.end - Date.now()) / 4500);
    document.querySelectorAll('#c51oven .c51bake').forEach((treat) => {
      treat.style.fill = `color-mix(in srgb, ${bakedColor51()} ${progress * 100}%, ${rec51()[2]})`;
      treat.style.transform = `scale(${0.78 + 0.22 * progress})`;
    });
    if (bar) bar.style.width = Math.min(100, 100 - (b.end - Date.now()) / 45) + '%';
    if (n) n.textContent = Math.ceil(Math.max(0, b.end - Date.now()) / 1000) + 's';
  }, 100);
}
const hit51 = (el, x, y, p = 20) => {
  if (!el) return false;
  let r = el.getBoundingClientRect();
  return x >= r.left - p && x <= r.right + p && y >= r.top - p && y <= r.bottom + p;
};
function clear51() {
  let d = drag51;
  drag51 = null;
  d?.ghost?.remove();
  d?.el?.classList.remove('lift');
  document.querySelectorAll('.c51obj.over').forEach((x) => x.classList.remove('over'));
}
function begin51(e) {
  if (page !== 'bakery' || drag51 || e.button !== 0) return;
  let el = e.target.closest?.('[data-c51]');
  if (!el || el.disabled) return;
  let [kind, id] = el.dataset.c51.split(':');
  if ({ ingredient: 'add', mix: 'mix', pour: 'pour', load: 'load', take: 'ready', fan: 'cool' }[kind] !== cook51().step)
    return;
  drag51 = {
    el,
    kind,
    item: id,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    lx: e.clientX,
    ly: e.clientY,
    moved: false,
  };
  try {
    el.setPointerCapture(e.pointerId);
  } catch (_) {}
  e.preventDefault();
  e.stopImmediatePropagation?.();
}
function move51(e) {
  let d = drag51;
  if (!d || d.id !== e.pointerId) return;
  e.preventDefault();
  e.stopImmediatePropagation?.();
  if (d.kind === 'fan') {
    if (Math.abs(e.clientX - d.lx) > d.el.getBoundingClientRect().width * 0.35) {
      d.lx = e.clientX;
      d.moved = true;
      advance51('fan');
      if (cook51().step === 'decorate') {
        clear51();
        rerender();
      } else {
        $('.c51steam').textContent = '∿ '.repeat(3 - cook51().cooled);
        $('#c51coolbar').style.width = (cook51().cooled * 100 / 3) + '%';
        $('#c51warmth').textContent = warmth51(cook51());
      }
    }
    return;
  }
  if (d.kind === 'mix') {
    let dist = Math.hypot(e.clientX - d.lx, e.clientY - d.ly);
    d.lx = e.clientX;
    d.ly = e.clientY;
    if (dist > 1 && hit51(d.el, e.clientX, e.clientY)) {
      d.moved = true;
      stir51(Math.min(12, (dist / Math.max(80, d.el.getBoundingClientRect().width)) * 70));
      update51();
    }
    return;
  }
  if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
  if (!d.moved) {
    d.moved = true;
    d.el.classList.add('lift');
    let g = document.createElement('div');
    g.className = 'c51ghost';
    g.innerHTML =
      d.kind === 'ingredient' ? ingredient51(d.item) : d.kind === 'pour' ? bowl51(cook51()) : pan51(true);
    document.body.append(g);
    d.ghost = g;
  }
  d.ghost.style.left = e.clientX + 'px';
  d.ghost.style.top = e.clientY + 'px';
  let t = $({ ingredient: '#c51bowl', pour: '#c51pan', load: '#c51oven', take: '#c51rack' }[d.kind]);
  if (t) t.classList.toggle('over', hit51(t, e.clientX, e.clientY));
}
function end51(e, cancel = false) {
  let d = drag51;
  if (!d || d.id !== e.pointerId) return;
  e.preventDefault();
  e.stopImmediatePropagation?.();
  if (d.kind === 'fan') {
    clear51();
    block51 = Date.now() + 350;
    if (!cancel && !d.moved) advance51('fan');
    rerender();
    return;
  }
  let t =
    d.kind === 'mix'
      ? null
      : $({ ingredient: '#c51bowl', pour: '#c51pan', load: '#c51oven', take: '#c51rack' }[d.kind]);
  let hit = hit51(t, e.clientX, e.clientY);
  clear51();
  block51 = Date.now() + 350;
  if (d.kind === 'mix') {
    if (!cancel && !d.moved) stir51(12.5);
    if (finishStir51()) rerender();
    else update51();
    return;
  }
  if (!cancel && (!d.moved || hit)) {
    if (d.kind === 'ingredient') measure51(d.item);
    else if (advance51(d.kind)) rerender();
  } else if (!cancel) toast('Drop it onto the glowing spot.');
}
document.addEventListener('pointerdown', begin51, { capture: true, passive: false });
document.addEventListener('pointermove', move51, { capture: true, passive: false });
document.addEventListener('pointerup', (e) => end51(e), { capture: true, passive: false });
document.addEventListener('pointercancel', (e) => end51(e, true), { capture: true, passive: false });
document.addEventListener(
  'click',
  (e) => {
    if (Date.now() < block51 && e.detail !== 0 && e.target.closest?.('[data-c51]')) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  { capture: true },
);
afterRenderHooks.push(tick51);
navigationHooks.unshift((p) => {
  clear51();
  stop51();
  if (p === 'bakery' && page !== p) edit51 = false;
});
registerActivityActions('c51', (action) => {
  if (page !== 'bakery') return;
  const [cmd, x, choice] = action.split(':');
  if (cmd === 'c51recipe') {
    if (start51(x)) rerender();
    return;
  }
  if (cmd === 'c51add') {
    measure51(x);
    return;
  }
  if (cmd === 'c51crack') {
    $('#c51hint').textContent = 'The shell cracked! Pull the halves apart.';
    $('.c51measure .c51actions').innerHTML = btn('Open the shell', 'c51measure:egg:4', 'gold');
    return;
  }
  if (cmd === 'c51measure') {
    const amount = ['¼ cup', '½ cup', '1 cup', '1 tsp', '1 egg'][choice];
    if (amount !== ing51[x][1]) {
      $('#c51hint').textContent = 'Try again. Look for ' + ing51[x][1] + '.';
    } else if (add51(x)) {
      closeModal();
      rerender();
    }
    return;
  }
  const b = cook51();
  if (cmd === 'c51scrape' && b.step === 'mix' && b.mix === 50) {
    b.scraped = true;
    save();
    rerender();
    return;
  }
  if (cmd === 'c51heat' && b.step === 'load') {
    b.heat = Math.max(300, Math.min(400, b.heat + (x === 'up' ? 25 : -25)));
    save();
    rerender();
    return;
  }
  if (cmd === 'c51stir') {
    if (stir51(12.5)) {
      if (finishStir51()) rerender();
      else update51();
    }
    return;
  }
  if (['c51pour', 'c51load', 'c51take', 'c51fan'].includes(cmd)) {
    if (advance51(cmd.slice(3))) rerender();
    return;
  }
  if (cmd === 'c51serve') {
    if (edit51) {
      saveDessert3();
      edit51 = false;
      rerender();
    } else if (serve51()) rerender();
    return;
  }
  if (cmd === 'c51restart') {
    openModal(
      'Start a new recipe?',
      `<p>Your saved creations will stay in the bakery display.</p><div class="row">${btn('Keep baking', 'closemodal', 'secondary')}${btn('New recipe', 'c51new', 'gold')}</div>`,
    );
    return;
  }
  if (cmd === 'c51new') {
    modal.hidden = true;
    if (cook51().step === 'decorate' && draft3().marks.length) saveDessert3();
    ref51 = state.cooking51 = cleanCook51(null);
    edit51 = false;
    save();
    rerender();
    return;
  }
  if (
    cmd === 'c51guest' &&
    cook51().step === 'served' &&
    ['Mom', 'Dad', 'Noni', 'Jackson', 'Shaelyn', 'Ryah', 'Ivy', 'Aisy'].includes(x)
  ) {
    cook51().guest = x;
    save();
    confetti();
    rerender();
    return;
  }
  if (cmd === 'c51edit' && ['choose', 'served'].includes(cook51().step) && studio3().gallery[Number(x)]) {
    let d = clone3(studio3().gallery[Number(x)]);
    studio3().type = d.type;
    studio3().drafts[d.type] = d;
    undo3 = [];
    edit51 = true;
    paintTool3 = 'icing';
    save();
    rerender();
    return;
  }
  if (cmd === 'c51close') {
    edit51 = false;
    rerender();
    return;
  }
});

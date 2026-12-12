function installExpeditionIsland({ pine, palm, person6, challengeBackground, buddyList, originalIsland }) {
  const sites = expeditionCases();
  const ids = Object.keys(sites),
    total = ids.reduce((n, id) => n + sites[id].rooms.length, 0),
    castleDeps = [[], [0], [0], [1, 2], [3], [4], [5], [6]];
  const marker = 'island8FreshReset',
    rk = (id, i) => 'i8room_' + id + '_' + i,
    ck = (id, i) => 'i8read_' + id + '_' + i;
  let savedRef = null,
    view = 'map',
    loc = 'castle',
    area = 0,
    angle = 0,
    picks = [],
    feedback = '',
    showHint = false,
    journal = false;
  function migrate() {
    if (savedRef === state) return;
    savedRef = state;
    if (!state.counts[marker]) {
      for (const k of Object.keys(state.counts)) if (/^(island|i8|e8)/i.test(k)) delete state.counts[k];
      state.island = Array(9).fill('');
      state.awards = state.awards.filter((k) => k !== 'builder');
      state.counts[marker] = 1;
      save();
    }
  }
  const checked = (id, i) => !!count(rk(id, i));
  const mask = (id, i) => count(ck(id, i)) & 63;
  const seen = (id, i, j) => !!(mask(id, i) & (1 << j));
  const evidence = (id, i) =>
    sites[id].rooms[i].objects.filter((o, j) => o.evidence && seen(id, i, j)).length;
  const completed = (id) => sites[id].rooms.filter((_, i) => checked(id, i)).length;
  const finished = (id) => completed(id) === sites[id].rooms.length;
  const access = (id, i) =>
    id === 'castle' ? castleDeps[i].every((n) => checked(id, n)) : i === 0 || checked(id, i - 1);
  const currentRoom = () => sites[loc].rooms[area];
  const buddy = () => buddyList[count('island8Buddy') % buddyList.length];
  function clearTransient() {
    picks = [];
    feedback = '';
    showHint = false;
    journal = false;
    angle = 0;
  }
  function goRoom(i) {
    if (!Number.isInteger(i) || !sites[loc].rooms[i] || !access(loc, i)) return;
    area = i;
    view = 'room';
    clearTransient();
    sound(630);
    rerender();
    window.scrollTo(0, 0);
  }
  function nextRoom() {
    const i = sites[loc].rooms.findIndex((r, i) => access(loc, i) && !checked(loc, i));
    return i < 0 ? 0 : i;
  }
  function earn() {
    if (checked(loc, area)) return;
    state.counts[rk(loc, area)] = 1;
    save();
    endV2(
      finished(loc) ? 'island8Expedition' : 'island8Puzzle',
      finished(loc) ? 150 : 25,
      finished(loc) ? 60 : 12,
    );
    picks = [];
    feedback = '';
    showHint = false;
    rerender();
    toast(finished(loc) ? '🏆 Artifact discovered!' : '✨ Mystery solved!');
  }
  const esc = safeText,
    svg = (body, klass = '') =>
      `<svg class="${klass}" viewBox="0 0 900 480" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
  const button = (label, act, on = false, disabled = false) =>
    `<button class="i8btn ${on ? 'on' : ''}" data-act="${act}" ${disabled ? 'disabled' : ''}>${label}</button>`;
  const heading = (title, sub, back = 'i8map') =>
    `<div class="i8head">${btn('‹ Back', back, 'secondary')}<div><h1>${title}</h1><p>${sub}</p></div></div>`;
  const castle = (x, y, k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-103 55H103V-32H-103Z" fill="#c7badc" stroke="#917aa9" stroke-width="4"/><path d="M-103-32H-78V-45H-58V-32H-38V-45H-18V-32H2V-45H22V-32H42V-45H62V-32H82V-45H103V-32" fill="#b6a5cf" stroke="#917aa9" stroke-width="3"/><g fill="#ded0e8" stroke="#9e88bc" stroke-width="4"><rect x="-122" y="-65" width="43" height="122" rx="3"/><rect x="79" y="-65" width="43" height="122" rx="3"/><rect x="-30" y="-103" width="60" height="160" rx="4"/></g><g fill="#b079c7" stroke="#9a6cb1" stroke-width="3"><path d="M-132-65L-101-111-69-65Z"/><path d="M69-65L101-111 132-65Z"/><path d="M-40-103L0-161 40-103Z"/></g><path d="M0-161V-186L35-175 0-164M-101-111V-132L-73-123-101-114M101-111V-132L129-123 101-114" stroke="#9e7fae" stroke-width="3" fill="#f2c974"/><path d="M-21 55V20Q0-18 21 20V55Z" fill="#8e719e" stroke="#e5d7ed" stroke-width="4"/><g fill="#ffe5a4" stroke="#9c81b2" stroke-width="2"><path d="M-109-28v-19q8-12 16 0v19Z"/><path d="M93-28v-19q8-12 16 0v19Z"/><path d="M-9-63v-19q9-13 18 0v19Z"/></g></g>`;
  function mapArt() {
    const links = [
      ['beach', 'forest'],
      ['beach', 'camp'],
      ['forest', 'castle'],
      ['castle', 'falls'],
      ['camp', 'ruins'],
      ['falls', 'lighthouse'],
      ['ruins', 'lighthouse'],
      ['castle', 'camp'],
    ];
    let lines = links
      .map(([a, b]) => {
        let p = sites[a],
          q = sites[b];
        return `<path d="M${p.x * 9} ${p.y * 4.8} Q${(p.x + q.x) * 4.5 + 10} ${(p.y + q.y) * 2.4 + 18} ${q.x * 9} ${q.y * 4.8}" stroke="#9f8b68" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${p.x * 9} ${p.y * 4.8} Q${(p.x + q.x) * 4.5 + 10} ${(p.y + q.y) * 2.4 + 18} ${q.x * 9} ${q.y * 4.8}" stroke="#f8e0a4" stroke-width="8" stroke-dasharray="12 5" fill="none" stroke-linecap="round"/>`;
      })
      .join('');
    return svg(
      `<defs><pattern id="i8waves" width="88" height="48" patternUnits="userSpaceOnUse"><path d="M9 20q15-8 30 0t30 0" fill="none" stroke="#e3fafb" stroke-width="3" opacity=".57"/></pattern></defs><rect width="900" height="480" fill="#76cdd9"/><rect width="900" height="480" fill="url(#i8waves)"/><path d="M79 316Q28 229 102 151Q180 91 264 99Q338 12 431 45Q513 1 591 61Q704 30 783 87Q880 115 868 221Q916 310 811 380Q747 436 647 425Q543 483 451 434Q330 478 244 429Q132 444 79 316Z" fill="#f4dba0" stroke="#fff1cc" stroke-width="9"/><path d="M112 300Q77 231 134 174Q209 124 286 130Q351 48 431 78Q512 38 588 95Q693 60 760 116Q835 148 833 231Q870 306 782 353Q726 405 643 394Q540 445 451 404Q329 444 253 398Q161 414 112 300Z" fill="#a8d197" stroke="#87bc87" stroke-width="6"/><path d="M571 94Q652 36 720 150L746 223Q690 194 626 219L579 184Z" fill="#a5b9b7"/><path d="M614 96Q656 143 626 195T620 296" stroke="#77cce2" stroke-width="29" fill="none" stroke-linecap="round"/><path d="M614 96Q656 143 626 195T620 296" stroke="#d7f6f8" stroke-width="5" fill="none" stroke-linecap="round"/>${[125, 197, 252, 315, 367, 720, 773].map((x, i) => pine(x, 156 + ((i * 47) % 155), 0.72)).join('')}${palm(138, 333, 0.65)}${palm(328, 406, 0.6)}${palm(820, 346, 0.68)}${lines}${castle(456, 95, 0.6)}<path d="M354 369L393 300 431 369Z" fill="#e7a6c4" stroke="#ad83b7" stroke-width="4"/><path d="M393 300L408 369H378Z" fill="#a28ac2"/><path d="M728 210L745 143H767L784 210Z" fill="#fff7da" stroke="#b58c9e" stroke-width="4"/><path d="M742 159H770L778 186H736Z" fill="#d995ac"/><rect x="742" y="132" width="29" height="16" fill="#ffde89"/><path d="M739 132L756 115 774 132Z" fill="#ad85bb"/><path d="M667 332V298H715V332M721 332V282H768V332" stroke="#cbb79a" stroke-width="11" fill="none"/><g fill="#fff2c1" stroke="#b99c70" stroke-width="2"><circle cx="63" cy="60" r="31"/><path d="M63 33V87M36 60H90"/></g><text x="63" y="25" font-size="12" text-anchor="middle" font-weight="bold" fill="#735e68">N</text>`,
    );
  }
  const shelf = (x, y, w = 180, h = 230) =>
    `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="5" fill="#a78370" stroke="#81645e" stroke-width="5"/>${[0, 1, 2].map((r) => `<rect x="7" y="${(r * h) / 3 + 7}" width="${w - 14}" height="${h / 3 - 11}" fill="#735e68"/>${Array.from({ length: 8 }, (_, j) => `<rect x="${11 + (j * (w - 20)) / 8}" y="${(r * h) / 3 + 18 + (j % 3) * 5}" width="${(w - 20) / 8 - 3}" height="${h / 3 - 24 - (j % 3) * 5}" rx="2" fill="${['#e1b9a5', '#a3c6c4', '#bba6dc', '#cfa7bb', '#ddc080'][(r + j) % 5]}"/>`).join('')}`).join('')}</g>`;
  const windowArt = (x, y, w = 150, h = 210, night = false) =>
    `<g transform="translate(${x} ${y})"><path d="M0 ${h}V${w / 2}A${w / 2} ${w / 2} 0 0 1 ${w} ${w / 2}V${h}Z" fill="${night ? '#6770a6' : '#bee2ec'}" stroke="#fff3de" stroke-width="7"/>${night ? `<circle cx="${w * 0.7}" cy="${h * 0.31}" r="23" fill="#fff3ba"/><circle cx="${w * 0.77}" cy="${h * 0.25}" r="21" fill="#6770a6"/>` : `<path d="M5 ${h - 35}Q${w * 0.38} ${h * 0.57} ${w * 0.7} ${h - 48}L${w - 5} ${h - 70}V${h - 5}H5Z" fill="#a7c99e"/>`}<path d="M${w / 2} 8V${h - 4}M4 ${h * 0.65}H${w - 4}" stroke="#fff3de" stroke-width="5"/></g>`;
  const painting = (x, y, w = 105, h = 135) =>
    `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="6" fill="#cba25a" stroke="#f5dea0" stroke-width="5"/><rect x="7" y="7" width="${w - 14}" height="${h - 14}" rx="4" fill="#bca5d4"/><ellipse cx="${w / 2}" cy="${h * 0.35}" rx="${w * 0.16}" ry="${h * 0.14}" fill="#f1c8ae"/><path d="M${w * 0.17} ${h * 0.89}Q${w * 0.2} ${h * 0.52} ${w / 2} ${h * 0.52}Q${w * 0.8} ${h * 0.52} ${w * 0.83} ${h * 0.89}Z" fill="#9b80b9"/></g>`;
  function interior(theme, right) {
    const night = ['tower', 'secret'].includes(theme);
    let c =
      {
        hall: '#dec7e6',
        library: '#d9bfaa',
        gallery: '#ecd2d5',
        music: '#e1cbea',
        garden: '#c9e5d2',
        tower: '#aaaed0',
        study: '#ddc2b8',
        secret: '#8783b7',
      }[theme] || '#dac8de';
    let d = `<rect width="900" height="480" fill="${c}"/><rect y="320" width="900" height="160" fill="${night ? '#978dbb' : '#e0c7b1'}"/><path d="M0 320H900" stroke="#a78ba9" stroke-width="10"/><path d="M0 480L220 320M225 480L335 320M450 480V320M675 480L565 320M900 480L680 320M0 375H900M0 430H900" stroke="${night ? '#7d719e' : '#c3a4a4'}" stroke-width="3" fill="none"/><rect x="16" y="14" width="868" height="290" rx="6" stroke="#fff2e2" stroke-width="4" fill="none"/>`;
    if (theme === 'hall')
      d +=
        windowArt(right ? 600 : 365, 20, 190, 260) +
        painting(right ? 100 : 45, 48, 130, 180) +
        painting(right ? 305 : 710, 42, 130, 180) +
        `<path d="M320 480L393 320H507L580 480Z" fill="#a769a4" stroke="#d7afd3" stroke-width="5"/>`;
    if (theme === 'library')
      d +=
        shelf(30, 25, 245, 285) +
        shelf(620, 25, 245, 285) +
        windowArt(365, 39, 170, 230) +
        `<ellipse cx="450" cy="408" rx="205" ry="40" fill="#b28ab7"/><rect x="300" y="295" width="300" height="39" rx="8" fill="#9b776b"/><path d="M330 334v75m240-75v75" stroke="#866457" stroke-width="12"/>`;
    if (theme === 'gallery')
      d +=
        [45, 218, 390, 562, 734].map((x, i) => painting(x, 40 + (i % 2) * 17, 120, 170)).join('') +
        `<rect x="310" y="350" width="280" height="42" rx="17" fill="#bd8da9"/><path d="M329 390v35m242-35v35" stroke="#a3868d" stroke-width="11"/>`;
    if (theme === 'music')
      d +=
        windowArt(58, 34, 170, 235) +
        windowArt(672, 34, 170, 235) +
        `<path d="M300 207Q510 133 610 219L574 315H302Z" fill="#9e86b4" stroke="#756387" stroke-width="5"/><rect x="293" y="273" width="293" height="33" rx="5" fill="#fff1e2"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${302 + i * 11.8} 275V304" stroke="#96859c" stroke-width="2"/>`).join('')}<path d="M325 310v96m221-96v96" stroke="#806b91" stroke-width="13"/>`;
    if (theme === 'garden')
      d +=
        windowArt(27, 17, 240, 280) +
        windowArt(330, 17, 240, 280) +
        windowArt(633, 17, 240, 280) +
        `<g>${[76, 210, 377, 540, 700, 831].map((x, i) => `<path d="M${x} 338q-41-97 0-142q41 45 0 142" fill="#7daf81"/><circle cx="${x}" cy="${210 + (i % 2) * 30}" r="29" fill="${['#e6acbd', '#e8c874', '#c7aee3'][i % 3]}"/>`).join('')}</g><ellipse cx="450" cy="388" rx="125" ry="41" fill="#9fd5dd" stroke="#f5e3c5" stroke-width="8"/>`;
    if (theme === 'tower')
      d +=
        windowArt(61, 15, 240, 290, true) +
        windowArt(599, 15, 240, 290, true) +
        `<circle cx="450" cy="152" r="88" fill="#f5deaa" stroke="#b39a85" stroke-width="8"/><path d="M450 79V152L498 163" stroke="#7c6985" stroke-width="6" fill="none" stroke-linecap="round"/>${Array.from({ length: 12 }, (_, j) => `<circle cx="${450 + Math.sin((j * Math.PI) / 6) * 73}" cy="${152 - Math.cos((j * Math.PI) / 6) * 73}" r="3.5" fill="#8f7791"/>`).join('')}`;
    if (theme === 'study')
      d +=
        shelf(38, 40, 205, 250) +
        windowArt(350, 26, 200, 235, true) +
        painting(682, 41, 158, 210) +
        `<rect x="275" y="280" width="350" height="68" rx="8" fill="#9d746a" stroke="#d7b39a" stroke-width="5"/><path d="M300 347v85m300-85v85" stroke="#8a635c" stroke-width="15"/><rect x="310" y="302" width="122" height="27" rx="4" fill="#b98e78"/><rect x="468" y="302" width="122" height="27" rx="4" fill="#b98e78"/>`;
    if (theme === 'secret')
      d +=
        windowArt(327, 14, 246, 250, true) +
        [80, 220, 680, 820]
          .map(
            (x) =>
              `<rect x="${x - 27}" y="31" width="54" height="302" rx="9" fill="#aaa0d1" stroke="#c9b8e6" stroke-width="5"/><rect x="${x - 38}" y="29" width="76" height="20" rx="4" fill="#bdb0dc"/>`,
          )
          .join('') +
        `<ellipse cx="450" cy="392" rx="160" ry="50" fill="#b9a6df"/><path d="M395 342H505L535 420H365Z" fill="#9b8dc7" stroke="#dcd0e9" stroke-width="5"/><path d="M450 171L499 239 450 307 401 239Z" fill="${checked('castle', 7) ? '#fff0aa' : '#b7a8de'}" stroke="#f6dff2" stroke-width="6"/>`;
    return svg(d);
  }
  function landscape(id, theme, right) {
    let d = '';
    if (theme === 'pools')
      d = [160, 447, 731]
        .map(
          (x, i) =>
            `<ellipse cx="${x}" cy="${363 + (i % 2) * 33}" rx="110" ry="45" fill="#8acbd9" stroke="#c8b9a6" stroke-width="12"/><path d="M${x - 53} ${360 + (i % 2) * 33}q20-9 40 0t40 0" fill="none" stroke="#e1f6f5" stroke-width="4"/>`,
        )
        .join('');
    if (theme === 'boat')
      d = `<path d="M90 115L450 11 810 115Z" fill="#af8074" stroke="#8e6f64" stroke-width="7"/><rect x="120" y="115" width="660" height="218" fill="#d3ad86" stroke="#b49078" stroke-width="5"/><path d="M120 160H780M120 220H780M120 280H780" stroke="#b99375" stroke-width="5"/><path d="M290 333Q450 277 610 333L566 382H334Z" fill="#94b8c6" stroke="#758f9e" stroke-width="5"/>`;
    if (theme === 'grove')
      d = Array.from(
        { length: 26 },
        (_, i) =>
          `<circle cx="${((i * 121) % 870) + 15}" cy="${255 + ((i * 43) % 180)}" r="${7 + (i % 3) * 4}" fill="${['#f2b1c7', '#f8d77f', '#c7afec'][i % 3]}"/>`,
      ).join('');
    if (theme === 'treehouse')
      d = `<rect x="85" y="14" width="730" height="315" rx="60" fill="#c6a187"/><path d="M95 89H805M95 165H805M95 245H805" stroke="#b28d78" stroke-width="5"/>${shelf(135, 33, 220, 275)}${shelf(545, 33, 220, 275)}${windowArt(382, 49, 136, 211)}`;
    if (theme === 'trail')
      d = `<path d="M400 90Q520 190 469 285T520 480" stroke="#eed4a0" stroke-width="72" fill="none" stroke-linecap="round"/>`;
    if (theme === 'camp' || theme === 'night') {
      if (theme === 'night')
        d = `<rect width="900" height="480" fill="#56668f" opacity=".66"/><circle cx="750" cy="66" r="35" fill="#fff1b6"/><circle cx="765" cy="53" r="30" fill="#62749d"/>${Array.from({ length: 34 }, (_, i) => `<circle cx="${((i * 137) % 870) + 15}" cy="${10 + ((i * 41) % 155)}" r="${1 + (i % 3)}" fill="#fff5c2"/>`).join('')}`;
      let step =
        theme === 'night'
          ? checked(id, area)
            ? 4
            : picks.filter((v, i) => v === currentRoom().answer[i]).length
          : 0;
      if (step >= 1 || (theme === 'camp' && checked(id, area)))
        d += `<path d="M290 338L425 142 560 338Z" fill="#d7a9d3" stroke="#f5dcf0" stroke-width="6"/><path d="M425 142L481 338H371Z" fill="#9b84bf"/>`;
      if (step >= 2)
        d += `<rect x="369" y="319" width="113" height="35" rx="15" fill="#acd4d6" stroke="#ecf8ed" stroke-width="4"/>`;
      if (step >= 3)
        d += `<rect x="574" y="297" width="33" height="44" rx="8" fill="#ffe6a4" stroke="#f7c985" stroke-width="4"/><circle cx="591" cy="321" r="67" fill="#ffeab1" opacity=".18"/>`;
      if (step >= 4)
        d += `<text x="450" y="63" font-size="38" text-anchor="middle" fill="#fff1af">✦ ✨ ✦</text>`;
    }
    if (theme === 'river')
      d = `<path d="M0 326Q210 216 453 300T900 287V420Q680 471 447 376T0 458Z" fill="#82d0dd" stroke="#d8f7f6" stroke-width="5"/>${[210, 450, 690].map((x) => `<ellipse cx="${x}" cy="344" rx="60" ry="23" fill="#a9b4b5" stroke="#e2e2d4" stroke-width="5"/>`).join('')}`;
    if (theme === 'crystals')
      d = `<rect width="900" height="480" fill="#756d9b" opacity=".63"/><path d="M18 419L104 157 179 419ZM596 419L691 77 781 419ZM336 420L393 211 459 420Z" fill="#b7aceb" stroke="#e9dbf9" stroke-width="6"/>`;
    if (theme === 'court')
      d = `<ellipse cx="450" cy="358" rx="154" ry="60" fill="#c9bca1" stroke="#f4e8cc" stroke-width="10"/><ellipse cx="450" cy="358" rx="126" ry="42" fill="#9cd3db"/><path d="M450 359v-59m-29 31q29-58 58 0" stroke="#e5f2ef" stroke-width="6" fill="none"/>`;
    if (theme === 'maproom')
      d = `<rect x="89" y="25" width="722" height="313" rx="19" fill="#cdbb9c"/><path d="M89 104H811M89 181H811M89 260H811M270 25V338M510 25V338" stroke="#b4a389" stroke-width="4"/><rect x="310" y="63" width="280" height="226" rx="10" fill="#f1d8a1" stroke="#a78e72" stroke-width="9"/><path d="M350 221L413 138 476 188 546 114" stroke="#8db098" stroke-width="19" fill="none"/>`;
    if (theme === 'cottage')
      d = `<path d="M85 110L450 12 815 110Z" fill="#c5a0ae" stroke="#a788a0" stroke-width="7"/><rect x="120" y="110" width="660" height="248" fill="#efddc9"/>${windowArt(365, 132, 170, 190)}<rect x="165" y="280" width="150" height="68" rx="5" fill="#b59a86"/><rect x="585" y="280" width="150" height="68" rx="5" fill="#b59a86"/>`;
    if (theme === 'stairs')
      d = `<rect width="900" height="480" fill="#b3a7c8"/><path d="M140 442H320V370H430V296H540V222H650V148H760V74" stroke="#f2dfce" stroke-width="39" fill="none" stroke-linejoin="round"/><path d="M140 411H320V339H430V265H540V191H650V117H760V43" stroke="#87729e" stroke-width="6" fill="none"/>${windowArt(33, 16, 114, 237)}`;
    if (theme === 'lanternroom')
      d = `<rect width="900" height="480" fill="#b6bbd8"/>${windowArt(42, 17, 190, 287, true)}${windowArt(668, 17, 190, 287, true)}<path d="M330 360H570L550 441H350Z" fill="#a68ab2" stroke="#e4c8e5" stroke-width="5"/><rect x="352" y="80" width="196" height="281" rx="32" fill="${checked(id, area) ? '#ffeaa3' : '#cdbedf'}" stroke="#9a83ac" stroke-width="12"/><path d="M450 80V361M352 220H548" stroke="#9a83ac" stroke-width="8"/>`;
    if (right)
      d += `<path d="M795 460Q835 343 879 280" stroke="#f0ddab" stroke-width="20" fill="none" opacity=".75"/><g fill="#f4d696"><circle cx="848" cy="401" r="7"/><circle cx="862" cy="414" r="5"/></g>`;
    return challengeBackground(id) + svg(d, 'i8overlay');
  }
  function objectArt(o, index) {
    const c = ['#dba4c4', '#8bbdc9', '#d5b77d', '#b8a1d5', '#a1c9a0', '#e7b5a2'][index % 6],
      icon = o.icon;
    let a = '';
    if (/📕|📗|📘|📙|📖|📔|📓|📜|✉️|🎼|🗺️/.test(icon)) {
      a = `<path d="M8 15Q27 10 45 18V76Q27 66 8 73Z" fill="#f9eacb" stroke="#9e8374" stroke-width="3"/><path d="M45 18Q63 10 82 15V73Q63 66 45 76Z" fill="#fff4d9" stroke="#9e8374" stroke-width="3"/><path d="M8 13V75L45 82 82 75V13" fill="none" stroke="${c}" stroke-width="5"/><path d="M45 18V76M16 30q13-4 22 0m-22 10q13-4 22 0m-22 10q13-4 22 0m13-20q13-4 22 0m-22 10q13-4 22 0m-22 10q13-4 22 0" stroke="#bea38b" stroke-width="2"/>`;
    } else if (icon === '🖼️') {
      a = `<rect x="10" y="6" width="70" height="76" rx="5" fill="#c49b61" stroke="#ffe6a8" stroke-width="4"/><rect x="17" y="13" width="56" height="62" rx="4" fill="${c}"/><ellipse cx="45" cy="32" rx="11" ry="15" fill="#f1c6aa"/><path d="M23 70Q24 48 45 48Q66 48 67 70Z" fill="#9d85ba"/>`;
    } else if (['🧰', '🗄️', '🎶'].includes(icon)) {
      a = `<path d="M9 39Q10 17 24 15H66Q80 17 81 39Z" fill="${c}" stroke="#8e6e78" stroke-width="3"/><rect x="9" y="37" width="72" height="41" rx="7" fill="#b98e79" stroke="#896a71" stroke-width="3"/><path d="M20 17V76M70 17V76" stroke="#e8c68d" stroke-width="5"/><rect x="37" y="32" width="16" height="20" rx="4" fill="#e6c77d" stroke="#987f67" stroke-width="2"/><circle cx="45" cy="41" r="3" fill="#715d69"/>`;
    } else if (icon === '🍾') {
      a = `<path d="M36 9H54V32Q69 37 69 53V76Q45 85 21 76V53Q21 37 36 32Z" fill="#b9dfe2" stroke="#739da3" stroke-width="3"/><rect x="34" y="6" width="22" height="13" rx="3" fill="#bd9576"/><rect x="32" y="46" width="26" height="23" rx="3" fill="#fff2d2" transform="rotate(-12 45 57)"/><path d="M29 44V67" stroke="#fff" stroke-width="4" opacity=".7"/>`;
    } else if (['🌸', '🌼', '🪻', '🌷', '🌹', '🌻', '🌱', '🌿'].includes(icon)) {
      a = `<path d="M45 80V36M45 65Q19 44 17 59Q28 76 45 65M45 57Q71 37 73 53Q62 69 45 57" stroke="#659c77" stroke-width="5" fill="#9ac598"/><text x="45" y="45" font-size="47" text-anchor="middle">${icon}</text>`;
    } else if (['💎', '🔮', '🌟'].includes(icon)) {
      a = `<path d="M45 4L74 34 66 72 45 85 24 72 16 34Z" fill="${c}" stroke="#9183b6" stroke-width="3"/><path d="M45 4V85M16 34H74L45 68Z" fill="none" stroke="#fff0f4" stroke-width="2.5"/><path d="M45 4L16 34 45 68Z" fill="#fff" opacity=".34"/>`;
    } else if (icon === '🪨') {
      a = `<path d="M8 67L14 42 33 24 62 23 80 48 84 70Q45 83 8 67Z" fill="#abacb9" stroke="#888b9b" stroke-width="3"/><path d="M19 46L36 31H55" stroke="#e2dfe1" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    } else if (icon === '🏮') {
      a = `<path d="M29 18Q45-2 61 18" fill="none" stroke="#997d73" stroke-width="5"/><rect x="21" y="20" width="48" height="57" rx="12" fill="#ffe4a4" stroke="#b2967d" stroke-width="5"/><path d="M29 22V75M61 22V75M21 39H69" stroke="#ac9382" stroke-width="4"/><ellipse cx="45" cy="54" rx="11" ry="14" fill="#fff5ce"/>`;
    } else if (icon === '⛺') {
      a = `<path d="M5 73L45 8 85 73Z" fill="#d6a6cd" stroke="#a87fb2" stroke-width="4"/><path d="M45 8L62 73H28Z" fill="#987cb8"/><path d="M45 8V73" stroke="#f4d9eb" stroke-width="3"/>`;
    } else if (icon === '🪧' || icon === '🪵') {
      a = `<path d="M40 37H50V84H40Z" fill="#a28265"/><rect x="8" y="11" width="74" height="43" rx="5" fill="#dcb48a" stroke="#a0816d" stroke-width="3"/><path d="M18 23H69M18 32H61M18 41H52" stroke="#b08c73" stroke-width="3" stroke-linecap="round"/>`;
    } else {
      a = `<ellipse cx="45" cy="75" rx="31" ry="7" fill="#65516e22"/><text x="45" y="65" text-anchor="middle" font-size="60">${icon}</text>`;
    }
    return `<svg viewBox="0 0 90 90" aria-hidden="true">${a}</svg>`;
  }
  function journalHTML() {
    const sections = sites[loc].rooms
      .map((r, i) => {
        const notes = r.objects.filter((o, j) => o.evidence && seen(loc, i, j));
        if (!notes.length && !checked(loc, i)) return '';
        return `<details ${i === area || (loc === 'castle' && checked(loc, i)) ? 'open' : ''}><summary>${esc(r.name)} · ${notes.length}/3 clues ${checked(loc, i) ? '✓' : ''}</summary>${notes.map((o) => `<p><strong>${esc(o.label)}:</strong> ${esc(o.detail)}</p>`).join('')}${checked(loc, i) ? `<p class="seal">✦ ${esc(r.seal)}</p>` : ''}</details>`;
      })
      .join('');
    return `<div class="i8journal" id="i8journal"><h2>📖 Rori’s investigation journal</h2><p>Only clues you have discovered are recorded. The journal is especially important for the castle’s final lock.</p>${sections || '<p>Your journal is empty. Look around and investigate objects.</p>'}</div>`;
  }
  const trophyBook = () =>
    `<div class="i8book"><h2>🧭 Expedition collection · ${ids.filter(finished).length}/7</h2><div class="i8artifacts">${ids.map((id) => `<span class="${finished(id) ? 'done' : ''}">${finished(id) ? sites[id].prize : '❔'} ${finished(id) ? esc(sites[id].artifact) : esc(sites[id].name)}${finished(id) ? ' ✓' : ''}</span>`).join('')}</div></div>`;
  function mapView() {
    return `<section class="i8">${heading('🏝️ Rori’s Expedition Island', `Seven destinations · ${total} areas · a fresh adventure`, 'go:world')}<div class="i8note"><strong>🏰 Welcome to the new island!</strong>Visit any destination, including Moonlight Castle. Explore both sides of every room, read the hidden evidence and use your journal to solve mysteries. No timers, no coin costs.</div><div class="i8map">${mapArt()}<span class="i8maplabel">Choose a destination</span>${ids
      .map((id) => {
        let v = sites[id];
        return `<button class="i8pin ${id === 'castle' ? 'castle' : ''} ${finished(id) ? 'done' : ''}" style="--x:${v.x}%;--y:${v.y}%" data-act="i8visit:${id}"><b>${v.icon}</b><span>${esc(v.name)}</span><small>${completed(id)}/${v.rooms.length}</small></button>`;
      })
      .join(
        '',
      )}</div><div class="i8row spread"><strong>Explore anywhere</strong><span class="i8fresh">${ids.reduce((n, id) => n + completed(id), 0)}/${total} areas solved</span></div><div class="i8list">${ids.map((id) => `<button class="i8room ${finished(id) ? 'done' : ''}" data-act="i8visit:${id}"><b>${sites[id].icon}</b><span>${esc(sites[id].name)}<small>${completed(id)}/${sites[id].rooms.length} areas · ${id === 'castle' ? 'connected mystery' : 'expedition'}</small></span></button>`).join('')}</div><h2>Who’s exploring with Rori?</h2><div class="i8friends">${buddyList.map((n, i) => `<button class="${buddy() === n ? 'on' : ''}" data-act="i8buddy:${i}">${img(n)}${n === 'Rori' ? 'Solo' : esc(n)}</button>`).join('')}</div>${trophyBook()}${btn('🏡 Build a new island town', 'i8build', 'secondary full')}</section>`;
  }
  function destinationView() {
    const z = sites[loc];
    return `<section class="i8">${heading(z.icon + ' ' + esc(z.name), `${completed(loc)} of ${z.rooms.length} areas solved`)}<div class="i8note">${esc(z.story)}</div>${loc === 'castle' ? `<div class="i8scene" style="height:clamp(220px,36dvh,345px)">${svg(`<rect width="900" height="480" fill="#c2e3ee"/><circle cx="752" cy="72" r="40" fill="#fff1bd"/><path d="M0 265Q250 190 450 270T900 230V480H0Z" fill="#a8d3a2"/><path d="M350 480L430 301H470L550 480Z" fill="#f4d8a5"/>${castle(450, 265, 1.65)}${pine(140, 300, 1.6)}${pine(760, 300, 1.6)}`)}</div>` : ''}${meter(completed(loc), z.rooms.length)}<div class="i8row">${button('🧭 Continue exploring', 'i8continue', true)}${button('📖 Clue journal', 'i8journal')}</div><h2>${loc === 'castle' ? 'Castle rooms' : 'Explore the areas'}</h2><div class="i8list">${z.rooms.map((r, i) => `<button class="i8room ${checked(loc, i) ? 'done' : ''}" data-act="i8room:${i}" ${access(loc, i) ? '' : 'disabled'}><b>${checked(loc, i) ? '✓' : access(loc, i) ? '🚪' : '🔒'}</b><span>${access(loc, i) ? esc(r.name) : 'Unexplored area'}<small>${checked(loc, i) ? 'Solved · revisit' : access(loc, i) ? evidence(loc, i) + '/3 clues found' : 'Follow the earlier clues'}</small></span></button>`).join('')}</div>${finished(loc) ? `<div class="i8seal">🏆 ${esc(z.rooms[z.rooms.length - 1].seal)}</div>` : ''}${journal ? journalHTML() : ''}${btn('🗺️ Island map', 'i8map', 'secondary full')}</section>`;
  }
  function puzzleHTML(r) {
    if (checked(loc, area))
      return `<div class="i8seal">✦ ${esc(r.seal)}</div><div class="i8row">${button('🚪 Choose another area', 'i8destination', true)}${button('📖 Journal', 'i8journal')}</div>`;
    if (evidence(loc, area) < 3)
      return `<div class="i8puzzle"><h2>🔐 A mystery waits here</h2><p class="small">Discover all three pieces of evidence to uncover this area’s puzzle. Search both sides.</p>${button('💡 Search hint', 'i8hint')}${showHint ? `<p class="i8hint">Try looking closely at ${esc(r.objects.find((o, j) => o.evidence && !seen(loc, area, j)).label.toLowerCase())}.</p>` : ''}</div>`;
    const seq = r.answer.length > 1;
    return `<div class="i8puzzle"><h2>🔐 ${esc(r.question)}</h2><p class="small">${seq ? 'Choose symbols in order, then check your answer. You can repeat symbols.' : 'Think about the evidence and choose an answer.'}</p>${seq ? `<div class="i8slots">${r.answer.map((_, i) => `<span class="${picks[i] === undefined ? 'empty' : ''}">${picks[i] === undefined ? '?' : esc(r.options[picks[i]])}</span>`).join('')}</div>` : ''}<div class="i8answers">${r.options.map((o, i) => `<button data-act="i8answer:${i}" ${seq && picks.length >= r.answer.length ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>${seq ? `<div class="i8row">${button('↶ Clear', 'i8clear')}${button('Check my answer', 'i8check', true)}</div>` : ''}${feedback ? `<div class="i8hint" role="status">${esc(feedback)}</div>` : ''}<div class="i8row">${button('💡 Hint', 'i8hint')}${button('📖 Review clues', 'i8journal')}</div>${showHint ? `<div class="i8hint">${esc(r.hint)}</div>` : ''}</div>`;
  }
  function roomView() {
    let r = currentRoom(),
      n = evidence(loc, area),
      positions =
        angle === 0
          ? [
              [23, 34],
              [55, 29],
              [79, 66],
            ]
          : [
              [23, 62],
              [55, 32],
              [79, 60],
            ],
      start = angle * 3;
    let scene = loc === 'castle' ? interior(r.theme, angle === 1) : landscape(loc, r.theme, angle === 1);
    return `<section class="i8">${heading(esc(r.name), esc(sites[loc].name) + ' · Area ' + (area + 1) + ' of ' + sites[loc].rooms.length, 'i8destination')}<div class="i8note">${esc(r.story)}</div><div class="i8row spread"><strong>Evidence: ${n}/3</strong><span class="small">${checked(loc, area) ? '✓ Solved' : 'Some objects are only for fun'}</span></div>${meter(n, 3)}<div class="i8row">${button('← Look left', 'i8angle:0', angle === 0)}${button('Look right →', 'i8angle:1', angle === 1)}</div><div class="i8scene">${scene}<div class="i8cast">${person6('Rori')}<span>Rori</span></div>${buddy() !== 'Rori' ? `<div class="i8cast friend">${person6(buddy())}<span>${esc(buddy())}</span></div>` : ''}${r.objects
      .slice(start, start + 3)
      .map((o, k) => {
        let j = start + k;
        return `<button class="i8object ${seen(loc, area, j) ? 'read' : ''}" data-act="i8object:${j}" style="--x:${positions[k][0]}%;--y:${positions[k][1]}%" aria-label="Investigate ${esc(o.label)}">${objectArt(o, j)}<span>${esc(o.label)}</span></button>`;
      })
      .join(
        '',
      )}</div><p class="small">View ${angle + 1} of 2 · Tap the objects to look closer, read their pages and examine the hidden details.</p>${puzzleHTML(r)}<div class="i8row">${button('📖 Investigation journal', 'i8journal')}${button('🚪 Other areas', 'i8destination')}</div>${journal ? journalHTML() : ''}</section>`;
  }
  function inspect(j) {
    const r = currentRoom(),
      o = r.objects[j];
    if (!o || Math.floor(j / 3) !== angle) return;
    const fresh = !seen(loc, area, j);
    if (fresh) {
      state.counts[ck(loc, area)] = mask(loc, area) | (1 << j);
      save();
      sound(o.evidence ? 780 : 580);
    }
    if (o.evidence && fresh) toast('📖 Evidence recorded!');
    rerender();
    openModal(
      esc(o.label),
      `<div class="i8inspect">${objectArt(o, j)}<p>${esc(o.detail)}</p></div><p class="i8hint">${o.evidence ? '✓ This clue is in your investigation journal.' : 'You examined it. Not everything is a clue!'}</p>${btn('Keep exploring', 'closemodal', 'gold full')}`,
    );
  }
  function check(a) {
    let r = currentRoom();
    if (checked(loc, area) || evidence(loc, area) !== 3) return;
    if (a.length === r.answer.length && r.answer.every((x, i) => x === a[i])) earn();
    else {
      feedback = 'Not quite. Read the evidence and try again. You haven’t lost any progress.';
      sound(410);
      rerender();
    }
  }
  island = function () {
    migrate();
    if (view === 'build')
      return (
        `<div class="i8row">${btn('🗺️ Back to Expedition Island', 'i8map', 'gold full')}</div>` +
        originalIsland()
      );
    return view === 'room' ? roomView() : view === 'destination' ? destinationView() : mapView();
  };
  beforeRenderHooks.push(migrate);
  navigationHooks.unshift((p) => {
    if (p === 'island' && page !== p) {
      view = 'map';
      clearTransient();
    }
  });
  registerActivityActions('i8', (action) => {
    if (page !== 'island') return;
    const [cmd, x] = action.split(':');
    if (cmd === 'i8map') {
      view = 'map';
      clearTransient();
      rerender();
      window.scrollTo(0, 0);
      return;
    }
    if (cmd === 'i8build') {
      view = 'build';
      clearTransient();
      rerender();
      return;
    }
    if (cmd === 'i8buddy') {
      let i = Number(x);
      if (Number.isInteger(i) && buddyList[i]) {
        state.counts.island8Buddy = i;
        save();
        rerender();
      }
      return;
    }
    if (cmd === 'i8visit' && sites[x]) {
      loc = x;
      area = nextRoom();
      view = 'destination';
      clearTransient();
      sound(640);
      rerender();
      window.scrollTo(0, 0);
      return;
    }
    if (cmd === 'i8destination') {
      view = 'destination';
      clearTransient();
      rerender();
      window.scrollTo(0, 0);
      return;
    }
    if (cmd === 'i8continue') {
      goRoom(nextRoom());
      return;
    }
    if (cmd === 'i8room') {
      goRoom(Number(x));
      return;
    }
    if (cmd === 'i8journal') {
      journal = !journal;
      rerender();
      if (journal)
        requestAnimationFrame(() =>
          $('#i8journal')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
        );
      return;
    }
    if (view !== 'room') return;
    const r = currentRoom();
    if (cmd === 'i8angle' && ['0', '1'].includes(x)) {
      angle = Number(x);
      sound(560);
      rerender();
      return;
    }
    if (cmd === 'i8object') {
      inspect(Number(x));
      return;
    }
    if (cmd === 'i8hint') {
      showHint = !showHint;
      rerender();
      return;
    }
    if (cmd === 'i8clear') {
      picks = [];
      feedback = '';
      rerender();
      return;
    }
    if (cmd === 'i8answer' && !checked(loc, area) && evidence(loc, area) === 3) {
      let i = Number(x);
      if (!Number.isInteger(i) || i < 0 || i >= r.options.length) return;
      if (r.answer.length === 1) check([i]);
      else if (picks.length < r.answer.length) {
        picks.push(i);
        feedback = '';
        sound(r.theme === 'music' ? [440, 660, 260][i] || 440 : 600 + picks.length * 65);
        rerender();
      }
      return;
    }
    if (cmd === 'i8check' && r.answer.length > 1) {
      if (picks.length !== r.answer.length) {
        feedback = 'Fill all the slots first.';
        rerender();
      } else check(picks.slice());
      return;
    }
  });
  // Structural integrity checks; run before committing the new save migration.
  if (total !== 26 || sites.castle.rooms.length !== 8) throw Error('Expedition room count mismatch');
  for (const [id, z] of Object.entries(sites))
    for (const r of z.rooms) {
      if (
        r.objects.length !== 6 ||
        r.objects.filter((o) => o.evidence).length !== 3 ||
        !r.answer.length ||
        r.answer.some((i) => !Number.isInteger(i) || i < 0 || i >= r.options.length)
      )
        throw Error('Invalid room: ' + id + ' ' + r.name);
    }
  migrate();
}

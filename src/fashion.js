(function fashionStudio7() {
  // Version 7: a full-body layered paper-doll wardrobe, using the existing portrait.
  // Garments use common body anchors, not floating emoji.
  const D = {
    rainbow: ['Rainbow tee & jeans', 'tee', '#f4a2cb', '#83b6dd', 'rainbow'],
    christmas: ['Red holiday dress', 'dress', '#c9354e', '#a51e40', 'gold'],
    pajamas: ['Cloud pajamas', 'pajamas', '#b9a4e6', '#d5c7f3', 'stars'],
    gymfit: ['Gymnastics outfit', 'sport', '#a776d6', '#9a7bc3', 'sport'],
    princess: ['Princess ball gown', 'gown', '#e09adf', '#b878cf', 'gold'],
    popstar: ['Pop star set', 'skirt', '#8055b4', '#c9a1ed', 'stars'],
    denim: ['Denim jacket look', 'denim', '#7da5cf', '#536f9e', 'denim'],
    party: ['Party dress', 'dress', '#f18ab5', '#dd5799', 'sparkle'],
    mermaid: ['Ocean party dress', 'gown', '#72d2c9', '#83a5da', 'scales'],
    fairy: ['Fairy garden dress', 'dress', '#a9d7a5', '#78b88a', 'flowers'],
    sporty: ['Sporty play set', 'sport', '#80c8e7', '#7388bb', 'sport'],
    cozy: ['Cozy sweater & leggings', 'sweater', '#e7a4bf', '#866aa8', 'knit'],
    unicorn: ['Unicorn sweatshirt set', 'sweater', '#fff0dc', '#ddaae7', 'stars'],
    dance: ['Dance recital dress', 'dress', '#ecaacb', '#cb96db', 'sparkle'],
    overalls: ['Weekend overalls', 'overalls', '#7da9d4', '#658fba', 'denim'],
    raincoat: ['Rainy day outfit', 'raincoat', '#f6cd6f', '#9c83c5', 'rain'],
    school: ['School-day dress', 'dress', '#7698c8', '#5278ab', 'plaid'],
    picnic: ['Picnic dress', 'dress', '#ee939a', '#d65d80', 'gingham'],
    custom: ['Mix & match', 'custom', '#d99fdb', '#92bdd5', ''],
  };
  const T = {
    tee: ['Rainbow T-shirt', 'tee', '#f4a2cb', 'rainbow'],
    blouse: ['Lilac blouse', 'blouse', '#c4a7e7', 'flowers'],
    sweater: ['Cream knit sweater', 'sweater', '#fff0d8', 'knit'],
    hoodie: ['Pink hoodie', 'hoodie', '#e9a5c5', 'solid'],
    sport: ['Blue practice shirt', 'sport', '#83c7eb', 'sport'],
    striped: ['Striped top', 'tee', '#a9d6d5', 'stripes'],
    floral: ['Flower blouse', 'blouse', '#f5c5c1', 'flowers'],
    navy: ['Navy shirt', 'tee', '#6478aa', 'stars'],
  };
  const B = {
    jeans: ['Blue jeans', 'pants', '#7fa5ce', 'denim'],
    leggings: ['Lilac leggings', 'leggings', '#af94d7', 'solid'],
    skirt: ['Pink pleated skirt', 'skirt', '#e992b8', 'pleats'],
    shorts: ['Denim shorts', 'shorts', '#83a9cf', 'denim'],
    tutu: ['Sparkle tutu', 'tutu', '#d9a9ee', 'sparkle'],
    cream: ['Cream trousers', 'pants', '#e9d1af', 'solid'],
    plaid: ['Plaid skirt', 'skirt', '#d78e9e', 'plaid'],
    joggers: ['Comfy joggers', 'pants', '#afc7bb', 'solid'],
  };
  const O = {
    none: ['No jacket', 'none'],
    denim: ['Denim jacket', 'jacket', '#779dca', 'denim'],
    cardigan: ['Lilac cardigan', 'cardigan', '#bca4de', 'knit'],
    rain: ['Yellow raincoat', 'raincoat', '#f5cc67', 'solid'],
    pink: ['Pink jacket', 'jacket', '#e6a2ba', 'solid'],
  };
  const S = {
    sneakers: ['White sneakers', '#fff9f1', '#b7a1d5', 'sneaker'],
    boots: ['Adventure boots', '#b58e75', '#7d665f', 'boot'],
    flats: ['Pink ballet flats', '#e8a1bf', '#c77da5', 'flat'],
    glitter: ['Silver party shoes', '#d9dce8', '#a5a9c4', 'flat'],
    rainboots: ['Yellow rain boots', '#f5ca65', '#ceaa4e', 'boot'],
    purple: ['Purple sneakers', '#a78ad4', '#f5e7fc', 'sneaker'],
  };
  const H = {
    none: ['No hair accessory'],
    bow: ['Pink hair bow', '#ed8ab5'],
    crown: ['Gold crown', '#eac15d'],
    barrette: ['Pearl barrette', '#f8e7e1'],
    clip: ['Butterfly clip', '#b99be4'],
    headband: ['Flower headband', '#d98db2'],
  };
  const P = {
    none: ['No bag'],
    purse: ['Pink handbag', '#e79db9'],
    starbag: ['Star purse', '#c2a3e8'],
    tote: ['Flower tote', '#f5e4b4'],
    satchel: ['Blue satchel', '#91b7d7'],
    bag: ['Star backpack', '#a694d4'],
  };
  const J = {
    none: ['No necklace'],
    pearl: ['Pearl necklace', '#fff8e6'],
    heart: ['Heart necklace', '#dcae65'],
    star: ['Star pendant', '#e2bd67'],
    gem: ['Amethyst pendant', '#b68bd4'],
  };
  const E = {
    none: ['No glasses'],
    glasses: ['Sunglasses', '#8b6ea5'],
    round: ['Round glasses', '#d3a966'],
    pink: ['Pink glasses', '#e3a0b9'],
  };
  const R = {
    none: ['No ring'],
    heart: ['Heart ring', '#eb94b0'],
    gem: ['Purple gemstone ring', '#ad8cdb'],
    flower: ['Flower ring', '#f2cc75'],
    gold: ['Gold band', '#e5b85d'],
  };
  const W = {
    none: ['No bracelet'],
    beads: ['Rainbow beads', '#bca5e5'],
    gold: ['Gold bracelet', '#dfb660'],
    friend: ['Friendship bracelet', '#e9a0bd'],
  };
  Object.assign(H, { arcBow: ['Galaxy velvet bow', '#7257cf'] });
  Object.assign(P, { arcPurse: ['Crystal moon purse', '#83d6ec'] });
  Object.assign(J, { arcNeck: ['Aurora crystal necklace', '#71d9c7'] });
  Object.assign(R, { arcRing: ['Rainbow crystal ring', '#7bcfe7'] });
  Object.assign(W, { arcWrist: ['Starlight charm bracelet', '#b290ef'] });
  const arcUnlocked7 = (v) => !v.startsWith('arc') || count('prize9_' + v) > 0;
  const groups = {
    outfit: D,
    top: T,
    bottom: B,
    outer: O,
    shoes: S,
    hair: H,
    bag: P,
    neck: J,
    eyes: E,
    ring: R,
    wrist: W,
  };
  const tabs = [
    ['outfit', '👗', 'Outfits'],
    ['top', '👚', 'Tops'],
    ['bottom', '👖', 'Bottoms'],
    ['outer', '🧥', 'Jackets'],
    ['shoes', '👟', 'Shoes'],
    ['hair', '🎀', 'Hair'],
    ['bag', '👜', 'Bags'],
    ['neck', '📿', 'Necklace'],
    ['eyes', '🕶️', 'Glasses'],
    ['ring', '💍', 'Rings'],
    ['wrist', '✨', 'Bracelet'],
  ];
  const keys = Object.keys(groups),
    items = (k) => Object.keys(groups[k]),
    has = (k, v) => Object.prototype.hasOwnProperty.call(groups[k] || {}, v);
  let tab = 'outfit',
    show = false,
    drag = null,
    suppressUntil = 0,
    zoom7 = 'full';
  const frames7 = {
    full: '46 -14 228 530',
    face: '91 -9 138 187',
    hands: '70 231 185 82',
    ring: '75 250 48 57',
    bag: '194 241 86 126',
    feet: '99 407 122 90',
  };
  const fashionCast = () => (count('f7aisy') ? 'Aisy' : 'Rori'),
    lookPrefix = () => (count('f7aisy') ? 'f7a_' : 'f7_'),
    savedPrefix = () => (count('f7aisy') ? 'f7as' : 'f7s');
  function fallback(k) {
    if (count('f7aisy')) return items(k)[0];
    if (k === 'outfit') return has(k, state.outfit) ? state.outfit : 'rainbow';
    if (k === 'shoes') return has(k, state.shoes) ? state.shoes : 'sneakers';
    if (k === 'hair' && has(k, state.accessory)) return state.accessory;
    if (k === 'bag' && state.accessory === 'bag') return 'bag';
    if (k === 'eyes' && state.accessory === 'glasses') return 'glasses';
    return items(k)[0];
  }
  function selected(k) {
    let i = count(lookPrefix() + k),
      v = items(k)[i - 1];
    return v && arcUnlocked7(v) ? v : fallback(k);
  }
  function look() {
    return Object.fromEntries(keys.map((k) => [k, selected(k)]));
  }
  function set(k, v) {
    if (!has(k, v)) return false;
    state.counts[lookPrefix() + k] = items(k).indexOf(v) + 1;
    return true;
  }
  function put(k, v) {
    if (!has(k, v) || !arcUnlocked7(v)) return false;
    if ((k === 'top' || k === 'bottom') && selected('outfit') !== 'custom') set('outfit', 'custom');
    set(k, v);
    if (fashionCast() === 'Rori') {
      if (k === 'outfit' && v !== 'custom' && catalog[v]) state.outfit = v;
      if (k === 'shoes' && catalog[v]) state.shoes = v;
      if (['hair', 'bag', 'eyes'].includes(k) && catalog[v]) state.accessory = v;
    }
    let awardKey = 'f7w_' + k + '_' + v;
    if (v !== 'none' && !count(awardKey)) {
      state.counts[awardKey] = 1;
      state.counts.style = count('style') + 1;
      checkAwards();
    }
    if (catalog[v] && catalog[v][3] !== 'room' && !state.inventory.includes(v)) state.inventory.push(v);
    save();
    sound(650);
    return true;
  }
  function saveLook(n) {
    if (n < 1 || n > 3) return;
    for (let k of keys) state.counts[savedPrefix() + n + '_' + k] = items(k).indexOf(selected(k)) + 1;
    state.counts[savedPrefix() + n] = 1;
    save();
    toast('💗 Look ' + n + ' saved!');
    rerender();
  }
  function previewLook() {
    rerender();
    if (matchMedia('(max-width:759px)').matches) {
      $('#f7stage')?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }
  function loadLook(n) {
    if (n < 1 || n > 3 || !count(savedPrefix() + n)) return;
    for (let k of keys) {
      let v = items(k)[count(savedPrefix() + n + '_' + k) - 1];
      if (v && arcUnlocked7(v)) set(k, v);
    }
    show = false;
    zoom7 = 'full';
    save();
    sound(720);
    toast('Look ' + n + ' is ready!');
    previewLook();
  }
  const clip = (v, a, b) => Math.max(a, Math.min(b, v));
  function shade(hex, f = 0.8) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return '#9a789f';
    let x = hex
      .slice(1)
      .match(/../g)
      .map((v) =>
        Math.round(clip(parseInt(v, 16) * f, 0, 255))
          .toString(16)
          .padStart(2, '0'),
      );
    return '#' + x.join('');
  }
  function path(d, c, s = shade(c), w = 1.7, extra = '') {
    return `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`;
  }
  function line(d, c, w = 1.6, extra = '') {
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  }
  const star = (x, y, s, c) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0-10 3-3 10-3 5 2 7 9 0 5-7 9-5 2-10-3-3-3Z" fill="${c}" stroke="#fff7e0" stroke-width=".7"/>`;
  const heart = (x, y, s, c) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 8Q-13 0-8-6Q-4-10 0-3Q4-10 8-6Q13 0 0 8Z" fill="${c}" stroke="${shade(c)}" stroke-width=".6"/>`;
  function flower(x, y, s, c) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" stroke="#fff3e8" stroke-width=".6">${[0, 72, 144, 216, 288].map((r) => `<ellipse cy="-4.5" rx="2.8" ry="4.3" transform="rotate(${r})"/>`).join('')}<circle r="2.3" fill="#f1c56f"/></g>`;
  }
  function texture(d, c, type, uid) {
    let fill = '';
    if (type === 'stars' || type === 'sparkle')
      fill = Array.from({ length: 45 }, (_, i) =>
        star(
          70 + ((i * 43) % 180),
          156 + ((i * 37) % 218),
          type === 'sparkle' ? 0.28 : 0.48,
          i % 2 ? '#fff6df' : '#f5d7ec',
        ),
      ).join('');
    if (type === 'flowers')
      fill = Array.from({ length: 35 }, (_, i) =>
        flower(67 + ((i * 39) % 186), 152 + ((i * 47) % 225), 0.8, i % 2 ? '#fff0d5' : '#f5a5c8'),
      ).join('');
    if (type === 'denim')
      fill = Array.from({ length: 30 }, (_, i) =>
        line(`M${65 + i * 8} 156l-32 220`, '#eff7ff', 0.5, 'opacity=".23"'),
      ).join('');
    if (type === 'knit')
      fill = Array.from({ length: 35 }, (_, i) =>
        line(`M64 ${150 + i * 7}H255`, shade(c, 0.89), 1, 'stroke-dasharray="2 4"'),
      ).join('');
    if (type === 'stripes' || type === 'sport')
      fill = Array.from(
        { length: 18 },
        (_, i) => `<rect x="65" y="${150 + i * 14}" width="190" height="6" fill="#fff4e5" opacity=".4"/>`,
      ).join('');
    if (type === 'gingham' || type === 'plaid')
      fill = Array.from(
        { length: 15 },
        (_, i) =>
          `<rect x="${65 + i * 14}" y="147" width="6" height="244" fill="#fff3e5" opacity=".32"/><rect x="65" y="${151 + i * 17}" width="198" height="7" fill="#fff3e5" opacity=".32"/>`,
      ).join('');
    if (type === 'scales')
      fill = Array.from({ length: 55 }, (_, i) =>
        line(
          `M${70 + (i % 10) * 18} ${160 + Math.floor(i / 10) * 29}q9 13 18 0`,
          '#e6ffed',
          1.3,
          'opacity=".65"',
        ),
      ).join('');
    if (type === 'gold')
      fill = Array.from({ length: 25 }, (_, i) =>
        star(82 + ((i * 31) % 156), 171 + ((i * 59) % 195), 0.32, '#f3d483'),
      ).join('');
    if (type === 'rainbow')
      fill = `<g fill="none" stroke-linecap="round" stroke-width="5"><path d="M135 201a25 25 0 0 1 50 0" stroke="#e5759e"/><path d="M140 201a20 20 0 0 1 40 0" stroke="#f5cd79"/><path d="M145 201a15 15 0 0 1 30 0" stroke="#9dd0b5"/><path d="M150 201a10 10 0 0 1 20 0" stroke="#a99cdd"/></g>`;
    if (!fill) return '';
    return `<defs><clipPath id="${uid}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${uid})">${fill}</g>`;
  }
  const skin = '#f1bb98',
    skinLight = '#fbd3b3',
    skinDark = '#c68c70';
  const torso =
    'M135 143Q147 140 150 140Q160 152 170 140L185 144Q196 153 199 174L188 196Q183 218 189 241Q160 251 131 241Q137 219 132 196L121 174Q124 153 135 143Z';
  const shortsBase = 'M132 237Q160 245 188 237L199 279L167 283L160 260L153 283L121 279Z';
  function body() {
    return `<ellipse cx="160" cy="487" rx="86" ry="12" fill="#523c6823"/>
    <g stroke="${skinDark}" stroke-width="1.7" stroke-linejoin="round">
    <path d="M138 229Q128 252 130 283L134 337Q132 360 137 384L137 449Q134 466 143 473Q156 475 160 462L160 386Q159 361 162 338L161 272Z" fill="url(#f7skin)"/>
    <path d="M182 229Q192 252 190 283L186 337Q188 360 183 384L183 449Q186 466 177 473Q164 475 160 462L160 386Q161 361 158 338L159 272Z" fill="url(#f7skin)"/>
    <path d="M136 450Q130 458 118 469Q114 477 123 481L148 481Q156 478 157 468L155 450Z" fill="url(#f7skin)"/>
    <path d="M184 450Q190 458 202 469Q206 477 197 481L172 481Q164 478 163 468L165 450Z" fill="url(#f7skin)"/>
    <path d="M150 115L150 137Q145 143 134 146L138 166Q160 176 182 166L186 146Q175 143 170 137L170 115Z" fill="url(#f7skin)"/>
    <path d="M136 145Q117 146 111 162Q103 182 99 214L91 248Q85 258 84 269L82 282Q82 289 86 290Q90 291 91 286L93 280L93 296Q95 302 99 298L101 284L102 297Q106 301 108 295L109 282L111 291Q116 293 116 287L114 270L109 259L119 229L128 198L140 171Z" fill="url(#f7skin)"/>
    <path d="M184 145Q203 146 209 162Q217 181 222 210L230 239Q236 249 239 264L243 274Q246 281 241 283L236 274L237 287Q237 293 232 294Q227 294 227 286L225 277L225 290Q224 296 219 292L217 279L214 270Q211 261 214 250L203 229L192 198L180 171Z" fill="url(#f7skin)"/>
    <path d="${torso}" fill="#fbede8"/>
    <path d="${shortsBase}" fill="#e6d7eb" stroke="#beadce"/>
    </g><path d="M135 337q10 5 19 0m12 0q9 5 19 0M88 271q4-5 8 0m131-3q5-4 9 1" fill="none" stroke="#cf997d" stroke-width="1.4" opacity=".65"/>`;
  }
  function topArt(kind, c, tex, uid) {
    const outlines = {
      tee: 'M135 143L113 151Q106 157 102 181L122 190L132 174L132 203Q137 221 131 243Q160 250 189 243Q183 221 188 203L188 174L198 190L218 181Q214 157 207 151L185 143Q160 158 135 143Z',
      blouse:
        'M135 143Q119 141 112 151Q101 163 102 184L121 190L131 177L134 208L129 244Q160 251 191 244L186 208L189 177L199 190L218 184Q219 163 208 151Q201 141 185 143Q160 158 135 143Z',
      sweater:
        'M135 143L116 148Q109 154 107 171L88 250L111 257L132 197L132 209L128 244Q160 252 192 244L188 209L188 197L209 257L232 250L213 171Q211 154 204 148L185 143Q160 154 135 143Z',
      hoodie:
        'M135 143Q125 129 142 127Q160 138 178 127Q195 129 185 143L204 149Q213 155 214 173L232 250L209 257L188 197L190 245Q160 251 130 245L132 197L111 257L88 250L106 173Q107 155 116 149Z',
      sport: 'M135 143L121 146L128 191L131 241Q160 248 189 241L192 191L199 146L185 143Q160 154 135 143Z',
      jacket:
        'M135 143L116 148Q109 154 107 171L88 250L111 257L132 197L128 243L153 247L158 161L162 161L167 247L192 243L188 197L209 257L232 250L213 171Q211 154 204 148L185 143L171 157H149Z',
      cardigan:
        'M135 143L116 148Q109 154 107 171L88 250L111 257L132 197L128 243L153 247L160 166L167 247L192 243L188 197L209 257L232 250L213 171Q211 154 204 148L185 143L160 169Z',
      raincoat:
        'M135 143Q126 128 141 128L160 140L179 128Q194 128 185 143L204 148Q213 156 214 173L231 250L209 257L188 197L201 278Q160 286 119 278L132 197L111 257L89 250L106 173Q107 156 116 148Z',
    };
    let d = outlines[kind] || outlines.tee,
      dk = shade(c, 0.73),
      lt = shade(c, 1.09);
    let out = path(d, c) + texture(d, c, tex, uid);
    out +=
      line('M135 143Q160 160 185 143', lt, 3) + line('M132 235Q160 242 188 235', dk, 1.4, 'opacity=".55"');
    if (['tee', 'blouse'].includes(kind)) out += line('M105 178l16 7m78 0 16-7', lt, 2.7);
    if (['sweater', 'hoodie', 'jacket', 'cardigan', 'raincoat'].includes(kind))
      out += line('M91 246l19 6m100 0 19-6', dk, 3);
    if (kind === 'hoodie')
      out +=
        line('M146 148l-4 36m32-36 4 36', dk, 2) +
        path('M145 213L175 213L183 231H137Z', lt, dk, 1.2) +
        line('M143 217l-7 12m41-12 7 12', dk, 1);
    if (['jacket', 'cardigan', 'raincoat'].includes(kind)) {
      out += line('M160 164V' + (kind === 'raincoat' ? 278 : 244), dk, 2);
      for (let y = 176; y < 240; y += 17)
        out += `<circle cx="164" cy="${y}" r="2.1" fill="${kind === 'jacket' ? '#e0bd83' : lt}" stroke="${dk}" stroke-width=".7"/>`;
      out +=
        path('M136 177H151V193L143 197L136 192Z', lt, dk, 1) +
        path('M169 177H184V192L177 197L169 193Z', lt, dk, 1) +
        line('M136 179h15m18 0h15', dk, 1);
    }
    if (kind === 'blouse')
      out +=
        line('M135 143Q145 157 151 156L160 149L169 156Q175 157 185 143', '#fff7e8', 3) +
        heart(160, 172, 0.55, '#edb1ce');
    if (kind === 'sport') out += line('M122 147l9 41m58 0 9-41', lt, 3) + star(160, 187, 0.8, '#fff4cc');
    return out;
  }
  function bottomArt(kind, c, tex, uid) {
    let d =
      kind === 'skirt'
        ? 'M131 231Q160 238 189 231L211 312Q160 333 109 312Z'
        : kind === 'tutu'
          ? 'M131 231Q160 238 189 231L220 303Q160 324 100 303Z'
          : kind === 'shorts'
            ? 'M131 231Q160 238 189 231L200 303L167 310L160 272L153 310L120 303Z'
            : kind === 'leggings'
              ? 'M131 231Q160 238 189 231L192 288L185 366L183 449H164L162 365L160 282L158 365L156 449H137L135 366L128 288Z'
              : 'M131 231Q160 238 189 231L196 295L190 367L188 449H163L160 366L160 286L157 366L157 449H132L130 367L124 295Z';
    let dk = shade(c, 0.74),
      lt = shade(c, 1.09);
    let out = path(d, c) + texture(d, c, tex, uid) + line('M131 238Q160 245 189 238', dk, 3);
    if (kind === 'skirt' || kind === 'tutu') {
      out += line(
        'M140 241L126 309M151 244L148 318M169 244L172 318M180 241L194 309',
        dk,
        1.6,
        'opacity=".6"',
      );
      if (kind === 'tutu')
        out += path('M120 278Q160 292 200 278L219 303Q160 326 101 303Z', lt, '#fff0fa', 1.5, 'opacity=".65"');
      out += line(
        `M${kind === 'tutu' ? 105 : 112} ${kind === 'tutu' ? 301 : 310}Q160 327 ${kind === 'tutu' ? 215 : 208} ${kind === 'tutu' ? 301 : 310}`,
        lt,
        3,
      );
    } else {
      out +=
        line('M160 243V270M133 247q-3 15 16 23m38-23q3 15-16 23', dk, 1.5) +
        `<circle cx="160" cy="241" r="2.5" fill="#d9be90"/>`;
      out +=
        kind === 'shorts'
          ? line('M122 298l30 7m16 0 30-7', lt, 3)
          : line('M135 442h20m10 0h20', lt, 3) + line('M132 278l9 76m47-76-9 76', lt, 1.2, 'opacity=".65"');
    }
    return out;
  }
  function dressArt(kind, c, accent, tex, uid) {
    const hem = kind === 'gown' ? 415 : kind === 'school' ? 327 : 329,
      wide = kind === 'gown' ? 63 : 99;
    let bodice =
      'M135 143L119 148Q108 155 104 180L123 189L132 175L137 208L131 235Q160 244 189 235L183 208L188 175L197 189L216 180Q212 155 201 148L185 143Q160 159 135 143Z';
    let skirt = `M132 229Q160 237 188 229Q202 270 ${320 - wide} ${hem - 8}Q160 ${hem + 19} ${wide} ${hem - 8}Q118 270 132 229Z`;
    let out =
      path(bodice, c) +
      texture(bodice, c, tex, uid + 'a') +
      path(skirt, accent) +
      texture(skirt, accent, tex, uid + 'b');
    out +=
      line('M135 143Q160 160 185 143', '#fff4e0', 3) + line('M132 233Q160 242 188 233', shade(c, 0.72), 6);
    for (let i = 0; i < 4; i++) {
      let x = 140 + i * 13;
      out += line(
        `M${x} 246Q${x + (i - 1.5) * 8} ${hem - 29} ${wide + 15 + (i * (290 - wide * 2)) / 3} ${hem - 5}`,
        shade(accent, 0.78),
        1.6,
        'opacity=".65"',
      );
    }
    out += line(`M${wide + 3} ${hem - 8}Q160 ${hem + 19} ${317 - wide} ${hem - 8}`, '#fff0e6', 3);
    if (kind === 'gown') {
      out += path(
        `M132 236Q108 285 102 ${hem - 17}Q136 ${hem - 4} 160 245Q184 ${hem - 4} 218 ${hem - 17}Q212 285 188 236Z`,
        c,
        shade(c),
        1.3,
        'opacity=".72"',
      );
      out += star(160, 181, 1, '#fff0bf');
    }
    if (tex === 'gold' || tex === 'sparkle') out += heart(160, 235, 0.75, '#f8d786');
    return out;
  }
  function overallArt(c, a, uid) {
    return (
      topArt('tee', '#fff2d9', '', uid + 't') +
      bottomArt('pants', a, 'denim', uid + 'b') +
      path(
        'M136 146L143 145L145 177H175L177 145L184 146L184 196L192 241Q160 250 128 241L136 196Z',
        c,
        shade(c),
        1.8,
      ) +
      path('M145 187H175V211Q160 221 145 211Z', shade(c, 1.08), shade(c), 1.2) +
      `<circle cx="143" cy="180" r="3" fill="#e9c994"/><circle cx="177" cy="180" r="3" fill="#e9c994"/>`
    );
  }
  function presetArt(v, uid) {
    let [n, k, c, a, tex] = D[v] || D.rainbow;
    if (k === 'custom') return '';
    if (k === 'dress' || k === 'gown') return dressArt(k, c, a, tex, uid);
    if (k === 'overalls') return overallArt(c, a, uid);
    if (k === 'denim')
      return (
        bottomArt('pants', a, 'denim', uid + 'b') +
        topArt('tee', '#f5e9dd', '', uid + 't') +
        topArt('jacket', c, 'denim', uid + 'j')
      );
    if (k === 'raincoat')
      return bottomArt('leggings', a, '', uid + 'b') + topArt('raincoat', c, '', uid + 't');
    if (k === 'sport') return bottomArt('shorts', a, 'sport', uid + 'b') + topArt('sport', c, tex, uid + 't');
    if (k === 'skirt')
      return bottomArt('skirt', a, 'sparkle', uid + 'b') + topArt('blouse', c, tex, uid + 't');
    if (k === 'pajamas') return bottomArt('pants', a, tex, uid + 'b') + topArt('sweater', c, tex, uid + 't');
    return (
      bottomArt(k === 'sweater' ? 'leggings' : 'pants', a, k === 'tee' ? 'denim' : '', uid + 'b') +
      topArt(k, c, tex, uid + 't')
    );
  }
  function shoesArt(v) {
    let [n, c, a, k] = S[v] || S.sneakers,
      dk = shade(c, 0.74),
      lt = shade(c, 1.08);
    if (k === 'boot')
      return (
        path('M133 420H158V466Q157 481 147 484H116Q108 477 116 469L133 455Z', c, dk, 2) +
        path('M162 420H187V455L204 469Q212 477 204 484H173Q163 481 162 466Z', c, dk, 2) +
        line('M132 426h26m4 0h25M115 481h37m16 0h37', a, 5) +
        line('M140 435v20m40-20v20', lt, 2)
      );
    if (k === 'flat')
      return (
        path('M136 459Q145 461 155 457L157 473Q157 482 146 483H116Q108 476 120 468Z', c, dk, 2) +
        path('M184 459Q175 461 165 457L163 473Q163 482 174 483H204Q212 476 200 468Z', c, dk, 2) +
        line('M128 467q10 3 23 0m18 0q13 3 23 0', a, 3) +
        heart(126, 471, 0.38, lt) +
        heart(194, 471, 0.38, lt)
      );
    return (
      path('M134 451H157V468Q158 481 146 484H115Q106 480 112 472L134 460Z', c, dk, 2) +
      path('M186 451H163V468Q162 481 174 484H205Q214 480 208 472L186 460Z', c, dk, 2) +
      line('M113 479h38m18 0h38', a, 5) +
      line('M132 462l17 4m-22 2 17 4m44-10-17 4m22 2-17 4', a, 2.6) +
      line('M136 454h18m12 0h18', a, 3)
    );
  }
  function hairArt(v) {
    if (v === 'none') return '';
    let c = H[v]?.[1] || '#e5a6c9';
    if (v === 'crown')
      return (
        path('M119 45L113 13L136 30L160 5L184 30L207 13L201 45Q160 52 119 45Z', c, '#b68b3e', 2) +
        line('M119 39Q160 46 201 39', '#fff0a9', 3) +
        heart(160, 31, 0.85, '#eea6c1') +
        `<circle cx="132" cy="38" r="3" fill="#b597e5"/><circle cx="188" cy="38" r="3" fill="#8dcee0"/>`
      );
    if (v === 'bow' || v === 'arcBow')
      return (
        path(
          'M119 55Q95 32 87 45Q81 62 92 76Q106 80 120 65Q134 79 147 70Q157 54 147 42Q138 39 119 55Z',
          c,
          shade(c),
          1.8,
        ) +
        path('M113 53Q120 48 127 54L126 65Q120 70 113 65Z', shade(c, 1.12), shade(c), 1.5) +
        line('M95 47l17 9m18 1 14-10', shade(c, 1.13), 2)
      );
    if (v === 'barrette')
      return `<g transform="rotate(-28 124 61)"><rect x="103" y="54" width="42" height="12" rx="6" fill="${c}" stroke="#bd9b82" stroke-width="1.5"/>${[110, 119, 128, 137].map((x) => `<circle cx="${x}" cy="60" r="4.2" fill="#fff9eb" stroke="#d8bbae" stroke-width=".8"/>`).join('')}</g>`;
    if (v === 'clip')
      return `<g transform="rotate(-24 119 61)">${path('M119 63Q88 39 93 61Q95 77 119 66Q143 77 145 58Q147 42 119 63Z', c, shade(c), 1.7)}<ellipse cx="119" cy="64" rx="3" ry="9" fill="#f1cc83"/></g>`;
    return (
      line('M111 57Q160 8 209 58', c, 7) +
      flower(124, 39, 1.2, '#f3a3bd') +
      flower(160, 25, 1.3, '#fff0be') +
      flower(196, 41, 1.2, '#d3ace8')
    );
  }
  function bagArt(v, part = 'all') {
    if (v === 'none') return '';
    let c = P[v]?.[1] || '#dfaacb',
      dk = shade(c, 0.72),
      lt = shade(c, 1.1);
    if (v === 'bag') {
      if (part === 'back')
        return path(
          'M125 159Q113 177 114 216Q114 234 131 239H187Q206 235 206 216Q207 177 195 159Z',
          c,
          dk,
          2,
        );
      if (part === 'front' || part === 'all')
        return (
          line('M131 151Q119 168 132 211M189 151Q201 168 188 211', c, 7) +
          line('M131 151Q119 168 132 211M189 151Q201 168 188 211', lt, 2.2)
        );
      return '';
    }
    if (part === 'back') return '';
    let tote = v === 'tote',
      starBag = v === 'starbag',
      x = 235,
      y = 315;
    let body = tote
      ? 'M211 302L258 302L264 352Q235 360 205 352Z'
      : starBag
        ? 'M235 300L244 313L261 313L252 328L256 346L235 338L214 346L218 328L209 313L226 313Z'
        : 'M211 305Q235 297 259 305L263 344Q263 352 253 353H217Q207 352 207 344Z';
    return (
      line('M218 307Q218 267 233 265Q249 267 251 307', dk, 6) +
      line('M218 307Q218 267 233 265Q249 267 251 307', lt, 2) +
      path(body, c, dk, 2) +
      line('M213 314Q235 324 257 314', lt, 2.4) +
      (v === 'starbag'
        ? star(235, 326, 1, '#fff3c2')
        : tote
          ? flower(235, 329, 1.8, '#e7a2c2')
          : heart(235, 329, 0.9, '#f6d58c')) +
      `<rect x="229" y="312" width="12" height="8" rx="3" fill="#e9bf74" stroke="#bd9853" stroke-width="1"/>`
    );
  }
  function neckArt(v) {
    if (v === 'none') return '';
    if (v === 'pearl')
      return Array.from({ length: 13 }, (_, i) => {
        let x = 138 + i * 3.7,
          y = 145 + Math.sin((i / 12) * Math.PI) * 10;
        return `<circle cx="${x}" cy="${y}" r="2.8" fill="#fff8e9" stroke="#d4b8a2" stroke-width=".7"/>`;
      }).join('');
    let c = J[v]?.[1] || '#d5ad6c';
    return (
      line('M139 144Q146 161 160 167Q174 161 181 144', '#d6ae66', 1.7) +
      (v === 'heart'
        ? heart(160, 169, 0.72, c)
        : v === 'star'
          ? star(160, 170, 0.78, c)
          : path('M160 162L165 168L160 176L155 168Z', c, '#e2b96e', 1.2))
    );
  }
  function eyeArt(v) {
    if (v === 'none') return '';
    let c = E[v]?.[1] || '#ad8ec7',
      fill = v === 'glasses' ? '#5a526e88' : '#ffffff0d',
      r = v === 'round' ? 16 : 15;
    return `<g stroke="${c}" stroke-width="3.2" fill="${fill}"><rect x="126" y="83" width="30" height="20" rx="${r === 16 ? 10 : 5}"/><rect x="164" y="83" width="30" height="20" rx="${r === 16 ? 10 : 5}"/><path d="M156 90Q160 86 164 90M126 88l-9-3m77 3 9-3" fill="none" stroke-linecap="round"/></g>`;
  }
  function ringArt(v) {
    if (v === 'none') return '';
    let c = R[v]?.[1] || '#e7bc6b';
    return (
      line('M95 286l7 1', '#a86f24', 3.8) +
      line('M95 284.8l7 1', '#ffe59c', 1.8) +
      (v === 'heart'
        ? heart(99, 281.5, 0.55, c)
        : v === 'gem' || v === 'arcRing'
          ? path('M99 276l5 5-5 5-5-5Z', c, '#a76a31', 1.2)
          : v === 'flower'
            ? flower(99, 281, 0.8, c)
            : '')
    );
  }
  function wristArt(v) {
    if (v === 'none') return '';
    let c = W[v]?.[1] || '#e6b85e';
    return v === 'beads'
      ? [0, 1, 2, 3, 4]
          .map(
            (_, i) =>
              `<circle cx="${89 + i * 4}" cy="${257 + i * 0.65}" r="2.8" fill="${['#f1a2b7', '#e7cb72', '#a7d3b2', '#a6c9e7', '#c1a4dd'][i]}" stroke="#fff0db" stroke-width=".7"/>`,
          )
          .join('')
      : line('M88 257l19 3', c, 4) + line('M88 256l19 3', '#fff2d7', 1.1);
  }
  function headArt() {
    // The existing illustrated portrait is clipped to a hair-shaped silhouette, not displayed as a circular badge.
    return `<g><path d="M112 42Q129 11 160 18Q195 14 208 47Q224 84 209 120L210 147Q196 158 185 142L176 121H145L135 145Q118 159 109 140Q117 116 109 101Q99 71 112 42Z" fill="#aa784b" stroke="#8c5f3b" stroke-width="1.6"/><defs><clipPath id="f7headclip"><path d="M113 45Q129 15 160 18Q197 16 208 49Q219 79 208 107Q202 128 182 135Q160 146 138 135Q118 126 111 104Q103 77 113 45Z"/></clipPath></defs><image href="${ART[fashionCast()]}" x="106" y="17" width="110" height="122" preserveAspectRatio="xMidYMid slice" clip-path="url(#f7headclip)"/><path d="M114 70Q113 40 132 30M204 49q12 28 4 54" fill="none" stroke="#f1bf75" stroke-width="1.5" opacity=".65"/></g>`;
  }
  function model(a) {
    let out = `<svg class="f7model" viewBox="${frames7[zoom7] || frames7.full}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Full body ${fashionCast()} wearing ${D[a.outfit][0]}, with selected shoes and accessories"><defs><linearGradient id="f7skin" x1="0" y1="0" x2="1" y2=".35"><stop stop-color="#e5a783"/><stop offset=".44" stop-color="${skinLight}"/><stop offset="1" stop-color="${skin}"/></linearGradient></defs>`;
    out += bagArt(a.bag, 'back') + body();
    if (a.outfit === 'custom') {
      let b = B[a.bottom],
        t = T[a.top];
      out += bottomArt(b[1], b[2], b[3], 'f7mb') + topArt(t[1], t[2], t[3], 'f7mt');
    } else out += presetArt(a.outfit, 'f7mp');
    let o = O[a.outer];
    if (a.outer !== 'none') out += topArt(o[1], o[2], o[3], 'f7mo');
    out += shoesArt(a.shoes) + bagArt(a.bag, 'front');
    // Redraw the fingers over the purse handle to make the grip look natural.
    if (a.bag !== 'none' && a.bag !== 'bag')
      out += `<path d="M229 265q7-3 10 4l3 6q1 5-3 5l-5-6 1 10q-3 4-6 0l-3-11z" fill="url(#f7skin)" stroke="${skinDark}" stroke-width="1.1" stroke-linejoin="round"/>`;
    out +=
      neckArt(a.neck) + headArt() + eyeArt(a.eyes) + hairArt(a.hair) + wristArt(a.wrist) + ringArt(a.ring);
    return out + '</svg>';
  }
  function thumbnail(k, v, i) {
    if (v === 'none') return '<span class="f7empty">⊘</span>';
    let box = '80 130 160 260',
      art = '',
      uid = 'f7thumb' + k + i;
    if (k === 'outfit') {
      if (v === 'custom') {
        art = bottomArt('skirt', '#a9b9e7', '', uid + 'b') + topArt('tee', '#ecadc7', 'rainbow', uid + 't');
        box = '95 130 130 205';
      } else {
        art = presetArt(v, uid);
        box =
          D[v][1] === 'gown' ? '53 130 214 295' : D[v][1] === 'dress' ? '86 130 148 220' : '80 130 160 330';
      }
    }
    if (k === 'top') {
      let t = T[v];
      art = topArt(t[1], t[2], t[3], uid);
      box = '80 120 160 150';
    }
    if (k === 'bottom') {
      let b = B[v];
      art = bottomArt(b[1], b[2], b[3], uid);
      box = ['skirt', 'tutu', 'shorts'].includes(b[1]) ? '92 222 136 112' : '117 222 86 238';
    }
    if (k === 'outer') {
      let o = O[v];
      art = topArt(o[1], o[2], o[3], uid);
      box = '80 120 160 172';
    }
    if (k === 'shoes') {
      art = shoesArt(v);
      box = '103 414 114 76';
    }
    if (k === 'hair') {
      art = hairArt(v);
      box = v === 'crown' ? '106 0 108 60' : v === 'headband' ? '100 12 120 58' : '80 34 78 50';
    }
    if (k === 'bag') {
      if (v === 'bag') {
        art = bagArt(v, 'back') + bagArt(v, 'front');
        box = '102 142 116 105';
      } else {
        art = bagArt(v);
        box = '196 255 78 110';
      }
    }
    if (k === 'neck') {
      art = neckArt(v);
      box = '132 138 56 43';
    }
    if (k === 'eyes') {
      art = eyeArt(v);
      box = '112 77 96 30';
    }
    if (k === 'ring') {
      art = ringArt(v);
      box = '92 277 14 15';
    }
    if (k === 'wrist') {
      art = wristArt(v);
      box = '83 250 29 18';
    }
    return `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${art}</svg>`;
  }
  function roomArt() {
    return `<svg class="f7room" viewBox="0 0 600 600" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="f7wall" x2="0" y2="1"><stop stop-color="#f0d5eb"/><stop offset="1" stop-color="#fae5da"/></linearGradient><linearGradient id="f7mirror" x2="1" y2="1"><stop stop-color="#d3edf0"/><stop offset=".5" stop-color="#fffaf2"/><stop offset="1" stop-color="#d7d2ee"/></linearGradient></defs><rect width="600" height="600" fill="url(#f7wall)"/><rect x="14" y="12" width="572" height="446" rx="22" fill="none" stroke="#fff4e5" stroke-width="4"/><rect x="182" y="26" width="236" height="465" rx="112" fill="#c6a0c7" stroke="#fff8e9" stroke-width="9"/><rect x="194" y="38" width="212" height="441" rx="100" fill="url(#f7mirror)" stroke="#d8b9cf" stroke-width="3"/><path d="M214 167L344 46M207 247L388 77" stroke="white" stroke-width="14" opacity=".55"/><path d="M36 78H151M43 76V442M144 76V442" stroke="#a88bb3" stroke-width="7" stroke-linecap="round"/><g fill="none" stroke="#9a7fa9" stroke-width="3"><path d="M65 80v23l-26 22h52l-26-22M120 80v23l-26 22h52l-26-22"/></g><path d="M43 128l16-6 12 6 16-6 10 76H34z" fill="#d5addc" stroke="#b78bb9" stroke-width="2"/><path d="M100 129l13-7 12 8 13-8 10 86H91z" fill="#f0afc3" stroke="#c78ba5" stroke-width="2"/><rect x="447" y="256" width="139" height="158" rx="13" fill="#dfbed2" stroke="#b99bb8" stroke-width="4"/><rect x="458" y="274" width="117" height="37" rx="7" fill="#f8e2e0"/><rect x="458" y="320" width="117" height="37" rx="7" fill="#f8e2e0"/><rect x="458" y="366" width="117" height="37" rx="7" fill="#f8e2e0"/><path d="M502 291h30m-30 46h30m-30 46h30" stroke="#be9bb6" stroke-width="5" stroke-linecap="round"/><rect y="455" width="600" height="145" fill="#e1c7ba"/><g stroke="#c9aaab" stroke-width="2" opacity=".5"><path d="M0 491H600M0 545H600M90 455L20 600M245 455L212 600M355 455L388 600M510 455L580 600"/></g><ellipse cx="300" cy="548" rx="184" ry="41" fill="#d2a5d1" stroke="#f8e1ed" stroke-width="5"/><ellipse cx="300" cy="548" rx="158" ry="32" fill="none" stroke="#f6d9ee" stroke-width="2" stroke-dasharray="9 6"/><g fill="#ffe9a5" stroke="#fff5d3" stroke-width="2"><circle cx="178" cy="75" r="7"/><circle cx="422" cy="75" r="7"/><circle cx="171" cy="165" r="7"/><circle cx="429" cy="165" r="7"/><circle cx="171" cy="255" r="7"/><circle cx="429" cy="255" r="7"/><circle cx="171" cy="345" r="7"/><circle cx="429" cy="345" r="7"/></g></svg>`;
  }
  function tray(a) {
    return items(tab)
      .filter(arcUnlocked7)
      .map((v, i) => {
        let name = groups[tab][v][0];
        return `<button class="f7tile ${a[tab] === v ? 'on' : ''}" data-act="f7wear:${tab}:${v}" data-f7item="${tab}:${v}" aria-pressed="${a[tab] === v}">${thumbnail(tab, v, i)}<span class="f7tile-name">${name}</span><small>${a[tab] === v ? 'Wearing' : v.startsWith('arc') ? '🏆 Arcade prize' : 'Free'}</small></button>`;
      })
      .join('');
  }
  fashion = function () {
    let a = look();
    return `<section class="f7studio"><div class="f7header">${btn('‹ World', 'go:world', 'secondary')}<div><h1>👗 Rori’s Fashion Studio</h1><p class="small">Build a look, save it, or submit it to the runway brief.</p></div></div>${characterSwitcher(fashionCast(), 'Dress up', 'f7cast')}<div class="f7main"><div class="f7preview"><div class="f7stage ${show ? 'f7show' : ''}" id="f7stage">${roomArt()}${model(a)}<div class="f7spot"></div></div><button class="f7browse" data-act="f7browse">Wardrobe ↓</button><div class="f7viewbuttons" aria-label="Avatar view">${[
      ['full', '👗 Full body'],
      ['face', '🎀 Face & hair'],
      ['hands', '👐 Hands'],
      ['ring', '💍 Ring close-up'],
      ['bag', '👜 Bag'],
      ['feet', '👟 Shoes'],
    ]
      .map(
        ([k, n]) =>
          `<button data-act="f7zoom:${k}" aria-pressed="${zoom7 === k}" class="${zoom7 === k ? 'on' : ''}">${n}</button>`,
      )
      .join(
        '',
      )}</div><div class="f7look"><strong>${D[a.outfit][0]}</strong><span class="small">${fashionCast()}’s look · saved automatically</span></div><div class="f7controls">${btn('✨ Runway show', 'f7show', 'gold')}${btn('↻ New look', 'f7reset', 'secondary')}</div><div class="f7tip">Select a category, then tap or drag pieces onto the model. Tops and bottoms can be styled separately.</div></div><div class="f7drawer"><div class="f7tabs">${tabs.map(([k, e, n]) => `<button class="${tab === k ? 'on' : ''}" data-act="f7tab:${k}" aria-pressed="${tab === k}"><b>${e}</b>${n}</button>`).join('')}</div><div class="f7look"><strong>${tabs.find((t) => t[0] === tab)[2]}</strong><span class="small">${items(tab).filter(arcUnlocked7).length} choices</span></div><div class="f7tray">${tray(a)}</div><div class="f7look"><strong>💗 My favorite looks</strong><span class="small">Save up to 3</span></div><div class="f7save">${[1, 2, 3].map((n) => `<button data-act="f7save:${n}" class="${count(savedPrefix() + n) ? 'filled' : ''}">${count(savedPrefix() + n) ? '↻ Save over' : '＋ Save'} look ${n}</button>`).join('')}${[1, 2, 3].map((n) => `<button data-act="f7load:${n}" ${count(savedPrefix() + n) ? '' : 'disabled'}>👗 Wear look ${n}</button>`).join('')}</div><p class="small">All choices are free. Your outfit and saved looks are part of your existing RoriVerse backup.</p></div></div></section>`;
  };
  function resetLook() {
    for (let k of keys) delete state.counts[lookPrefix() + k];
    if (fashionCast() === 'Rori') {
      state.outfit = 'rainbow';
      state.shoes = 'sneakers';
      state.accessory = 'none';
    }
    for (let k of keys) set(k, items(k)[0]);
    save();
    show = false;
    zoom7 = 'full';
    tab = 'outfit';
    rerender();
    toast('A fresh look!');
  }
  function endDrag() {
    if (!drag) return;
    drag.ghost?.remove();
    drag.el?.classList.remove('dragging');
    $('#f7stage')?.classList.remove('f7drop');
    drag = null;
  }
  // Touch-friendly taps are the default; mouse/pen can also drag wardrobe cards to the avatar.
  document.addEventListener('pointerdown', (e) => {
    if (page !== 'fashion' || e.button !== 0 || e.pointerType === 'touch') return;
    let el = e.target.closest?.('[data-f7item]');
    if (!el) return;
    drag = { id: e.pointerId, el, x: e.clientX, y: e.clientY, ghost: null };
    try {
      el.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  document.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      let d = drag;
      if (!d.ghost && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) {
        d.ghost = document.createElement('div');
        d.ghost.className = 'f7ghost';
        d.ghost.innerHTML = d.el.querySelector('svg')?.outerHTML || '⊘';
        document.body.append(d.ghost);
        d.el.classList.add('dragging');
      }
      if (!d.ghost) return;
      e.preventDefault();
      d.ghost.style.left = e.clientX + 'px';
      d.ghost.style.top = e.clientY + 'px';
      let r = $('#f7stage')?.getBoundingClientRect();
      $('#f7stage')?.classList.toggle(
        'f7drop',
        !!r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom,
      );
    },
    { passive: false },
  );
  document.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    let d = drag,
      r = $('#f7stage')?.getBoundingClientRect(),
      moved = !!d.ghost,
      hit = r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    let [k, v] = d.el.dataset.f7item.split(':');
    endDrag();
    if (moved) {
      suppressUntil = Date.now() + 350;
      if (hit && put(k, v)) rerender();
      else toast('Drop clothing on ' + fashionCast() + ' to wear it.');
    }
  });
  document.addEventListener('pointercancel', endDrag);
  document.addEventListener(
    'click',
    (e) => {
      if (Date.now() < suppressUntil && e.target.closest?.('[data-f7item]')) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    { capture: true },
  );
  registerActivityActions('f7', (action) => {
    if (page !== 'fashion') return;
    const [cmd, k, v] = action.split(':');
    if (cmd === 'f7browse') {
      $('.f7drawer')?.scrollIntoView({ block: 'start', behavior: 'instant' });
      return;
    }
    if (cmd === 'f7cast') {
      state.counts.f7aisy = count('f7aisy') ? 0 : 1;
      save();
      zoom7 = 'full';
      show = false;
      rerender();
      return;
    }
    if (cmd === 'f7zoom' && Object.prototype.hasOwnProperty.call(frames7, k)) {
      zoom7 = k;
      show = false;
      rerender();
      return;
    }
    if (cmd === 'f7tab' && Object.prototype.hasOwnProperty.call(groups, k)) {
      tab = k;
      show = false;
      rerender();
      return;
    }
    if (cmd === 'f7wear') {
      show = false;
      if (put(k, v)) {
        if (k === 'ring') zoom7 = 'ring';
        else if (k === 'wrist') zoom7 = 'hands';
        else if (k === 'hair' || k === 'eyes' || k === 'neck') zoom7 = 'face';
        else if (k === 'bag') zoom7 = v === 'bag' ? 'full' : 'bag';
        else if (k === 'shoes') zoom7 = 'feet';
        else zoom7 = 'full';
        previewLook();
      }
      return;
    }
    if (cmd === 'f7show') {
      zoom7 = 'full';
      show = true;
      previewLook();
      sound(810);
      confetti();
      const submitted = look();
      const accessories = ['hair', 'bag', 'neck', 'eyes', 'ring', 'wrist'];
      circuitSubmit('fashion', [
        submitted.outfit === 'custom',
        submitted.outer !== 'none',
        accessories.filter((slot) => submitted[slot] && submitted[slot] !== 'none').length >= 2,
      ]);
      later(() => {
        if (page === 'fashion') {
          show = false;
          $('#f7stage')?.classList.remove('f7show');
        }
      }, 2450);
      return;
    }
    if (cmd === 'f7reset') {
      resetLook();
      return;
    }
    if (cmd === 'f7save') {
      saveLook(Number(k));
      return;
    }
    if (cmd === 'f7load') {
      loadLook(Number(k));
      return;
    }
  });
  navigationHooks.unshift((p) => {
    endDrag();
    show = false;
    if (p === 'fashion' && page !== p) zoom7 = 'full';
  });
})();

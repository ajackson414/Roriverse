const dollSkin = ['#f8d8c4', '#eeb18e', '#ca8b67', '#aa6d46', '#7d4935', '#523327'];
const dollHair = ['#4b302f', '#865437', '#e4b466', '#b6583b', '#252436', '#d9619d', '#9d79cb', '#b9aebd'];
const dollEyes = ['#704733', '#8f7342', '#3277ab', '#438465', '#656d7b', '#8158af'];
const dollTops = ['#ae8bde', '#e784b5', '#79cbb2', '#6aaddd', '#e7b552', '#cf5a61', '#388f91', '#46537c'];
const dollBottoms = ['#6e8bb5', '#7b547c', '#779879', '#4b5265', '#9d87b4', '#e9dac1'];
const dollShoes = ['#fff1d9', '#363a51', '#eb94b5', '#6b98d2', '#e3b057', '#a7d9c7'];
// Match the bodies to the existing portraits while using the original portrait files.
const familyComplexions = {
  Rori: 1,
  Aisy: 0,
  Ryah: 2,
  Ivy: 1,
  Mom: 1,
  Dad: 2,
  Jackson: 2,
  Shaelyn: 1,
  Noni: 1,
};

function playhouseName(id) {
  return studio3().dolls[id]?.name || id;
}

function playhousePieceArt(id) {
  const [icon, , , tint, shape] = playhousePieces[id];
  const outline = '#786280';
  const rect = (x, y, width, height, radius, color) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${color}" stroke="${outline}" stroke-width="2"/>`;
  const line = (path, color = outline, width = 4) =>
    `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const circle = (x, y, size, color) => `<circle cx="${x}" cy="${y}" r="${size}" fill="${color}"/>`;
  const choices = {
    tub: () =>
      line('M95 45V29q0-11 10-11h5', '#758aa3') +
      rect(13, 42, 95, 35, 15, tint) +
      rect(10, 38, 101, 14, 7, '#eafcff') +
      [30, 43, 56, 71, 84].map((x, index) => circle(x, index % 2 ? 30 : 37, 9, '#fafdff')).join(''),
    sinkVanity: () =>
      rect(21, 38, 78, 43, 7, tint) +
      line('M60 56v21M48 65h4m16 0h4', '#719991', 2) +
      rect(15, 33, 90, 17, 8, '#effbfa') +
      line('M60 35V24q0-6 8-6h4', '#8497af', 3),
    shower: () =>
      rect(31, 11, 62, 70, 7, tint) +
      rect(38, 17, 49, 57, 4, '#e5f5fa') +
      line('M44 34V24h15m-4 16v6m8-6v6m8-6v6M79 48v14', '#83abc6', 3),
    easel: () =>
      line('M38 80L60 10l23 70M37 62h47', '#ac795f', 5) +
      rect(27, 19, 67, 46, 5, '#fff5e9') +
      circle(73, 33, 7, '#f2c471') +
      `<path d="M34 57L50 42l12 12 10-7 14 10Z" fill="#a9cbb3"/>`,
    paintCart: () =>
      line('M21 27v46h76V28M22 57h74', '#9e7694', 4) +
      rect(19, 38, 82, 10, 3, tint) +
      rect(22, 57, 76, 11, 3, tint) +
      ['#da7caa', '#e6b566', '#7bc3bb', '#91a2da']
        .map((color, i) => rect(27 + i * 17, 23, 13, 15, 4, color))
        .join('') +
      circle(25, 76, 4, outline) +
      circle(94, 76, 4, outline),
    craftTable: () =>
      line('M23 53v26m74-26v26M28 67h64', '#8a719c', 5) +
      rect(13, 43, 94, 11, 5, tint) +
      rect(33, 31, 27, 11, 2, '#fff8e9') +
      line('M38 36h16m19 1 12-10m-5 10 3-9', '#e59ab1', 3),
    paperRack: () =>
      rect(25, 16, 70, 62, 6, tint) +
      rect(35, 20, 22, 37, 4, '#ee9ebf') +
      rect(51, 26, 22, 35, 4, '#a0d4dd') +
      rect(65, 19, 20, 39, 3, '#f5d292') +
      rect(25, 58, 70, 20, 4, tint),
    playhouseTent: () =>
      line('M25 76L60 12l35 64', '#87688f', 4) +
      `<path d="M17 77L60 13l43 64z" fill="${tint}" stroke="${outline}" stroke-width="2"/><path d="M40 77l20-37 20 37z" fill="#7a64b5"/>` +
      circle(43, 50, 4, '#ffe5a0') +
      circle(77, 52, 4, '#ffe5a0') +
      circle(62, 28, 3, '#fff4ce'),
    trainSet: () =>
      `<ellipse cx="60" cy="61" rx="50" ry="19" fill="none" stroke="#967357" stroke-width="7"/><ellipse cx="60" cy="61" rx="50" ry="19" fill="none" stroke="#f2cf9e" stroke-width="2" stroke-dasharray="4 6"/>` +
      rect(27, 38, 34, 17, 4, '#7fbec7') +
      rect(33, 28, 16, 19, 4, '#e5a6bf') +
      line('M58 42V35', outline, 4) +
      circle(36, 55, 6, outline) +
      circle(53, 55, 6, outline),
    drumKit: () =>
      line('M25 30v43m70-43v43', '#8b83a8', 3) +
      rect(8, 24, 32, 8, 4, '#f0d18e') +
      rect(80, 24, 32, 8, 4, '#f0d18e') +
      rect(32, 34, 26, 18, 5, tint) +
      rect(63, 35, 22, 17, 5, tint) +
      circle(60, 62, 23, outline) +
      circle(60, 62, 20, '#fcedf3') +
      circle(60, 62, 8, tint),
    keyboard: () =>
      line('M31 53L85 78M89 53L34 78', '#81728e', 4) +
      rect(15, 32, 90, 23, 5, tint) +
      rect(23, 36, 74, 14, 3, '#fff7ef') +
      line('M32 39v8m10-8v8m10-8v8m10-8v8m10-8v8m10-8v8m10-8v8', outline, 2),
    picnicBench: () =>
      line('M28 45L16 77m76-32 12 32M18 64h84', '#967858', 5) +
      rect(18, 29, 84, 13, 5, tint) +
      rect(11, 53, 98, 11, 4, '#e6ba93'),
  };
  if (Object.hasOwn(choices, id)) {
    return `<svg viewBox="0 0 120 90" aria-hidden="true">${choices[id]()}</svg>`;
  }
  const base = {
    cabinet: `<path d="M21 25h78v54H21z" fill="${tint}" stroke="#77617f" stroke-width="2.5"/><path d="M60 27v49M23 70h74" stroke="#fff7f1" stroke-width="2" opacity=".8"/>`,
    seat: `<path d="M21 39V30q0-10 10-10h58q10 0 10 10v9M23 69l-3 11m77-11 3 11" fill="none" stroke="#77617f" stroke-width="5" stroke-linecap="round"/><rect x="13" y="36" width="94" height="35" rx="13" fill="${tint}" stroke="#77617f" stroke-width="2"/>`,
    table: `<path d="M22 58v22m76-22v22M28 69h64" stroke="#896d81" stroke-width="5" stroke-linecap="round"/><rect x="15" y="47" width="90" height="13" rx="6" fill="${tint}" stroke="#77617f" stroke-width="2"/>`,
    soft: `<ellipse cx="60" cy="64" rx="47" ry="15" fill="${tint}" stroke="#77617f" stroke-width="2"/><ellipse cx="60" cy="62" rx="40" ry="10" fill="none" stroke="#fff" opacity=".72"/>`,
    prop: `<ellipse cx="60" cy="71" rx="31" ry="6" fill="${tint}" opacity=".8"/>`,
  }[shape];
  const y = { cabinet: 57, seat: 58, table: 48, soft: 59, prop: 65 }[shape];
  return `<svg viewBox="0 0 120 90" aria-hidden="true">${base}<text x="60" y="${y}" font-size="${shape === 'prop' ? 42 : 30}" text-anchor="middle">${icon}</text></svg>`;
}

function playhouseWallArt(room) {
  switch (room) {
    case 'bathroom':
      return '<path d="M0 216H800M0 262H800M0 305H800M42 216v102m62-102v102m62-102v102m62-102v102m62-102v102m62-102v102m62-102v102m62-102v102m62-102v102m62-102v102m62-102v102m62-102v102" stroke="#fff7fa" stroke-width="4" opacity=".55"/>';
    case 'artroom':
      return '<path d="M35 59Q170 103 251 63" stroke="#9475b1" fill="none" stroke-width="3"/><g stroke="#fff4ee" stroke-width="3"><path d="M48 64l39 10-27 30z" fill="#f9a6c4"/><path d="M107 76l42 3-19 36z" fill="#a2d5d2"/><path d="M176 79l42-10-8 39z" fill="#edc778"/></g>';
    case 'playroom':
      return '<g fill="#fff6d5" stroke="#e3b27f" stroke-width="2"><path d="M68 79l7 15 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2z"/><path d="M618 53l7 15 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2z"/></g>';
    case 'musicroom':
      return '<g fill="#a28fc4" opacity=".35"><rect x="48" y="58" width="188" height="142" rx="16"/><rect x="555" y="58" width="111" height="142" rx="16"/></g><path d="M72 85v91m26-91v91m26-91v91m26-91v91m26-91v91m26-91v91m371-91v91m26-91v91m26-91v91m26-91v91" stroke="#fff6fe" stroke-width="5" opacity=".7"/>';
    default:
      return '';
  }
}

function illustratedDollFace(doll, skin) {
  const hair = dollHair[doll.hairColor];
  const iris = dollEyes[doll.eyeColor];
  const backHair = [
    'M25 37Q20 3 50 4Q81 4 76 37L82 58Q72 66 62 55H37Q24 65 19 58Z',
    'M24 36Q23 3 50 4Q78 4 77 32L78 52H22Z',
    'M25 42Q20 6 50 5Q79 6 76 42Z M30 22a15 15 0 1 0-30 0a15 15 0 1 0 30 0 M100 22a15 15 0 1 0-30 0a15 15 0 1 0 30 0',
    'M24 42Q18 6 50 4Q81 6 76 42Z M26 31Q17 50 24 62L17 74Q30 80 33 64L34 38Z M74 31Q83 50 76 62L83 74Q70 80 67 64L66 38Z',
    'M25 32Q22 5 50 5Q76 5 76 33Z',
    'M25 36Q20 7 50 7Q79 7 76 36Z M63 12a13 13 0 1 0-26 0a13 13 0 1 0 26 0',
    '',
  ][doll.hair];
  const frontHair = [
    'M25 34Q19 14 35 8Q58-3 74 15Q79 24 75 35Q66 29 63 20Q44 35 25 34Z',
    'M24 35Q22 9 44 5Q73 1 77 30Q69 28 64 18Q44 30 24 35Z',
    'M25 34Q21 11 41 7Q68 2 75 24L75 34Q62 28 54 18Q42 28 25 34Z',
    'M25 33Q19 13 40 7Q69 1 77 30Q60 27 53 17Q35 29 25 33Z',
    'M25 31Q22 12 35 7Q54-2 70 11Q77 18 76 32Q63 25 62 19Q47 21 40 29L44 20Z',
    'M25 33Q21 11 44 7Q69 4 76 29Q58 25 51 17Q40 26 25 33Z',
    '',
  ][doll.hair];
  const face = [
    'M27 28Q27 13 50 13Q73 13 73 28V42Q71 63 50 64Q29 63 27 42Z',
    'M28 28Q28 12 50 12Q72 12 72 28V41Q68 67 50 67Q32 67 28 41Z',
    'M25 28Q25 12 50 13Q75 12 75 28L72 42Q68 59 50 66Q32 59 28 42Z',
    'M27 26Q28 13 50 13Q72 13 73 26V45Q71 62 59 64H41Q29 62 27 45Z',
  ][doll.face];
  const mouth = [
    '<path d="M44 53Q50 59 56 53" fill="none" stroke="#783a51" stroke-width="2" stroke-linecap="round"/>',
    '<path d="M42 52H58Q56 61 50 61Q44 61 42 52Z" fill="#7d3551"/><path d="M44 53H56L55 55H45Z" fill="#fff4ec"/>',
    '<path d="M46 55H54" stroke="#783a51" stroke-width="2" stroke-linecap="round"/>',
    '<ellipse cx="50" cy="55" rx="4" ry="5" fill="#783a51"/>',
  ][doll.expression];
  const accessory = [
    '',
    '<g fill="none" stroke="#604d80" stroke-width="2"><rect x="28" y="32" width="19" height="14" rx="5"/><rect x="53" y="32" width="19" height="14" rx="5"/><path d="M47 38h6"/></g>',
    '<path d="M57 18Q44 6 42 15Q40 24 57 20Q68 29 72 20Q76 10 57 18Z" fill="#ec90b6" stroke="#a45b8a" stroke-width="2"/>',
    '<path d="M26 24Q50 4 74 24" fill="none" stroke="#f1a2ce" stroke-width="5" stroke-linecap="round"/>',
    '<g fill="#ffd47c"><text x="24" y="57" text-anchor="middle" font-size="13">★</text><text x="76" y="57" text-anchor="middle" font-size="13">★</text></g>',
  ][doll.accessory];
  const eyeY = [4.4, 3.1, 5.1][doll.eyes];
  return `<path d="${backHair}" fill="${hair}"/><circle cx="26" cy="42" r="5" fill="${skin}"/><circle cx="74" cy="42" r="5" fill="${skin}"/>
    <path d="${face}" fill="${skin}"/><path d="${frontHair}" fill="${hair}"/>
    ${[39, 61].map((x) => `<ellipse cx="${x}" cy="39" rx="5.4" ry="${eyeY}" fill="#fff6ef"/><circle cx="${x}" cy="39" r="2.7" fill="${iris}"/><circle cx="${x + 0.8}" cy="38" r=".85" fill="#fff"/>`).join('')}
    <path d="M49 48Q50 49 52 48" fill="none" stroke="#803f4a" stroke-opacity=".45" stroke-linecap="round"/>
    ${mouth}
    ${doll.freckles ? '<path d="M34 47h1m3 1h1m3-1h1m15 0h1m3 1h1m3-1h1" stroke="#743f35" stroke-width="1.5" stroke-linecap="round" opacity=".65"/>' : ''}
    ${accessory}`;
}

function playhouseDollArt(id, pose = '', design = null) {
  const doll = design || studio3().dolls[id];
  const name = doll?.name || id;
  if (['Lily', 'Thor'].includes(id) && !doll) return characterArt3(id);
  const skin = dollSkin[doll?.skin ?? familyComplexions[id] ?? 1];
  const top = doll ? dollTops[doll.top] : shirts3[people3.indexOf(id)] || '#bea3e4';
  const bottom = dollBottoms[doll?.bottom ?? 0];
  const shoes = dollShoes[doll?.shoeColor ?? 0];
  const outfit = doll?.outfit ?? 0;
  const height = [0.88, 1, 1.07][doll?.height ?? 1];
  const width = [0.88, 1, 1.16][doll?.build ?? 1];
  const seated = pose === 'sit' || pose === 'play';
  const leftLeg = seated ? 'M44 106L25 123L26 140' : 'M44 106L41 127L39 149';
  const rightLeg = seated ? 'M56 106L75 123L74 140' : 'M56 106L59 127L61 149';
  const footwear = seated ? 'M20 140h10m40 0h10' : 'M33 149h10m14 0h10';
  const outfitDetails = [
    '<path d="M50 78l2 5 6 1-4 4 1 6-5-3-5 3 1-6-4-4 6-1z" fill="#fffbec"/>',
    '<path d="M39 71v17h22V71M38 88H62V108H38Z" fill="none" stroke="#f9f4ff" stroke-width="5"/>',
    `<path d="M35 97H65L79 123Q50 132 21 123Z" fill="${bottom}" stroke="#fff4f8" stroke-width="2"/>`,
    '<path d="M41 70Q50 86 59 70M48 81l-2 12m7-12 2 12M42 99h16" fill="none" stroke="#f9f4ff" stroke-width="2.5"/>',
    '<path d="M44 71L39 106M56 71L61 106" fill="none" stroke="#f9f4ff" stroke-width="3"/>',
  ][outfit];
  return `<svg class="playhouse-doll" viewBox="0 0 100 159" aria-hidden="true">
    <g class="doll-sway">
      <g transform="translate(50 153) scale(${width} ${height}) translate(-50 -153)">
        <g transform="${pose === 'sleep' ? 'translate(-23 34) rotate(-28 50 150)' : seated ? 'translate(0 9)' : ''}">
          <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path class="doll-leg-left" d="${leftLeg}" stroke="${outfit === 2 ? skin : bottom}" stroke-width="10"/>
            <path class="doll-leg-right" d="${rightLeg}" stroke="${outfit === 2 ? skin : bottom}" stroke-width="10"/>
            <path d="${footwear}" stroke="${doll?.shoes === 3 ? skin : shoes}" stroke-width="${[9, 13, 6, 6][doll?.shoes ?? 0]}"/>
            <path class="doll-arm-left" d="M35 73L25 88L22 100" stroke="${skin}" stroke-width="9"/>
            <path class="doll-arm-right" d="M65 73L75 88L78 100" stroke="${skin}" stroke-width="9"/>
          </g>
          <path d="M43 57H57V72Q50 78 43 72Z" fill="${skin}"/>
          <path d="M39 66Q50 73 61 66L71 75L64 83L65 104Q50 111 35 104L36 83L29 75Z" fill="${top}" stroke="#fff6f3" stroke-opacity=".55" stroke-width="1.5"/>
          ${outfitDetails}
          ${doll ? illustratedDollFace(doll, skin) : `<ellipse cx="50" cy="38" rx="28" ry="30" fill="${skin}"/><image class="doll-portrait" href="${ART[id] || ART.Rori}" x="23" y="8" width="54" height="59" preserveAspectRatio="xMidYMid slice"/>`}
        </g>
      </g>
    </g>
  </svg>${design ? '' : `<span class="name3">${safeText(name)}</span>`}`;
}

const dollEditorTabs = {
  face: ['Face', ['skin', 'face', 'eyes', 'eyeColor', 'expression', 'freckles']],
  hair: ['Hair', ['hair', 'hairColor', 'accessory']],
  body: ['Body', ['build', 'height']],
  style: ['Style', ['outfit', 'top', 'bottom', 'shoes', 'shoeColor']],
};
const dollEditorLabels = {
  skin: 'Skin',
  face: 'Shape',
  eyes: 'Eyes',
  expression: 'Mood',
  hair: 'Cut',
  hairColor: 'Color',
  top: 'Top',
  bottom: 'Bottom',
};
const dollEditorPalettes = {
  skin: dollSkin,
  hairColor: dollHair,
  eyeColor: dollEyes,
  top: dollTops,
  bottom: dollBottoms,
  shoeColor: dollShoes,
};

function dollFaceTile(draft) {
  return `<svg viewBox="18 0 64 76" aria-hidden="true">${illustratedDollFace(draft, dollSkin[draft.skin])}</svg>`;
}

function dollTile(draft, key, index) {
  if (dollEditorPalettes[key]) {
    return `<span class="doll-color" style="--swatch:${dollEditorPalettes[key][index]}"></span>`;
  }
  const model = { ...draft, [key]: index };
  if (['face', 'eyes', 'expression', 'freckles', 'hair', 'accessory'].includes(key))
    return dollFaceTile(model);
  const art = playhouseDollArt('', '', model);
  if (key === 'shoes') return art.replace('0 0 100 159', '22 124 56 35');
  if (key === 'outfit') return art.replace('0 0 100 159', '17 62 66 75');
  return art;
}

function dollChoiceFields(tab, key) {
  return dollEditorTabs[tab][1]
    .map((field) => {
      const label = dollFields[field][0];
      return `<button type="button" data-act="h5field:${field}" aria-label="${label}" aria-pressed="${key === field}">${dollEditorLabels[field] || label}</button>`;
    })
    .join('');
}

function dollChoices(draft, key) {
  const [label, choices] = dollFields[key];
  return `<div class="doll-tiles" role="group" aria-label="${label}">
    ${choices.map((choice, index) => `<button class="doll-tile" type="button" data-act="h5pick:${key}:${index}" aria-label="${choice}" aria-pressed="${draft[key] === index}">${dollTile(draft, key, index)}<span>${choice}</span></button>`).join('')}
  </div>`;
}

function dollEditor(id) {
  const dolls = studio3().dolls;
  const existing = id ? dolls[id] : null;
  if (id && !existing) return;
  if (!id && Object.keys(dolls).length >= customDollLimit) {
    toast('Your playhouse already has 24 custom people.');
    return;
  }
  const draft = cleanPlayhouseDoll(existing || {});
  openModal(
    existing ? 'Edit person' : 'Make a person',
    `
    <form id="playhouse-doll-form" data-doll-id="${id || ''}" class="doll-editor">
      <div class="doll-editor-top">
        <div class="doll-editor-preview" id="doll-preview" role="img" aria-label="Character preview">${playhouseDollArt('', '', draft)}</div>
        <label class="doll-name">Name <input name="name" value="${existing ? safeText(draft.name) : ''}" placeholder="Name" maxlength="24" required autocomplete="off"></label>
      </div>
      ${Object.keys(dollFields)
        .map((key) => `<input type="hidden" name="${key}" value="${draft[key]}">`)
        .join('')}
      <div class="doll-editor-tabs" id="doll-editor-tabs" role="group" aria-label="Character parts">
        ${Object.entries(dollEditorTabs)
          .map(
            ([tab, [label]]) =>
              `<button type="button" id="doll-tab-${tab}" data-act="h5tab:${tab}" aria-pressed="${tab === 'face'}">${label}</button>`,
          )
          .join('')}
      </div>
      <div class="doll-editor-fields" id="doll-editor-fields" role="group" aria-label="Details">${dollChoiceFields('face', 'skin')}</div>
      <div id="doll-editor-choices">${dollChoices(draft, 'skin')}</div>
      <div class="doll-editor-actions"><button class="btn" type="submit">${existing ? 'Save changes' : 'Add to room'}</button></div>
    </form>`,
    '#doll-tab-face',
  );
}

function readDollForm(form) {
  const fields = new FormData(form);
  const raw = { name: fields.get('name') };
  for (const key of Object.keys(dollFields)) raw[key] = Number(fields.get(key));
  return cleanPlayhouseDoll(raw);
}

document.addEventListener('submit', (event) => {
  const form = event.target;
  if (form.id !== 'playhouse-doll-form' || page !== 'house') return;
  event.preventDefault();
  if (!form.elements.name.value.trim()) {
    form.elements.name.focus();
    return;
  }
  const dolls = studio3().dolls;
  let id = form.dataset.dollId;
  const existing = id && Object.hasOwn(dolls, id);
  if (!existing) {
    if (Object.keys(dolls).length >= customDollLimit) return;
    do {
      id = 'doll_' + uid().replace(/[^a-z0-9]/g, '_');
    } while (Object.hasOwn(dolls, id));
  }
  dolls[id] = readDollForm(form);
  if (!existing) place4('p', id, 54, 84);
  save();
  closeModal();
  category4 = 'people';
  refreshRoom4();
  tip4(existing ? 'Saved your changes.' : dolls[id].name + ' joined the room!');
  $('.playhouse-create')?.focus({ preventScroll: true });
});

registerActivityActions('h5', (action) => {
  if (page !== 'house') return;
  const [command, id, value] = action.split(':');
  if (command === 'h5create') dollEditor();
  if (command === 'h5edit') dollEditor(id);
  const form = $('#playhouse-doll-form');
  if (!form || modal.hidden) return;
  if (command === 'h5tab' && Object.hasOwn(dollEditorTabs, id)) {
    const field = dollEditorTabs[id][1][0];
    $('#doll-editor-tabs')
      .querySelectorAll('button')
      .forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.act === action));
      });
    $('#doll-editor-fields').innerHTML = dollChoiceFields(id, field);
    $('#doll-editor-choices').innerHTML = dollChoices(readDollForm(form), field);
  }
  if (command === 'h5field' && Object.hasOwn(dollFields, id)) {
    $('#doll-editor-fields')
      .querySelectorAll('button')
      .forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.act === action));
      });
    $('#doll-editor-choices').innerHTML = dollChoices(readDollForm(form), id);
  }
  if (command === 'h5pick' && Object.hasOwn(dollFields, id)) {
    const index = Number(value);
    if (!Number.isInteger(index) || index < 0 || index >= dollFields[id][1].length) return;
    form.elements.namedItem(id).value = index;
    const draft = readDollForm(form);
    $('#doll-preview').innerHTML = playhouseDollArt('', '', draft);
    $('#doll-editor-choices')
      .querySelectorAll('button')
      .forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.act === action));
      });
  }
});

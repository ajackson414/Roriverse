function isPictureSide(part) {
  return part === 'left' || part === 'right';
}

function cleanPlayhouseFinishes(raw) {
  const finishes = {};
  for (const [part, [, choices]] of Object.entries(playhouseFinishOptions)) {
    const value = raw?.[part];
    if (typeof value !== 'string') continue;
    if (
      Object.hasOwn(choices, value) ||
      (part === 'paint' && /^#[a-f0-9]{6}$/i.test(value)) ||
      (isPictureSide(part) && artIdValid(value))
    )
      finishes[part] = value;
  }
  return finishes;
}

function finishPattern(id, option) {
  const [, width, height, art] = option;
  return art
    ? `<pattern id="${id}" width="${width}" height="${height}" patternUnits="userSpaceOnUse">${art}</pattern>`
    : '';
}

function playhouseFinishLayers(finish, room) {
  const floor = playhouseFloors[finish.floor] || playhouseFloors.auto;
  const paper = playhouseWallpapers[finish.paper] || playhouseWallpapers.auto;
  const paint = playhousePaints[finish.paint]?.[1];
  const wall = finish.paint && finish.paint !== 'auto' ? paint || finish.paint : 'url(#rv3wall)';
  const floorSurface = floor[3] ? 'url(#room-material)' : 'url(#rv3floor)';
  return `<defs>${finishPattern('room-material', floor)}${finishPattern('room-paper', paper)}</defs>
    <rect width="800" height="320" fill="${wall}" data-finish-part="paint"/>
    ${paper[3] ? '<rect width="800" height="320" fill="url(#room-paper)" data-finish-part="paper"/>' : paper === playhouseWallpapers.auto ? playhouseWallArt(room) : ''}
    <rect y="320" width="800" height="180" fill="${floorSurface}" data-finish-part="floor"/>
    ${floor[3] ? '' : '<path d="M0 370H800M0 432H800M120 320L0 500M250 320L190 500M400 320V500M550 320L610 500M680 320L800 500" fill="none" stroke="#bb977f" stroke-width="2" opacity=".24"/>'}
    <path d="M0 318H800" stroke="#fff9" stroke-width="9"/>
    ${['left', 'right']
      .map((side, index) => {
        const item = galleryArt(finish[side]);
        const picture = playhousePictures[finish[side]];
        const visual = item
          ? `<title>${safeText(item.title || 'Untitled')}</title><image x="0" y="2" width="100" height="66" href="${galleryArtImage(item)}" preserveAspectRatio="xMidYMid meet"/>`
          : picture?.[1];
        return visual
          ? `<g data-finish-part="${side}" ${item ? `data-framed-art="${item.id}"` : ''} transform="translate(${index ? 552 : 95} 119)"><rect x="-8" y="-8" width="116" height="86" rx="3" fill="#533d43" stroke="#dab99b" stroke-width="2"/><rect x="-3" y="-3" width="106" height="76" fill="#fff7e5"/>${visual}</g>`
          : '';
      })
      .join('')}`;
}

function playhouseFinishSwatch(part, id, choice) {
  const preview = 'finish-' + part + '-' + id;
  if (isPictureSide(part))
    return choice[1] ? `<svg viewBox="0 0 100 70" aria-hidden="true">${choice[1]}</svg>` : '';
  if (part === 'paint') return `<span class="finish-solid" style="background:${choice[1]}"></span>`;
  return choice[3]
    ? `<svg viewBox="0 0 100 44" aria-hidden="true"><defs>${finishPattern(preview, choice)}</defs><rect width="100" height="44" fill="#d5dcd7"/><rect width="100" height="44" fill="url(#${preview})"/></svg>`
    : '';
}

function galleryFinishChoices(part, selected) {
  const gallery = state.freeArt?.gallery;
  if (!isPictureSide(part) || !gallery?.length) return '';
  return `<section class="finish-gallery"><h3>My gallery</h3><div class="finish-options" role="group" aria-label="Saved artwork">${gallery
    .map(
      (item) =>
        `<button class="finish-swatch" data-act="h6finish:${part}:${item.id}" aria-pressed="${selected === item.id}"><img src="${galleryArtImage(item)}" alt=""><span>${safeText(item.title || 'Untitled')}</span></button>`,
    )
    .join('')}</div></section>`;
}

function finishChoices(part, selected) {
  const [label, choices] = playhouseFinishOptions[part];
  return `<div class="finish-options" role="group" aria-label="${label}">
    ${Object.entries(choices)
      .map(
        ([id, option]) =>
          `<button class="finish-swatch" data-act="h6finish:${part}:${id}" aria-pressed="${selected === id}">${playhouseFinishSwatch(part, id, option)}<span>${option[0]}</span></button>`,
      )
      .join('')}
    ${part === 'paint' ? `<label class="finish-custom">Custom <input id="finish-custom-paint" aria-label="Custom room color" type="color" value="${playhousePaints[selected]?.[1] || selected}"></label>` : ''}
  </div>`;
}

const finishTools = {
  paint: ['Room color', 'M5 4h14v8H5z M19 8h3v6h-9v7'],
  floor: ['Floor', 'M3 6h18v12H3z M3 12h18 M9 6v6 M15 12v6'],
  paper: ['Wallpaper', 'M5 3h11a3 3 0 0 1 0 6H5a3 3 0 0 1 0-6z M19 6v12a3 3 0 0 1-3 3H5V9 M9 11v7 M13 11v7'],
  left: ['Left picture', 'M3 5h18v14H3z M5 16l5-5 3 3 3-4 3 6 M7 8h2'],
  right: ['Right picture', 'M3 5h18v14H3z M5 16l5-5 3 3 3-4 3 6 M7 8h2'],
};

function playhouseFinishes() {
  return `<div class="playhouse-finishes" aria-label="Decorate room">${Object.entries(finishTools)
    .map(
      ([part, [label, icon]]) =>
        `<button data-act="h6open:${part}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icon}"/></svg><span>${label}</span></button>`,
    )
    .join('')}</div>`;
}

function renderFinishPreview(roomId, room, part, value) {
  return roomBackdrop3(roomId, room.theme, { ...room.finishes, [part]: value }).replace(
    /\b(rv3wall|rv3floor|room-material|room-paper)\b/g,
    'preview-$1',
  );
}

function openFinishPicker(part, gallerySelection = '') {
  const roomId = studio3().room;
  const room = room4();
  const current = room.finishes?.[part] || playhouseFinishOptions[part][2];
  const selected = gallerySelection || current;
  openModal(
    finishTools[part][0],
    `<div class="finish-picker" data-part="${part}" data-room="${roomId}" data-value="${selected}">
      <div id="finish-preview" role="img" aria-label="Room preview">${renderFinishPreview(roomId, room, part, selected)}</div>
      ${
        gallerySelection
          ? `<div class="finish-picker-actions" role="group" aria-label="Frame position">
        ${btn('Left frame', 'h6side:left', part === 'left' ? 'gold' : 'secondary')}${btn('Right frame', 'h6side:right', part === 'right' ? 'gold' : 'secondary')}</div>`
          : ''
      }
      ${galleryFinishChoices(part, selected)}
      ${finishChoices(part, selected)}
      <div class="finish-picker-actions">${btn('Cancel', 'closemodal', 'secondary')}${btn('Apply', 'h6apply:' + part, 'gold', selected === current ? 'disabled' : '')}</div>
    </div>`,
    '.finish-swatch[aria-pressed="true"]',
  );
}

function previewFinish(picker, part, value) {
  if (!Object.hasOwn(cleanPlayhouseFinishes({ [part]: value }), part)) return;
  const room = room4();
  const current = room.finishes?.[part] || playhouseFinishOptions[part][2];
  picker.dataset.value = value;
  $('#finish-preview').innerHTML = renderFinishPreview(picker.dataset.room, room, part, value);
  picker.querySelector('[data-act^="h6apply:"]').disabled = current === value;
  picker.querySelectorAll('.finish-swatch').forEach((tile) => {
    tile.setAttribute('aria-pressed', String(tile.dataset.act === `h6finish:${part}:${value}`));
  });
}

registerActivityActions('h6', (action) => {
  const [command, part, value] = action.split(':');
  if (page !== 'house' || studio3().room === 'garden' || !Object.hasOwn(finishTools, part)) return;
  if (command === 'h6open') {
    openFinishPicker(part);
    return;
  }
  const picker = modal.querySelector('.finish-picker');
  if (!picker || modal.hidden || picker.dataset.room !== studio3().room) return;
  if (command === 'h6side' && isPictureSide(part) && galleryArt(picker.dataset.value)) {
    openFinishPicker(part, picker.dataset.value);
    return;
  }
  if (picker.dataset.part !== part) return;
  if (
    command === 'h6finish' &&
    (Object.hasOwn(playhouseFinishOptions[part][1], value) || (isPictureSide(part) && galleryArt(value)))
  ) {
    previewFinish(picker, part, value);
    if (part === 'paint') $('#finish-custom-paint').value = playhousePaints[value][1];
  }
  if (command === 'h6apply') {
    const next = cleanPlayhouseFinishes({ [part]: picker.dataset.value });
    if (!Object.hasOwn(next, part)) return;
    const room = room4();
    snapshot4();
    room.finishes = { ...room.finishes, ...next };
    persist4();
    sceneRefresh4();
    closeModal();
    tip4(finishTools[part][0] + ' updated.');
  }
});

document.addEventListener('input', (event) => {
  if (event.target.id !== 'finish-custom-paint' || modal.hidden || page !== 'house') return;
  const picker = event.target.closest('.finish-picker');
  if (picker?.dataset.room === studio3().room) previewFinish(picker, 'paint', event.target.value);
});

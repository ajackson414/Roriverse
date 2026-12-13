let finishTab = 'floor';

function cleanPlayhouseFinishes(raw) {
  const finishes = {};
  for (const [part, [, choices]] of Object.entries(playhouseFinishOptions)) {
    const value = raw?.[part];
    if (typeof value !== 'string') continue;
    if (Object.hasOwn(choices, value) || (part === 'paint' && /^#[a-f0-9]{6}$/i.test(value)))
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
        const picture = playhousePictures[finish[side]];
        return picture?.[1]
          ? `<g data-finish-part="${side}" transform="translate(${index ? 552 : 95} 119)"><rect x="-8" y="-8" width="116" height="86" rx="3" fill="#533d43" stroke="#dab99b" stroke-width="2"/><rect x="-3" y="-3" width="106" height="76" fill="#fff7e5"/>${picture[1]}</g>`
          : '';
      })
      .join('')}`;
}

function playhouseFinishSwatch(part, id, choice) {
  const preview = 'finish-' + part + '-' + id;
  if (part === 'left' || part === 'right')
    return choice[1] ? `<svg viewBox="0 0 100 70" aria-hidden="true">${choice[1]}</svg>` : '';
  if (part === 'paint') return `<span class="finish-solid" style="background:${choice[1]}"></span>`;
  return choice[3]
    ? `<svg viewBox="0 0 100 44" aria-hidden="true"><defs>${finishPattern(preview, choice)}</defs><rect width="100" height="44" fill="#d5dcd7"/><rect width="100" height="44" fill="url(#${preview})"/></svg>`
    : '';
}

function finishChoices(finish) {
  const [label, choices, fallback] = playhouseFinishOptions[finishTab];
  const selected = finish[finishTab] || fallback;
  return `<div class="finish-options" role="group" aria-label="${label}">
    ${Object.entries(choices)
      .map(
        ([id, option]) =>
          `<button class="finish-swatch" data-act="h6finish:${finishTab}:${id}" aria-pressed="${selected === id}">${playhouseFinishSwatch(finishTab, id, option)}<span>${option[0]}</span></button>`,
      )
      .join('')}
    ${finishTab === 'paint' ? `<label class="finish-custom">Custom paint <input id="finish-custom-paint" type="color" value="${playhousePaints[selected]?.[1] || selected}"></label>` : ''}
  </div>`;
}

function playhouseFinishes(room) {
  return `<details class="playhouse-finishes" id="playhouse-finishes"><summary>Floor, walls & pictures</summary>
    <div class="finish-tabs" role="group" aria-label="Room finishes">${Object.entries(playhouseFinishOptions)
      .map(
        ([id, [label]]) =>
          `<button data-act="h6tab:${id}" aria-pressed="${finishTab === id}">${label}</button>`,
      )
      .join('')}</div>
    <div id="finish-choices">${finishChoices(room.finishes || {})}</div>
  </details>`;
}

function applyPlayhouseFinish(part, value) {
  const room = room4();
  const next = cleanPlayhouseFinishes({ [part]: value });
  if (!Object.hasOwn(next, part) || room.finishes?.[part] === value) return;
  snapshot4();
  room.finishes = { ...room.finishes, ...next };
  persist4();
  sceneRefresh4();
  document.querySelectorAll('.finish-swatch').forEach((element) => {
    element.setAttribute('aria-pressed', String(element.dataset.act === `h6finish:${part}:${value}`));
  });
  tip4(playhouseFinishOptions[part][0] + ' updated.');
}

registerActivityActions('h6', (action) => {
  const [command, part, value] = action.split(':');
  if (page !== 'house' || studio3().room === 'garden' || !Object.hasOwn(playhouseFinishOptions, part)) return;
  if (command === 'h6finish' && part === finishTab && Object.hasOwn(playhouseFinishOptions[part][1], value)) {
    applyPlayhouseFinish(part, value);
    if (part === 'paint') $('#finish-custom-paint').value = playhousePaints[value][1];
  }
  if (command === 'h6tab') {
    finishTab = part;
    document.querySelectorAll('.finish-tabs button').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.act === action));
    });
    $('#finish-choices').innerHTML = finishChoices(room4().finishes || {});
  }
});

document.addEventListener('change', (event) => {
  if (event.target.id === 'finish-custom-paint' && page === 'house' && studio3().room !== 'garden') {
    applyPlayhouseFinish('paint', event.target.value);
  }
});

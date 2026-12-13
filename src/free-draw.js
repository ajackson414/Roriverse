const drawColors = [
  ['Ink', '#26304e'],
  ['Violet', '#633caf'],
  ['Blue', '#217bd0'],
  ['Teal', '#2cb3b4'],
  ['Green', '#148361'],
  ['Lime', '#8aaf3c'],
  ['Gold', '#edb62d'],
  ['Orange', '#db6940'],
  ['Red', '#d7415e'],
  ['Berry', '#aa325d'],
  ['Pink', '#f0aac6'],
  ['White', '#ffffff'],
];
const drawPapers = [
  ['White', '#ffffff'],
  ['Cream', '#fff1d5'],
  ['Rose', '#f9dce4'],
  ['Sky', '#dcecff'],
  ['Mint', '#d6f3e1'],
  ['Midnight', '#1b2750'],
];
const drawTools = {
  pen: ['Pen', '✎'],
  pencil: ['Pencil', '▱'],
  marker: ['Marker', '▰'],
  erase: ['Eraser', '▧'],
  line: ['Line', '╱'],
  rectangle: ['Rectangle', '□'],
  ellipse: ['Ellipse', '○'],
  star: ['Star', '★'],
  heart: ['Heart', '♥'],
  flower: ['Flower', '✿'],
  spark: ['Spark', '✦'],
  moon: ['Moon', '☾'],
  leaf: ['Leaf', '❧'],
};
const drawTabs = { tools: 'Tools', color: 'Color', layers: 'Layers' };
const drawHistoryLimit = 30;
let drawPointer = null;
let drawFrame = 0;

function freeDrawState() {
  if (!state.freeArt) state.freeArt = cleanFreeArt();
  return state.freeArt;
}

function drawArtBoard(a) {
  return { title: a.title, strokes: a.draft, paper: a.paper, visible: a.visible };
}

function drawToggle(text, action, selected, icon = '') {
  return `<button class="btn secondary" data-act="${action}" aria-pressed="${selected}">${icon ? `<b aria-hidden="true">${icon}</b>` : ''}${text}</button>`;
}

function drawSwatches(palette, command, selected) {
  return `<div class="draw-colors">${palette
    .map(
      ([label, color], index) =>
        `<button style="--swatch:${color}" data-act="${command}:${index}" aria-label="${label}" title="${label}" aria-pressed="${selected === color}"></button>`,
    )
    .join('')}</div>`;
}

function drawPanel(g, a) {
  if (g.tab === 'color') {
    return `<div class="draw-palettes">
      <div><strong>Ink</strong>${drawSwatches(drawColors, 'c9color', g.color)}<label class="draw-custom">Custom ink <input id="draw-custom-ink" type="color" value="${g.color}"></label></div>
      <div><strong>Paper</strong>${drawSwatches(drawPapers, 'c9paper', a.paper)}<label class="draw-custom">Custom paper <input id="draw-custom-paper" type="color" value="${a.paper}"></label></div>
    </div>`;
  }
  if (g.tab === 'layers') {
    return `<div class="draw-layer-list">${artLayers
      .map(
        (name, index) =>
          `<div>${drawToggle(name, 'c9layer:' + index, g.layer === index)}${drawToggle(a.visible[index] ? 'Visible' : 'Hidden', 'c9visible:' + index, a.visible[index])}</div>`,
      )
      .reverse()
      .join('')}</div>`;
  }
  const groups = [
    ['Brushes', ['pen', 'pencil', 'marker', 'erase']],
    ['Shapes', artShapes],
    ['Stamps', artStamps],
  ];
  return `<div class="draw-toolsets">${groups.map(([name, tools]) => `<div role="group" aria-label="${name}" class="draw-toolgroup">${tools.map((id) => drawToggle(drawTools[id][0], 'c9tool:' + id, g.tool === id, drawTools[id][1])).join('')}</div>`).join('')}</div>
    <div class="draw-sliders"><label>Size <input id="draw-size" type="range" min="1" max="48" value="${g.size}"><output id="draw-size-value">${g.size}</output></label>
    <label>Opacity <input id="draw-opacity" type="range" min="5" max="100" value="${g.opacity}"><output id="draw-opacity-value">${g.opacity}%</output></label></div>
    <div class="draw-toolgroup">${drawToggle('Mirror', 'c9mirror', g.mirror, '↔')}${drawToggle('Fill shapes', 'c9fill', g.filled, '■')}</div>`;
}

function freeDrawView() {
  const a = freeDrawState();
  const g = game;
  return `<section class="draw-studio">
    <header class="circuit-title">${go('‹ Club', 'club')}<div><h1>Drawing Studio</h1></div></header>
    <div class="draw-main">
      <div class="draw-workspace">
        <div class="draw-board"><canvas width="${artWidth}" height="${artHeight}" id="freeart-canvas" aria-label="Drawing canvas. Use a pointer or touch to draw."></canvas>
          <i class="draw-mirror-line" ${g.mirror ? '' : 'hidden'} aria-hidden="true"></i></div>
        <div class="draw-toolgroup draw-commands">
          ${btn('↶ Undo', 'c9undo', 'secondary', g.undo.length ? '' : 'disabled')}
          ${btn('↷ Redo', 'c9redo', 'secondary', g.redo.length ? '' : 'disabled')}
          ${btn('New canvas', 'c9new', 'secondary', a.draft.length || a.title ? '' : 'disabled')}
        </div>
        <div class="draw-save"><label>Artwork title <input id="freeart-title" value="${safeText(a.title)}" maxlength="32" placeholder="Untitled"></label>
        ${btn(a.active ? 'Save changes' : 'Save to gallery', 'c9save', 'gold')}${a.active ? btn('Save a copy', 'c9copy', 'secondary') : ''}${btn('Export PNG', 'c9export', 'secondary')}</div>
        <p id="freeart-status" class="draw-status" role="status">Drafts save on this device.</p>
      </div>
      <div class="draw-controls">
        <div class="draw-toolgroup draw-tabs" role="group" aria-label="Studio controls">${Object.entries(
          drawTabs,
        )
          .map(([id, label]) => drawToggle(label, 'c9tab:' + id, g.tab === id))
          .join('')}</div>
        ${drawPanel(g, a)}
        <p class="draw-current"><span style="--swatch:${g.color}"></span>${drawTools[g.tool][0]} · ${artLayers[g.layer]}${a.visible[g.layer] ? '' : ' hidden'}</p>
      </div>
    </div>
    <section class="draw-collection"><div class="draw-collection-head"><h2>My gallery</h2><small>${a.gallery.length}/${artGalleryLimit}</small></div>${
      a.gallery.length
        ? `<div class="draw-gallery">${a.gallery
            .map(
              (item, index) => `<article>
          <button class="btn secondary" data-act="c9load:${index}"><img src="${galleryArtImage(item)}" alt=""><span>${safeText(item.title || 'Untitled')}</span></button>
          <div class="draw-gallery-actions">${btn('Hang in Playhouse', 'c9hang:' + item.id, 'secondary')}
          <button class="btn secondary" data-act="c9delete:${item.id}" aria-label="Remove ${safeText(item.title || 'Untitled')}">×</button></div>
        </article>`,
            )
            .join('')}</div>`
        : '<p>Save a drawing to hang it in the Playhouse.</p>'
    }</section>
  </section>`;
}

function updateFreeDraw() {
  const a = freeDrawState();
  paintFreeArt($('#freeart-canvas'), drawArtBoard(a), drawPointer?.stroke);
}

function artIsFramed(id) {
  return Object.values(studio3().rooms).some(
    ({ finishes }) => finishes?.left === id || finishes?.right === id,
  );
}

function drawSnapshot(a, documentChange) {
  const board = { draft: a.draft, paper: a.paper, visible: a.visible };
  if (documentChange) Object.assign(board, { active: a.active, title: a.title });
  return board;
}

function drawRemember(g, a, documentChange = false) {
  g.undo.push(drawSnapshot(a, documentChange));
  if (g.undo.length > drawHistoryLimit) g.undo.shift();
  g.redo = [];
}

function drawPoint(event, rect) {
  return [
    num((artWidth * (event.clientX - rect.left)) / rect.width, 0, artWidth),
    num((artHeight * (event.clientY - rect.top)) / rect.height, 0, artHeight),
  ];
}

function addDrawPoint(event, pointer) {
  const { points, kind } = pointer.stroke;
  const point = drawPoint(event, pointer.rect);
  if (artStamps.includes(kind)) return;
  if (artShapes.includes(kind)) {
    points[1] = point;
    return;
  }
  const previous = points.at(-1);
  if (Math.hypot(point[0] - previous[0], point[1] - previous[1]) < 2) return;
  if (points.length >= artPointLimit) {
    // Thin older samples so the current gesture can keep its full length.
    pointer.stroke.points = points.filter((_, i) => i % 2 === 0 || i === points.length - 1);
  }
  pointer.stroke.points.push(point);
}

function finishFreeDraw(event) {
  if (!drawPointer || drawPointer.id !== event.pointerId) return;
  if (event.type === 'pointerup') addDrawPoint(event, drawPointer);
  commitFreeDraw();
  updateFreeDraw();
  const undo = $('[data-act="c9undo"]');
  if (undo) {
    undo.disabled = false;
    $('[data-act="c9redo"]').disabled = true;
    $('[data-act="c9new"]').disabled = false;
  }
}

function commitFreeDraw() {
  if (drawPointer && game?.type === 'freeArt') {
    const a = freeDrawState();
    drawRemember(game, a);
    a.draft = [...a.draft, drawPointer.stroke];
    save();
  }
  drawPointer = null;
  cancelAnimationFrame(drawFrame);
  drawFrame = 0;
}

document.addEventListener('pointerdown', (event) => {
  const canvas = event.target;
  if (canvas.id !== 'freeart-canvas' || event.button !== 0 || drawPointer || game?.type !== 'freeArt') return;
  const a = freeDrawState();
  if (a.draft.length >= artStrokeLimit) {
    toast('Canvas is full. Save it, then start a new canvas.');
    return;
  }
  if (!a.visible[game.layer]) {
    toast('Show this layer to draw on it.');
    return;
  }
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  const rect = canvas.getBoundingClientRect();
  drawPointer = {
    id: event.pointerId,
    rect,
    stroke: {
      kind: game.tool === 'pen' || game.tool === 'marker' || game.tool === 'erase' ? 'brush' : game.tool,
      layer: game.layer,
      erase: game.tool === 'erase',
      marker: game.tool === 'marker',
      color: game.color,
      width: game.size * (game.tool === 'erase' ? 2 : artStamps.includes(game.tool) ? 1.5 : 1),
      opacity:
        game.tool === 'erase' ? 100 : game.tool === 'marker' ? Math.round(game.opacity * 0.42) : game.opacity,
      mirror: game.mirror,
      filled: game.filled,
      points: [drawPoint(event, rect)],
    },
  };
  updateFreeDraw();
});

document.addEventListener('pointermove', (event) => {
  if (!drawPointer || event.pointerId !== drawPointer.id || event.target.id !== 'freeart-canvas') return;
  const samples = event.getCoalescedEvents?.();
  for (const sample of samples?.length ? samples : [event]) addDrawPoint(sample, drawPointer);
  if (!drawFrame)
    drawFrame = requestAnimationFrame(() => {
      drawFrame = 0;
      updateFreeDraw();
    });
});

document.addEventListener('pointerup', finishFreeDraw);
document.addEventListener('pointercancel', finishFreeDraw);
document.addEventListener('lostpointercapture', finishFreeDraw);
document.addEventListener('input', ({ target }) => {
  if (page !== 'club' || game?.type !== 'freeArt') return;
  if (target.id === 'freeart-title') {
    freeDrawState().title = target.value.slice(0, 32);
    $('[data-act="c9new"]').disabled = !target.value && !freeDrawState().draft.length;
    save();
  } else if (target.id === 'draw-size') {
    game.size = Number(target.value);
    $('#draw-size-value').value = target.value;
  } else if (target.id === 'draw-opacity') {
    game.opacity = Number(target.value);
    $('#draw-opacity-value').value = target.value + '%';
  }
});
document.addEventListener('change', ({ target }) => {
  if (page !== 'club' || game?.type !== 'freeArt' || drawPointer) return;
  if (target.id === 'draw-custom-ink') game.color = cleanArtColor(target.value, game.color);
  else if (target.id === 'draw-custom-paper') {
    const a = freeDrawState();
    const paper = cleanArtColor(target.value, a.paper);
    if (paper === a.paper) return;
    drawRemember(game, a);
    a.paper = paper;
    save();
  } else return;
  rerender();
});
document.addEventListener('keydown', (event) => {
  if (
    page !== 'club' ||
    game?.type !== 'freeArt' ||
    !modal.hidden ||
    event.target.matches?.('input, textarea')
  )
    return;
  const key = event.key.toLowerCase();
  if ((event.metaKey || event.ctrlKey) && ['z', 'y'].includes(key)) {
    event.preventDefault();
    dispatchAction(key === 'y' || event.shiftKey ? 'c9redo' : 'c9undo', event.target);
  }
});
navigationHooks.push(commitFreeDraw);
afterRenderHooks.push(() => {
  if (page === 'club' && game?.type === 'freeArt') updateFreeDraw();
});

registerActivityActions('c9', (action) => {
  if (page !== 'club') return;
  const [command, value] = action.split(':');
  if (command === 'c9open') {
    clearGame();
    game = {
      type: 'freeArt',
      tool: 'pen',
      tab: 'tools',
      color: drawColors[0][1],
      size: 10,
      opacity: 100,
      layer: 0,
      mirror: false,
      filled: false,
      undo: [],
      redo: [],
    };
    rerender();
    return;
  }
  if (game?.type !== 'freeArt' || drawPointer) return;
  const i = Number(value);
  const a = freeDrawState();
  const g = game;
  let message;
  switch (command) {
    case 'c9tab':
      if (!Object.hasOwn(drawTabs, value)) return;
      g.tab = value;
      break;
    case 'c9tool':
      if (!Object.hasOwn(drawTools, value)) return;
      g.tool = value;
      break;
    case 'c9color':
      if (!drawColors[i]) return;
      g.color = drawColors[i][1];
      break;
    case 'c9paper':
      if (!drawPapers[i] || a.paper === drawPapers[i][1]) return;
      drawRemember(g, a);
      a.paper = drawPapers[i][1];
      break;
    case 'c9layer':
      if (!artLayers[i]) return;
      g.layer = i;
      break;
    case 'c9visible':
      if (!artLayers[i]) return;
      drawRemember(g, a);
      a.visible = a.visible.map((visible, index) => (index === i ? !visible : visible));
      break;
    case 'c9mirror':
      g.mirror = !g.mirror;
      break;
    case 'c9fill':
      g.filled = !g.filled;
      break;
    case 'c9undo':
    case 'c9redo': {
      const [source, target] = command === 'c9undo' ? [g.undo, g.redo] : [g.redo, g.undo];
      if (!source.length) return;
      const snapshot = source.pop();
      target.push(drawSnapshot(a, Object.hasOwn(snapshot, 'active')));
      Object.assign(a, snapshot);
      break;
    }
    case 'c9new':
      drawRemember(g, a, true);
      Object.assign(a, {
        draft: [],
        paper: '#ffffff',
        visible: artLayers.map(() => true),
        title: '',
        active: '',
      });
      message = 'New canvas. Undo restores your previous draft.';
      break;
    case 'c9load': {
      const item = a.gallery[i];
      if (!item) return;
      drawRemember(g, a, true);
      Object.assign(a, {
        draft: item.strokes,
        title: item.title,
        paper: item.paper,
        visible: item.visible,
        active: item.id,
      });
      message = 'Drawing opened for editing.';
      break;
    }
    case 'c9save':
    case 'c9copy': {
      if (!a.draft.some((stroke) => !stroke.erase && a.visible[stroke.layer])) {
        toast('Add something to a visible layer first.');
        return;
      }
      const position = command === 'c9copy' ? -1 : a.gallery.findIndex((item) => item.id === a.active);
      if (position < 0 && a.gallery.length >= artGalleryLimit) {
        toast('Gallery is full. Open a saved piece to update it or export your draft.');
        return;
      }
      const id = position >= 0 ? a.gallery[position].id : 'art_' + uid().replace(/-/g, '');
      const item = { id, ...drawArtBoard(a), title: a.title.trim() };
      const previousGallery = a.gallery;
      const previousActive = a.active;
      a.gallery =
        position >= 0
          ? a.gallery.map((entry, index) => (index === position ? item : entry))
          : [item, ...a.gallery];
      a.active = id;
      save();
      if (!storageOK) {
        a.gallery = previousGallery;
        a.active = previousActive;
        toast('Storage is full. Export your draft to keep a copy.');
        rerender();
        return;
      }
      message = 'Saved. Find it under Left picture or Right picture in the Playhouse.';
      break;
    }
    case 'c9delete': {
      const item = galleryArt(value);
      if (!item) return;
      if (artIsFramed(value)) {
        toast('Take this picture down in the Playhouse before removing it.');
        return;
      }
      openModal(
        'Remove artwork?',
        `<p>${safeText(item.title || 'Untitled')}</p><div class="row">${btn('Keep it', 'closemodal', 'secondary')}${btn('Remove artwork', 'c9confirm:' + value, 'danger')}</div>`,
        '[data-act="closemodal"]',
      );
      return;
    }
    case 'c9confirm':
      if (modal.hidden || !galleryArt(value) || artIsFramed(value)) return;
      a.gallery = a.gallery.filter((item) => item.id !== value);
      if (a.active === value) a.active = '';
      closeModal();
      message = 'Artwork removed. Your current canvas is still here.';
      break;
    case 'c9hang':
      if (!galleryArt(value)) return;
      navigate('house');
      if (studio3().room === 'garden') dispatchAction('v4room:bedroom', null);
      openFinishPicker('left', value);
      return;
    case 'c9export': {
      const canvas = $('#freeart-canvas');
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = (a.title.trim().replace(/[^\p{L}\p{N}_ -]/gu, '') || 'RoriVerse drawing') + '.png';
      link.click();
      return;
    }
    default:
      return;
  }
  save();
  rerender();
  if (message) $('#freeart-status').textContent = message;
  document.querySelector(`[data-act="${action}"]:enabled`)?.focus({ preventScroll: true });
});

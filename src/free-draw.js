const drawColors = [
  '#26304e',
  '#633caf',
  '#217bd0',
  '#148361',
  '#d4a116',
  '#db6940',
  '#aa325d',
  '#f0aac6',
  '#ffffff',
];
const drawWidths = [4, 10, 22];
const drawLimit = 100;
let drawPointer = null;
let drawFrame = 0;

function cleanFreeArt(raw) {
  const cleanDraft = (value) =>
    arr(value)
      .slice(0, 100)
      .flatMap((stroke) => {
        const points = arr(stroke?.points)
          .slice(0, 100)
          .filter((point) => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite))
          .map(([x, y]) => [num(x, 0, 720), num(y, 0, 480)]);
        if (!points.length) return [];
        return [
          {
            points,
            color: /^#[0-9a-f]{6}$/i.test(stroke.color) ? stroke.color : '#26304e',
            width: Math.max(2, num(stroke.width, 10, 42)),
            erase: stroke.erase === true,
            marker: stroke.marker === true,
          },
        ];
      });
  const title = (value) => (typeof value === 'string' ? value.trim().slice(0, 32) : '');
  return {
    title: title(raw?.title),
    draft: cleanDraft(raw?.draft),
    gallery: arr(raw?.gallery)
      .slice(0, 5)
      .flatMap((item) => {
        const strokes = cleanDraft(item?.strokes);
        return strokes.length ? [{ title: title(item.title), strokes }] : [];
      }),
  };
}

function freeDrawState() {
  if (!state.freeArt) state.freeArt = cleanFreeArt();
  return state.freeArt;
}

function freeDrawView() {
  const a = freeDrawState();
  return `<section class="draw-studio">
    <header class="circuit-title">${go('‹ Club', 'club')}<div><h1>Drawing Studio</h1><p>Sketch, layer colors, and save your work.</p></div></header>
    <div class="draw-main">
      <canvas width="720" height="480" id="freeart-canvas" aria-label="Drawing canvas. Use a pointer or touch to sketch."></canvas>
      <div class="draw-controls">
        <div class="draw-toolgroup" role="group" aria-label="Drawing tools">
          ${[
            ['pen', 'Pen'],
            ['marker', 'Marker'],
            ['erase', 'Eraser'],
          ]
            .map(
              ([id, label]) =>
                `<button class="btn secondary" data-act="c9tool:${id}" aria-pressed="${game.tool === id}">${label}</button>`,
            )
            .join('')}
        </div>
        <div class="draw-toolgroup" role="group" aria-label="Brush size">
          ${['Fine', 'Medium', 'Broad']
            .map(
              (label, i) =>
                `<button class="btn secondary" data-act="c9size:${i}" aria-pressed="${game.size === i}">${label}</button>`,
            )
            .join('')}
        </div>
        <div class="draw-colors" role="group" aria-label="Ink colors">${drawColors
          .map(
            (color, i) =>
              `<button style="--swatch:${color}" data-act="c9color:${i}" aria-label="${['Ink', 'Violet', 'Blue', 'Green', 'Gold', 'Orange', 'Berry', 'Pink', 'White'][i]}" aria-pressed="${game.color === i}"></button>`,
          )
          .join('')}</div>
        <div class="draw-toolgroup">${btn('Undo', 'c9undo', 'secondary', a.draft.length || game.cleared ? '' : 'disabled')}${btn('Clear', 'c9clear', 'secondary', a.draft.length ? '' : 'disabled')}</div>
      </div>
    </div>
    <div class="draw-save"><label>Artwork title <input id="freeart-title" value="${safeText(a.title)}" maxlength="32" placeholder="Untitled"></label>
    ${btn('Save to gallery', 'c9save', 'gold')}${btn('Export PNG', 'c9export', 'secondary')}</div>
    <p id="freeart-status" class="draw-status" role="status">Your draft saves on this device as you draw.</p>
    <section><h2>Gallery</h2>${
      a.gallery.length
        ? `<div class="draw-gallery">${a.gallery
            .map(
              (item, i) =>
                `<button class="btn secondary" data-act="c9load:${i}"><canvas width="720" height="480" data-art-preview="${i}" aria-hidden="true"></canvas>${safeText(item.title || 'Untitled')}</button>`,
            )
            .join('')}</div>`
        : '<p>Save a drawing to start your gallery.</p>'
    }</section>
  </section>`;
}

function paintFreeArt(canvas, strokes) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const stroke of strokes) {
    ctx.globalCompositeOperation = stroke.erase ? 'destination-out' : 'source-over';
    ctx.globalAlpha = stroke.marker ? 0.42 : 1;
    ctx.lineWidth = stroke.width;
    ctx.strokeStyle = stroke.color;
    ctx.beginPath();
    ctx.moveTo(...stroke.points[0]);
    if (stroke.points.length === 1) ctx.lineTo(stroke.points[0][0] + 0.1, stroke.points[0][1]);
    else {
      for (let i = 1; i < stroke.points.length - 1; i++) {
        const point = stroke.points[i];
        const next = stroke.points[i + 1];
        ctx.quadraticCurveTo(point[0], point[1], (point[0] + next[0]) / 2, (point[1] + next[1]) / 2);
      }
      ctx.lineTo(...stroke.points.at(-1));
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function updateFreeDraw() {
  const a = freeDrawState();
  paintFreeArt($('#freeart-canvas'), drawPointer ? [...a.draft, drawPointer.stroke] : a.draft);
}

function drawPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return [
    num((720 * (event.clientX - rect.left)) / rect.width, 0, 720),
    num((480 * (event.clientY - rect.top)) / rect.height, 0, 480),
  ];
}

function finishFreeDraw(event) {
  if (!drawPointer || drawPointer.id !== event.pointerId) return;
  const stroke = drawPointer.stroke;
  drawPointer = null;
  cancelAnimationFrame(drawFrame);
  drawFrame = 0;
  freeDrawState().draft.push(stroke);
  save();
  updateFreeDraw();
  $('[data-act="c9undo"]').disabled = false;
  $('[data-act="c9clear"]').disabled = false;
}

document.addEventListener('pointerdown', (event) => {
  const canvas = event.target;
  if (canvas.id !== 'freeart-canvas' || event.button !== 0 || drawPointer) return;
  if (freeDrawState().draft.length >= drawLimit) {
    toast('Canvas is full. Save a copy and start a new draft.');
    return;
  }
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  drawPointer = {
    id: event.pointerId,
    stroke: {
      erase: game.tool === 'erase',
      marker: game.tool === 'marker',
      color: drawColors[game.color],
      width: drawWidths[game.size] * (game.tool === 'erase' ? 1.8 : 1),
      points: [drawPoint(event, canvas)],
    },
  };
  updateFreeDraw();
});

document.addEventListener('pointermove', (event) => {
  if (!drawPointer || event.pointerId !== drawPointer.id || event.target.id !== 'freeart-canvas') return;
  const points = drawPointer.stroke.points;
  const samples = event.getCoalescedEvents?.();
  for (const sample of samples?.length ? samples : [event]) {
    const [x, y] = drawPoint(sample, event.target);
    const [lastX, lastY] = points.at(-1);
    if (Math.hypot(x - lastX, y - lastY) < 2) continue;
    if (points.length === 100) {
      // Reduce sampling density for long gestures while keeping the endpoints.
      const reduced = points.filter((_, index) => index % 2 === 0);
      points.splice(0, points.length, ...reduced);
    }
    points.push([x, y]);
  }
  if (!drawFrame)
    drawFrame = requestAnimationFrame(() => {
      drawFrame = 0;
      updateFreeDraw();
    });
});

document.addEventListener('pointerup', finishFreeDraw);
document.addEventListener('pointercancel', finishFreeDraw);
document.addEventListener('input', (event) => {
  if (event.target.id !== 'freeart-title') return;
  freeDrawState().title = event.target.value.slice(0, 32);
  save();
});
navigationHooks.push(() => {
  if (drawPointer) {
    freeDrawState().draft.push(drawPointer.stroke);
    save();
    drawPointer = null;
  }
  cancelAnimationFrame(drawFrame);
  drawFrame = 0;
});
afterRenderHooks.push(() => {
  if (page !== 'club' || game?.type !== 'freeArt') return;
  updateFreeDraw();
  document
    .querySelectorAll('[data-art-preview]')
    .forEach((canvas) =>
      paintFreeArt(canvas, freeDrawState().gallery[Number(canvas.dataset.artPreview)].strokes),
    );
});

registerActivityActions('c9', (action) => {
  if (page !== 'club') return;
  const [command, value] = action.split(':');
  if (command === 'c9open') {
    clearGame();
    game = { type: 'freeArt', tool: 'pen', size: 1, color: 0, cleared: null };
    rerender();
    return;
  }
  if (game?.type !== 'freeArt' || drawPointer) return;
  const i = Number(value);
  const a = freeDrawState();
  let message;
  switch (command) {
    case 'c9tool':
      if (!['pen', 'marker', 'erase'].includes(value)) return;
      game.tool = value;
      break;
    case 'c9size':
      if (!drawWidths[i]) return;
      game.size = i;
      break;
    case 'c9color':
      if (!drawColors[i]) return;
      game.color = i;
      if (game.tool === 'erase') game.tool = 'pen';
      break;
    case 'c9undo':
      if (a.draft.length) a.draft.pop();
      else if (game.cleared) {
        a.draft = game.cleared;
        game.cleared = null;
      }
      break;
    case 'c9clear':
      game.cleared = a.draft;
      a.draft = [];
      message = 'Canvas cleared. Undo restores it.';
      break;
    case 'c9save':
      if (!a.draft.length) {
        toast('Add a stroke before saving.');
        return;
      }
      a.gallery.unshift({ title: a.title.trim(), strokes: clone3(a.draft) });
      a.gallery = a.gallery.slice(0, 5);
      message = 'Saved to the gallery.';
      break;
    case 'c9load':
      if (!a.gallery[i]) return;
      game.cleared = null;
      a.draft = clone3(a.gallery[i].strokes);
      a.title = a.gallery[i].title;
      message = 'Gallery drawing opened as a draft.';
      break;
    case 'c9export': {
      if (!a.draft.length) {
        toast('Add a stroke before exporting.');
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 720, 480);
      ctx.drawImage($('#freeart-canvas'), 0, 0);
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

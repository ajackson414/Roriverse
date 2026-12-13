const artWidth = 720;
const artHeight = 480;
const artStrokeLimit = 160;
const artPointLimit = 100;
const artGalleryLimit = 12;
const artLayers = ['Sketch', 'Color', 'Details'];
const artShapes = ['line', 'rectangle', 'ellipse'];
const artStamps = ['star', 'heart', 'flower', 'spark', 'moon', 'leaf'];

const cleanArtColor = (value, fallback) =>
  typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : fallback;
const artIdValid = (id) => typeof id === 'string' && /^art_[a-z0-9]{1,36}$/.test(id);

function cleanArtBoard(raw, strokes) {
  return {
    title: typeof raw?.title === 'string' ? raw.title.trim().slice(0, 32) : '',
    paper: cleanArtColor(raw?.paper, '#ffffff'),
    visible: artLayers.map((_, index) => raw?.visible?.[index] !== false),
    strokes: arr(strokes)
      .slice(0, artStrokeLimit)
      .flatMap((stroke) => {
        const points = arr(stroke?.points)
          .slice(0, artPointLimit)
          .filter((point) => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite))
          .map(([x, y]) => [num(x, 0, artWidth), num(y, 0, artHeight)]);
        if (!points.length) return [];
        const kind = [...artShapes, ...artStamps, 'pencil'].includes(stroke.kind) ? stroke.kind : 'brush';
        return [
          {
            points,
            kind,
            layer: num(stroke.layer, 0, artLayers.length - 1),
            color: cleanArtColor(stroke.color, '#26304e'),
            width: Math.max(1, num(stroke.width, 10, 96)),
            opacity: Math.max(5, num(stroke.opacity, stroke.marker === true ? 42 : 100, 100)),
            erase: stroke.erase === true,
            marker: stroke.marker === true,
            mirror: stroke.mirror === true,
            filled: stroke.filled === true,
          },
        ];
      }),
  };
}

function cleanFreeArt(raw) {
  const { strokes: draft, ...board } = cleanArtBoard(raw, raw?.draft);
  const items = arr(raw?.gallery).slice(0, artGalleryLimit);
  const reserved = new Set(items.map((item) => item?.id).filter(artIdValid));
  const used = new Set();
  let legacy = 1;
  const gallery = items.flatMap((item) => {
    const art = cleanArtBoard(item, item?.strokes);
    if (!art.strokes.length) return [];
    let id = item.id;
    if (!artIdValid(id) || used.has(id)) {
      do id = 'art_legacy' + legacy++;
      while (reserved.has(id));
    }
    used.add(id);
    return [{ id, ...art }];
  });
  return {
    ...board,
    draft,
    gallery,
    active: gallery.some((entry) => entry.id === raw?.active) ? raw.active : '',
  };
}

const artStampPaths = {
  star: 'M0-12 3.4-4.6 11.5-3.7 5.5 2 7.1 10-0 6-7.1 10-5.5 2-11.5-3.7-3.4-4.6Z',
  heart: 'M0 11C-4 7-12 2-12-4-12-12-3-12 0-5 3-12 12-12 12-4 12 2 4 7 0 11Z',
  flower: 'M0-4C-11-15-17-1-5 1-15 10-1 17 1 5 8 16 19 4 5 1 16-6 4-16 0-4Z',
  spark: 'M0-13Q2-2 12 0 2 2 0 13-2 2-12 0-2-2 0-13Z',
  moon: 'M6-11A12 12 0 1 0 9 10 13 13 0 0 1 6-11Z',
  leaf: 'M-10 10Q-16-10 11-12 14 8-10 10ZM-8 9 6-6-3 4Z',
};
let artStampCache;
const artImageCache = new WeakMap();
const artLayerBuffers = new WeakMap();

function renderArtStroke(ctx, stroke) {
  const { points, kind, width, filled } = stroke;
  const [x, y] = points[0];
  const [endX, endY] = points.at(-1);
  ctx.globalCompositeOperation = stroke.erase ? 'destination-out' : 'source-over';
  ctx.globalAlpha = (stroke.opacity / 100) * (kind === 'pencil' ? 0.64 : 1);
  ctx.lineWidth = kind === 'pencil' ? Math.max(1, width * 0.38) : width;
  ctx.fillStyle = ctx.strokeStyle = stroke.color;
  function paint() {
    if (artStamps.includes(kind)) {
      artStampCache ||= Object.fromEntries(
        Object.entries(artStampPaths).map(([key, path]) => [key, new Path2D(path)]),
      );
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(width / 12, width / 12);
      ctx.fill(artStampCache[kind], 'evenodd');
      ctx.restore();
      return;
    }
    ctx.beginPath();
    if (kind === 'rectangle' && (endX !== x || endY !== y)) {
      ctx.rect(x, y, endX - x, endY - y);
    } else if (kind === 'ellipse' && (endX !== x || endY !== y)) {
      ctx.ellipse(
        (x + endX) / 2,
        (y + endY) / 2,
        Math.max(0.5, Math.abs(endX - x) / 2),
        Math.max(0.5, Math.abs(endY - y) / 2),
        0,
        0,
        Math.PI * 2,
      );
    } else {
      ctx.moveTo(x, y);
      if (points.length === 1) ctx.lineTo(x + 0.1, y);
      else {
        for (let i = 1; i < points.length - 1; i++) {
          const point = points[i];
          const next = points[i + 1];
          ctx.quadraticCurveTo(point[0], point[1], (point[0] + next[0]) / 2, (point[1] + next[1]) / 2);
        }
        ctx.lineTo(endX, endY);
      }
    }
    if (filled && (kind === 'rectangle' || kind === 'ellipse') && endX !== x && endY !== y) ctx.fill();
    else ctx.stroke();
  }
  paint();
  if (stroke.mirror) {
    ctx.save();
    ctx.translate(artWidth, 0);
    ctx.scale(-1, 1);
    paint();
    ctx.restore();
  }
}

function paintFreeArt(canvas, board, workingStroke) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = board.paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let buffer = artLayerBuffers.get(canvas);
  if (!buffer || buffer.width !== canvas.width || buffer.height !== canvas.height) {
    buffer = document.createElement('canvas');
    buffer.width = canvas.width;
    buffer.height = canvas.height;
    artLayerBuffers.set(canvas, buffer);
  }
  const layerCtx = buffer.getContext('2d');
  layerCtx.lineCap = layerCtx.lineJoin = 'round';
  const strokes = workingStroke ? [...board.strokes, workingStroke] : board.strokes;
  for (const [index, visible] of board.visible.entries()) {
    if (!visible || !strokes.some((stroke) => stroke.layer === index)) continue;
    layerCtx.setTransform(1, 0, 0, 1, 0, 0);
    layerCtx.clearRect(0, 0, buffer.width, buffer.height);
    layerCtx.scale(canvas.width / artWidth, canvas.height / artHeight);
    for (const stroke of strokes) {
      if (stroke.layer === index) renderArtStroke(layerCtx, stroke);
    }
    ctx.drawImage(buffer, 0, 0);
  }
}

function galleryArt(id) {
  return state.freeArt?.gallery.find((item) => item.id === id);
}

function galleryArtImage(item) {
  if (!artImageCache.has(item)) {
    const canvas = document.createElement('canvas');
    canvas.width = 270;
    canvas.height = 180;
    paintFreeArt(canvas, item);
    artImageCache.set(item, canvas.toDataURL('image/png'));
  }
  return artImageCache.get(item);
}

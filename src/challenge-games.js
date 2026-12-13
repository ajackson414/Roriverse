const forestSignals = [
  ['00100', '01110', '11111', '00100', '00100'],
  ['10001', '01010', '00100', '01010', '10001'],
  ['01110', '11011', '11011', '11111', '01010'],
];

const archiveCases = [
  {
    title: 'The Observatory Log',
    objects: ['Map', 'Lens', 'Seal', 'Key'],
    clues: [
      'The map was checked first.',
      'The key was checked immediately after the lens.',
      'The seal was checked after the key.',
    ],
    answer: [0, 1, 3, 2],
  },
  {
    title: 'The Missing Lantern',
    objects: ['Ivy', 'Dad', 'Aisy', 'Ryah'],
    clues: ['Ryah arrived before Ivy.', 'Aisy arrived immediately after Ivy.', 'Dad arrived before Ryah.'],
    answer: [1, 3, 0, 2],
  },
  {
    title: 'The Four Vaults',
    objects: ['Glass', 'Copper', 'Wood', 'Stone'],
    clues: [
      'The copper vault lies somewhere to the right of the glass vault.',
      'The stone vault is two positions to the right of glass.',
      'The wood vault is at the far right.',
    ],
    answer: [0, 1, 3, 2],
  },
];

function runs(bits) {
  const groups = bits.join('').match(/1+/g);
  return groups?.map((group) => group.length).join(' ') || '0';
}

function signalClues(cells) {
  const rows = Array.from({ length: 5 }, (_, i) => runs(cells.slice(i * 5, i * 5 + 5)));
  const columns = Array.from({ length: 5 }, (_, i) =>
    runs(Array.from({ length: 5 }, (_, j) => cells[j * 5 + i])),
  );
  return { rows, columns };
}

function recordCircuitPuzzle(kind, index) {
  const key = 'circuit_' + kind + '_puzzle';
  state.counts[key] = count(key) | (1 << index);
  circuitRecord(kind, [0, 1, 2].filter((n) => count(key) & (1 << n)).length);
}

function startCircuitPuzzle(kind, index) {
  clearGame();
  game = {
    type: 'circuitPuzzle',
    kind,
    index,
    cells: Array(25).fill(0),
    pick: [],
    cross: false,
    solved: false,
    undo: [],
    message: '',
  };
  rerender();
}

function circuitPuzzleView() {
  const g = game;
  const signal = g.kind === 'forest';
  const title = signal ? 'Forest Signal Grid' : 'Cold Case Files';
  const problems = signal ? forestSignals : archiveCases;
  const complete = count('circuit_' + g.kind + '_puzzle');
  return `<section class="circuit-puzzle">
    <header class="circuit-title">${go('‹ Back', page)}<div><h1>${title}</h1><p>${signal ? 'Identify the filled cells from the clues.' : 'Use the witness notes to put the evidence in order.'}</p></div></header>
    <div class="circuit-puzzle-levels" role="group" aria-label="Select puzzle">${problems
      .map(
        (_, i) =>
          `<button class="btn secondary" aria-pressed="${g.index === i}" data-act="c8level:${i}">${signal ? 'Signal' : 'Case'} ${i + 1}${complete & (1 << i) ? ' ✓' : ''}</button>`,
      )
      .join('')}</div>
    ${signal ? signalPuzzle(g) : archivePuzzle(g)}
  </section>`;
}

function signalPuzzle(g) {
  const clues = signalClues(forestSignals[g.index].join('').split('').map(Number));
  return `<div class="circuit-puzzle-body">
    <div class="circuit-signal" role="group" aria-label="Five by five signal grid">
      <span aria-hidden="true"></span>
      ${clues.columns.map((clue, i) => `<b aria-label="Column ${i + 1}: ${clue}">${clue}</b>`).join('')}
      ${clues.rows
        .map(
          (clue, row) =>
            `<b aria-label="Row ${row + 1}: ${clue}">${clue}</b>${g.cells
              .slice(row * 5, row * 5 + 5)
              .map((cell, col) => {
                const label = ['empty', 'filled', 'crossed out'][cell];
                return `<button class="circuit-cell cell-${cell}" data-act="c8cell:${row * 5 + col}" aria-label="Row ${row + 1}, column ${col + 1}, ${label}" ${g.solved ? 'disabled' : ''}>${cell === 2 ? '×' : ''}</button>`;
              })
              .join('')}`,
        )
        .join('')}
    </div>
    <div class="circuit-puzzle-panel"><h2>Read the clues</h2><p>Each number is a group of filled cells. Leave at least one empty cell between groups. Use × to mark cells you’ve ruled out.</p>
    <p role="status">${g.message || 'Fill every row and column to match the clues.'}</p>
    ${g.solved ? '' : `<div class="row"><button class="btn secondary" type="button" data-act="c8tool" aria-pressed="${g.cross}">${g.cross ? 'Marking ×' : 'Filling cells'}</button>${btn('Undo', 'c8undo', 'secondary', g.undo.length ? '' : 'disabled')}${btn('Check grid', 'c8check')}</div>`}
    </div></div>`;
}

function archivePuzzle(g) {
  const archive = archiveCases[g.index];
  return `<div class="circuit-puzzle-body circuit-archive"><div class="circuit-puzzle-panel"><h2>${archive.title}</h2><ul>${archive.clues.map((clue) => `<li>${clue}</li>`).join('')}</ul></div>
    <div class="circuit-puzzle-panel"><h2>Reconstruct the order</h2>
      <div class="circuit-pick">${Array.from({ length: 4 }, (_, i) => `<span aria-label="Slot ${i + 1}">${archive.objects[g.pick[i]] || '—'}</span>`).join('')}</div>
      <div class="row">${archive.objects.map((object, i) => btn(object, 'c8pick:' + i, 'secondary', g.solved || g.pick.includes(i) ? 'disabled' : '')).join('')}</div>
      <p role="status">${g.message || 'Choose each item once, from first to last.'}</p>
      ${g.solved ? '' : `<div class="row">${btn('Undo', 'c8undo', 'secondary', g.pick.length ? '' : 'disabled')}${btn('Check order', 'c8check', '', g.pick.length === 4 ? '' : 'disabled')}</div>`}
    </div></div>`;
}

function shortestCacheRoute(board, treasures, size, start, exit) {
  const goal = (1 << treasures.length) - 1;
  const queue = [{ square: start, mask: 0, distance: 0 }];
  const seen = new Set([start + ':0']);
  for (let i = 0; i < queue.length; i++) {
    const { square, mask, distance } = queue[i];
    if (square === exit && mask === goal) return distance;
    for (const to of [square - size, square + size, square - 1, square + 1]) {
      if (!board[to] || !near(square, to, size)) continue;
      const treasure = treasures.indexOf(to);
      const next = treasure < 0 ? mask : mask | (1 << treasure);
      const key = to + ':' + next;
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({ square: to, mask: next, distance: distance + 1 });
    }
  }
  return 0;
}

function runCircuitGame(command, id) {
  if (command === 'c8dash' && page === 'arcade') {
    openArc('dash');
    dashStart(750);
    return;
  }
  if (command === 'c8gems' && page === 'arcade') {
    openArc('gem');
    gemStart(true);
    return;
  }
  if (command === 'c8rhythm' && page === 'arcade') {
    openArc('rhythm');
    rhythmStart('syncopation');
    return;
  }
  if (command === 'c8memory' && page === 'arcade') {
    openArc('memory');
    memoryStart('4x5');
    return;
  }
  if (command === 'c8case' && page === 'island') {
    startCircuitPuzzle('island', 0);
    return;
  }
  if (command === 'c8signal' && page === 'mystery') {
    startCircuitPuzzle('forest', 0);
    return;
  }
  if (command === 'c8loft' && page === 'house' && studio3().room === 'musicroom') {
    const room = room4();
    const cast = Object.keys(room.people);
    circuitSubmit('loft', [
      room.items.some((item) => item.id === 'keyboard' && item.x < 45),
      room.items.some((item) => item.id === 'speaker' && item.x > 65),
      room.items.some((item) => item.id === 'microphone' && item.x >= 40 && item.x <= 60),
      cast.length >= 2 && cast.some((id) => Object.hasOwn(studio3().dolls, id)),
    ]);
    return;
  }
  const g = game;
  if (g?.type !== 'circuitPuzzle' || page !== (g.kind === 'forest' ? 'mystery' : 'island')) return;
  const index = Number(id);
  if (command === 'c8level' && Number.isInteger(index) && index >= 0 && index < 3) {
    startCircuitPuzzle(g.kind, index);
    return;
  }
  if (g.solved) return;
  if (command === 'c8cell' && g.kind === 'forest' && Number.isInteger(index) && index >= 0 && index < 25) {
    if (g.undo.length === 50) g.undo.shift();
    g.undo.push([index, g.cells[index]]);
    const mark = g.cross ? 2 : 1;
    g.cells[index] = g.cells[index] === mark ? 0 : mark;
  } else if (command === 'c8tool' && g.kind === 'forest') g.cross = !g.cross;
  else if (
    command === 'c8pick' &&
    g.kind === 'island' &&
    Number.isInteger(index) &&
    index >= 0 &&
    index < 4 &&
    !g.pick.includes(index)
  )
    g.pick.push(index);
  else if (command === 'c8undo') {
    if (g.kind === 'island') g.pick.pop();
    else if (g.undo.length) {
      const [cell, previous] = g.undo.pop();
      g.cells[cell] = previous;
    }
  } else if (command === 'c8check') {
    const correct =
      g.kind === 'forest'
        ? JSON.stringify(signalClues(g.cells.map((cell) => Number(cell === 1)))) ===
          JSON.stringify(signalClues(forestSignals[g.index].join('').split('').map(Number)))
        : g.pick.length === 4 && archiveCases[g.index].answer.every((entry, i) => g.pick[i] === entry);
    if (correct) {
      g.solved = true;
      recordCircuitPuzzle(g.kind, g.index);
      g.message = g.kind === 'forest' ? 'Signal decoded.' : 'Case closed.';
      sound(790);
    } else {
      g.message =
        g.kind === 'forest'
          ? 'Some lines still disagree with the clues.'
          : 'At least one clue disagrees with that order.';
      sound(420);
    }
  } else return;
  rerender();
  document
    .querySelector(`[data-act="${command}${id === undefined ? '' : ':' + id}"]:enabled`)
    ?.focus({ preventScroll: true });
}

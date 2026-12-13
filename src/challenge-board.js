// Each entry has a repeatable objective evaluated by its own activity.
const circuitChallenges = {
  dash: {
    track: 'Timing',
    page: 'arcade',
    name: 'Sky Dash Sprint',
    goal: 10,
    unit: 'stars',
    brief: 'Finish Storm run with 10 stars. Lightning costs two stars unless your shield is charged.',
    launch: 'c8dash',
  },
  gem: {
    track: 'Timing',
    page: 'arcade',
    name: 'Gem Move Limit',
    goal: 36,
    unit: 'gems',
    brief: 'Clear 36 gems in 10 swaps. Bad swaps use a move. Set up cascades to clear more gems.',
    launch: 'c8gems',
  },
  rhythm: {
    track: 'Timing',
    page: 'arcade',
    name: 'Syncopation Streak',
    goal: 12,
    unit: 'notes in a row',
    brief: 'Hit 12 consecutive notes on the Syncopation track. Watch for quick offbeats.',
    launch: 'c8rhythm',
  },
  claw: {
    track: 'Timing',
    page: 'arcade',
    name: 'Claw High Score',
    goal: 600,
    unit: 'points',
    brief: 'Score 600 in five drops. Aim for high-value prizes and time your grip.',
    launch: 'a9launch:claw',
  },
  bubble: {
    track: 'Timing',
    page: 'arcade',
    name: 'Bubble Combo',
    goal: 12,
    unit: 'consecutive pops',
    brief: 'Pop 12 targets in order without hitting a trap or the wrong symbol.',
    launch: 'v3start:bubble',
  },
  memory: {
    track: 'Deduction',
    page: 'arcade',
    name: 'Memory Under Par',
    goal: 6,
    unit: 'moves below 20',
    brief: 'Clear all 10 pairs in 14 moves or fewer without peeking.',
    launch: 'c8memory',
  },
  gym: {
    track: 'Timing',
    page: 'gym',
    name: 'All-Around Meet',
    goal: 2,
    unit: 'silver finishes',
    brief:
      'Score at least 195 on two different apparatus. Repeating one apparatus improves your best without clearing another.',
  },
  relay: {
    track: 'Timing',
    page: 'pets',
    name: 'Fetch Relay',
    goal: 3,
    unit: 'correct throws',
    brief: 'Read a three-throw play and remember which toy goes to each target.',
    launch: 'r6relay',
  },
  loft: {
    track: 'Design',
    page: 'house',
    name: 'Soundstage Brief',
    goal: 4,
    unit: 'requirements',
    brief:
      'Build a music room with a keyboard left of center, a speaker on the right, a center-stage microphone, and two people including a custom character.',
    launch: 'v4room:musicroom',
  },
  bakery: {
    track: 'Design',
    page: 'bakery',
    name: 'Two-Tone Patisserie',
    goal: 3,
    unit: 'requirements',
    brief: 'Serve a baked recipe with icing, two distinct stamps, and three distinct decoration colors.',
  },
  fashion: {
    track: 'Design',
    page: 'fashion',
    name: 'Runway Brief',
    goal: 3,
    unit: 'requirements',
    brief:
      'Create custom separates, add an outer layer, then style items in two accessory slots. Runway show submits the look.',
  },
  pixel: {
    track: 'Design',
    page: 'club',
    name: 'Mirror Pixel Art',
    goal: 3,
    unit: 'requirements',
    brief: 'Save a design with 16 painted squares, at least three colors, and exact left-to-right symmetry.',
    launch: 'v2club:art',
  },
  island: {
    track: 'Deduction',
    page: 'island',
    name: 'Cold Case Files',
    goal: 3,
    unit: 'correct deductions',
    brief: 'Solve three archive evidence boards. Each answer has one valid layout, so use the clues.',
    launch: 'c8case',
  },
  forest: {
    track: 'Deduction',
    page: 'mystery',
    name: 'Forest Signal Grid',
    goal: 3,
    unit: 'solved signals',
    brief: 'Decode all three hidden pictures from the row and column clues.',
    launch: 'c8signal',
  },
  route: {
    track: 'Deduction',
    page: 'mystery',
    name: 'Forest Route Planner',
    goal: 100,
    unit: '% route efficiency',
    brief:
      'Collect every cache and reach the exit using the shortest route. Read the whole maze before moving.',
    launch: 'v2forest:start',
  },
};
const circuitTracks = ['Timing', 'Design', 'Deduction'];
const circuitKeys = Object.keys(circuitChallenges);
let circuitFocus = '';
navigationHooks.push((destination) => {
  if (circuitFocus && circuitChallenges[circuitFocus].page !== destination) circuitFocus = '';
});
const circuitToday = () => Number(day().replaceAll('-', ''));

function circuitBest(id) {
  return count('circuit_best_' + id);
}

function circuitCleared(id) {
  return circuitBest(id) >= circuitChallenges[id].goal;
}

function circuitTotal() {
  return circuitKeys.filter(circuitCleared).length;
}

function circuitDaily() {
  return circuitKeys[circuitToday() % circuitKeys.length];
}

function circuitRecord(id, value) {
  if (!Object.hasOwn(circuitChallenges, id) || !Number.isFinite(value)) return;
  const firstClear = !circuitCleared(id);
  const key = 'circuit_best_' + id;
  state.counts[key] = Math.max(circuitBest(id), Math.floor(value));
  if (value >= circuitChallenges[id].goal) {
    state.counts['circuit_day_' + id] = circuitToday();
    if (firstClear) toast('Circuit cleared · ' + circuitChallenges[id].name);
  }
  save();
}

function circuitSubmit(id, conditions) {
  circuitRecord(id, conditions.filter(Boolean).length);
  const missing = conditions.filter((pass) => !pass).length;
  if (missing && (circuitFocus === id || id === 'loft'))
    toast(circuitChallenges[id].name + ' · ' + missing + ' still to meet');
}

function circuitCard(id) {
  const challenge = circuitChallenges[id];
  const best = circuitBest(id);
  return `<article class="circuit-card">
    <div class="circuit-card-top"><h3>${challenge.name}</h3><span>${circuitCleared(id) ? 'Cleared' : best ? 'In progress' : 'Open'}</span></div>
    <p>${challenge.brief}</p>
    <div class="circuit-card-bottom"><small>Best <b>${best}</b> · Target ${challenge.goal} ${challenge.unit}</small>${btn('Play', 'c8go:' + id, 'secondary')}</div>
  </article>`;
}

function circuitRank() {
  const total = circuitTotal();
  return total === circuitKeys.length
    ? 'Circuit champion'
    : total >= 7
      ? 'All-rounder'
      : total >= 3
        ? 'Contender'
        : 'Rookie';
}

function circuitView() {
  const daily = circuitDaily();
  const ready = count('circuit_day_' + daily) === circuitToday();
  const claimed = count('circuit_daily_claim') === circuitToday();
  return `<section class="circuit-board">
    <header class="circuit-title">${go('‹ World', 'world')}<div><h1>Challenge Circuit</h1><p>Beat your best in timing, design, and deduction.</p></div></header>
    <section class="circuit-progress" aria-label="Circuit progress"><div><strong>${circuitRank()}</strong><span>${circuitTotal()} of ${circuitKeys.length} challenges cleared</span></div>
      <progress max="${circuitKeys.length}" value="${circuitTotal()}"></progress></section>
    <section class="circuit-daily"><div><h2>Daily contract</h2><p>${circuitChallenges[daily].name} · ${claimed ? 'Reward claimed' : 'Clear today for 45 XP'}</p></div>
    ${ready && !claimed ? btn('Claim 45 XP', 'c8claim', 'gold') : btn(claimed ? 'Replay' : 'Start contract', 'c8go:' + daily, 'secondary')}</section>
    ${circuitTracks
      .map(
        (track) =>
          `<section class="circuit-section"><h2>${track}</h2><div class="circuit-grid">${circuitKeys
            .filter((id) => circuitChallenges[id].track === track)
            .map(circuitCard)
            .join('')}</div></section>`,
      )
      .join('')}
  </section>`;
}

function circuitBrief(destination) {
  if (!circuitFocus || circuitChallenges[circuitFocus].page !== destination) return '';
  const challenge = circuitChallenges[circuitFocus];
  return `<aside class="circuit-active"><details><summary>Active challenge · ${challenge.name}</summary><p>${challenge.brief}</p></details>
    ${btn('Clear brief', 'c8freeplay', 'secondary')}</aside>`;
}

function circuitDestination(destination) {
  const ids = circuitKeys.filter((id) => circuitChallenges[id].page === destination);
  if (!ids.length) return '';
  return `<section class="circuit-nearby"><strong>Challenge Circuit</strong><div>${ids.map((id) => btn(circuitChallenges[id].name, 'c8go:' + id, 'secondary')).join('')}${go('All challenges', 'circuit')}</div></section>`;
}

registerActivityActions('c8', (action, element) => {
  const [command, id] = action.split(':');
  if (command === 'c8go' && Object.hasOwn(circuitChallenges, id)) {
    const challenge = circuitChallenges[id];
    circuitFocus = id;
    navigate(challenge.page);
    if (challenge.launch) dispatchAction(challenge.launch, element);
    return;
  }
  if (command === 'c8freeplay') {
    circuitFocus = '';
    $('.circuit-active')?.remove();
    return;
  }
  if (
    command === 'c8claim' &&
    page === 'circuit' &&
    count('circuit_day_' + circuitDaily()) === circuitToday() &&
    count('circuit_daily_claim') !== circuitToday()
  ) {
    state.counts.circuit_daily_claim = circuitToday();
    reward(0, 45, 'circuitContracts');
    toast('Daily contract cleared · +45 XP');
    rerender();
    return;
  }
  runCircuitGame(command, id, element);
});

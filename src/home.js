const destinations = {
  arcade: ['🎮', 'Starlight Arcade', 'Claw prizes, arcade games, pool and darts', 'purple'],
  gym: ['🤸', 'Gymnastics Studio', 'Compete on five apparatus and set a personal best', 'blue'],
  pets: ['🐾', 'Pet Resort', 'Train Lily and Thor or run a memory relay', 'green'],
  house: ['🏡', 'Dream House', 'Build sets, design a cast and stage a scene', 'peach'],
  bakery: ['🧁', 'Rori’s Bakery', 'Bake recipes and take on pastry briefs', 'pink'],
  fashion: ['👗', 'Fashion Studio', 'Style Rori or Aisy for a runway brief', 'purple'],
  club: ['🎨', 'Friends Club', 'Design pixel art or map a treasure route', 'pink'],
  island: ['🏝️', 'Expedition Island', 'Investigate seven destinations and crack cold cases', 'green'],
  mystery: ['🔮', 'Enchanted Forest', 'Plan the shortest route or crack signal grids', 'blue'],
  quests: ['⭐', 'Secret Missions', 'Daily contracts, hidden stars and family missions', 'gold'],
};

const destinationGroups = [
  ['Play', ['arcade', 'gym', 'pets']],
  ['Create', ['house', 'bakery', 'fashion', 'club']],
  ['Explore', ['island', 'mystery', 'quests']],
];

function world() {
  return `<section class="world-welcome">
    <div class="world-intro">
      <h1>Hi, Rori!</h1>
      <p>Pick a challenge or jump into your favorite place.</p>
      <div class="world-circuit-actions">
        ${go('Challenge Circuit', 'circuit', 'gold')}
        ${go('Starlight Arcade', 'arcade', 'secondary')}
      </div>
      <div class="world-circuit-progress"><span>${circuitRank()}</span><progress max="${circuitKeys.length}" value="${circuitTotal()}" aria-label="Challenge Circuit progress"></progress><b>${circuitTotal()} / ${circuitKeys.length}</b></div>
    </div>
    <div class="world-photo">
      <img src="${ART.family}" alt="Rori’s family with Aisy, Lily and Thor">
      <button class="world-aisy" data-act="person:Aisy" aria-label="Meet Aisy">
        <img src="./assets/art/aisy-family.webp" alt="">
        <span aria-hidden="true">Aisy ♡</span>
      </button>
    </div>
  </section>
  <section class="world-daily">
    <div><h2>Daily contract</h2><p>${circuitChallenges[circuitDaily()].name}</p></div>
    ${go('View contract', 'circuit', 'secondary')}
  </section>
  <div class="world-links" aria-label="Your RoriVerse">
    ${quick('💛', 'Crew', 'go:people')}
    ${quick('⭐', state.stars.length + '/3 daily stars', 'go:quests')}
    ${quick('🎒', 'Collection', 'go:inventory')}
    ${quick('🏆', 'Records', 'go:awards')}
    ${quick('💌', 'Messages', 'go:messages')}
    ${quick('🎁', 'Surprises', 'go:surprises')}
  </div>
  ${destinationGroups
    .map(
      ([label, ids]) => `<section class="world-group">
    <h2>${label}</h2>
    <div class="world-destinations">${ids
      .map((id) => {
        const [icon, title, description, tone] = destinations[id];
        return `<button class="world-card" data-tone="${tone}" data-act="go:${id}">
        <span class="world-icon" aria-hidden="true">${icon}</span>
        <span><strong>${title}</strong><small>${description}</small></span>
      </button>`;
      })
      .join('')}</div>
  </section>`,
    )
    .join('')}
  <details class="v2-art"><summary>Original RoriVerse artwork</summary>${img('screen')}</details>
  <p class="footer-note">Made with love by Mom</p>`;
}

function settings() {
  return (
    head('⚙️ Settings', 'Manage sound, saved progress and parent controls.') +
    panel(`<h2>Sound</h2>${btn(count('muteV2') ? 'Turn sound on' : 'Mute sound', 'v2sound', 'secondary')}`) +
    panel(`<h2>Saved progress</h2><p>Progress saves in this browser. Export a backup to keep a copy or move to another device.</p>
      <div class="row">${btn('Export backup', 'export')}${btn('Import backup', 'import', 'secondary')}</div>
      <input id="importfile" type="file" accept=".json,application/json" hidden>`) +
    panel(
      `<h2>Parent portal</h2><p>Manage missions, messages and surprises.</p>${btn('Open parent portal', 'parentopen', 'secondary')}`,
    ) +
    panel(
      '<h2>About RoriVerse</h2><p>All activities are free. The game has no ads, tracking, public chat or real-money purchases.</p>',
    )
  );
}

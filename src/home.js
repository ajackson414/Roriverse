const destinations = {
  arcade: ['🎮', 'Starlight Arcade', 'Claw prizes, arcade games, pool and darts', 'purple'],
  gym: ['🤸', 'Gymnastics Studio', 'Practice and perform a routine', 'blue'],
  pets: ['🐾', 'Pet Resort', 'Care for Lily and Thor and play fetch', 'green'],
  house: ['🏡', 'Dream House', 'Decorate your rooms and invite friends', 'peach'],
  bakery: ['🧁', 'Rori’s Bakery', 'Mix, bake and decorate', 'pink'],
  fashion: ['👗', 'Fashion Studio', 'Style Rori or Aisy and walk the runway', 'purple'],
  club: ['🎨', 'Friends Club', 'Make art and find treasure with friends', 'pink'],
  island: ['🏝️', 'Expedition Island', 'Investigate seven destinations', 'green'],
  mystery: ['🔮', 'Enchanted Forest', 'Find your way through a secret maze', 'blue'],
  quests: ['⭐', 'Secret Missions', 'Find daily stars and missions from Mom', 'gold'],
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
      <p>What shall we play today?</p>
      ${go('🎮 Starlight Arcade', 'arcade', 'gold')}
    </div>
    <div class="world-photo">
      <img src="${ART.family}" alt="Rori’s family with Aisy, Lily and Thor">
      <button class="world-aisy" data-act="person:Aisy" aria-label="Meet Aisy">
        <img src="./assets/art/aisy-family.webp" alt="">
        <span aria-hidden="true">Aisy ♡</span>
      </button>
    </div>
  </section>
  <div class="world-links" aria-label="Your RoriVerse">
    ${quick('💛', 'My people', 'go:people')}
    ${quick('⭐', state.stars.length + '/3 daily stars', 'go:quests')}
    ${quick('🎒', 'My things', 'go:inventory')}
    ${quick('🏆', 'Awards', 'go:awards')}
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

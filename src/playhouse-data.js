// Loaded before save normalization so new rooms and custom dolls survive older backups.
const playhouseRooms = {
  bedroom: [
    '🛏️',
    'Bedroom',
    ['bed', 'nightstand', 'wardrobe', 'vanity', 'moonLamp', 'pillows', 'rug', 'teddy', 'books', 'lamp'],
  ],
  living: [
    '🛋️',
    'Living room',
    ['sofa', 'coffeeTable', 'armchair', 'fireplace', 'recordPlayer', 'tv', 'aquarium', 'rug', 'plant', 'art'],
  ],
  kitchen: [
    '🍳',
    'Kitchen',
    [
      'fridge3',
      'stove3',
      'counter3',
      'table3',
      'chair3',
      'mixer',
      'teaSet',
      'fruitBowl',
      'breadBox',
      'cake3',
      'juice3',
    ],
  ],
  garden: [
    '🌳',
    'Garden',
    [
      'swing3',
      'slide3',
      'dogbed3',
      'ball3',
      'picnicBench',
      'birdhouse',
      'planter',
      'wateringCan',
      'sandbox',
      'flowers',
    ],
  ],
  bathroom: [
    '🛁',
    'Bathroom',
    ['tub', 'sinkVanity', 'shower', 'bathMat', 'towels', 'rubberDuck', 'laundryBasket', 'mirror'],
  ],
  artroom: [
    '🎨',
    'Art studio',
    ['easel', 'paintCart', 'craftTable', 'clayWheel', 'paperRack', 'art', 'shelf3', 'beanbag3'],
  ],
  playroom: [
    '🧸',
    'Playroom',
    [
      'playhouseTent',
      'trainSet',
      'rockingHorse',
      'buildingBlocks',
      'toyChest',
      'beanbag3',
      'teddy',
      'balloons',
    ],
  ],
  musicroom: [
    '🎵',
    'Music room',
    ['drumKit', 'guitarStand', 'keyboard', 'microphone', 'speaker', 'stageMat', 'recordPlayer', 'piano'],
  ],
};

const playhousePieces = {
  nightstand: ['🗄️', 'Nightstand', 18, '#e3b69c', 'cabinet'],
  wardrobe: ['🚪', 'Wardrobe', 27, '#caabdf', 'cabinet'],
  moonLamp: ['🌙', 'Moon lamp', 13, '#ffdd92', 'prop'],
  pillows: ['🛏️', 'Throw pillows', 17, '#f5b4cc', 'soft'],
  coffeeTable: ['☕', 'Coffee table', 25, '#d4b398', 'table'],
  armchair: ['🪑', 'Reading chair', 22, '#91c7ce', 'seat'],
  fireplace: ['🔥', 'Fireplace', 29, '#edaa9d', 'cabinet'],
  recordPlayer: ['💿', 'Record player', 18, '#b7a2e5', 'prop'],
  mixer: ['🥣', 'Stand mixer', 15, '#f7adba', 'prop'],
  teaSet: ['🫖', 'Tea set', 15, '#f4d5a8', 'prop'],
  fruitBowl: ['🍎', 'Fruit bowl', 14, '#bfe1a5', 'prop'],
  breadBox: ['🍞', 'Bread box', 16, '#e6c6a0', 'cabinet'],
  picnicBench: ['🧺', 'Picnic bench', 28, '#d0aa76', 'seat'],
  birdhouse: ['🐦', 'Birdhouse', 16, '#f5c38b', 'prop'],
  planter: ['🌷', 'Flower planter', 22, '#accfa5', 'soft'],
  wateringCan: ['💧', 'Watering can', 14, '#9bcde2', 'prop'],
  sandbox: ['🏖️', 'Sandbox', 28, '#f5d193', 'soft'],
  tub: ['🫧', 'Bubble bath', 33, '#b3e1eb', 'seat'],
  sinkVanity: ['🚰', 'Sink and cabinet', 24, '#add9d1', 'cabinet'],
  shower: ['🚿', 'Shower', 25, '#b6dcf0', 'cabinet'],
  bathMat: ['🫧', 'Bath mat', 25, '#a7dbd7', 'soft'],
  towels: ['🧺', 'Folded towels', 16, '#f0c7d9', 'soft'],
  rubberDuck: ['🐤', 'Rubber duck', 11, '#ffe69f', 'prop'],
  laundryBasket: ['🧺', 'Laundry basket', 17, '#d7b998', 'prop'],
  mirror: ['🪞', 'Wall mirror', 17, '#d1c3ef', 'prop'],
  easel: ['🖼️', 'Painting easel', 22, '#ecc3a4', 'prop'],
  paintCart: ['🎨', 'Paint cart', 21, '#f3bad1', 'table'],
  craftTable: ['✂️', 'Craft table', 29, '#b7d4eb', 'table'],
  clayWheel: ['🏺', 'Pottery wheel', 21, '#e5b299', 'table'],
  paperRack: ['📄', 'Paper rack', 20, '#b8a7e3', 'cabinet'],
  playhouseTent: ['⛺', 'Star tent', 31, '#b6a9ed', 'soft'],
  trainSet: ['🚂', 'Toy train track', 29, '#9dcfc2', 'soft'],
  rockingHorse: ['🐴', 'Rocking horse', 21, '#e1b28a', 'seat'],
  buildingBlocks: ['🧱', 'Building blocks', 16, '#edacba', 'prop'],
  toyChest: ['🧸', 'Toy chest', 22, '#a9cceb', 'cabinet'],
  drumKit: ['🥁', 'Drum kit', 28, '#ef9eab', 'table'],
  guitarStand: ['🎸', 'Guitar stand', 18, '#f6cb96', 'prop'],
  keyboard: ['🎹', 'Stage keyboard', 26, '#a7b5df', 'table'],
  microphone: ['🎤', 'Microphone stand', 15, '#b9aded', 'prop'],
  speaker: ['🔊', 'Speaker', 16, '#9ba9ce', 'cabinet'],
  stageMat: ['⭐', 'Star stage rug', 34, '#bcb1ed', 'soft'],
};

const dollFields = {
  skin: ['Skin tone', ['Porcelain', 'Peach', 'Warm tan', 'Golden brown', 'Deep brown', 'Rich ebony']],
  face: ['Face shape', ['Round', 'Oval', 'Heart', 'Soft square']],
  hair: ['Hairstyle', ['Wavy', 'Bob', 'Puffs', 'Braids', 'Short', 'Bun', 'Shaved']],
  hairColor: [
    'Hair color',
    ['Espresso', 'Chestnut', 'Golden', 'Copper', 'Black', 'Pink', 'Lavender', 'Silver'],
  ],
  eyes: ['Eye shape', ['Round', 'Almond', 'Wide']],
  eyeColor: ['Eye color', ['Brown', 'Hazel', 'Blue', 'Green', 'Gray', 'Violet']],
  expression: ['Expression', ['Smile', 'Grin', 'Calm', 'Surprised']],
  freckles: ['Freckles', ['None', 'Freckles']],
  accessory: ['Accessory', ['None', 'Glasses', 'Bow', 'Headband', 'Star earrings']],
  build: ['Build', ['Slim', 'Average', 'Broad']],
  height: ['Height', ['Short', 'Medium', 'Tall']],
  outfit: ['Outfit', ['Tee & trousers', 'Overalls', 'Dress', 'Hoodie', 'Tracksuit']],
  top: ['Top color', ['Lilac', 'Rose', 'Mint', 'Blue', 'Gold', 'Red', 'Teal', 'Navy']],
  bottom: ['Bottom color', ['Denim', 'Plum', 'Sage', 'Charcoal', 'Lavender', 'Cream']],
  shoes: ['Shoes', ['Trainers', 'Boots', 'Flats', 'Bare feet']],
  shoeColor: ['Shoe color', ['Cream', 'Ink', 'Rose', 'Blue', 'Gold', 'Mint']],
};

const dollDefaults = { build: 1, height: 1 };
const customDollLimit = 24;

function cleanPlayhouseDoll(raw) {
  const name =
    typeof raw?.name === 'string'
      ? raw.name
          .replace(/[\u0000-\u001f\u007f]/g, '')
          .trim()
          .slice(0, 24)
      : '';
  const doll = { name: name || 'New friend' };
  for (const [key, [, options]] of Object.entries(dollFields)) {
    const value = raw?.[key];
    doll[key] =
      Number.isInteger(value) && value >= 0 && value < options.length ? value : (dollDefaults[key] ?? 0);
  }
  return doll;
}

function cleanPlayhouseDolls(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw)
      .filter(
        ([id, doll]) =>
          /^doll_[a-z0-9_]{1,40}$/.test(id) && doll && typeof doll === 'object' && !Array.isArray(doll),
      )
      .slice(0, customDollLimit)
      .map(([id, doll]) => [id, cleanPlayhouseDoll(doll)]),
  );
}

const playhouseFloors = {
  auto: ['Original floor'],
  oak: [
    'Honey oak',
    144,
    44,
    '<rect width="144" height="44" fill="#c8925e"/><path d="M0 0H144M0 22H144M45 0v22m50 0v22M18 22v22m56-22v22m49-22v22" stroke="#8c582f" stroke-width="2"/><path d="M4 9q30-6 62 0t75 0M3 32q35 5 70 0t65 0" fill="none" stroke="#f0c28d" opacity=".7"/>',
  ],
  walnut: [
    'Dark walnut',
    140,
    40,
    '<rect width="140" height="40" fill="#724a3a"/><path d="M0 0H140M0 20H140M48 0v20m61-20v20M19 20v20m63-20v20" stroke="#482c25" stroke-width="2"/><path d="M4 9q25 5 55 0t77 0M2 30q30-8 70 0t63-2" fill="none" stroke="#b37b5f" opacity=".7"/>',
  ],
  tile: [
    'Checker tile',
    94,
    68,
    '<rect width="94" height="68" fill="#e2e6ef"/><path d="M0 0h47v34H0zM47 34h47v34H47z" fill="#68819a"/><path d="M0 0H94M0 34H94M0 0v68m47-68v68" stroke="#f7f6f4" stroke-width="2"/>',
  ],
  carpet: [
    'Sage carpet',
    19,
    13,
    '<rect width="19" height="13" fill="#829d86"/><path d="M1 3l4 2m4 3 6 2m0-8 4 2M0 11l4-1" stroke="#c2d4b8" opacity=".56"/><path d="m5 8 3-2m7 7 4-2" stroke="#4a6958" opacity=".55"/>',
  ],
  stone: [
    'Stone flags',
    124,
    52,
    '<rect width="124" height="52" fill="#b6b6ad"/><path d="M0 0H124M0 28H124M45 0v28m57-28v28M23 28v24m54-24v24" stroke="#747974" stroke-width="3"/><path d="m10 14 13 1 7-3m33 29 16 1 12-3" fill="none" stroke="#e2e0d8"/>',
  ],
  terrazzo: [
    'Terrazzo',
    86,
    55,
    '<rect width="86" height="55" fill="#e6dace"/><path d="m11 8 8-1 5 6-8 5zM72 27l9-6 3 11-9 2z" fill="#4e8282"/><path d="m43 4 13 4-4 7-7 1zM27 35l7 7-2 8-11-2z" fill="#bf7d6d"/><path d="m58 31 10 7-3 6-10-3zM3 33l8 4-4 7-5-3z" fill="#a592b6"/>',
  ],
};
const playhousePaints = {
  auto: ['Original paint', '#eed8ec'],
  linen: ['Warm linen', '#f4eadc'],
  sage: ['Sage', '#a9c4ae'],
  sea: ['Ocean blue', '#87aecd'],
  plum: ['Dusty plum', '#be9db7'],
  clay: ['Terracotta', '#d8a18d'],
  ink: ['Ink blue', '#526986'],
  lemon: ['Soft lemon', '#e8d988'],
  blush: ['Blush', '#e8bcc1'],
};
const playhouseWallpapers = {
  auto: ['Room original'],
  plain: ['No wallpaper'],
  stripe: [
    'Pinstripes',
    31,
    40,
    '<path d="M4 0v40m8-40v40" stroke="#fff" stroke-opacity=".48" stroke-width="3"/><path d="M16 0v40" stroke="#23364c" opacity=".15"/>',
  ],
  fern: [
    'Botanical',
    60,
    70,
    '<path d="M28 62q-7-20 5-49" fill="none" stroke="#3a6855" stroke-width="2"/><path d="M30 24q-18 1-18-14 15 0 18 14m-2 14q18-14 22-5-10 12-22 5m-1 13q-18-1-18-14 16 2 18 14" fill="#3a6855" opacity=".55"/>',
  ],
  deco: [
    'Art Deco',
    52,
    52,
    '<path d="M0 52Q26 1 52 52M0 26Q26-25 52 26M7 52Q26 14 45 52M7 26Q26-12 45 26" stroke="#a17643" stroke-width="2" stroke-opacity=".62" fill="none"/>',
  ],
  grid: [
    'Windowpane',
    54,
    54,
    '<path d="M0 0H54M0 0v54" stroke="#fff" stroke-width="8" opacity=".34"/><path d="M0 27H54M27 0v54" stroke="#283a53" opacity=".28"/>',
  ],
  stars: [
    'Night sky',
    58,
    56,
    '<path d="M17 4l2 10 10 2-10 2-2 10-2-10-10-2 10-2zm25 25 1 6 6 1-6 1-1 6-1-6-6-1 6-1z" fill="#fff6c2" opacity=".85"/><circle cx="44" cy="13" r="1.5" fill="#fff"/>',
  ],
};
const playhousePictures = {
  none: ['No picture'],
  coast: [
    'Coastline',
    '<rect width="100" height="70" fill="#a6d4e3"/><circle cx="73" cy="16" r="10" fill="#f5d58d"/><path d="M0 34Q19 29 39 35T100 35V70H0z" fill="#5ca7af"/><path d="M0 70q26-32 68-7l32 7z" fill="#e6c69b"/><path d="M35 43h20m18 8h18" stroke="#d9f5ee" stroke-width="2"/>',
  ],
  summit: [
    'Mountain print',
    '<rect width="100" height="70" fill="#cadcf0"/><path d="M0 70L28 27l17 20L68 12l32 58z" fill="#6d82a2"/><path d="M54 34l14-22 16 25-17-7z" fill="#f5f2eb"/><path d="M0 70q43-23 75-8l25 8z" fill="#445c74"/>',
  ],
  orbit: [
    'Planet poster',
    '<rect width="100" height="70" fill="#253056"/><path d="M21 12v8m-4-4h8m54 38v8m-4-4h8" stroke="#f2dcaf"/><circle cx="51" cy="35" r="22" fill="#b8a1dd"/><ellipse cx="51" cy="35" rx="36" ry="7" transform="rotate(-16 51 35)" fill="none" stroke="#f6d5a2" stroke-width="3"/>',
  ],
  leaves: [
    'Pressed leaves',
    '<rect width="100" height="70" fill="#ebdec5"/><path d="M49 64q-3-20 9-53" fill="none" stroke="#365c4e" stroke-width="3"/><path d="M55 28q-22-19-27-6 7 13 27 6m-5 15q25-14 27-2-7 13-27 2m-1 11q-22-13-28-5 9 12 28 5" fill="#608671"/>',
  ],
  shapes: [
    'Modern shapes',
    '<rect width="100" height="70" fill="#e9cfac"/><circle cx="32" cy="33" r="22" fill="#b87973"/><path d="M48 58V27q22-24 44 0v31z" fill="#465f77"/><path d="M42 58H15L28 37z" fill="#f3e4cc"/>',
  ],
  city: [
    'City at dusk',
    '<rect width="100" height="70" fill="#b09cb8"/><circle cx="70" cy="25" r="16" fill="#ecc5a1"/><path d="M0 70V43h18v-9h19v17h15V29h16v13h18v-9h14v37z" fill="#434965"/><path d="M26 40v3m29-8v4m27 10v4m9-13v4m-68 8v4" stroke="#edd2a9" stroke-width="3"/>',
  ],
};
const playhouseFinishOptions = {
  floor: ['Flooring', playhouseFloors, 'auto'],
  paint: ['Paint', playhousePaints, 'auto'],
  paper: ['Wallpaper', playhouseWallpapers, 'auto'],
  left: ['Left picture', playhousePictures, 'none'],
  right: ['Right picture', playhousePictures, 'none'],
};

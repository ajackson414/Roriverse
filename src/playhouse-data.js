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

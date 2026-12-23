import type {
  AnimalDef,
  AnimalEntity,
  ArtisanRecipe,
  CropDef,
  CropId,
  HotDemand,
  ItemDef,
  ItemId,
  NpcEntity,
  Quest,
  Season,
  SeasonalEventDef,
  SoilPlot,
  TileKind,
  Weather,
} from './types';

export const TILE_SIZE = 16;
export const MAP_COLS = 38;
export const MAP_ROWS = 22;
export const DAYS_PER_SEASON = 7;
export const MAX_ANIMALS = 10;
export const MAX_TROUGH_HAY = 10;
export const HAY_PRICE = 10;

export const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];

export const SEASON_LABELS: Record<Season, string> = {
  spring: 'Spring',
  summer: 'Summer',
  autumn: 'Autumn',
  winter: 'Winter',
};

export const CROPS: Record<CropId, CropDef> = {
  // Spring
  turnip: {
    id: 'turnip',
    name: 'Turnip',
    season: 'spring',
    seedPrice: 18,
    sellPrice: 40,
    growthDays: 2,
    regrows: false,
    description: 'Crisp spring staple. Ready in 2 days.',
    primaryColor: '#e9d8f4',
    accentColor: '#9c5ea8',
  },
  strawberry: {
    id: 'strawberry',
    name: 'Strawberry',
    season: 'spring',
    seedPrice: 35,
    sellPrice: 55,
    growthDays: 3,
    regrows: true,
    regrowDays: 2,
    description: 'Sweet berries that regrow every 2 days.',
    primaryColor: '#df3f4d',
    accentColor: '#ff8a92',
  },
  tulip: {
    id: 'tulip',
    name: 'Spring Tulip',
    season: 'spring',
    seedPrice: 25,
    sellPrice: 58,
    growthDays: 2,
    regrows: false,
    description: 'Fragrant petals loved at the market.',
    primaryColor: '#f376a6',
    accentColor: '#ffd4e6',
  },
  // Summer
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    season: 'summer',
    seedPrice: 38,
    sellPrice: 60,
    growthDays: 3,
    regrows: true,
    regrowDays: 2,
    description: 'Sun-ripened vine fruit. Regrows steadily.',
    primaryColor: '#dc3d2d',
    accentColor: '#ff886a',
  },
  corn: {
    id: 'corn',
    name: 'Sweet Corn',
    season: 'summer',
    seedPrice: 45,
    sellPrice: 105,
    growthDays: 4,
    regrows: false,
    description: 'Tall golden stalks bursting with kernels.',
    primaryColor: '#f4c542',
    accentColor: '#fff099',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower',
    season: 'summer',
    seedPrice: 35,
    sellPrice: 82,
    growthDays: 3,
    regrows: false,
    description: 'Bright blooms prized for bouquets.',
    primaryColor: '#f7c12c',
    accentColor: '#6d3e1c',
  },
  // Autumn
  wheat: {
    id: 'wheat',
    name: 'Golden Wheat',
    season: 'autumn',
    seedPrice: 20,
    sellPrice: 48,
    growthDays: 2,
    regrows: false,
    description: 'Fast grain for warm village loaves.',
    primaryColor: '#e6b84c',
    accentColor: '#fff1b5',
  },
  cranberry: {
    id: 'cranberry',
    name: 'Cranberry',
    season: 'autumn',
    seedPrice: 42,
    sellPrice: 66,
    growthDays: 3,
    regrows: true,
    regrowDays: 2,
    description: 'Tart ruby clusters. Regrows quickly.',
    primaryColor: '#b92446',
    accentColor: '#ef5d7d',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    season: 'autumn',
    seedPrice: 55,
    sellPrice: 135,
    growthDays: 4,
    regrows: false,
    description: 'Prize harvest squash for autumn pies.',
    primaryColor: '#e47a27',
    accentColor: '#ffbe61',
  },
  // Winter
  frost_herb: {
    id: 'frost_herb',
    name: 'Frost Herb',
    season: 'winter',
    seedPrice: 24,
    sellPrice: 56,
    growthDays: 2,
    regrows: false,
    description: 'Aromatic mint that thrives in snow.',
    primaryColor: '#76d1d8',
    accentColor: '#d9fbff',
  },
  winter_berry: {
    id: 'winter_berry',
    name: 'Winter Berry',
    season: 'winter',
    seedPrice: 44,
    sellPrice: 68,
    growthDays: 3,
    regrows: true,
    regrowDays: 2,
    description: 'Sweet jewel berry. Regrows in frost.',
    primaryColor: '#4c7be8',
    accentColor: '#b8d1ff',
  },
  snow_parsnip: {
    id: 'snow_parsnip',
    name: 'Snow Parsnip',
    season: 'winter',
    seedPrice: 50,
    sellPrice: 128,
    growthDays: 4,
    regrows: false,
    description: 'Honeyed root vegetable aged in winter soil.',
    primaryColor: '#f3ebd8',
    accentColor: '#d3b27e',
  },
};

export const CROP_IDS = Object.keys(CROPS) as CropId[];

export const CROPS_BY_SEASON: Record<Season, CropId[]> = {
  spring: ['turnip', 'strawberry', 'tulip'],
  summer: ['tomato', 'corn', 'sunflower'],
  autumn: ['wheat', 'cranberry', 'pumpkin'],
  winter: ['frost_herb', 'winter_berry', 'snow_parsnip'],
};

export const ANIMALS: Record<AnimalDef['type'], AnimalDef> = {
  chicken: {
    type: 'chicken',
    name: 'Chicken',
    cost: 120,
    produceId: 'egg',
    goldProduceId: 'gold_egg',
    produceDays: 1,
    description: 'Cheerful hen that lays fresh eggs daily.',
  },
  duck: {
    type: 'duck',
    name: 'Duck',
    cost: 190,
    produceId: 'duck_egg',
    goldProduceId: 'gold_duck_egg',
    produceDays: 1,
    description: 'Lays rich speckled eggs every morning.',
  },
  cow: {
    type: 'cow',
    name: 'Dairy Cow',
    cost: 280,
    produceId: 'milk',
    goldProduceId: 'gold_milk',
    produceDays: 1,
    description: 'Gentle cow producing creamy milk daily.',
  },
  sheep: {
    type: 'sheep',
    name: 'Woolly Sheep',
    cost: 340,
    produceId: 'wool',
    goldProduceId: 'gold_wool',
    produceDays: 2,
    description: 'Fluffy fleece ready to shear every 2 days.',
  },
};

export const ANIMAL_NAMES: Record<AnimalDef['type'], string[]> = {
  chicken: ['Clover', 'Pippin', 'Nutmeg', 'Daisy', 'Biscuit', 'Peep'],
  duck: ['Puddle', 'Waddles', 'Quackers', 'Fern', 'Willow', 'Mochi'],
  cow: ['Buttercup', 'Maple', 'Cloverbell', 'Moochi', 'Blossom', 'Bramble'],
  sheep: ['Cloud', 'Thistle', 'Flurry', 'Puff', 'Linen', 'Snowdrop'],
};

export const ARTISAN_RECIPES: ArtisanRecipe[] = [
  {
    id: 'berry_jam',
    name: 'Berry Jam',
    sellPrice: 125,
    ingredients: [{ itemId: 'strawberry', qty: 1 }],
    description: 'Sweet orchard jar (accepts any seasonal berry in market).',
  },
  {
    id: 'cheese',
    name: 'Farm Cheese',
    sellPrice: 155,
    ingredients: [{ itemId: 'milk', qty: 1 }],
    description: 'Creamy aged wheel pressed from fresh milk.',
  },
  {
    id: 'knit_scarf',
    name: 'Knit Scarf',
    sellPrice: 235,
    ingredients: [{ itemId: 'wool', qty: 1 }],
    description: 'Soft hand-loomed scarf prized all year.',
  },
  {
    id: 'sun_bouquet',
    name: 'Meadow Bouquet',
    sellPrice: 140,
    ingredients: [{ itemId: 'tulip', qty: 1 }],
    description: 'Fresh tied flowers wrapped in twine.',
  },
  {
    id: 'honey_bread',
    name: 'Village Loaf',
    sellPrice: 165,
    ingredients: [
      { itemId: 'wheat', qty: 1 },
      { itemId: 'egg', qty: 1 },
    ],
    description: 'Warm crusty loaf straight from Pip’s oven.',
  },
  {
    id: 'harvest_pie',
    name: 'Golden Pie',
    sellPrice: 290,
    ingredients: [
      { itemId: 'pumpkin', qty: 1 },
      { itemId: 'egg', qty: 1 },
    ],
    description: 'Spiced festival pie with flaky butter crust.',
  },
];

// Flexible crafting substitutions so every season can enjoy Pip's artisan stall
export const ARTISAN_ALTS: Record<string, ItemId[]> = {
  berry_jam: ['strawberry', 'cranberry', 'winter_berry', 'tomato'],
  sun_bouquet: ['tulip', 'sunflower', 'frost_herb'],
  honey_bread: ['wheat', 'corn', 'turnip', 'snow_parsnip'],
  harvest_pie: ['pumpkin', 'corn', 'snow_parsnip', 'turnip'],
  cheese: ['milk', 'gold_milk'],
  knit_scarf: ['wool', 'gold_wool'],
};

export const EGG_ITEMS: ItemId[] = ['egg', 'duck_egg', 'gold_egg', 'gold_duck_egg'];

export const ITEMS: Record<ItemId, ItemDef> = (() => {
  const map: Record<string, ItemDef> = {
    hay: {
      id: 'hay',
      name: 'Hay Bundle',
      category: 'supply',
      buyPrice: HAY_PRICE,
      sellPrice: 4,
      description: 'Golden meadow hay for the barn trough.',
    },
    egg: {
      id: 'egg',
      name: 'Farm Egg',
      category: 'produce',
      sellPrice: 38,
      description: 'Fresh speckled egg laid this morning.',
    },
    gold_egg: {
      id: 'gold_egg',
      name: 'Golden Egg',
      category: 'produce',
      sellPrice: 68,
      isGolden: true,
      description: 'Radiant egg from a deeply loved hen.',
    },
    duck_egg: {
      id: 'duck_egg',
      name: 'Duck Egg',
      category: 'produce',
      sellPrice: 55,
      description: 'Large creamy egg from the pond flock.',
    },
    gold_duck_egg: {
      id: 'gold_duck_egg',
      name: 'Golden Duck Egg',
      category: 'produce',
      sellPrice: 92,
      isGolden: true,
      description: 'Rare luminous egg loved by bakers.',
    },
    milk: {
      id: 'milk',
      name: 'Fresh Milk',
      category: 'produce',
      sellPrice: 72,
      description: 'Warm, velvety milk straight from the barn.',
    },
    gold_milk: {
      id: 'gold_milk',
      name: 'Golden Milk',
      category: 'produce',
      sellPrice: 120,
      isGolden: true,
      description: 'Rich sweet cream from a prized cow.',
    },
    wool: {
      id: 'wool',
      name: 'Soft Wool',
      category: 'produce',
      sellPrice: 115,
      description: 'Cloud-soft fleece ready for weaving.',
    },
    gold_wool: {
      id: 'gold_wool',
      name: 'Golden Wool',
      category: 'produce',
      sellPrice: 185,
      isGolden: true,
      description: 'Silken golden fleece of rare quality.',
    },
  };

  for (const crop of Object.values(CROPS)) {
    map[crop.id] = {
      id: crop.id,
      name: crop.name,
      category: 'crop',
      sellPrice: crop.sellPrice,
      season: crop.season,
      description: crop.description,
      cropId: crop.id,
    };
    map[`seed_${crop.id}`] = {
      id: `seed_${crop.id}` as ItemId,
      name: `${crop.name} Seeds`,
      category: 'seed',
      buyPrice: crop.seedPrice,
      sellPrice: Math.floor(crop.seedPrice * 0.5),
      season: crop.season,
      description: `Plant in ${SEASON_LABELS[crop.season]}. ${crop.growthDays}d growth${crop.regrows ? ' (regrows)' : ''}.`,
      cropId: crop.id,
    };
  }

  for (const recipe of ARTISAN_RECIPES) {
    map[recipe.id] = {
      id: recipe.id,
      name: recipe.name,
      category: 'artisan',
      sellPrice: recipe.sellPrice,
      description: recipe.description,
    };
  }

  return map as Record<ItemId, ItemDef>;
})();

export const SEASONAL_EVENTS: Record<Season, SeasonalEventDef> = {
  spring: {
    season: 'spring',
    day: 5,
    name: 'Blossom Market Festival',
    shortDesc: 'Cherry petals drift across the square as villagers celebrate new harvests.',
    bonusDesc: '+45% value on Strawberries, Tulips & Meadow Bouquets.',
    boostedItems: ['strawberry', 'tulip', 'sun_bouquet', 'berry_jam'],
    multiplier: 1.45,
    giftText: 'Festival gift: 3 Strawberry Seeds & 80g!',
  },
  summer: {
    season: 'summer',
    day: 5,
    name: 'Sunfire Solstice Fair',
    shortDesc: 'Golden lanterns and fireflies glow by the fountain all evening.',
    bonusDesc: '+45% value on Sunflowers, Tomatoes & Sweet Corn.',
    boostedItems: ['sunflower', 'tomato', 'corn', 'sun_bouquet'],
    multiplier: 1.45,
    giftText: 'Festival gift: 3 Sunflower Seeds & 100g!',
  },
  autumn: {
    season: 'autumn',
    day: 5,
    name: 'Harvest Pumpkin Jubilee',
    shortDesc: 'Amber leaves crown the stalls for the biggest market day of the year.',
    bonusDesc: '+50% value on Pumpkins, Golden Pies & Golden Wheat.',
    boostedItems: ['pumpkin', 'harvest_pie', 'wheat', 'honey_bread'],
    multiplier: 1.5,
    giftText: 'Festival gift: 2 Pumpkin Seeds & 120g!',
  },
  winter: {
    season: 'winter',
    day: 5,
    name: 'Frostlight Hearth Night',
    shortDesc: 'Sparkling fairy lights and warm cocoa fill the snowy village plaza.',
    bonusDesc: '+50% value on Winter Berries, Knit Scarves & Farm Cheese.',
    boostedItems: ['winter_berry', 'knit_scarf', 'cheese', 'frost_herb'],
    multiplier: 1.5,
    giftText: 'Festival gift: 3 Winter Berry Seeds & 150g!',
  },
};

export const TOOL_UPGRADES = {
  watering_can: [
    { tier: 1, name: 'Tin Watering Can', cost: 0, range: '1×1 tile', capacity: 16 },
    { tier: 2, name: 'Copper Watering Can', cost: 220, range: '3×1 row', capacity: 28 },
    { tier: 3, name: 'Gold Watering Can', cost: 520, range: '3×3 splash', capacity: 45 },
  ],
  hoe: [
    { tier: 1, name: 'Wooden Hoe', cost: 0, range: '1×1 tile' },
    { tier: 2, name: 'Copper Hoe', cost: 200, range: '3×1 row' },
    { tier: 3, name: 'Gold Hoe', cost: 480, range: '3×3 patch' },
  ],
} as const;

export const BUILDING_ZONES = {
  cottage: { x: 2, y: 1, w: 6, h: 4, doorX: 5, doorY: 5 },
  barn: { x: 10, y: 1, w: 6, h: 4, doorX: 13, doorY: 5 },
  well: { x: 14, y: 8, w: 2, h: 2 },
  shippingBin: { x: 15, y: 6, w: 1, h: 1 },
  trough: { x: 10, y: 5, w: 2, h: 1 },
  noticeBoard: { x: 27, y: 5, w: 2, h: 1 },
  fountain: { x: 28, y: 10, w: 2, h: 2 },
  stallSeeds: { x: 22, y: 3, w: 4, h: 3 },
  stallSell: { x: 30, y: 3, w: 4, h: 3 },
  stallLivestock: { x: 22, y: 14, w: 4, h: 3 },
  stallArtisan: { x: 30, y: 14, w: 4, h: 3 },
  pavilion: { x: 27, y: 18, w: 4, h: 2 },
};

export const PASTURE_BOUNDS = {
  minX: 9.8,
  maxX: 16.5,
  minY: 5.5,
  maxY: 7.4,
};

export const FARM_FIELD_RECT = {
  x1: 3,
  y1: 8,
  x2: 12,
  y2: 14,
};

export function createTerrainGrid(): TileKind[][] {
  const grid: TileKind[][] = [];
  for (let y = 0; y < MAP_ROWS; y++) {
    const row: TileKind[] = [];
    for (let x = 0; x < MAP_COLS; x++) {
      let tile: TileKind = 'grass';

      // River brook running north-south at x = 18..20 with slight gentle curve
      const riverCenter = 19 + Math.round(Math.sin(y * 0.38) * 0.6);
      if (x >= riverCenter - 1 && x <= riverCenter + 1) {
        tile = 'water';
      } else if (x === riverCenter - 2 || x === riverCenter + 2) {
        if ((x + y) % 3 !== 0) tile = 'sand';
      }

      // Bridge crossing at y = 10..12
      if (y >= 10 && y <= 12 && x >= riverCenter - 2 && x <= riverCenter + 2) {
        tile = 'bridge';
      }

      // Main dirt path from cottage to barn, farm, and bridge
      if (
        (y >= 10 && y <= 12 && x >= 13 && x <= 17) ||
        (y === 6 && x >= 5 && x <= 16) ||
        (x >= 5 && x <= 6 && y >= 5 && y <= 7) ||
        (x === 13 && y >= 5 && y <= 11)
      ) {
        tile = 'path';
      }

      // Farm soil meadow
      if (
        x >= FARM_FIELD_RECT.x1 &&
        x <= FARM_FIELD_RECT.x2 &&
        y >= FARM_FIELD_RECT.y1 &&
        y <= FARM_FIELD_RECT.y2
      ) {
        tile = 'farm_soil';
      }

      // Village cobblestone market square
      if (x >= 21 && x <= 35 && y >= 5 && y <= 17) {
        if (x === 21 || x === 35 || y === 5 || y === 17) {
          tile = 'plaza_trim';
        } else {
          tile = 'cobble';
        }
      }

      // Connect bridge cleanly to plaza
      if (y >= 10 && y <= 12 && x >= 21 && x <= 22) {
        tile = 'cobble';
      }

      // Cobblestone lane down to festival pavilion
      if (x >= 27 && x <= 30 && y >= 17 && y <= 19) {
        tile = 'cobble';
      }

      row.push(tile);
    }
    grid.push(row);
  }
  return grid;
}

export function createInitialPlots(): SoilPlot[] {
  const plots: SoilPlot[] = [];
  for (let y = FARM_FIELD_RECT.y1; y <= FARM_FIELD_RECT.y2; y++) {
    for (let x = FARM_FIELD_RECT.x1; x <= FARM_FIELD_RECT.x2; x++) {
      // Pre-till a welcoming starter patch so the farm feels cozy right on frame 1!
      const isStarter = x >= 4 && x <= 7 && y >= 9 && y <= 11;
      let cropId: CropId | undefined;
      let growthDay = 0;
      let ready = false;
      if (isStarter) {
        if (y === 9) {
          cropId = 'turnip';
          growthDay = x <= 5 ? 2 : 1;
          ready = x <= 5;
        } else if (y === 10 && x <= 6) {
          cropId = 'strawberry';
          growthDay = 2;
        } else if (y === 11 && x <= 5) {
          cropId = 'tulip';
          growthDay = 1;
        }
      }
      plots.push({
        x,
        y,
        tilled: isStarter,
        watered: isStarter && y !== 11,
        cropId,
        growthDay,
        ready,
      });
    }
  }
  return plots;
}

export function createInitialAnimals(): AnimalEntity[] {
  return [
    {
      id: 'ani_1',
      name: 'Clover',
      type: 'chicken',
      x: 11.4,
      y: 6.4,
      tx: 11.4,
      ty: 6.4,
      dir: 'right',
      moveTimer: 2,
      moving: false,
      animFrame: 0,
      hearts: 12,
      fedToday: true,
      pettedToday: false,
      daysSinceProduce: 1,
      hasProduce: true,
      moodBubble: 'produce',
      moodTimer: 99,
    },
    {
      id: 'ani_2',
      name: 'Buttercup',
      type: 'cow',
      x: 14.1,
      y: 6.7,
      tx: 14.1,
      ty: 6.7,
      dir: 'left',
      moveTimer: 3.5,
      moving: false,
      animFrame: 0,
      hearts: 10,
      fedToday: true,
      pettedToday: false,
      daysSinceProduce: 1,
      hasProduce: false,
      moodBubble: undefined,
      moodTimer: 0,
    },
  ];
}

export function createInitialNpcs(): NpcEntity[] {
  return [
    {
      id: 'mira',
      name: 'Mira',
      role: 'Seed & Tool Merchant',
      x: 23.5,
      y: 6.2,
      homeX: 23.5,
      homeY: 6.2,
      dir: 'down',
      shirtColor: '#e06c58',
      hairColor: '#5c3420',
      skinColor: '#f3cfa7',
      hatColor: '#f3e1b8',
      stallModal: 'market_seeds',
      lines: [
        'Fresh seasonal seeds just arrived this morning!',
        'Upgrade your watering can to splash whole rows.',
        'Rainy days do the watering for you—lovely for resting.',
      ],
      greetTimer: 0,
    },
    {
      id: 'oren',
      name: 'Oren',
      role: 'Harvest Trader',
      x: 31.5,
      y: 6.2,
      homeX: 31.5,
      homeY: 6.2,
      dir: 'down',
      shirtColor: '#d49a2a',
      hairColor: '#4e3b2e',
      skinColor: '#e8b98a',
      hatColor: '#6d4b2b',
      stallModal: 'market_sell',
      lines: [
        'Check my chalkboard for today’s hot market bonus!',
        'Golden eggs and artisan goods fetch a handsome price.',
        'On Festival Day, seasonal favorites pay extra!',
      ],
      greetTimer: 0,
    },
    {
      id: 'bram',
      name: 'Bram',
      role: 'Livestock Keeper',
      x: 23.5,
      y: 13.4,
      homeX: 23.5,
      homeY: 13.4,
      dir: 'up',
      shirtColor: '#4d8ab5',
      hairColor: '#7a4b29',
      skinColor: '#f0c69f',
      stallModal: 'market_livestock',
      lines: [
        'Happy animals with 3+ hearts yield golden produce!',
        'Keep that barn trough filled with hay every morning.',
        'Sheep wool grows back soft and thick every two days.',
      ],
      greetTimer: 0,
    },
    {
      id: 'pip',
      name: 'Pip',
      role: 'Artisan Baker',
      x: 31.5,
      y: 13.4,
      homeX: 31.5,
      homeY: 13.4,
      dir: 'up',
      shirtColor: '#9b6bb5',
      hairColor: '#3a221d',
      skinColor: '#f5d5b5',
      hatColor: '#fbf3e1',
      stallModal: 'market_artisan',
      lines: [
        'Turn fresh berries into jam for double the sparkle!',
        'Nothing beats warm bread and cheese on a chilly day.',
        'Bring me seasonal blooms for a lovely market bouquet.',
      ],
      greetTimer: 0,
    },
    {
      id: 'rowan',
      name: 'Rowan',
      role: 'Village Stroller',
      x: 26.2,
      y: 9.6,
      homeX: 26.2,
      homeY: 9.6,
      dir: 'right',
      shirtColor: '#5a9464',
      hairColor: '#8d5a2b',
      skinColor: '#e9bd92',
      roams: true,
      tx: 26.2,
      ty: 9.6,
      moveTimer: 4,
      lines: [
        'The fountain sounds so peaceful today.',
        'Have you checked the quest board by the market?',
        'Sunmeadow Vale has the best soil in the valley!',
      ],
      greetTimer: 0,
    },
    {
      id: 'nell',
      name: 'Nell',
      role: 'Florist',
      x: 30.8,
      y: 11.4,
      homeX: 30.8,
      homeY: 11.4,
      dir: 'left',
      shirtColor: '#e38bb4',
      hairColor: '#d9a441',
      skinColor: '#f6d7b9',
      roams: true,
      tx: 30.8,
      ty: 11.4,
      moveTimer: 5,
      lines: [
        'The brook by the bridge sparkles all afternoon.',
        'I cannot wait for the seasonal festival on Day 5!',
        'Freshly picked flowers brighten the whole plaza.',
      ],
      greetTimer: 0,
    },
  ];
}

export function rollWeather(season: Season, day: number): Weather {
  if (day === 5) {
    // Keep festival days pleasant and picturesque!
    return season === 'winter' ? 'snowy' : 'sunny';
  }
  const r = Math.random();
  if (season === 'winter') {
    return r < 0.45 ? 'snowy' : r < 0.72 ? 'breezy' : 'sunny';
  }
  if (season === 'spring') {
    return r < 0.32 ? 'rainy' : r < 0.62 ? 'breezy' : 'sunny';
  }
  if (season === 'summer') {
    return r < 0.2 ? 'rainy' : r < 0.42 ? 'breezy' : 'sunny';
  }
  return r < 0.25 ? 'rainy' : r < 0.65 ? 'breezy' : 'sunny';
}

export function rollHotDemand(season: Season, day: number): HotDemand[] {
  const seasonal = CROPS_BY_SEASON[season];
  const artisanPool: ItemId[] = ['berry_jam', 'cheese', 'knit_scarf', 'sun_bouquet', 'honey_bread', 'harvest_pie'];
  const producePool: ItemId[] = ['egg', 'milk', 'wool', 'duck_egg'];

  const cropPick = seasonal[(day + Math.floor(Math.random() * seasonal.length)) % seasonal.length];
  const secondPool = [...producePool, ...artisanPool];
  const secondPick = secondPool[Math.floor(Math.random() * secondPool.length)];

  const evt = SEASONAL_EVENTS[season];
  if (day === evt.day) {
    return [
      { itemId: evt.boostedItems[0], multiplier: evt.multiplier },
      { itemId: evt.boostedItems[1], multiplier: evt.multiplier },
    ];
  }

  return [
    { itemId: cropPick, multiplier: 1.35 },
    { itemId: secondPick, multiplier: 1.4 },
  ];
}

export function generateDailyQuests(season: Season, day: number, animalCount: number): Quest[] {
  const seedKey = `${season}_${day}_${Math.floor(Math.random() * 9999)}`;
  const pool: Omit<Quest, 'id' | 'progress' | 'claimed'>[] = [
    {
      title: 'Morning Watering',
      description: 'Water 6 tilled crop plots.',
      kind: 'water',
      target: 6,
      rewardGold: 55,
      rewardRep: 12,
    },
    {
      title: 'Fresh Seeds',
      description: 'Plant 4 seasonal seeds.',
      kind: 'plant',
      target: 4,
      rewardGold: 60,
      rewardRep: 12,
    },
    {
      title: 'Bountiful Harvest',
      description: 'Harvest 3 ripe crops from your field.',
      kind: 'harvest',
      target: 3,
      rewardGold: 75,
      rewardRep: 15,
    },
    {
      title: 'Pasture Affection',
      description: `Pet ${Math.max(2, Math.min(animalCount, 3))} happy farm animals.`,
      kind: 'pet',
      target: Math.max(2, Math.min(animalCount, 3)),
      rewardGold: 55,
      rewardRep: 14,
    },
    {
      title: 'Barn Gatherer',
      description: 'Collect 1 egg, milk, or wool.',
      kind: 'collect',
      target: 1,
      rewardGold: 65,
      rewardRep: 14,
    },
    {
      title: 'Market Day',
      description: 'Earn 120g selling goods at the market.',
      kind: 'sell_gold',
      target: 120,
      rewardGold: 85,
      rewardRep: 18,
    },
    {
      title: 'Village Artisan',
      description: 'Craft 1 artisan good at Pip’s stall.',
      kind: 'craft',
      target: 1,
      rewardGold: 95,
      rewardRep: 20,
    },
  ];

  // Shuffle deterministically-ish and pick 3 varied kinds
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3).map((q, i) => ({
    ...q,
    id: `q_${seedKey}_${i}`,
    progress: 0,
    claimed: false,
  }));
}

export function formatClock(minutes: number): string {
  const total = Math.floor(minutes);
  const h24 = Math.floor(total / 60) % 24;
  const m = Math.floor((total % 60) / 10) * 10;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${suffix}`;
}

export function getTreePlacements(): { x: number; y: number; variant: number }[] {
  return [
    // Western farm woodland border
    { x: 0.6, y: 2.2, variant: 0 },
    { x: 0.7, y: 6.4, variant: 1 },
    { x: 0.5, y: 11.2, variant: 0 },
    { x: 0.9, y: 16.5, variant: 1 },
    { x: 2.8, y: 18.2, variant: 0 },
    { x: 6.2, y: 18.4, variant: 1 },
    { x: 10.2, y: 18.0, variant: 0 },
    { x: 14.4, y: 17.6, variant: 1 },
    // North meadow frame
    { x: 8.6, y: 1.5, variant: 1 },
    { x: 16.8, y: 1.8, variant: 0 },
    // Village outskirts
    { x: 21.5, y: 1.6, variant: 0 },
    { x: 28.5, y: 1.5, variant: 1 },
    { x: 35.8, y: 1.8, variant: 0 },
    { x: 36.2, y: 7.4, variant: 1 },
    { x: 36.1, y: 12.6, variant: 0 },
    { x: 35.9, y: 18.2, variant: 1 },
    { x: 22.8, y: 19.2, variant: 0 },
    { x: 33.6, y: 19.4, variant: 1 },
  ];
}

export function getLanternPositions(): { x: number; y: number }[] {
  return [
    { x: 5.5, y: 6.2 },
    { x: 13.8, y: 6.0 },
    { x: 17.2, y: 9.8 },
    { x: 21.8, y: 9.8 },
    { x: 26.8, y: 6.0 },
    { x: 29.8, y: 6.0 },
    { x: 26.8, y: 14.0 },
    { x: 29.8, y: 14.0 },
    { x: 26.5, y: 18.2 },
    { x: 31.2, y: 18.2 },
  ];
}

export function isTileSolid(
  x: number,
  y: number,
  terrain: TileKind[][],
  animals?: AnimalEntity[],
): boolean {
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  if (tx < 1 || tx >= MAP_COLS - 1 || ty < 1 || ty >= MAP_ROWS - 1) return true;

  const tile = terrain[ty]?.[tx];
  if (tile === 'water') return true;

  // Cottage footprint
  const c = BUILDING_ZONES.cottage;
  if (tx >= c.x && tx < c.x + c.w && ty >= c.y && ty < c.y + c.h) return true;

  // Barn footprint
  const b = BUILDING_ZONES.barn;
  if (tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h) return true;

  // Well
  const w = BUILDING_ZONES.well;
  if (tx >= w.x && tx < w.x + w.w && ty >= w.y && ty < w.y + w.h) return true;

  // Shipping bin
  const s = BUILDING_ZONES.shippingBin;
  if (tx === s.x && ty === s.y) return true;

  // Feeding trough
  const t = BUILDING_ZONES.trough;
  if (tx >= t.x && tx < t.x + t.w && ty === t.y) return true;

  // Fountain
  const f = BUILDING_ZONES.fountain;
  if (tx >= f.x && tx < f.x + f.w && ty >= f.y && ty < f.y + f.h) return true;

  // Notice board
  const n = BUILDING_ZONES.noticeBoard;
  if (tx >= n.x && tx < n.x + n.w && ty === n.y) return true;

  // Market stalls
  const stalls = [
    BUILDING_ZONES.stallSeeds,
    BUILDING_ZONES.stallSell,
    BUILDING_ZONES.stallLivestock,
    BUILDING_ZONES.stallArtisan,
  ];
  for (const st of stalls) {
    if (tx >= st.x && tx < st.x + st.w && ty >= st.y && ty < st.y + st.h - 0.1) return true;
  }

  // Pasture wooden fence (leaves front gate open at x=12..13, y=7)
  if (ty === 7 && tx >= 9 && tx <= 16 && tx !== 12 && tx !== 13) return true;
  if (tx === 9 && ty >= 5 && ty <= 7) return true;
  if (tx === 16 && ty >= 5 && ty <= 7) return true;

  void animals;
  return false;
}

export function getItemSellPrice(
  itemId: ItemId,
  hotDemand: HotDemand[],
  activeFestival?: SeasonalEventDef,
): { unitPrice: number; bonusPct: number; reason?: string } {
  const def = ITEMS[itemId];
  const base = def ? def.sellPrice : 10;
  let mult = 1;
  let reason: string | undefined;

  const hot = hotDemand.find((h) => h.itemId === itemId);
  if (hot && hot.multiplier > mult) {
    mult = hot.multiplier;
    reason = 'Market Bonus';
  }
  if (activeFestival && activeFestival.boostedItems.includes(itemId) && activeFestival.multiplier > mult) {
    mult = activeFestival.multiplier;
    reason = activeFestival.name;
  }

  return {
    unitPrice: Math.round(base * mult),
    bonusPct: Math.round((mult - 1) * 100),
    reason,
  };
}

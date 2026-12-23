export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Weather = 'sunny' | 'breezy' | 'rainy' | 'snowy';
export type GamePhase = 'title' | 'playing' | 'summary';
export type ModalType = 'none' | 'market_seeds' | 'market_sell' | 'market_livestock' | 'market_artisan' | 'quests' | 'inventory';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type ToolId = 'hand' | 'hoe' | 'watering_can' | 'hay' | 'seed';

export type CropId =
  | 'turnip'
  | 'strawberry'
  | 'tulip'
  | 'tomato'
  | 'corn'
  | 'sunflower'
  | 'pumpkin'
  | 'wheat'
  | 'cranberry'
  | 'frost_herb'
  | 'winter_berry'
  | 'snow_parsnip';

export type AnimalType = 'chicken' | 'cow' | 'sheep' | 'duck';

export type ProduceId =
  | 'egg'
  | 'duck_egg'
  | 'milk'
  | 'wool'
  | 'gold_egg'
  | 'gold_duck_egg'
  | 'gold_milk'
  | 'gold_wool';

export type ArtisanId =
  | 'berry_jam'
  | 'cheese'
  | 'knit_scarf'
  | 'harvest_pie'
  | 'sun_bouquet'
  | 'honey_bread';

export type ItemId = CropId | ProduceId | ArtisanId | `seed_${CropId}` | 'hay';

export interface ItemDef {
  id: ItemId;
  name: string;
  category: 'seed' | 'crop' | 'produce' | 'artisan' | 'supply';
  buyPrice?: number;
  sellPrice: number;
  season?: Season;
  description: string;
  cropId?: CropId;
  isGolden?: boolean;
}

export interface CropDef {
  id: CropId;
  name: string;
  season: Season;
  seedPrice: number;
  sellPrice: number;
  growthDays: number;
  regrows: boolean;
  regrowDays?: number;
  description: string;
  primaryColor: string;
  accentColor: string;
}

export interface AnimalDef {
  type: AnimalType;
  name: string;
  cost: number;
  produceId: ProduceId;
  goldProduceId: ProduceId;
  produceDays: number;
  description: string;
}

export interface ArtisanRecipe {
  id: ArtisanId;
  name: string;
  sellPrice: number;
  ingredients: { itemId: ItemId; qty: number }[];
  description: string;
}

export interface SeasonalEventDef {
  season: Season;
  day: number;
  name: string;
  shortDesc: string;
  bonusDesc: string;
  boostedItems: ItemId[];
  multiplier: number;
  giftText: string;
}

export interface SoilPlot {
  x: number;
  y: number;
  tilled: boolean;
  watered: boolean;
  cropId?: CropId;
  growthDay: number;
  ready: boolean;
}

export interface AnimalEntity {
  id: string;
  name: string;
  type: AnimalType;
  x: number;
  y: number;
  tx: number;
  ty: number;
  dir: 'left' | 'right';
  moveTimer: number;
  moving: boolean;
  animFrame: number;
  hearts: number; // 0..50 (every 10 = 1 heart)
  fedToday: boolean;
  pettedToday: boolean;
  daysSinceProduce: number;
  hasProduce: boolean;
  moodBubble?: 'heart' | 'hungry' | 'produce';
  moodTimer: number;
}

export type QuestKind =
  | 'harvest'
  | 'water'
  | 'plant'
  | 'pet'
  | 'collect'
  | 'sell_gold'
  | 'craft';

export interface Quest {
  id: string;
  title: string;
  description: string;
  kind: QuestKind;
  target: number;
  progress: number;
  rewardGold: number;
  rewardRep: number;
  claimed: boolean;
}

export interface HotDemand {
  itemId: ItemId;
  multiplier: number; // e.g., 1.35 or 1.5
}

export interface NpcEntity {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  dir: Direction;
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  hatColor?: string;
  stallModal?: ModalType;
  roams?: boolean;
  tx?: number;
  ty?: number;
  moveTimer?: number;
  lines: string[];
  greetTimer: number;
  greetText?: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'pixel' | 'heart' | 'coin' | 'water' | 'smoke' | 'petal' | 'leaf' | 'snow' | 'firefly' | 'rain' | 'sparkle' | 'item';
  gravity?: number;
  itemId?: ItemId;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface NightSummary {
  completedDay: number;
  completedSeason: Season;
  nextDay: number;
  nextSeason: Season;
  nextWeather: Weather;
  shippingGold: number;
  cropsMatured: number;
  produceReady: number;
  questsCompletedToday: number;
  seasonChanged: boolean;
  festivalToday?: SeasonalEventDef;
  festivalGiftNote?: string;
  compostRefund?: number;
}

export interface PlayerState {
  x: number;
  y: number;
  dir: Direction;
  moving: boolean;
  animFrame: number;
  swingTimer: number;
  swingTool: ToolId;
  stamina: number;
  maxStamina: number;
  waterLevel: number;
  maxWaterLevel: number;
  wateringCanTier: 1 | 2 | 3;
  hoeTier: 1 | 2 | 3;
  gold: number;
  reputation: number;
  selectedTool: ToolId;
  selectedSeed: CropId;
  inventory: Partial<Record<ItemId, number>>;
  shippingBin: Partial<Record<ItemId, number>>;
}

export interface WorldStats {
  totalEarned: number;
  cropsHarvested: number;
  itemsSold: number;
  questsCompleted: number;
  daysPlayed: number;
  artisanCrafted: number;
  animalsAdopted: number;
  festivalsAttended: number;
}

export interface GameSnapshot {
  phase: GamePhase;
  hasSave: boolean;
  day: number;
  season: Season;
  year: number;
  timeMinutes: number; // 360 (6:00 AM) to 1380 (11:00 PM)
  weather: Weather;
  gold: number;
  reputation: number;
  stamina: number;
  maxStamina: number;
  waterLevel: number;
  maxWaterLevel: number;
  wateringCanTier: 1 | 2 | 3;
  hoeTier: 1 | 2 | 3;
  selectedTool: ToolId;
  selectedSeed: CropId;
  inventory: Partial<Record<ItemId, number>>;
  shippingBinValue: number;
  shippingBinCount: number;
  quests: Quest[];
  dailyBonusClaimed: boolean;
  hotDemand: HotDemand[];
  animals: AnimalEntity[];
  troughHay: number;
  maxTroughHay: number;
  activeModal: ModalType;
  musicMuted: boolean;
  sfxMuted: boolean;
  inVillage: boolean;
  activeFestival?: SeasonalEventDef;
  summary: NightSummary | null;
  stats: WorldStats;
  hintText: string;
  toast: { id: number; text: string; tone: 'gold' | 'info' | 'green' } | null;
  dialogue: { speaker: string; role: string; text: string } | null;
}

export interface SaveData {
  version: number;
  day: number;
  season: Season;
  year: number;
  weather: Weather;
  timeMinutes: number;
  player: PlayerState;
  plots: SoilPlot[];
  animals: AnimalEntity[];
  troughHay: number;
  quests: Quest[];
  dailyBonusClaimed: boolean;
  hotDemand: HotDemand[];
  stats: WorldStats;
  claimedFestivals: string[];
  todayEarnings: number;
  todayQuestsDone: number;
}

export type TileKind =
  | 'grass'
  | 'path'
  | 'cobble'
  | 'water'
  | 'sand'
  | 'bridge'
  | 'farm_soil'
  | 'plaza_trim';

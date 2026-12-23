import { CROPS, ITEMS } from './data';
import type { AnimalType, CropId, ItemId, Season, ToolId } from './types';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export interface SeasonPalette {
  grass1: string;
  grass2: string;
  grass3: string;
  grassTuft: string;
  flower1: string;
  flower2: string;
  soilDry: string;
  soilDryDark: string;
  soilTilled: string;
  soilTilledLine: string;
  soilWet: string;
  soilWetLine: string;
  path1: string;
  path2: string;
  sand: string;
  treeLeaf1: string;
  treeLeaf2: string;
  treeLeaf3: string;
  treeTrunk: string;
  water1: string;
  water2: string;
  waterFoam: string;
  cobble1: string;
  cobble2: string;
  cobbleLine: string;
}

export const SEASON_PALETTES: Record<Season, SeasonPalette> = {
  spring: {
    grass1: '#7ec15c',
    grass2: '#73b752',
    grass3: '#8dcf66',
    grassTuft: '#5b993f',
    flower1: '#f89ac0',
    flower2: '#fff28f',
    soilDry: '#b88858',
    soilDryDark: '#9e6f42',
    soilTilled: '#875732',
    soilTilledLine: '#6b4022',
    soilWet: '#54331d',
    soilWetLine: '#3d2312',
    path1: '#dfc08e',
    path2: '#d0ae79',
    sand: '#ebd29d',
    treeLeaf1: '#f49cb8',
    treeLeaf2: '#df6c94',
    treeLeaf3: '#ffd1e0',
    treeTrunk: '#6f482e',
    water1: '#4aa3d8',
    water2: '#3f93c7',
    waterFoam: '#b6e6fb',
    cobble1: '#cfc4b1',
    cobble2: '#bfb29e',
    cobbleLine: '#92836d',
  },
  summer: {
    grass1: '#65b84f',
    grass2: '#59aa45',
    grass3: '#77c95c',
    grassTuft: '#458a36',
    flower1: '#ffd447',
    flower2: '#ff8a5b',
    soilDry: '#b58450',
    soilDryDark: '#986939',
    soilTilled: '#84522e',
    soilTilledLine: '#673d1e',
    soilWet: '#4f3019',
    soilWetLine: '#39200f',
    path1: '#e0be83',
    path2: '#cfa96c',
    sand: '#efd493',
    treeLeaf1: '#3fa148',
    treeLeaf2: '#2d7d38',
    treeLeaf3: '#68c460',
    treeTrunk: '#634028',
    water1: '#3899d6',
    water2: '#2d88c4',
    waterFoam: '#b3e7ff',
    cobble1: '#d6c8b0',
    cobble2: '#c5b49a',
    cobbleLine: '#917f65',
  },
  autumn: {
    grass1: '#c4a34f',
    grass2: '#b69444',
    grass3: '#d3b55f',
    grassTuft: '#8f6d2e',
    flower1: '#e67e22',
    flower2: '#c94a38',
    soilDry: '#a8764b',
    soilDryDark: '#8c5e38',
    soilTilled: '#7b4c2d',
    soilTilledLine: '#5c361f',
    soilWet: '#4c2c1a',
    soilWetLine: '#361d10',
    path1: '#d6ac76',
    path2: '#c1965f',
    sand: '#e2c088',
    treeLeaf1: '#df7130',
    treeLeaf2: '#b24424',
    treeLeaf3: '#f5b041',
    treeTrunk: '#5d3826',
    water1: '#498ab5',
    water2: '#3f7aa3',
    waterFoam: '#b7d7eb',
    cobble1: '#cab8a3',
    cobble2: '#b8a48d',
    cobbleLine: '#84705c',
  },
  winter: {
    grass1: '#dce8f2',
    grass2: '#cfdeeb',
    grass3: '#edf4fa',
    grassTuft: '#b5c8d8',
    flower1: '#8fc5ea',
    flower2: '#fffdfd',
    soilDry: '#9f8f82',
    soilDryDark: '#857467',
    soilTilled: '#7a5d47',
    soilTilledLine: '#5c4230',
    soilWet: '#4d3729',
    soilWetLine: '#36241b',
    path1: '#c8bfb3',
    path2: '#b4a99a',
    sand: '#d9dfe3',
    treeLeaf1: '#4d7c75',
    treeLeaf2: '#355c57',
    treeLeaf3: '#edf5fa',
    treeTrunk: '#5c4030',
    water1: '#64a3cc',
    water2: '#5593bd',
    waterFoam: '#dff2fc',
    cobble1: '#c9d0d6',
    cobble2: '#b7c0c8',
    cobbleLine: '#84909b',
  },
};

export interface ItemIconMap {
  [key: string]: string;
}

class SpriteBank {
  private iconCache = new Map<string, string>();
  private iconCanvasCache = new Map<string, HTMLCanvasElement>();
  private treeCache = new Map<string, HTMLCanvasElement>();
  private cropCache = new Map<string, HTMLCanvasElement>();
  private initialized = false;

  public ensureInit() {
    if (this.initialized) return;
    this.initialized = true;
    // Pre-warm icons lazily on demand; fast & zero startup stall
  }

  public getItemCanvas(key: string): HTMLCanvasElement {
    const existing = this.iconCanvasCache.get(key);
    if (existing) return existing;

    const [c, ctx] = makeCanvas(16, 16);
    if (key === 'coin') {
      px(ctx, 4, 2, 8, 12, '#694010');
      px(ctx, 2, 4, 12, 8, '#694010');
      px(ctx, 4, 3, 8, 10, '#f4b92a');
      px(ctx, 3, 4, 10, 8, '#f4b92a');
      px(ctx, 5, 4, 6, 8, '#ffe066');
      px(ctx, 7, 5, 2, 6, '#c78312');
    } else if (key === 'heart') {
      px(ctx, 3, 4, 4, 3, '#d93848');
      px(ctx, 9, 4, 4, 3, '#d93848');
      px(ctx, 2, 5, 12, 4, '#d93848');
      px(ctx, 3, 9, 10, 2, '#d93848');
      px(ctx, 5, 11, 6, 2, '#d93848');
      px(ctx, 7, 13, 2, 1, '#d93848');
      px(ctx, 4, 5, 2, 2, '#ff9aa4');
    } else if (key === 'tool_hand') {
      px(ctx, 5, 3, 2, 6, '#f2c79d');
      px(ctx, 7, 2, 2, 7, '#f2c79d');
      px(ctx, 9, 3, 2, 6, '#f2c79d');
      px(ctx, 11, 5, 2, 5, '#e0ac7c');
      px(ctx, 4, 7, 9, 6, '#f2c79d');
      px(ctx, 3, 8, 2, 3, '#e0ac7c');
      px(ctx, 5, 12, 7, 2, '#5c3c24');
    } else if (key === 'tool_hoe') {
      // Wooden handle
      for (let i = 0; i < 10; i++) {
        px(ctx, 3 + i, 12 - i, 2, 2, '#8b5a2b');
      }
      // Metal blade
      px(ctx, 8, 2, 6, 2, '#555d66');
      px(ctx, 10, 3, 4, 3, '#a4b0be');
      px(ctx, 12, 5, 2, 2, '#dfe6ee');
    } else if (key === 'tool_watering_can') {
      // Spout
      px(ctx, 2, 7, 4, 2, '#5587a6');
      px(ctx, 1, 6, 2, 2, '#89c4e1');
      // Handle
      px(ctx, 10, 4, 4, 2, '#3d637b');
      px(ctx, 12, 6, 2, 5, '#3d637b');
      // Body
      px(ctx, 5, 6, 7, 7, '#5fa3c7');
      px(ctx, 6, 7, 5, 5, '#7bc0e3');
      px(ctx, 6, 5, 5, 2, '#3d637b');
      // Water drop accent
      px(ctx, 2, 10, 2, 2, '#aee4ff');
    } else if (key === 'hay') {
      px(ctx, 2, 5, 12, 8, '#8a5d1c');
      px(ctx, 3, 6, 10, 6, '#e5b842');
      px(ctx, 4, 7, 8, 2, '#fae07a');
      px(ctx, 2, 8, 12, 1, '#b57b24');
      px(ctx, 6, 5, 1, 8, '#8c3b2a');
      px(ctx, 10, 5, 1, 8, '#8c3b2a');
    } else if (key === 'egg' || key === 'gold_egg' || key === 'duck_egg' || key === 'gold_duck_egg') {
      const gold = key.startsWith('gold');
      const duck = key.includes('duck');
      const outline = gold ? '#8c5a0d' : duck ? '#4e6158' : '#7a634f';
      const body = gold ? '#ffd84d' : duck ? '#dff2e7' : '#fff8ec';
      const shade = gold ? '#e0a51d' : duck ? '#b8d6c6' : '#e6d3b5';
      px(ctx, 5, 2, 6, 12, outline);
      px(ctx, 3, 5, 10, 8, outline);
      px(ctx, 5, 3, 6, 10, body);
      px(ctx, 4, 5, 8, 7, body);
      px(ctx, 4, 9, 8, 3, shade);
      px(ctx, 5, 4, 2, 3, '#ffffff');
      if (gold) {
        px(ctx, 11, 2, 2, 2, '#fff5a8');
        px(ctx, 12, 1, 1, 4, '#fff5a8');
      }
    } else if (key === 'milk' || key === 'gold_milk') {
      const gold = key.startsWith('gold');
      px(ctx, 5, 2, 6, 2, gold ? '#e0a51d' : '#c94a3d');
      px(ctx, 4, 4, 8, 10, '#4f6272');
      px(ctx, 5, 5, 6, 8, gold ? '#fff2b8' : '#ffffff');
      px(ctx, 5, 9, 6, 4, gold ? '#f4d36c' : '#d9ecfa');
      px(ctx, 6, 6, 1, 3, '#ffffff');
    } else if (key === 'wool' || key === 'gold_wool') {
      const gold = key.startsWith('gold');
      const outline = gold ? '#8c6018' : '#6f7c8a';
      const main = gold ? '#ffe380' : '#f7f9fc';
      const shade = gold ? '#e8b93a' : '#d0dbe6';
      px(ctx, 4, 3, 8, 10, outline);
      px(ctx, 2, 5, 12, 6, outline);
      px(ctx, 4, 4, 8, 8, main);
      px(ctx, 3, 6, 10, 4, main);
      px(ctx, 4, 9, 8, 3, shade);
      px(ctx, 5, 5, 2, 2, '#ffffff');
    } else if (key === 'berry_jam') {
      px(ctx, 5, 2, 6, 2, '#d4b26a');
      px(ctx, 4, 4, 8, 10, '#4d232a');
      px(ctx, 5, 5, 6, 8, '#cf3655');
      px(ctx, 6, 6, 2, 4, '#ff7d97');
      px(ctx, 6, 8, 4, 3, '#f7e9c8');
    } else if (key === 'cheese') {
      px(ctx, 2, 8, 12, 6, '#7a4b12');
      px(ctx, 3, 5, 10, 4, '#ffd454');
      px(ctx, 3, 9, 10, 4, '#f0a81d');
      px(ctx, 6, 10, 2, 2, '#c27b0e');
      px(ctx, 10, 9, 1, 2, '#c27b0e');
      px(ctx, 7, 6, 2, 1, '#fff099');
    } else if (key === 'knit_scarf') {
      px(ctx, 3, 4, 10, 4, '#8c2d3f');
      px(ctx, 4, 5, 8, 2, '#d94d66');
      px(ctx, 9, 7, 4, 6, '#8c2d3f');
      px(ctx, 10, 7, 2, 5, '#e8687f');
      px(ctx, 5, 5, 1, 2, '#ffd6a5');
      px(ctx, 10, 12, 1, 2, '#ffd6a5');
      px(ctx, 12, 12, 1, 2, '#ffd6a5');
    } else if (key === 'sun_bouquet') {
      px(ctx, 6, 9, 4, 5, '#4b823c');
      px(ctx, 5, 10, 6, 2, '#e8c48e');
      px(ctx, 4, 4, 4, 4, '#f5c52b');
      px(ctx, 5, 5, 2, 2, '#6d3e1c');
      px(ctx, 8, 3, 4, 4, '#f279a6');
      px(ctx, 9, 4, 2, 2, '#fff0c2');
      px(ctx, 6, 6, 3, 3, '#a984e8');
    } else if (key === 'honey_bread') {
      px(ctx, 2, 6, 12, 7, '#633716');
      px(ctx, 3, 5, 10, 7, '#c77f38');
      px(ctx, 4, 6, 8, 4, '#ebb163');
      px(ctx, 5, 7, 2, 1, '#fff0be');
      px(ctx, 9, 7, 2, 1, '#fff0be');
    } else if (key === 'harvest_pie') {
      px(ctx, 2, 8, 12, 5, '#6b3e1a');
      px(ctx, 3, 7, 10, 4, '#e68c2e');
      px(ctx, 4, 9, 8, 3, '#f0be73');
      px(ctx, 6, 6, 4, 2, '#fff8e8');
      px(ctx, 5, 8, 6, 1, '#ffcf7d');
    } else if (key.startsWith('seed_')) {
      const cropId = key.replace('seed_', '') as CropId;
      const crop = CROPS[cropId];
      // Paper seed packet
      px(ctx, 3, 2, 10, 12, '#4a311e');
      px(ctx, 4, 3, 8, 10, '#f2e0ba');
      px(ctx, 4, 3, 8, 3, '#c8a974');
      px(ctx, 6, 7, 4, 4, crop ? crop.primaryColor : '#67a846');
      px(ctx, 7, 6, 2, 2, '#4e943a');
      px(ctx, 7, 8, 2, 2, crop ? crop.accentColor : '#a6e079');
    } else if (key in CROPS) {
      this.drawCropProduceIcon(ctx, key as CropId);
    } else {
      px(ctx, 4, 4, 8, 8, '#c9a66b');
    }

    this.iconCanvasCache.set(key, c);
    return c;
  }

  public getIconUrl(key: string): string {
    const existing = this.iconCache.get(key);
    if (existing) return existing;
    const c = this.getItemCanvas(key);
    const url = c.toDataURL('image/png');
    this.iconCache.set(key, url);
    return url;
  }

  private drawCropProduceIcon(ctx: CanvasRenderingContext2D, cropId: CropId) {
    const crop = CROPS[cropId];
    switch (cropId) {
      case 'turnip':
        px(ctx, 6, 2, 4, 3, '#4c9a3d');
        px(ctx, 5, 3, 6, 2, '#6fc257');
        px(ctx, 4, 5, 8, 7, '#6d4b75');
        px(ctx, 5, 6, 6, 5, '#ede0f5');
        px(ctx, 5, 6, 6, 2, '#b97ec7');
        px(ctx, 7, 12, 2, 2, '#ede0f5');
        break;
      case 'strawberry':
        px(ctx, 5, 3, 6, 2, '#3d8c37');
        px(ctx, 4, 5, 8, 6, '#8c1d2b');
        px(ctx, 5, 5, 6, 6, '#e03e52');
        px(ctx, 6, 11, 4, 2, '#e03e52');
        px(ctx, 6, 6, 1, 1, '#ffe49e');
        px(ctx, 9, 7, 1, 1, '#ffe49e');
        px(ctx, 7, 9, 1, 1, '#ffe49e');
        break;
      case 'tulip':
        px(ctx, 7, 8, 2, 6, '#3f8a3b');
        px(ctx, 5, 10, 2, 2, '#5db350');
        px(ctx, 9, 10, 2, 2, '#5db350');
        px(ctx, 4, 3, 8, 6, '#9c2d5c');
        px(ctx, 5, 4, 6, 4, '#f576aa');
        px(ctx, 5, 3, 2, 2, '#ffd4e6');
        px(ctx, 9, 3, 2, 2, '#ffd4e6');
        break;
      case 'tomato':
        px(ctx, 6, 3, 4, 2, '#3f8a36');
        px(ctx, 3, 5, 10, 8, '#7d2018');
        px(ctx, 4, 6, 8, 6, '#e03e2d');
        px(ctx, 5, 6, 3, 2, '#ff9885');
        break;
      case 'corn':
        px(ctx, 5, 2, 6, 10, '#855814');
        px(ctx, 6, 3, 4, 8, '#f5c73d');
        px(ctx, 6, 4, 2, 2, '#fff099');
        px(ctx, 4, 7, 3, 6, '#4d963a');
        px(ctx, 9, 7, 3, 6, '#4d963a');
        px(ctx, 6, 11, 4, 3, '#3c7a2d');
        break;
      case 'sunflower':
        px(ctx, 7, 9, 2, 5, '#438a36');
        px(ctx, 3, 2, 10, 9, '#9e6312');
        px(ctx, 4, 3, 8, 7, '#ffd230');
        px(ctx, 6, 5, 4, 3, '#633818');
        px(ctx, 7, 5, 2, 1, '#9e6338');
        break;
      case 'wheat':
        px(ctx, 7, 8, 2, 6, '#9c782a');
        px(ctx, 5, 3, 6, 6, '#b8861c');
        px(ctx, 6, 2, 4, 6, '#f0c44d');
        px(ctx, 5, 5, 2, 2, '#fff09c');
        px(ctx, 9, 4, 2, 2, '#fff09c');
        break;
      case 'cranberry':
        px(ctx, 6, 3, 4, 2, '#3d7d34');
        px(ctx, 3, 6, 5, 5, '#73142c');
        px(ctx, 4, 7, 3, 3, '#c7284f');
        px(ctx, 8, 6, 5, 5, '#73142c');
        px(ctx, 9, 7, 3, 3, '#de3e66');
        px(ctx, 6, 9, 5, 5, '#73142c');
        px(ctx, 7, 10, 3, 3, '#c7284f');
        break;
      case 'pumpkin':
        px(ctx, 7, 2, 2, 3, '#4f7a2c');
        px(ctx, 2, 5, 12, 8, '#733510');
        px(ctx, 3, 6, 10, 6, '#e67822');
        px(ctx, 6, 6, 4, 6, '#f59c3d');
        px(ctx, 4, 7, 1, 4, '#c45812');
        px(ctx, 11, 7, 1, 4, '#c45812');
        break;
      case 'frost_herb':
        px(ctx, 7, 8, 2, 6, '#398a82');
        px(ctx, 4, 4, 8, 6, '#3a7d8a');
        px(ctx, 5, 5, 6, 4, '#7be0e8');
        px(ctx, 6, 3, 4, 2, '#dcfcff');
        break;
      case 'winter_berry':
        px(ctx, 6, 3, 4, 2, '#4f8c7a');
        px(ctx, 4, 5, 8, 8, '#263c7a');
        px(ctx, 5, 6, 6, 6, '#4d82f0');
        px(ctx, 6, 6, 2, 2, '#c7dcff');
        break;
      case 'snow_parsnip':
        px(ctx, 6, 2, 4, 3, '#69a68b');
        px(ctx, 4, 5, 8, 5, '#7a6345');
        px(ctx, 5, 6, 6, 3, '#f7efe0');
        px(ctx, 6, 9, 4, 4, '#f0e2c7');
        px(ctx, 7, 12, 2, 2, '#d3b27e');
        break;
      default:
        px(ctx, 5, 5, 6, 6, crop.primaryColor);
    }
  }

  public getCropSprite(cropId: CropId, stage: 0 | 1 | 2 | 3): HTMLCanvasElement {
    const key = `${cropId}_${stage}`;
    const cached = this.cropCache.get(key);
    if (cached) return cached;

    const [c, ctx] = makeCanvas(16, 20);
    const crop = CROPS[cropId];

    if (stage === 0) {
      // Planted seeds
      px(ctx, 4, 13, 2, 2, '#e8d09e');
      px(ctx, 9, 12, 2, 2, '#e8d09e');
      px(ctx, 7, 15, 2, 2, '#d1b57f');
    } else if (stage === 1) {
      // Little green sprout
      px(ctx, 7, 13, 2, 4, '#3d7a2d');
      px(ctx, 5, 11, 2, 2, '#62bd46');
      px(ctx, 9, 11, 2, 2, '#73d455');
      px(ctx, 6, 12, 4, 2, '#53a63b');
    } else if (stage === 2) {
      // Leafy growing bush / stalk
      px(ctx, 7, 10, 2, 7, '#346e26');
      px(ctx, 4, 10, 8, 5, '#3b802c');
      px(ctx, 5, 8, 6, 5, '#59b541');
      px(ctx, 3, 11, 3, 3, '#4ea337');
      px(ctx, 10, 11, 3, 3, '#4ea337');
      px(ctx, 7, 9, 2, 2, crop.primaryColor);
    } else {
      // Full ripe crop bursting with color!
      if (cropId === 'corn' || cropId === 'sunflower' || cropId === 'wheat') {
        px(ctx, 7, 6, 2, 11, '#3b7d2b');
        px(ctx, 4, 10, 4, 2, '#54a63f');
        px(ctx, 8, 12, 4, 2, '#54a63f');
        if (cropId === 'sunflower') {
          px(ctx, 3, 1, 10, 8, '#9e6312');
          px(ctx, 4, 2, 8, 6, '#ffd230');
          px(ctx, 6, 4, 4, 2, '#633818');
        } else if (cropId === 'corn') {
          px(ctx, 5, 3, 6, 8, '#855814');
          px(ctx, 6, 4, 4, 6, '#f5c73d');
          px(ctx, 6, 5, 2, 2, '#fff2a6');
        } else {
          px(ctx, 4, 3, 8, 6, '#b8861c');
          px(ctx, 5, 2, 6, 7, '#f0c44d');
          px(ctx, 6, 3, 2, 2, '#fff09c');
        }
      } else if (cropId === 'tulip' || cropId === 'frost_herb') {
        px(ctx, 7, 10, 2, 7, '#3f8a3b');
        px(ctx, 4, 11, 3, 4, '#5db350');
        px(ctx, 9, 11, 3, 4, '#5db350');
        px(ctx, 4, 4, 8, 6, crop.primaryColor);
        px(ctx, 5, 3, 2, 2, crop.accentColor);
        px(ctx, 9, 3, 2, 2, crop.accentColor);
        px(ctx, 6, 5, 4, 3, crop.accentColor);
      } else {
        // Leafy base + bright harvestable bulbs/fruit
        px(ctx, 3, 10, 10, 6, '#2f6e26');
        px(ctx, 4, 8, 8, 6, '#4ca33b');
        px(ctx, 5, 11, 6, 4, crop.primaryColor);
        if (cropId === 'strawberry' || cropId === 'tomato' || cropId === 'cranberry' || cropId === 'winter_berry') {
          px(ctx, 4, 9, 3, 3, crop.primaryColor);
          px(ctx, 9, 9, 3, 3, crop.primaryColor);
          px(ctx, 6, 12, 4, 3, crop.primaryColor);
          px(ctx, 5, 9, 1, 1, crop.accentColor);
          px(ctx, 10, 9, 1, 1, crop.accentColor);
          px(ctx, 7, 12, 1, 1, crop.accentColor);
        } else if (cropId === 'pumpkin') {
          px(ctx, 2, 9, 12, 8, '#6e320d');
          px(ctx, 3, 10, 10, 6, '#e67822');
          px(ctx, 6, 10, 4, 6, '#f59c3d');
          px(ctx, 7, 7, 2, 3, '#4f7a2c');
        } else {
          // Turnip / Snow Parsnip peeking from soil
          px(ctx, 5, 6, 6, 4, '#5eb848');
          px(ctx, 4, 10, 8, 6, crop.accentColor);
          px(ctx, 5, 11, 6, 5, crop.primaryColor);
          px(ctx, 6, 11, 2, 2, '#ffffff');
        }
      }
    }

    this.cropCache.set(key, c);
    return c;
  }

  public getTreeSprite(season: Season, variant: number): HTMLCanvasElement {
    const key = `${season}_${variant}`;
    const cached = this.treeCache.get(key);
    if (cached) return cached;

    const pal = SEASON_PALETTES[season];
    const [c, ctx] = makeCanvas(32, 38);

    // Shadow under tree
    px(ctx, 7, 31, 18, 5, 'rgba(30,20,10,0.22)');

    // Trunk
    px(ctx, 13, 22, 6, 12, '#3d2516');
    px(ctx, 14, 23, 4, 11, pal.treeTrunk);
    px(ctx, 14, 23, 1, 10, '#8c5d3c');
    px(ctx, 11, 32, 10, 3, '#3d2516');
    px(ctx, 12, 32, 8, 2, pal.treeTrunk);

    if (season === 'winter') {
      // Frosted Evergreen Pine
      const drawLayer = (y: number, w: number, h: number) => {
        const x = 16 - Math.floor(w / 2);
        px(ctx, x, y, w, h, '#233d3a');
        px(ctx, x + 1, y + 1, w - 2, h - 2, pal.treeLeaf2);
        px(ctx, x + 2, y + 1, w - 4, h - 4, pal.treeLeaf1);
        // Snow cap on upper edge
        px(ctx, x + 1, y, w - 2, 2, '#f2f7fc');
        px(ctx, x + 3, y + 2, Math.max(2, w - 10), 2, '#ddeaf5');
      };
      drawLayer(17, 26, 9);
      drawLayer(11, 20, 8);
      drawLayer(5, 14, 8);
      px(ctx, 14, 2, 4, 4, '#f2f7fc');
    } else {
      // Lush rounded canopy (Cherry / Oak / Maple)
      px(ctx, 5, 10, 22, 14, '#36261d');
      px(ctx, 7, 5, 18, 21, '#36261d');
      px(ctx, 6, 11, 20, 12, pal.treeLeaf2);
      px(ctx, 8, 6, 16, 19, pal.treeLeaf2);

      // Mid foliage puffs
      px(ctx, 7, 10, 18, 10, pal.treeLeaf1);
      px(ctx, 9, 6, 14, 15, pal.treeLeaf1);
      px(ctx, 12 + (variant ? 1 : -1), 16, 8, 5, pal.treeLeaf2);

      // Sunlit highlights
      px(ctx, 9, 7, 11, 4, pal.treeLeaf3);
      px(ctx, 7, 11, 6, 3, pal.treeLeaf3);
      px(ctx, 17, 10, 4, 3, pal.treeLeaf3);
    }

    this.treeCache.set(key, c);
    return c;
  }

  public getAllToolAndItemIcons(): ItemIconMap {
    const out: ItemIconMap = {};
    const keys = [
      'coin',
      'heart',
      'tool_hand',
      'tool_hoe',
      'tool_watering_can',
      ...(Object.keys(ITEMS) as ItemId[]),
    ];
    for (const k of keys) {
      out[k] = this.getIconUrl(k);
    }
    return out;
  }

  public drawAnimal(
    ctx: CanvasRenderingContext2D,
    type: AnimalType,
    x: number,
    y: number,
    dir: 'left' | 'right',
    frame: number,
    moving: boolean,
    sleeping: boolean,
  ) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (dir === 'left') {
      ctx.scale(-1, 1);
    }
    const bob = moving ? (Math.floor(frame) % 2 === 0 ? 0 : -1) : 0;

    if (type === 'chicken') {
      px(ctx, -5, -1, 10, 3, 'rgba(30,20,10,0.22)');
      // Legs
      if (!sleeping) {
        px(ctx, -3, -2, 1, 3, '#d98a2b');
        px(ctx, 2, -2, 1, 3, '#d98a2b');
      }
      // Body
      px(ctx, -5, -9 + bob, 10, 8, '#6e5c4a');
      px(ctx, -4, -8 + bob, 8, 6, '#fff8eb');
      px(ctx, -4, -5 + bob, 8, 3, '#eadbc3');
      // Wing
      px(ctx, -3, -7 + bob, 4, 3, '#e3d0b1');
      // Comb + beak + eye
      px(ctx, 2, -11 + bob, 3, 2, '#d93848');
      px(ctx, 4, -7 + bob, 2, 2, '#f2a42b');
      px(ctx, 2, -8 + bob, 1, 1, '#261a12');
    } else if (type === 'duck') {
      px(ctx, -5, -1, 10, 3, 'rgba(30,20,10,0.22)');
      if (!sleeping) {
        px(ctx, -3, -2, 2, 2, '#e89524');
        px(ctx, 1, -2, 2, 2, '#e89524');
      }
      px(ctx, -6, -8 + bob, 11, 7, '#2d473d');
      px(ctx, -5, -7 + bob, 9, 5, '#ede4cc');
      px(ctx, 1, -11 + bob, 5, 5, '#3b7d5e');
      px(ctx, 5, -9 + bob, 3, 2, '#f0a62b');
      px(ctx, 3, -10 + bob, 1, 1, '#1a1a1a');
    } else if (type === 'cow') {
      px(ctx, -9, -2, 18, 4, 'rgba(30,20,10,0.22)');
      // Legs
      if (!sleeping) {
        const legOff = moving && Math.floor(frame) % 2 === 0 ? 1 : 0;
        px(ctx, -6, -4 - legOff, 2, 5, '#47362b');
        px(ctx, -2, -4 + legOff, 2, 5, '#47362b');
        px(ctx, 2, -4 - legOff, 2, 5, '#47362b');
        px(ctx, 5, -4 + legOff, 2, 5, '#47362b');
      }
      // Body
      px(ctx, -8, -14 + bob, 16, 11, '#47362b');
      px(ctx, -7, -13 + bob, 14, 9, '#fff7ed');
      // Spots
      px(ctx, -5, -12 + bob, 4, 4, '#593b2a');
      px(ctx, 1, -9 + bob, 3, 4, '#593b2a');
      // Head
      px(ctx, 4, -15 + bob, 7, 8, '#47362b');
      px(ctx, 5, -14 + bob, 5, 6, '#fff7ed');
      // Muzzle
      px(ctx, 6, -10 + bob, 5, 3, '#f0b3a8');
      // Horns & eye
      px(ctx, 5, -17 + bob, 2, 2, '#d9c39e');
      px(ctx, 8, -13 + bob, 1, 1, '#261a12');
    } else {
      // Sheep
      px(ctx, -8, -2, 16, 4, 'rgba(30,20,10,0.22)');
      if (!sleeping) {
        px(ctx, -5, -3, 2, 4, '#473f3a');
        px(ctx, 3, -3, 2, 4, '#473f3a');
      }
      // Fluffy fleece
      px(ctx, -8, -13 + bob, 15, 11, '#85807a');
      px(ctx, -7, -12 + bob, 13, 9, '#f7f5f0');
      px(ctx, -5, -14 + bob, 9, 3, '#f7f5f0');
      px(ctx, -6, -6 + bob, 11, 2, '#ded9d0');
      // Dark face
      px(ctx, 4, -11 + bob, 6, 6, '#403834');
      px(ctx, 5, -10 + bob, 4, 4, '#574c47');
      px(ctx, 7, -9 + bob, 1, 1, '#fff8ed');
    }

    ctx.restore();
  }

  public drawCharacter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    opts: {
      shirt: string;
      hair: string;
      skin: string;
      hat?: string;
      pants?: string;
      dir: 'down' | 'up' | 'left' | 'right';
      frame: number;
      moving: boolean;
      swingTool?: ToolId;
      swingTimer?: number;
    },
  ) {
    const cx = Math.round(x);
    const cy = Math.round(y);
    const step = opts.moving ? (Math.floor(opts.frame) % 2 === 0 ? -1 : 1) : 0;
    const bob = opts.moving ? -Math.abs(step) : 0;

    // Ground shadow
    px(ctx, cx - 5, cy - 2, 10, 4, 'rgba(30,20,10,0.28)');

    // Boots / Legs
    px(ctx, cx - 4, cy - 4 + (step > 0 ? -1 : 0), 3, 4, '#4a2e1d');
    px(ctx, cx + 1, cy - 4 + (step < 0 ? -1 : 0), 3, 4, '#4a2e1d');

    // Pants / Overalls
    const pants = opts.pants ?? '#3d6b99';
    px(ctx, cx - 4, cy - 9 + bob, 8, 6, '#2b1b12');
    px(ctx, cx - 3, cy - 8 + bob, 6, 4, pants);

    // Shirt / Torso
    px(ctx, cx - 5, cy - 14 + bob, 10, 6, '#2b1b12');
    px(ctx, cx - 4, cy - 13 + bob, 8, 5, opts.shirt);
    if (!opts.pants) {
      // Farmer overall straps
      px(ctx, cx - 3, cy - 13 + bob, 1, 5, pants);
      px(ctx, cx + 2, cy - 13 + bob, 1, 5, pants);
    }

    // Arms
    px(ctx, cx - 6, cy - 13 + bob, 2, 5, opts.shirt);
    px(ctx, cx + 4, cy - 13 + bob, 2, 5, opts.shirt);
    px(ctx, cx - 6, cy - 9 + bob, 2, 2, opts.skin);
    px(ctx, cx + 4, cy - 9 + bob, 2, 2, opts.skin);

    // Head
    px(ctx, cx - 5, cy - 22 + bob, 10, 9, '#2b1b12');
    px(ctx, cx - 4, cy - 21 + bob, 8, 7, opts.skin);

    // Hair
    if (opts.dir === 'up') {
      px(ctx, cx - 4, cy - 21 + bob, 8, 6, opts.hair);
    } else {
      px(ctx, cx - 4, cy - 21 + bob, 8, 3, opts.hair);
      px(ctx, cx - 4, cy - 19 + bob, 1, 3, opts.hair);
      px(ctx, cx + 3, cy - 19 + bob, 1, 3, opts.hair);
      // Eyes
      if (opts.dir === 'down') {
        px(ctx, cx - 2, cy - 17 + bob, 1, 2, '#2b1b12');
        px(ctx, cx + 1, cy - 17 + bob, 1, 2, '#2b1b12');
        // Rosy cheeks
        px(ctx, cx - 3, cy - 16 + bob, 1, 1, '#e89b8d');
        px(ctx, cx + 2, cy - 16 + bob, 1, 1, '#e89b8d');
      } else if (opts.dir === 'left') {
        px(ctx, cx - 3, cy - 17 + bob, 1, 2, '#2b1b12');
      } else {
        px(ctx, cx + 2, cy - 17 + bob, 1, 2, '#2b1b12');
      }
    }

    // Optional Hat (farmer straw hat or merchant cap!)
    if (opts.hat) {
      px(ctx, cx - 6, cy - 21 + bob, 12, 2, '#4a3019');
      px(ctx, cx - 5, cy - 21 + bob, 10, 1, opts.hat);
      px(ctx, cx - 4, cy - 24 + bob, 8, 3, '#4a3019');
      px(ctx, cx - 3, cy - 23 + bob, 6, 2, opts.hat);
      px(ctx, cx - 3, cy - 21 + bob, 6, 1, '#c94c4c');
    }

    // Tool swing animation
    if (opts.swingTimer && opts.swingTimer > 0 && opts.swingTool) {
      const iconKey =
        opts.swingTool === 'hoe'
          ? 'tool_hoe'
          : opts.swingTool === 'watering_can'
            ? 'tool_watering_can'
            : opts.swingTool === 'hay'
              ? 'hay'
              : null;
      if (iconKey) {
        const icon = this.getItemCanvas(iconKey);
        const offsetX = opts.dir === 'left' ? -13 : opts.dir === 'right' ? 1 : -4;
        const offsetY = opts.dir === 'up' ? -24 : -14;
        ctx.save();
        ctx.translate(cx + offsetX + 6, cy + offsetY + 6);
        const rot = opts.dir === 'left' ? -0.7 : 0.7;
        ctx.rotate(rot * Math.sin(opts.swingTimer * 18));
        ctx.drawImage(icon, -6, -6, 12, 12);
        ctx.restore();
      }
    }
  }
}

export const sprites = new SpriteBank();

export const TOOL_ORDER: { id: ToolId; label: string; iconKey: string }[] = [
  { id: 'hand', label: 'Interact', iconKey: 'tool_hand' },
  { id: 'hoe', label: 'Hoe', iconKey: 'tool_hoe' },
  { id: 'watering_can', label: 'Water', iconKey: 'tool_watering_can' },
  { id: 'hay', label: 'Hay', iconKey: 'hay' },
];

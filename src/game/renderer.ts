import {
  BUILDING_ZONES,
  CROPS,
  FARM_FIELD_RECT,
  getLanternPositions,
  getTreePlacements,
  MAP_COLS,
  MAP_ROWS,
  TILE_SIZE,
} from './data';
import type { FarmEngine } from './engine';
import { SEASON_PALETTES, sprites } from './sprites';
import type { AnimalEntity, NpcEntity, SoilPlot } from './types';

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export class PixelRenderer {
  private buffer: HTMLCanvasElement;
  private bctx: CanvasRenderingContext2D;
  private scale = 3;
  private viewW = 480;
  private viewH = 270;

  constructor() {
    this.buffer = document.createElement('canvas');
    this.buffer.width = this.viewW;
    this.buffer.height = this.viewH;
    this.bctx = this.buffer.getContext('2d')!;
    this.bctx.imageSmoothingEnabled = false;
  }

  public screenToTile(
    clientX: number,
    clientY: number,
    canvasRect: DOMRect,
    engine: FarmEngine,
  ): { x: number; y: number } {
    const sx = clientX - canvasRect.left;
    const sy = clientY - canvasRect.top;
    const worldPxX = engine.camX + sx / this.scale;
    const worldPxY = engine.camY + sy / this.scale;
    return {
      x: Math.floor(worldPxX / TILE_SIZE),
      y: Math.floor(worldPxY / TILE_SIZE),
    };
  }

  public render(canvas: HTMLCanvasElement, engine: FarmEngine) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || window.innerWidth;
    const cssH = canvas.clientHeight || window.innerHeight;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    // Pick crisp zoom scale so the world feels lush and cozy across desktop & mobile
    const worldW = MAP_COLS * TILE_SIZE;
    const worldH = MAP_ROWS * TILE_SIZE;
    const minScale = Math.max(cssW / worldW, cssH / worldH);
    this.scale = Math.max(minScale, cssW < 768 ? 2.4 : cssW < 1200 ? 2.9 : 3.2);

    this.viewW = Math.ceil(cssW / this.scale);
    this.viewH = Math.ceil(cssH / this.scale);
    if (this.buffer.width !== this.viewW || this.buffer.height !== this.viewH) {
      this.buffer.width = this.viewW;
      this.buffer.height = this.viewH;
      this.bctx.imageSmoothingEnabled = false;
    }

    // Smooth camera follows farmer (or pans gently between farm & market on title screen!)
    let targetCamX: number;
    let targetCamY: number;
    if (engine.phase === 'title') {
      const pan = (Math.sin(engine.animTime * 0.22) + 1) * 0.5;
      targetCamX = pan * Math.max(0, worldW - this.viewW);
      targetCamY = Math.max(0, (worldH - this.viewH) * 0.45);
    } else {
      targetCamX = engine.player.x * TILE_SIZE - this.viewW / 2;
      targetCamY = engine.player.y * TILE_SIZE - this.viewH / 2;
    }
    const maxCamX = Math.max(0, worldW - this.viewW);
    const maxCamY = Math.max(0, worldH - this.viewH);
    targetCamX = Math.max(0, Math.min(maxCamX, targetCamX));
    targetCamY = Math.max(0, Math.min(maxCamY, targetCamY));

    engine.camX += (targetCamX - engine.camX) * 0.14;
    engine.camY += (targetCamY - engine.camY) * 0.14;

    const b = this.bctx;
    b.save();
    b.imageSmoothingEnabled = false;
    const ox = Math.round(engine.camX);
    const oy = Math.round(engine.camY);
    b.translate(-ox, -oy);

    const pal = SEASON_PALETTES[engine.season];

    // 1. Ground terrain layer
    this.drawTerrain(b, engine, pal, ox, oy);

    // 2. Farm soil plots (base tile layer)
    this.drawSoilBase(b, engine, pal);

    // 3. Hover tile highlight
    if (engine.phase === 'playing' && engine.activeModal === 'none' && engine.hoverTile) {
      const { x, y } = engine.hoverTile;
      if (x >= 1 && x < MAP_COLS - 1 && y >= 1 && y < MAP_ROWS - 1) {
        b.strokeStyle = 'rgba(255, 244, 196, 0.85)';
        b.lineWidth = 1;
        b.strokeRect(x * 16 + 0.5, y * 16 + 0.5, 15, 15);
      }
    }

    // 4. Split-rail wooden fences around pasture and crop corner posts
    this.drawFences(b);

    // 5. Y-sorted entities (crops, buildings, stalls, trees, animals, NPCs, player)
    const drawList: { y: number; draw: () => void }[] = [];

    // Crops
    for (const plot of engine.plots) {
      if (plot.cropId) {
        drawList.push({
          y: (plot.y + 0.85) * 16,
          draw: () => this.drawCrop(b, plot, engine.animTime),
        });
      }
    }

    // Cottage
    drawList.push({
      y: (BUILDING_ZONES.cottage.y + BUILDING_ZONES.cottage.h - 0.1) * 16,
      draw: () => this.drawCottage(b, engine),
    });

    // Barn
    drawList.push({
      y: (BUILDING_ZONES.barn.y + BUILDING_ZONES.barn.h - 0.1) * 16,
      draw: () => this.drawBarn(b, engine),
    });

    // Feeding Trough
    drawList.push({
      y: (BUILDING_ZONES.trough.y + 0.9) * 16,
      draw: () => this.drawTrough(b, engine.troughHay),
    });

    // Shipping Crate
    drawList.push({
      y: (BUILDING_ZONES.shippingBin.y + 0.95) * 16,
      draw: () => this.drawShippingBin(b, engine),
    });

    // Stone Well
    drawList.push({
      y: (BUILDING_ZONES.well.y + 1.8) * 16,
      draw: () => this.drawWell(b, engine.animTime),
    });

    // Village Fountain
    drawList.push({
      y: (BUILDING_ZONES.fountain.y + 1.8) * 16,
      draw: () => this.drawFountain(b, engine.animTime),
    });

    // Village Quest Notice Board
    drawList.push({
      y: (BUILDING_ZONES.noticeBoard.y + 0.9) * 16,
      draw: () => this.drawNoticeBoard(b, engine),
    });

    // Market Stalls
    drawList.push({
      y: (BUILDING_ZONES.stallSeeds.y + BUILDING_ZONES.stallSeeds.h - 0.1) * 16,
      draw: () => this.drawMarketStall(b, BUILDING_ZONES.stallSeeds, '#d95d4e', '#fbf1dc', 'SEEDS', engine),
    });
    drawList.push({
      y: (BUILDING_ZONES.stallSell.y + BUILDING_ZONES.stallSell.h - 0.1) * 16,
      draw: () => this.drawMarketStall(b, BUILDING_ZONES.stallSell, '#d69929', '#fbf1dc', 'MARKET', engine),
    });
    drawList.push({
      y: (BUILDING_ZONES.stallLivestock.y + BUILDING_ZONES.stallLivestock.h - 0.1) * 16,
      draw: () => this.drawMarketStall(b, BUILDING_ZONES.stallLivestock, '#4882b4', '#fbf1dc', 'BARN', engine),
    });
    drawList.push({
      y: (BUILDING_ZONES.stallArtisan.y + BUILDING_ZONES.stallArtisan.h - 0.1) * 16,
      draw: () => this.drawMarketStall(b, BUILDING_ZONES.stallArtisan, '#8e5da6', '#fbf1dc', 'BAKERY', engine),
    });

    // Seasonal Festival Pavilion
    drawList.push({
      y: (BUILDING_ZONES.pavilion.y + 1.8) * 16,
      draw: () => this.drawFestivalPavilion(b, engine),
    });

    // Lantern posts
    for (const lp of getLanternPositions()) {
      drawList.push({
        y: lp.y * 16,
        draw: () => this.drawLantern(b, lp.x * 16, lp.y * 16, engine),
      });
    }

    // Seasonal trees
    for (const t of getTreePlacements()) {
      const sprite = sprites.getTreeSprite(engine.season, t.variant);
      drawList.push({
        y: (t.y + 1.2) * 16,
        draw: () => b.drawImage(sprite, Math.round(t.x * 16 - 12), Math.round(t.y * 16 - 20)),
      });
    }

    // Animals
    const sleeping = engine.timeMinutes >= 1230;
    for (const a of engine.animals) {
      drawList.push({
        y: a.y * 16,
        draw: () => this.drawAnimalWithBubble(b, a, engine.animTime, sleeping),
      });
    }

    // NPCs
    for (const npc of engine.npcs) {
      drawList.push({
        y: npc.y * 16,
        draw: () => this.drawNpc(b, npc, engine.animTime),
      });
    }

    // Farmer (player)
    drawList.push({
      y: engine.player.y * 16,
      draw: () =>
        sprites.drawCharacter(b, engine.player.x * 16, engine.player.y * 16, {
          shirt: '#c94f43',
          hair: '#5c3822',
          skin: '#f4cba3',
          hat: '#e6c27a',
          dir: engine.player.dir,
          frame: engine.player.animFrame,
          moving: engine.player.moving,
          swingTool: engine.player.swingTool,
          swingTimer: engine.player.swingTimer,
        }),
    });

    drawList.sort((a, z) => a.y - z.y);
    for (const item of drawList) item.draw();

    // 6. Festival bunting arches overhead on Day 5!
    if (engine.getActiveFestival()) {
      this.drawFestivalBunting(b, engine);
    }

    // 7. Particles & weather
    this.drawParticles(b, engine);

    // 8. Floating texts (+1 Turnip, +80g, etc.)
    b.font = 'bold 7px "Silkscreen", monospace';
    b.textAlign = 'center';
    for (const f of engine.floatingTexts) {
      const alpha = Math.max(0, 1 - f.life / f.maxLife);
      b.globalAlpha = alpha;
      b.fillStyle = '#24140a';
      b.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
      b.fillStyle = f.color;
      b.fillText(f.text, Math.round(f.x), Math.round(f.y));
    }
    b.globalAlpha = 1;

    // 9. Atmospheric Day/Night Lighting & Warm Lantern Glow!
    this.drawLighting(b, engine, ox, oy);

    b.restore();

    // Upscale crisp offscreen pixel buffer to viewport canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.buffer, 0, 0, this.viewW, this.viewH, 0, 0, canvas.width, canvas.height);
  }

  private drawTerrain(
    ctx: CanvasRenderingContext2D,
    engine: FarmEngine,
    pal: (typeof SEASON_PALETTES)['spring'],
    ox: number,
    oy: number,
  ) {
    const startCol = Math.max(0, Math.floor(ox / 16) - 1);
    const endCol = Math.min(MAP_COLS - 1, Math.ceil((ox + this.viewW) / 16) + 1);
    const startRow = Math.max(0, Math.floor(oy / 16) - 1);
    const endRow = Math.min(MAP_ROWS - 1, Math.ceil((oy + this.viewH) / 16) + 1);

    const waveStep = Math.floor(engine.animTime * 2.5);

    for (let y = startRow; y <= endRow; y++) {
      for (let x = startCol; x <= endCol; x++) {
        const tile = engine.terrain[y][x];
        const px = x * 16;
        const py = y * 16;
        const h = hash2d(x, y);

        if (tile === 'water') {
          rect(ctx, px, py, 16, 16, (x + y + waveStep) % 3 === 0 ? pal.water2 : pal.water1);
          // Animated shimmer lines
          const shimmerX = ((x * 5 + waveStep * 2) % 10) + 2;
          const shimmerY = ((y * 7) % 11) + 2;
          rect(ctx, px + shimmerX, py + shimmerY, 4, 1, pal.waterFoam);
          if (h > 0.72) {
            // Lily pad in spring/summer!
            if (engine.season === 'spring' || engine.season === 'summer') {
              rect(ctx, px + 5, py + 6, 5, 4, '#3d8f47');
              rect(ctx, px + 6, py + 6, 3, 2, '#62b85f');
              if (engine.season === 'spring' && h > 0.85) {
                rect(ctx, px + 7, py + 7, 2, 2, '#ff9ec4');
              }
            } else if (engine.season === 'winter') {
              rect(ctx, px + 4, py + 5, 6, 5, '#d3ecf7');
            }
          }
        } else if (tile === 'sand') {
          rect(ctx, px, py, 16, 16, pal.sand);
          if (h > 0.5) rect(ctx, px + Math.floor(h * 10), py + 6, 2, 1, pal.path2);
          if (h > 0.8) rect(ctx, px + 3, py + 11, 2, 2, '#7da852');
        } else if (tile === 'bridge') {
          rect(ctx, px, py, 16, 16, '#8f5d34');
          for (let i = 0; i < 4; i++) {
            rect(ctx, px + i * 4, py + 1, 3, 14, i % 2 === 0 ? '#a87143' : '#9c663b');
          }
          // Bridge railings on top and bottom edges
          if (y === 10) {
            rect(ctx, px, py, 16, 3, '#57361c');
            rect(ctx, px, py + 1, 16, 1, '#c9935f');
          }
          if (y === 12) {
            rect(ctx, px, py + 13, 16, 3, '#57361c');
            rect(ctx, px, py + 14, 16, 1, '#c9935f');
          }
        } else if (tile === 'path') {
          rect(ctx, px, py, 16, 16, h > 0.45 ? pal.path1 : pal.path2);
          if (h > 0.65) rect(ctx, px + 3, py + 5, 2, 1, '#b8945e');
          if (h > 0.82) rect(ctx, px + 10, py + 11, 2, 2, '#c4a26c');
        } else if (tile === 'cobble' || tile === 'plaza_trim') {
          rect(ctx, px, py, 16, 16, tile === 'plaza_trim' ? pal.cobbleLine : pal.cobble2);
          rect(ctx, px + 1, py + 1, 6, 6, pal.cobble1);
          rect(ctx, px + 9, py + 1, 6, 6, h > 0.5 ? pal.cobble1 : '#d8cdba');
          rect(ctx, px + 1, py + 9, 6, 6, h > 0.4 ? '#d8cdba' : pal.cobble1);
          rect(ctx, px + 9, py + 9, 6, 6, pal.cobble1);
        } else if (tile === 'farm_soil') {
          rect(ctx, px, py, 16, 16, pal.soilDry);
          rect(ctx, px, py + 15, 16, 1, pal.soilDryDark);
          rect(ctx, px + 15, py, 1, 16, pal.soilDryDark);
        } else {
          // Lush meadow grass with subtle blades and seasonal wildflowers
          rect(ctx, px, py, 16, 16, h > 0.65 ? pal.grass3 : h > 0.25 ? pal.grass1 : pal.grass2);
          if (h > 0.58) {
            rect(ctx, px + 3, py + 4, 1, 3, pal.grassTuft);
            rect(ctx, px + 5, py + 5, 1, 2, pal.grassTuft);
          }
          if (h > 0.86) {
            rect(ctx, px + 10, py + 9, 2, 2, h > 0.93 ? pal.flower1 : pal.flower2);
            rect(ctx, px + 10, py + 11, 1, 2, pal.grassTuft);
          }
        }
      }
    }

    // Subtle wooden border framing the crop field
    const fx = FARM_FIELD_RECT.x1 * 16;
    const fy = FARM_FIELD_RECT.y1 * 16;
    const fw = (FARM_FIELD_RECT.x2 - FARM_FIELD_RECT.x1 + 1) * 16;
    const fh = (FARM_FIELD_RECT.y2 - FARM_FIELD_RECT.y1 + 1) * 16;
    ctx.strokeStyle = '#6e492c';
    ctx.lineWidth = 2;
    ctx.strokeRect(fx - 1, fy - 1, fw + 2, fh + 2);
  }

  private drawSoilBase(ctx: CanvasRenderingContext2D, engine: FarmEngine, pal: (typeof SEASON_PALETTES)['spring']) {
    for (const p of engine.plots) {
      if (!p.tilled) continue;
      const px = p.x * 16;
      const py = p.y * 16;
      rect(ctx, px + 1, py + 1, 14, 14, p.watered ? pal.soilWet : pal.soilTilled);
      const line = p.watered ? pal.soilWetLine : pal.soilTilledLine;
      rect(ctx, px + 2, py + 4, 12, 1, line);
      rect(ctx, px + 2, py + 8, 12, 1, line);
      rect(ctx, px + 2, py + 12, 12, 1, line);
    }
  }

  private drawCrop(ctx: CanvasRenderingContext2D, plot: SoilPlot, animTime: number) {
    if (!plot.cropId) return;
    const def = CROPS[plot.cropId];
    let stage: 0 | 1 | 2 | 3 = 0;
    if (plot.ready) {
      stage = 3;
    } else if (plot.growthDay >= Math.max(2, def.growthDays - 1)) {
      stage = 2;
    } else if (plot.growthDay >= 1) {
      stage = 1;
    }
    const spr = sprites.getCropSprite(plot.cropId, stage);
    const sway = Math.sin(animTime * 2.5 + plot.x * 0.7 + plot.y * 0.5) * (stage >= 2 ? 0.7 : 0);
    const bob = plot.ready ? Math.abs(Math.sin(animTime * 3.5 + plot.x)) * -1.4 : 0;
    ctx.drawImage(spr, Math.round(plot.x * 16 + sway), Math.round(plot.y * 16 - 5 + bob));

    // Subtle sparkle on ripe crops so they beg to be harvested!
    if (plot.ready && Math.sin(animTime * 5 + plot.x * 3 + plot.y) > 0.3) {
      rect(ctx, plot.x * 16 + 11, plot.y * 16 - 2, 2, 2, '#fff5a3');
    }
  }

  private drawFences(ctx: CanvasRenderingContext2D) {
    // Pasture split-rail fence (y=7, x=9..16 with gate at 12..13)
    for (let x = 9; x <= 16; x++) {
      if (x === 12 || x === 13) continue;
      const px = x * 16;
      const py = 7 * 16;
      rect(ctx, px, py + 4, 16, 3, '#57361e');
      rect(ctx, px, py + 5, 16, 1, '#a8764c');
      rect(ctx, px, py + 10, 16, 3, '#57361e');
      rect(ctx, px, py + 11, 16, 1, '#9c6a40');
      rect(ctx, px + 6, py + 1, 4, 14, '#472a15');
      rect(ctx, px + 7, py + 2, 2, 12, '#8c5d37');
    }
    // Side fence posts at x=9 and x=16
    for (const x of [9, 16]) {
      for (let y = 5; y <= 6; y++) {
        rect(ctx, x * 16 + 6, y * 16, 4, 16, '#472a15');
        rect(ctx, x * 16 + 7, y * 16, 2, 16, '#8c5d37');
      }
    }
  }

  private drawCottage(ctx: CanvasRenderingContext2D, engine: FarmEngine) {
    const c = BUILDING_ZONES.cottage;
    const x = c.x * 16;
    const y = c.y * 16;
    const w = c.w * 16;
    const h = c.h * 16;

    // Shadow
    rect(ctx, x - 2, y + h - 4, w + 4, 8, 'rgba(30,20,10,0.28)');

    // Stone chimney
    rect(ctx, x + 16, y - 10, 12, 18, '#5c544f');
    rect(ctx, x + 18, y - 9, 8, 16, '#8a8078');
    rect(ctx, x + 14, y - 12, 16, 4, '#47403c');

    // Cream timber walls
    rect(ctx, x + 4, y + 26, w - 8, h - 26, '#472d1c');
    rect(ctx, x + 6, y + 28, w - 12, h - 30, '#f2e4c7');
    // Timber beams
    rect(ctx, x + 6, y + 28, 4, h - 30, '#855331');
    rect(ctx, x + w - 10, y + 28, 4, h - 30, '#855331');
    rect(ctx, x + 6, y + h - 6, w - 12, 4, '#998977');

    // Shingled terracotta roof
    const roofColor = engine.season === 'winter' ? '#e8f1f8' : '#b84b39';
    const roofShade = engine.season === 'winter' ? '#c2d5e6' : '#8c3224';
    const roofLight = engine.season === 'winter' ? '#ffffff' : '#d66e58';
    rect(ctx, x - 2, y + 10, w + 4, 22, '#3d1d16');
    rect(ctx, x, y + 6, w, 24, roofColor);
    rect(ctx, x + 4, y + 2, w - 8, 10, roofLight);
    for (let rx = x + 4; rx < x + w - 4; rx += 8) {
      rect(ctx, rx, y + 18, 6, 8, roofShade);
    }

    // Glowing cozy windows
    const isNight = engine.timeMinutes >= 1020;
    const winCol = isNight ? '#ffd566' : '#89c4e1';
    for (const wx of [x + 16, x + w - 32]) {
      rect(ctx, wx, y + 36, 16, 14, '#593620');
      rect(ctx, wx + 2, y + 38, 12, 10, winCol);
      rect(ctx, wx + 7, y + 38, 2, 10, '#593620');
      rect(ctx, wx + 2, y + 42, 12, 2, '#593620');
    }

    // Arched wooden door
    const dx = c.doorX * 16 - 1;
    rect(ctx, dx, y + 34, 18, 30, '#452815');
    rect(ctx, dx + 2, y + 36, 14, 26, '#87512e');
    rect(ctx, dx + 4, y + 38, 10, 10, '#9c623b');
    rect(ctx, dx + 13, y + 49, 2, 2, '#f5c742');
    // Welcome mat
    rect(ctx, dx + 1, y + 63, 16, 4, '#c48f56');
  }

  private drawBarn(ctx: CanvasRenderingContext2D, engine: FarmEngine) {
    const b = BUILDING_ZONES.barn;
    const x = b.x * 16;
    const y = b.y * 16;
    const w = b.w * 16;
    const h = b.h * 16;

    rect(ctx, x - 2, y + h - 4, w + 4, 8, 'rgba(30,20,10,0.28)');

    // Red barn walls
    rect(ctx, x + 4, y + 24, w - 8, h - 24, '#3d1d16');
    rect(ctx, x + 6, y + 26, w - 12, h - 28, '#b53f38');
    // Vertical plank lines
    for (let px = x + 12; px < x + w - 10; px += 8) {
      rect(ctx, px, y + 26, 1, h - 28, '#8f2c27');
    }

    // White X-trim double barn door
    const dx = x + Math.floor(w / 2) - 14;
    rect(ctx, dx, y + 36, 28, 26, '#f2e8d5');
    rect(ctx, dx + 2, y + 38, 24, 24, '#8c2e28');
    rect(ctx, dx + 13, y + 38, 2, 24, '#f2e8d5');
    rect(ctx, dx + 2, y + 49, 24, 2, '#f2e8d5');

    // Roof
    const rMain = engine.season === 'winter' ? '#e3eef7' : '#573624';
    const rTop = engine.season === 'winter' ? '#ffffff' : '#7a4d34';
    rect(ctx, x - 2, y + 8, w + 4, 20, '#2e1a12');
    rect(ctx, x + 4, y + 2, w - 8, 12, rTop);
    rect(ctx, x, y + 10, w, 16, rMain);

    // Loft hay window
    rect(ctx, x + w / 2 - 7, y + 18, 14, 10, '#f2e8d5');
    rect(ctx, x + w / 2 - 5, y + 20, 10, 6, '#362117');
    rect(ctx, x + w / 2 - 4, y + 23, 8, 3, '#e5b842');
  }

  private drawTrough(ctx: CanvasRenderingContext2D, hay: number) {
    const tr = BUILDING_ZONES.trough;
    const x = tr.x * 16;
    const y = tr.y * 16;
    rect(ctx, x + 1, y + 4, 30, 10, '#472a16');
    rect(ctx, x + 3, y + 6, 26, 6, '#7a4c29');
    if (hay > 0) {
      const fillW = Math.max(4, Math.round((hay / 10) * 24));
      rect(ctx, x + 4, y + 5, fillW, 5, '#e8bc43');
      rect(ctx, x + 5, y + 5, Math.max(2, fillW - 4), 2, '#fae287');
    }
  }

  private drawShippingBin(ctx: CanvasRenderingContext2D, engine: FarmEngine) {
    const s = BUILDING_ZONES.shippingBin;
    const x = s.x * 16;
    const y = s.y * 16;
    rect(ctx, x + 1, y + 3, 14, 12, '#3d2414');
    rect(ctx, x + 2, y + 4, 12, 10, '#a36e3e');
    rect(ctx, x + 1, y + 2, 14, 4, '#c78c52');
    rect(ctx, x + 6, y + 7, 4, 3, '#f0c44d');
    void engine;
  }

  private drawWell(ctx: CanvasRenderingContext2D, animTime: number) {
    const w = BUILDING_ZONES.well;
    const x = w.x * 16;
    const y = w.y * 16;
    rect(ctx, x + 2, y + 18, 28, 12, 'rgba(30,20,10,0.25)');
    // Stone base
    rect(ctx, x + 3, y + 11, 26, 17, '#4d4843');
    rect(ctx, x + 5, y + 13, 22, 13, '#8f877f');
    // Water pool inside
    rect(ctx, x + 7, y + 13, 18, 6, '#3c8fc4');
    if (Math.sin(animTime * 4) > 0) rect(ctx, x + 10, y + 15, 5, 1, '#b8ebff');
    // Wooden posts & pitched roof
    rect(ctx, x + 5, y + 2, 3, 16, '#59361e');
    rect(ctx, x + 24, y + 2, 3, 16, '#59361e');
    rect(ctx, x + 2, y - 2, 28, 8, '#6e3a28');
    rect(ctx, x + 4, y - 4, 24, 5, '#99523b');
  }

  private drawFountain(ctx: CanvasRenderingContext2D, animTime: number) {
    const f = BUILDING_ZONES.fountain;
    const x = f.x * 16;
    const y = f.y * 16;
    rect(ctx, x + 1, y + 6, 30, 24, '#6b655e');
    rect(ctx, x + 3, y + 8, 26, 20, '#aba296');
    rect(ctx, x + 5, y + 10, 22, 14, '#449cd1');
    // Center spout
    rect(ctx, x + 13, y + 4, 6, 14, '#9c9387');
    const jetH = Math.sin(animTime * 8) > 0 ? 4 : 3;
    rect(ctx, x + 14, y - jetH + 4, 4, jetH, '#b8ebff');
    // Water ripples
    const r = Math.floor((animTime * 6) % 6);
    ctx.strokeStyle = 'rgba(220, 246, 255, 0.7)';
    ctx.strokeRect(x + 11 - r, y + 14 - r * 0.4, 10 + r * 2, 6 + r * 0.8);
  }

  private drawNoticeBoard(ctx: CanvasRenderingContext2D, engine: FarmEngine) {
    const n = BUILDING_ZONES.noticeBoard;
    const x = n.x * 16;
    const y = n.y * 16;
    rect(ctx, x + 4, y + 6, 4, 10, '#472a15');
    rect(ctx, x + 24, y + 6, 4, 10, '#472a15');
    rect(ctx, x + 2, y - 8, 28, 18, '#472a15');
    rect(ctx, x + 4, y - 6, 24, 14, '#9c6e44');
    // Pinned parchment quest papers!
    rect(ctx, x + 6, y - 4, 6, 8, '#fbf1d7');
    rect(ctx, x + 14, y - 5, 6, 8, '#f7e5b5');
    rect(ctx, x + 21, y - 3, 5, 7, '#fbf1d7');
    // Floating exclamation when unclaimed quest reward is ready!
    const readyToClaim = engine.quests.some((q) => !q.claimed && q.progress >= q.target);
    const hasOpen = engine.quests.some((q) => !q.claimed);
    if (readyToClaim || (hasOpen && Math.sin(engine.animTime * 4) > 0.2)) {
      const bob = Math.sin(engine.animTime * 5) * 1.5;
      rect(ctx, x + 12, y - 20 + bob, 8, 9, '#3d2212');
      rect(ctx, x + 13, y - 19 + bob, 6, 7, readyToClaim ? '#ffd447' : '#fbf1d7');
      rect(ctx, x + 15, y - 18 + bob, 2, 3, '#3d2212');
      rect(ctx, x + 15, y - 14 + bob, 2, 1, '#3d2212');
    }
  }

  private drawMarketStall(
    ctx: CanvasRenderingContext2D,
    z: { x: number; y: number; w: number; h: number },
    stripe1: string,
    stripe2: string,
    label: string,
    engine: FarmEngine,
  ) {
    const x = z.x * 16;
    const y = z.y * 16;
    const w = z.w * 16;
    const h = z.h * 16;

    // Shadow
    rect(ctx, x + 1, y + h - 3, w - 2, 7, 'rgba(30,20,10,0.28)');

    // Wooden counter
    rect(ctx, x + 2, y + 26, w - 4, h - 26, '#3d2415');
    rect(ctx, x + 4, y + 28, w - 8, h - 30, '#8f5d34');
    rect(ctx, x + 3, y + 24, w - 6, 6, '#c7935c');

    // Display goods on counter
    for (let i = 0; i < 4; i++) {
      const gx = x + 10 + i * 12;
      const col = i % 2 === 0 ? stripe1 : '#f2c94c';
      rect(ctx, gx, y + 21, 7, 5, '#472a15');
      rect(ctx, gx + 1, y + 22, 5, 3, col);
    }

    // Back canopy posts
    rect(ctx, x + 4, y + 4, 4, 24, '#57361e');
    rect(ctx, x + w - 8, y + 4, 4, 24, '#57361e');

    // Striped awning
    const stripes = 8;
    const sw = w / stripes;
    rect(ctx, x - 2, y + 2, w + 4, 16, '#3b2015');
    for (let i = 0; i < stripes; i++) {
      rect(ctx, x + i * sw, y + 4, sw + 0.5, 11, i % 2 === 0 ? stripe1 : stripe2);
      rect(ctx, x + i * sw, y + 15, sw - 1, 3, i % 2 === 0 ? stripe1 : stripe2);
    }

    // Crisp sign label on front of counter
    ctx.font = 'bold 6px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbf1d7';
    ctx.fillText(label, x + w / 2, y + h - 7);

    // Subtle sparkle on festival day!
    if (engine.getActiveFestival() && Math.sin(engine.animTime * 4 + x) > 0.4) {
      rect(ctx, x + w / 2 - 1, y - 2, 2, 2, '#ffe873');
    }
  }

  private drawFestivalPavilion(ctx: CanvasRenderingContext2D, engine: FarmEngine) {
    const p = BUILDING_ZONES.pavilion;
    const x = p.x * 16;
    const y = p.y * 16;
    const w = p.w * 16;
    const isFest = Boolean(engine.getActiveFestival());

    rect(ctx, x, y + 10, w, 20, '#8f6239');
    rect(ctx, x + 2, y + 12, w - 4, 16, '#b88652');

    // Seasonal centerpiece in the pavilion!
    if (engine.season === 'spring') {
      // Blossom vase arch
      rect(ctx, x + 6, y + 2, 4, 16, '#5c3822');
      rect(ctx, x + w - 10, y + 2, 4, 16, '#5c3822');
      rect(ctx, x + 6, y, w - 12, 5, '#f29bc0');
      rect(ctx, x + 24, y + 14, 16, 10, '#f5d4e2');
    } else if (engine.season === 'summer') {
      // Warm solstice bonfire pit
      rect(ctx, x + 24, y + 14, 16, 10, '#59504a');
      const fl = Math.sin(engine.animTime * 12) > 0 ? 2 : 0;
      rect(ctx, x + 28, y + 9 - fl, 8, 9 + fl, '#e87822');
      rect(ctx, x + 30, y + 11 - fl, 4, 6 + fl, '#ffe052');
    } else if (engine.season === 'autumn') {
      // Prize pumpkin pyramid!
      rect(ctx, x + 20, y + 16, 10, 8, '#e67822');
      rect(ctx, x + 32, y + 16, 10, 8, '#d96a1c');
      rect(ctx, x + 26, y + 10, 10, 8, '#f59233');
    } else {
      // Cozy decorated winter evergreen tree
      rect(ctx, x + 29, y + 18, 6, 8, '#5c3822');
      rect(ctx, x + 20, y + 12, 24, 9, '#2e6357');
      rect(ctx, x + 24, y + 5, 16, 9, '#397a6b');
      rect(ctx, x + 30, y + 1, 4, 4, '#ffd447');
      rect(ctx, x + 25, y + 15, 2, 2, '#ff7878');
      rect(ctx, x + 35, y + 10, 2, 2, '#78dbff');
    }

    if (isFest) {
      ctx.font = 'bold 6px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff5b8';
      ctx.fillText('FESTIVAL!', x + w / 2, y - 4);
    }
  }

  private drawFestivalBunting(ctx: CanvasRenderingContext2D, engine: FarmEngine) {
    const colors =
      engine.season === 'spring'
        ? ['#ff9ec4', '#fff5b8', '#ffffff']
        : engine.season === 'summer'
          ? ['#ffd447', '#ff7a47', '#fff2b8']
          : engine.season === 'autumn'
            ? ['#e67822', '#d94832', '#f7c142']
            : ['#89cff0', '#ffd447', '#ffffff'];

    for (let x = 22 * 16; x < 34 * 16; x += 10) {
      const sag = Math.sin(((x - 22 * 16) / (12 * 16)) * Math.PI) * 5;
      rect(ctx, x, 7.6 * 16 + sag, 6, 5, colors[Math.floor(x / 10) % colors.length]);
    }
  }

  private drawLantern(ctx: CanvasRenderingContext2D, x: number, y: number, engine: FarmEngine) {
    rect(ctx, x - 1, y - 16, 3, 17, '#3d2415');
    rect(ctx, x - 3, y - 18, 7, 6, '#3d2415');
    const lit = engine.timeMinutes >= 990 || Boolean(engine.getActiveFestival());
    rect(ctx, x - 2, y - 17, 5, 4, lit ? '#ffe275' : '#9c8a72');
  }

  private drawAnimalWithBubble(
    ctx: CanvasRenderingContext2D,
    a: AnimalEntity,
    animTime: number,
    sleeping: boolean,
  ) {
    sprites.drawAnimal(ctx, a.type, a.x * 16, a.y * 16, a.dir, a.animFrame, a.moving, sleeping);
    if (a.moodBubble && !sleeping) {
      const bob = Math.sin(animTime * 4 + a.x) * 1.5;
      const bx = Math.round(a.x * 16);
      const by = Math.round(a.y * 16 - 23 + bob);
      rect(ctx, bx - 5, by - 5, 10, 9, '#3d2415');
      rect(ctx, bx - 4, by - 4, 8, 7, '#fff7e0');
      if (a.moodBubble === 'heart') {
        rect(ctx, bx - 2, by - 2, 4, 3, '#e84a5f');
      } else if (a.moodBubble === 'hungry') {
        rect(ctx, bx - 2, by - 2, 4, 3, '#d99b26');
      } else if (a.moodBubble === 'produce') {
        rect(ctx, bx - 2, by - 3, 4, 5, '#ffd447');
        rect(ctx, bx - 1, by - 2, 2, 3, '#fff6b8');
      }
    }
  }

  private drawNpc(ctx: CanvasRenderingContext2D, npc: NpcEntity, animTime: number) {
    sprites.drawCharacter(ctx, npc.x * 16, npc.y * 16, {
      shirt: npc.shirtColor,
      hair: npc.hairColor,
      skin: npc.skinColor,
      hat: npc.hatColor,
      pants: '#574a42',
      dir: npc.dir,
      frame: animTime * 2,
      moving: Boolean(npc.roams && npc.tx !== undefined && Math.hypot(npc.tx - npc.x, (npc.ty ?? 0) - npc.y) > 0.15),
    });
  }

  private drawParticles(ctx: CanvasRenderingContext2D, engine: FarmEngine) {
    for (const p of engine.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = p.kind === 'smoke' ? alpha * 0.45 : p.kind === 'firefly' ? Math.sin(alpha * Math.PI) : alpha;
      if (p.kind === 'heart') {
        const icon = sprites.getItemCanvas('heart');
        ctx.drawImage(icon, Math.round(p.x - 4), Math.round(p.y - 4), 8, 8);
      } else if (p.kind === 'rain') {
        rect(ctx, p.x, p.y, 1, 5, p.color);
      } else if (p.kind === 'firefly') {
        rect(ctx, p.x - 1, p.y - 1, 4, 4, 'rgba(255,232,110,0.35)');
        rect(ctx, p.x, p.y, 2, 2, '#fff5a3');
      } else {
        rect(ctx, p.x, p.y, p.size, p.size, p.color);
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawLighting(ctx: CanvasRenderingContext2D, engine: FarmEngine, ox: number, oy: number) {
    const m = engine.timeMinutes;
    let tint = '';
    if (m < 480) {
      // Soft rose dawn
      const t = 1 - (m - 390) / 90;
      tint = `rgba(255, 198, 165, ${Math.max(0, t * 0.16)})`;
    } else if (m >= 1000 && m < 1140) {
      // Cozy golden hour!
      const t = (m - 1000) / 140;
      tint = `rgba(255, 152, 74, ${t * 0.22})`;
    } else if (m >= 1140) {
      // Indigo twilight / night
      const t = Math.min(1, (m - 1140) / 140);
      tint = `rgba(26, 30, 68, ${0.18 + t * 0.34})`;
    }

    if (tint) {
      rect(ctx, ox, oy, this.viewW, this.viewH, tint);
    }

    // Warm lantern glow pools at dusk / night / festivals
    if (m >= 990) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const lp of getLanternPositions()) {
        const lx = lp.x * 16;
        const ly = lp.y * 16 - 14;
        const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
        grad.addColorStop(0, 'rgba(255, 210, 110, 0.32)');
        grad.addColorStop(1, 'rgba(255, 180, 70, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(lx - 36, ly - 36, 72, 72);
      }
      ctx.restore();
    }
  }
}

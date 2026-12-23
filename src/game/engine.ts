import { audio } from './audio';
import {
  ANIMAL_NAMES,
  ANIMALS,
  ARTISAN_ALTS,
  ARTISAN_RECIPES,
  BUILDING_ZONES,
  CROPS,
  CROPS_BY_SEASON,
  DAYS_PER_SEASON,
  EGG_ITEMS,
  generateDailyQuests,
  getItemSellPrice,
  HAY_PRICE,
  isTileSolid,
  ITEMS,
  MAP_COLS,
  MAP_ROWS,
  MAX_ANIMALS,
  MAX_TROUGH_HAY,
  PASTURE_BOUNDS,
  rollHotDemand,
  rollWeather,
  SEASON_LABELS,
  SEASONAL_EVENTS,
  SEASONS,
  TOOL_UPGRADES,
  createInitialAnimals,
  createInitialNpcs,
  createInitialPlots,
  createTerrainGrid,
} from './data';
import type {
  AnimalEntity,
  AnimalType,
  ArtisanId,
  CropId,
  FloatingText,
  GamePhase,
  GameSnapshot,
  HotDemand,
  ItemId,
  ModalType,
  NightSummary,
  NpcEntity,
  Particle,
  PlayerState,
  Quest,
  QuestKind,
  SaveData,
  Season,
  SoilPlot,
  TileKind,
  ToolId,
  Weather,
  WorldStats,
} from './types';

const SAVE_KEY = 'sunmeadow_vale_save_v1';

export class FarmEngine {
  public terrain: TileKind[][] = createTerrainGrid();
  public plots: SoilPlot[] = [];
  public animals: AnimalEntity[] = [];
  public npcs: NpcEntity[] = createInitialNpcs();
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];

  public phase: GamePhase = 'title';
  public day = 1;
  public season: Season = 'spring';
  public year = 1;
  public weather: Weather = 'sunny';
  public timeMinutes = 390; // 6:30 AM start
  public troughHay = 4;
  public quests: Quest[] = [];
  public dailyBonusClaimed = false;
  public hotDemand: HotDemand[] = [];
  public activeModal: ModalType = 'none';
  public summary: NightSummary | null = null;
  public stats: WorldStats = {
    totalEarned: 0,
    cropsHarvested: 0,
    itemsSold: 0,
    questsCompleted: 0,
    daysPlayed: 1,
    artisanCrafted: 0,
    animalsAdopted: 0,
    festivalsAttended: 0,
  };
  private claimedFestivals: string[] = [];
  private todayEarnings = 0;
  private todayQuestsDone = 0;

  public player: PlayerState = this.createDefaultPlayer();

  // Smooth camera + input state
  public camX = 0;
  public camY = 0;
  public hoverTile: { x: number; y: number } | null = null;
  public animTime = 0;
  private stepSoundTimer = 0;
  private smokeTimer = 0;
  private ambientTimer = 0;
  private keys = new Set<string>();
  private walkTarget: { x: number; y: number; actionTile?: { x: number; y: number } } | null = null;
  private dialogue: { speaker: string; role: string; text: string; timer: number } | null = null;
  private toast: { id: number; text: string; tone: 'gold' | 'info' | 'green'; timer: number } | null = null;
  private toastCounter = 0;
  private hintText = '';

  private onSnapshot: (snap: GameSnapshot) => void;
  private snapTimer = 0;

  constructor(onSnapshot: (snap: GameSnapshot) => void) {
    this.onSnapshot = onSnapshot;
    this.initNewWorldState(false);
    this.syncAudioContext();
  }

  private createDefaultPlayer(): PlayerState {
    return {
      x: 5.5,
      y: 7.5,
      dir: 'down',
      moving: false,
      animFrame: 0,
      swingTimer: 0,
      swingTool: 'hand',
      stamina: 100,
      maxStamina: 100,
      waterLevel: 16,
      maxWaterLevel: 16,
      wateringCanTier: 1,
      hoeTier: 1,
      gold: 160,
      reputation: 0,
      selectedTool: 'hand',
      selectedSeed: 'turnip',
      inventory: {
        seed_turnip: 6,
        seed_strawberry: 4,
        seed_tulip: 3,
        hay: 5,
        egg: 1,
      },
      shippingBin: {},
    };
  }

  public hasSaveData(): boolean {
    try {
      return Boolean(window.localStorage.getItem(SAVE_KEY));
    } catch {
      return false;
    }
  }

  public initNewWorldState(startPlaying = true) {
    this.day = 1;
    this.season = 'spring';
    this.year = 1;
    this.weather = 'sunny';
    this.timeMinutes = 420; // 7:00 AM
    this.player = this.createDefaultPlayer();
    this.plots = createInitialPlots();
    this.animals = createInitialAnimals();
    this.npcs = createInitialNpcs();
    this.troughHay = 4;
    this.hotDemand = rollHotDemand(this.season, this.day);
    this.quests = generateDailyQuests(this.season, this.day, this.animals.length);
    this.dailyBonusClaimed = false;
    this.claimedFestivals = [];
    this.todayEarnings = 0;
    this.todayQuestsDone = 0;
    this.stats = {
      totalEarned: 0,
      cropsHarvested: 0,
      itemsSold: 0,
      questsCompleted: 0,
      daysPlayed: 1,
      artisanCrafted: 0,
      animalsAdopted: 0,
      festivalsAttended: 0,
    };
    this.particles = [];
    this.floatingTexts = [];
    this.activeModal = 'none';
    this.summary = null;
    this.dialogue = null;
    this.walkTarget = null;
    this.phase = startPlaying ? 'playing' : 'title';
    this.syncAudioContext();
    if (startPlaying) {
      audio.unlock();
      audio.playNewDay();
      this.pushToast('Welcome to Sunmeadow Vale! Cross the bridge east to visit the market.', 'green');
    }
    this.emitSnapshot(true);
  }

  public continueFromSave() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) {
        this.initNewWorldState(true);
        return;
      }
      const data = JSON.parse(raw) as SaveData;
      this.day = data.day;
      this.season = data.season;
      this.year = data.year;
      this.weather = data.weather;
      this.timeMinutes = data.timeMinutes ?? 420;
      this.player = data.player;
      this.plots = data.plots;
      this.animals = data.animals;
      this.troughHay = data.troughHay;
      this.quests = data.quests;
      this.dailyBonusClaimed = data.dailyBonusClaimed;
      this.hotDemand = data.hotDemand;
      this.stats = data.stats;
      this.claimedFestivals = data.claimedFestivals ?? [];
      this.todayEarnings = data.todayEarnings ?? 0;
      this.todayQuestsDone = data.todayQuestsDone ?? 0;
      this.npcs = createInitialNpcs();
      this.activeModal = 'none';
      this.summary = null;
      this.phase = 'playing';
      this.syncAudioContext();
      audio.unlock();
      audio.playNewDay();
      this.pushToast(`Welcome back! ${SEASON_LABELS[this.season]} Day ${this.day}`, 'green');
      this.emitSnapshot(true);
    } catch {
      this.initNewWorldState(true);
    }
  }

  public saveGame() {
    try {
      const data: SaveData = {
        version: 1,
        day: this.day,
        season: this.season,
        year: this.year,
        weather: this.weather,
        timeMinutes: this.timeMinutes,
        player: this.player,
        plots: this.plots,
        animals: this.animals,
        troughHay: this.troughHay,
        quests: this.quests,
        dailyBonusClaimed: this.dailyBonusClaimed,
        hotDemand: this.hotDemand,
        stats: this.stats,
        claimedFestivals: this.claimedFestivals,
        todayEarnings: this.todayEarnings,
        todayQuestsDone: this.todayQuestsDone,
      };
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }

  public getActiveFestival() {
    const evt = SEASONAL_EVENTS[this.season];
    return this.day === evt.day ? evt : undefined;
  }

  public isPlayerInVillage() {
    return this.player.x >= 20.5;
  }

  private syncAudioContext() {
    audio.setContext(this.season, this.isPlayerInVillage(), Boolean(this.getActiveFestival()));
  }

  public toggleMusic() {
    audio.unlock();
    audio.toggleMusic();
    this.emitSnapshot(true);
  }

  public toggleSfx() {
    audio.unlock();
    audio.toggleSfx();
    this.emitSnapshot(true);
  }

  public setModal(modal: ModalType) {
    audio.unlock();
    audio.playClick();
    this.activeModal = modal;
    this.walkTarget = null;
    this.keys.clear();
    if (modal !== 'none') {
      this.dialogue = null;
    }
    this.emitSnapshot(true);
  }

  public selectTool(tool: ToolId, seedId?: CropId) {
    audio.unlock();
    audio.playClick();
    this.player.selectedTool = tool;
    if (seedId) {
      this.player.selectedSeed = seedId;
    }
    this.emitSnapshot(true);
  }

  public dismissDialogue() {
    this.dialogue = null;
    this.emitSnapshot(true);
  }

  public handleKeyDown(key: string) {
    const k = key.toLowerCase();
    if (this.phase !== 'playing') return;

    if (k === 'escape') {
      if (this.activeModal !== 'none') {
        this.setModal('none');
      } else if (this.dialogue) {
        this.dismissDialogue();
      }
      return;
    }

    if (k === 'q') {
      this.setModal(this.activeModal === 'quests' ? 'none' : 'quests');
      return;
    }
    if (k === 'i' || k === 'b' || k === 'tab') {
      this.setModal(this.activeModal === 'inventory' ? 'none' : 'inventory');
      return;
    }
    if (k === 'm') {
      this.toggleMusic();
      return;
    }

    if (this.activeModal !== 'none') return;

    if (k === '1') return this.selectTool('hand');
    if (k === '2') return this.selectTool('hoe');
    if (k === '3') return this.selectTool('watering_can');
    if (k === '4') return this.selectTool('hay');
    if (['5', '6', '7'].includes(k)) {
      const idx = Number(k) - 5;
      const seedIds = this.getOwnedSeedList();
      const pick = seedIds[idx];
      if (pick) this.selectTool('seed', pick);
      return;
    }

    if (k === 'e' || k === ' ' || k === 'enter') {
      if (this.dialogue) {
        this.dismissDialogue();
        return;
      }
      const front = this.getFacingTile();
      this.interactAtTile(front.x, front.y);
      return;
    }

    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      this.keys.add(k);
      this.walkTarget = null;
      this.dialogue = null;
    }
  }

  public handleKeyUp(key: string) {
    this.keys.delete(key.toLowerCase());
  }

  public setVirtualMove(dir: 'up' | 'down' | 'left' | 'right' | null) {
    this.keys.delete('w');
    this.keys.delete('a');
    this.keys.delete('s');
    this.keys.delete('d');
    if (dir === 'up') this.keys.add('w');
    if (dir === 'down') this.keys.add('s');
    if (dir === 'left') this.keys.add('a');
    if (dir === 'right') this.keys.add('d');
    if (dir) this.walkTarget = null;
  }

  public triggerVirtualInteract() {
    if (this.phase !== 'playing' || this.activeModal !== 'none') return;
    audio.unlock();
    const front = this.getFacingTile();
    this.interactAtTile(front.x, front.y);
  }

  public getOwnedSeedList(): CropId[] {
    const seasonal = CROPS_BY_SEASON[this.season];
    const ownedOthers = (Object.keys(CROPS) as CropId[]).filter(
      (cid) => !seasonal.includes(cid) && (this.player.inventory[`seed_${cid}`] ?? 0) > 0,
    );
    return [...seasonal, ...ownedOthers];
  }

  public getFacingTile(): { x: number; y: number } {
    const dx = this.player.dir === 'left' ? -0.9 : this.player.dir === 'right' ? 0.9 : 0;
    const dy = this.player.dir === 'up' ? -0.9 : this.player.dir === 'down' ? 0.9 : 0;
    return {
      x: Math.floor(this.player.x + dx),
      y: Math.floor(this.player.y + dy),
    };
  }

  public handleWorldClick(tileX: number, tileY: number) {
    if (this.phase !== 'playing' || this.activeModal !== 'none') return;
    audio.unlock();
    if (this.dialogue) {
      this.dismissDialogue();
    }

    const clampedX = Math.max(1, Math.min(MAP_COLS - 2, tileX));
    const clampedY = Math.max(1, Math.min(MAP_ROWS - 2, tileY));
    const dist = Math.hypot(clampedX + 0.5 - this.player.x, clampedY + 0.5 - this.player.y);

    if (dist <= 2.35) {
      this.faceTowards(clampedX + 0.5, clampedY + 0.5);
      this.interactAtTile(clampedX, clampedY);
    } else {
      // Smoothly walk towards clicked tile and interact once arrived!
      this.walkTarget = {
        x: clampedX + 0.5,
        y: clampedY + 0.5,
        actionTile: { x: clampedX, y: clampedY },
      };
    }
  }

  private faceTowards(wx: number, wy: number) {
    const dx = wx - this.player.x;
    const dy = wy - this.player.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.player.dir = dx < 0 ? 'left' : 'right';
    } else {
      this.player.dir = dy < 0 ? 'up' : 'down';
    }
  }

  public update(dt: number) {
    const clampedDt = Math.min(dt, 0.05);
    this.animTime += clampedDt;

    // Update ambient weather / chimney smoke / particles even on title screen!
    this.updateAmbientEffects(clampedDt);
    this.updateParticles(clampedDt);
    this.updateAnimals(clampedDt);
    this.updateNpcs(clampedDt);

    if (this.toast) {
      this.toast.timer -= clampedDt;
      if (this.toast.timer <= 0) {
        this.toast = null;
        this.emitSnapshot(true);
      }
    }

    if (this.dialogue) {
      this.dialogue.timer -= clampedDt;
      if (this.dialogue.timer <= 0) {
        this.dialogue = null;
        this.emitSnapshot(true);
      }
    }

    if (this.phase === 'playing' && this.activeModal === 'none') {
      this.updatePlayer(clampedDt);
      // Gentle cozy time progression (~3.5 mins per game day from 6:30am to 11pm)
      this.timeMinutes += clampedDt * 4.2;
      if (this.timeMinutes >= 1380) {
        this.sleepToNextDay();
      }
      this.updateHintText();
      this.syncAudioContext();
    }

    this.snapTimer += clampedDt;
    if (this.snapTimer >= 0.2) {
      this.snapTimer = 0;
      this.emitSnapshot(false);
    }
  }

  private updatePlayer(dt: number) {
    if (this.player.swingTimer > 0) {
      this.player.swingTimer = Math.max(0, this.player.swingTimer - dt);
    }

    let vx = 0;
    let vy = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) vy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) vy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) vx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) vx += 1;

    if (vx === 0 && vy === 0 && this.walkTarget) {
      const dx = this.walkTarget.x - this.player.x;
      const dy = this.walkTarget.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= (this.walkTarget.actionTile ? 1.35 : 0.15)) {
        const action = this.walkTarget.actionTile;
        this.walkTarget = null;
        if (action) {
          this.faceTowards(action.x + 0.5, action.y + 0.5);
          this.interactAtTile(action.x, action.y);
        }
      } else {
        vx = dx / dist;
        vy = dy / dist;
      }
    }

    const len = Math.hypot(vx, vy);
    if (len > 0.01) {
      vx /= len;
      vy /= len;
      const speed = 4.9;
      const nx = this.player.x + vx * speed * dt;
      const ny = this.player.y + vy * speed * dt;

      let moved = false;
      if (!isTileSolid(nx, this.player.y, this.terrain, this.animals)) {
        this.player.x = nx;
        moved = true;
      }
      if (!isTileSolid(this.player.x, ny, this.terrain, this.animals)) {
        this.player.y = ny;
        moved = true;
      }

      if (!moved && this.walkTarget) {
        // Reached wall/stall edge—trigger action if close enough!
        const action = this.walkTarget.actionTile;
        this.walkTarget = null;
        if (action && Math.hypot(action.x + 0.5 - this.player.x, action.y + 0.5 - this.player.y) <= 2.4) {
          this.faceTowards(action.x + 0.5, action.y + 0.5);
          this.interactAtTile(action.x, action.y);
        }
      }

      this.player.moving = moved;
      this.player.animFrame += dt * 7.5;
      if (Math.abs(vx) > Math.abs(vy)) {
        this.player.dir = vx < 0 ? 'left' : 'right';
      } else {
        this.player.dir = vy < 0 ? 'up' : 'down';
      }

      this.stepSoundTimer -= dt;
      if (moved && this.stepSoundTimer <= 0) {
        this.stepSoundTimer = 0.28;
        audio.playStep();
      }
    } else {
      this.player.moving = false;
      this.player.animFrame = 0;
    }

    // Gentle porch rest stamina recovery near farmhouse
    const c = BUILDING_ZONES.cottage;
    if (!this.player.moving && Math.hypot(this.player.x - (c.doorX + 0.5), this.player.y - (c.doorY + 0.5)) < 1.6) {
      this.player.stamina = Math.min(this.player.maxStamina, this.player.stamina + dt * 4);
    }
  }

  private updateAnimals(dt: number) {
    const sleeping = this.timeMinutes >= 1230;
    for (const a of this.animals) {
      if (a.moodTimer > 0 && a.moodBubble !== 'produce') {
        a.moodTimer -= dt;
        if (a.moodTimer <= 0) a.moodBubble = undefined;
      }
      if (a.hasProduce) {
        a.moodBubble = 'produce';
      } else if (!a.fedToday && a.moodBubble !== 'heart') {
        a.moodBubble = 'hungry';
      }

      if (sleeping) {
        a.moving = false;
        continue;
      }

      a.moveTimer -= dt;
      if (a.moveTimer <= 0) {
        a.moveTimer = 2.4 + Math.random() * 4.2;
        a.tx = PASTURE_BOUNDS.minX + Math.random() * (PASTURE_BOUNDS.maxX - PASTURE_BOUNDS.minX);
        a.ty = PASTURE_BOUNDS.minY + Math.random() * (PASTURE_BOUNDS.maxY - PASTURE_BOUNDS.minY);
      }

      const dx = a.tx - a.x;
      const dy = a.ty - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.08) {
        const spd = a.type === 'cow' ? 0.65 : a.type === 'sheep' ? 0.72 : 0.95;
        a.x += (dx / d) * spd * dt;
        a.y += (dy / d) * spd * dt;
        a.dir = dx < 0 ? 'left' : 'right';
        a.moving = true;
        a.animFrame += dt * 4.5;
      } else {
        a.moving = false;
        a.animFrame = 0;
      }
    }
  }

  private updateNpcs(dt: number) {
    for (const npc of this.npcs) {
      if (npc.greetTimer > 0) npc.greetTimer -= dt;
      if (!npc.roams || npc.tx === undefined || npc.ty === undefined || npc.moveTimer === undefined) continue;
      npc.moveTimer -= dt;
      if (npc.moveTimer <= 0) {
        npc.moveTimer = 3.5 + Math.random() * 5;
        npc.tx = 24 + Math.random() * 9.5;
        npc.ty = 8.2 + Math.random() * 4.2;
        // Keep away from fountain
        if (Math.hypot(npc.tx - 29, npc.ty - 11) < 2.2) {
          npc.tx = 25.5;
        }
      }
      const dx = npc.tx - npc.x;
      const dy = npc.ty - npc.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.1) {
        npc.x += (dx / d) * 1.15 * dt;
        npc.y += (dy / d) * 1.15 * dt;
        npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
      }
    }
  }

  private updateAmbientEffects(dt: number) {
    // Cozy cottage chimney smoke
    this.smokeTimer -= dt;
    if (this.smokeTimer <= 0) {
      this.smokeTimer = 0.55;
      this.particles.push({
        x: (BUILDING_ZONES.cottage.x + 1.4) * 16,
        y: (BUILDING_ZONES.cottage.y - 0.1) * 16,
        vx: 4 + Math.random() * 5,
        vy: -12 - Math.random() * 6,
        life: 0,
        maxLife: 2.2,
        size: 3,
        color: '#f2efe9',
        kind: 'smoke',
      });
    }

    // Seasonal weather particles
    this.ambientTimer -= dt;
    const isRain = this.weather === 'rainy';
    const isSnow = this.weather === 'snowy';
    const isFest = Boolean(this.getActiveFestival());
    const interval = isRain ? 0.03 : isSnow ? 0.08 : isFest ? 0.14 : 0.32;

    if (this.ambientTimer <= 0 && this.particles.length < 180) {
      this.ambientTimer = interval;
      const wx = Math.random() * MAP_COLS * 16;
      const wy = Math.random() * MAP_ROWS * 16;

      if (isRain) {
        this.particles.push({
          x: wx,
          y: -8 + Math.random() * 200,
          vx: -28,
          vy: 150,
          life: 0,
          maxLife: 1.4,
          size: 1,
          color: '#b8e3ff',
          kind: 'rain',
        });
      } else if (isSnow) {
        this.particles.push({
          x: wx,
          y: -6 + Math.random() * 160,
          vx: -10 + Math.random() * 20,
          vy: 18 + Math.random() * 12,
          life: 0,
          maxLife: 4.5,
          size: Math.random() > 0.5 ? 2 : 1,
          color: '#ffffff',
          kind: 'snow',
        });
      } else if (this.season === 'spring') {
        this.particles.push({
          x: wx,
          y: -6 + Math.random() * 140,
          vx: 10 + Math.random() * 12,
          vy: 14 + Math.random() * 10,
          life: 0,
          maxLife: 4.5,
          size: 2,
          color: Math.random() > 0.35 ? '#ffb7d2' : '#ffe4ef',
          kind: 'petal',
        });
      } else if (this.season === 'autumn') {
        this.particles.push({
          x: wx,
          y: -6 + Math.random() * 140,
          vx: 12 + Math.random() * 14,
          vy: 16 + Math.random() * 12,
          life: 0,
          maxLife: 4.2,
          size: 2,
          color: Math.random() > 0.5 ? '#e67822' : '#d94832',
          kind: 'leaf',
        });
      } else if (this.season === 'summer' && (this.timeMinutes >= 1020 || isFest)) {
        this.particles.push({
          x: wx,
          y: wy,
          vx: -6 + Math.random() * 12,
          vy: -6 + Math.random() * 12,
          life: 0,
          maxLife: 3.6,
          size: 2,
          color: '#ffe86e',
          kind: 'firefly',
        });
      }
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.gravity) p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'petal' || p.kind === 'leaf' || p.kind === 'snow') {
        p.x += Math.sin(this.animTime * 2 + i) * 8 * dt;
      }
      if (p.kind === 'smoke') {
        p.size = 3 + (p.life / p.maxLife) * 4;
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.life += dt;
      f.y -= 18 * dt;
      if (f.life >= f.maxLife) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private spawnBurst(tx: number, ty: number, color: string, kind: Particle['kind'] = 'pixel', count = 6) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.6;
      const spd = 20 + Math.random() * 34;
      this.particles.push({
        x: (tx + 0.5) * 16,
        y: (ty + 0.5) * 16,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 22,
        gravity: 95,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
        size: 2,
        color,
        kind,
      });
    }
  }

  private addFloatingText(wx: number, wy: number, text: string, color = '#fff7e0') {
    this.floatingTexts.push({
      x: wx * 16,
      y: wy * 16,
      text,
      color,
      life: 0,
      maxLife: 1.3,
    });
  }

  private pushToast(text: string, tone: 'gold' | 'info' | 'green' = 'info') {
    this.toastCounter++;
    this.toast = { id: this.toastCounter, text, tone, timer: 3.6 };
    this.emitSnapshot(true);
  }

  public getPlotAt(tx: number, ty: number): SoilPlot | undefined {
    return this.plots.find((p) => p.x === tx && p.y === ty);
  }

  private updateHintText() {
    const t = this.hoverTile ?? this.getFacingTile();
    let hint = '';

    // Check stall / landmark
    const c = BUILDING_ZONES.cottage;
    if (t.x >= c.x && t.x < c.x + c.w && t.y >= c.y && t.y <= c.y + c.h) {
      hint = 'Click cottage to Sleep & Save';
    } else if (t.x >= BUILDING_ZONES.well.x && t.x < BUILDING_ZONES.well.x + 2 && t.y >= BUILDING_ZONES.well.y && t.y < BUILDING_ZONES.well.y + 2) {
      hint = 'Well — Refill Watering Can';
    } else if (t.x === BUILDING_ZONES.shippingBin.x && t.y === BUILDING_ZONES.shippingBin.y) {
      hint = 'Shipping Crate — Quick-sell overnight';
    } else if (t.x >= BUILDING_ZONES.trough.x && t.x < BUILDING_ZONES.trough.x + 2 && t.y === BUILDING_ZONES.trough.y) {
      hint = `Barn Trough (${this.troughHay}/${MAX_TROUGH_HAY} Hay)`;
    } else if (t.x >= BUILDING_ZONES.noticeBoard.x && t.x < BUILDING_ZONES.noticeBoard.x + 2 && t.y <= BUILDING_ZONES.noticeBoard.y + 1 && t.y >= BUILDING_ZONES.noticeBoard.y - 1) {
      hint = 'Notice Board — Daily Quests & Festivals';
    } else if (this.isInZone(t.x, t.y, BUILDING_ZONES.stallSeeds)) {
      hint = "Mira's Seeds & Tool Upgrades";
    } else if (this.isInZone(t.x, t.y, BUILDING_ZONES.stallSell)) {
      hint = "Oren's Market — Sell Harvest & Goods";
    } else if (this.isInZone(t.x, t.y, BUILDING_ZONES.stallLivestock)) {
      hint = "Bram's Livestock — Adopt Animals";
    } else if (this.isInZone(t.x, t.y, BUILDING_ZONES.stallArtisan)) {
      hint = "Pip's Bakery — Craft Artisan Goods";
    } else {
      const plot = this.getPlotAt(t.x, t.y);
      if (plot) {
        if (plot.ready && plot.cropId) {
          hint = `Harvest ripe ${CROPS[plot.cropId].name}`;
        } else if (plot.cropId) {
          const def = CROPS[plot.cropId];
          hint = `${def.name} (${plot.growthDay}/${def.growthDays}d) · ${plot.watered ? 'Watered' : 'Needs water'}`;
        } else if (plot.tilled) {
          hint = plot.watered ? 'Watered soil — Plant seeds' : 'Tilled soil — Water or plant';
        } else {
          hint = 'Farm soil — Till with Hoe';
        }
      }
    }
    this.hintText = hint;
  }

  private isInZone(tx: number, ty: number, z: { x: number; y: number; w: number; h: number }) {
    return tx >= z.x && tx < z.x + z.w && ty >= z.y && ty < z.y + z.h;
  }

  public interactAtTile(tx: number, ty: number) {
    // 1. Check animals first (easy forgiving click hitbox!)
    const hitAnimal = this.animals.find((a) => Math.hypot(a.x - (tx + 0.5), a.y - (ty + 0.5)) < 1.15);
    if (hitAnimal) {
      this.interactWithAnimal(hitAnimal);
      return;
    }

    // 2. Check Cottage Door -> Sleep!
    const c = BUILDING_ZONES.cottage;
    if (tx >= c.x && tx < c.x + c.w && ty >= c.y && ty <= c.y + c.h) {
      this.sleepToNextDay();
      return;
    }

    // 3. Check Well or River water -> Refill watering can
    if (
      (tx >= BUILDING_ZONES.well.x - 1 && tx <= BUILDING_ZONES.well.x + 2 && ty >= BUILDING_ZONES.well.y - 1 && ty <= BUILDING_ZONES.well.y + 2 && this.terrain[ty]?.[tx] !== 'farm_soil') ||
      this.terrain[ty]?.[tx] === 'water'
    ) {
      this.player.waterLevel = this.player.maxWaterLevel;
      audio.playWater();
      this.spawnBurst(tx, ty, '#94dbff', 'water', 8);
      this.addFloatingText(this.player.x, this.player.y - 1.2, 'Can refilled!', '#b8ebff');
      this.emitSnapshot(true);
      return;
    }

    // 4. Barn Feeding Trough
    const tr = BUILDING_ZONES.trough;
    if (tx >= tr.x && tx < tr.x + tr.w && ty >= tr.y - 1 && ty <= tr.y + 1) {
      if (this.troughHay >= MAX_TROUGH_HAY) {
        this.pushToast('The feeding trough is already full of fresh hay!', 'info');
      } else if ((this.player.inventory.hay ?? 0) > 0) {
        const take = Math.min(this.player.inventory.hay ?? 0, MAX_TROUGH_HAY - this.troughHay);
        this.player.inventory.hay = (this.player.inventory.hay ?? 0) - take;
        if ((this.player.inventory.hay ?? 0) <= 0) delete this.player.inventory.hay;
        this.troughHay += take;
        this.feedHungryAnimalsFromTrough();
        audio.playPlant();
        this.spawnBurst(tr.x + 0.5, tr.y, '#f4ca52', 'pixel', 8);
        this.addFloatingText(tr.x + 0.8, tr.y - 0.5, `+${take} Hay`, '#ffe380');
        this.emitSnapshot(true);
      } else {
        this.pushToast("You're out of hay! Buy Hay Bundles from Mira or Bram.", 'info');
      }
      return;
    }

    // 5. Shipping Bin (quick-sell crops/produce/artisan)
    const sb = BUILDING_ZONES.shippingBin;
    if (tx === sb.x && ty === sb.y) {
      this.setModal('market_sell');
      return;
    }

    // 6. Village Quest Notice Board
    const nb = BUILDING_ZONES.noticeBoard;
    if (tx >= nb.x && tx < nb.x + nb.w && ty >= nb.y - 1 && ty <= nb.y + 1) {
      this.setModal('quests');
      return;
    }

    // 7. Market Stalls
    if (this.isInZone(tx, ty, BUILDING_ZONES.stallSeeds)) {
      this.setModal('market_seeds');
      return;
    }
    if (this.isInZone(tx, ty, BUILDING_ZONES.stallSell)) {
      this.setModal('market_sell');
      return;
    }
    if (this.isInZone(tx, ty, BUILDING_ZONES.stallLivestock)) {
      this.setModal('market_livestock');
      return;
    }
    if (this.isInZone(tx, ty, BUILDING_ZONES.stallArtisan)) {
      this.setModal('market_artisan');
      return;
    }

    // 8. Check NPCs
    const npc = this.npcs.find((n) => Math.hypot(n.x - (tx + 0.5), n.y - (ty + 0.5)) < 1.25);
    if (npc) {
      if (npc.stallModal) {
        this.setModal(npc.stallModal);
      } else {
        const line = npc.lines[Math.floor(Math.random() * npc.lines.length)];
        this.dialogue = { speaker: npc.name, role: npc.role, text: line, timer: 5.5 };
        audio.playClick();
        this.emitSnapshot(true);
      }
      return;
    }

    // 9. Farm Soil Plots (smart context-sensitive + equipped tool!)
    const plot = this.getPlotAt(tx, ty);
    if (plot) {
      this.interactWithPlot(plot);
      return;
    }
  }

  private interactWithAnimal(animal: AnimalEntity) {
    let acted = false;
    // Collect produce if ready!
    if (animal.hasProduce) {
      const def = ANIMALS[animal.type];
      const isGold = animal.hearts >= 30 && Math.random() < 0.65;
      const itemId: ItemId = isGold ? def.goldProduceId : def.produceId;
      this.addItem(itemId, 1);
      animal.hasProduce = false;
      animal.daysSinceProduce = 0;
      animal.moodBubble = 'heart';
      animal.moodTimer = 1.6;
      audio.playHarvest();
      this.spawnBurst(animal.x, animal.y - 0.5, isGold ? '#ffe366' : '#fff8e8', 'sparkle', 8);
      this.addFloatingText(animal.x, animal.y - 1.1, `+1 ${ITEMS[itemId].name}`, isGold ? '#ffe066' : '#fff8e8');
      this.advanceQuest('collect', 1);
      acted = true;
    }

    // Feed by hand if hungry and holding hay or carrying hay
    if (!animal.fedToday && (this.player.selectedTool === 'hay' || (this.player.inventory.hay ?? 0) > 0)) {
      if ((this.player.inventory.hay ?? 0) > 0) {
        this.player.inventory.hay = (this.player.inventory.hay ?? 0) - 1;
        if ((this.player.inventory.hay ?? 0) <= 0) delete this.player.inventory.hay;
        animal.fedToday = true;
        animal.hearts = Math.min(50, animal.hearts + 4);
        animal.moodBubble = 'heart';
        animal.moodTimer = 1.6;
        audio.playAnimal(animal.type);
        this.addFloatingText(animal.x, animal.y - 0.9, 'Fed!', '#fae07a');
        acted = true;
      }
    }

    // Pet for heart affection!
    if (!animal.pettedToday) {
      animal.pettedToday = true;
      animal.hearts = Math.min(50, animal.hearts + 5);
      animal.moodBubble = 'heart';
      animal.moodTimer = 1.8;
      audio.playAnimal(animal.type);
      audio.playHeart();
      this.particles.push({
        x: animal.x * 16,
        y: (animal.y - 0.9) * 16,
        vx: 0,
        vy: -22,
        life: 0,
        maxLife: 1.2,
        size: 6,
        color: '#e84a5f',
        kind: 'heart',
      });
      this.addFloatingText(animal.x, animal.y - 1.35, `♥ ${animal.name}`, '#ffb0be');
      this.advanceQuest('pet', 1);
      acted = true;
    }

    if (!acted) {
      audio.playAnimal(animal.type);
      this.addFloatingText(animal.x, animal.y - 1.1, `${animal.name} (${Math.floor(animal.hearts / 10)}/5 ♥)`, '#fff4d9');
    }

    this.emitSnapshot(true);
  }

  private getToolAffectedPlots(centerX: number, centerY: number, tier: 1 | 2 | 3): SoilPlot[] {
    const out: SoilPlot[] = [];
    if (tier === 1) {
      const p = this.getPlotAt(centerX, centerY);
      if (p) out.push(p);
    } else if (tier === 2) {
      // 3x1 row oriented with player facing direction
      const horiz = this.player.dir === 'left' || this.player.dir === 'right';
      for (let i = -1; i <= 1; i++) {
        const p = this.getPlotAt(horiz ? centerX : centerX + i, horiz ? centerY + i : centerY);
        if (p) out.push(p);
      }
    } else {
      // 3x3 patch!
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const p = this.getPlotAt(centerX + dx, centerY + dy);
          if (p) out.push(p);
        }
      }
    }
    return out;
  }

  private interactWithPlot(plot: SoilPlot) {
    // Always prioritize harvesting ripe crops regardless of held tool!
    if (plot.ready && plot.cropId) {
      const def = CROPS[plot.cropId];
      this.addItem(plot.cropId, 1);
      this.stats.cropsHarvested++;
      this.player.swingTool = 'hand';
      this.player.swingTimer = 0.2;
      audio.playHarvest();
      this.spawnBurst(plot.x, plot.y, def.primaryColor, 'sparkle', 8);
      this.addFloatingText(plot.x + 0.5, plot.y, `+1 ${def.name}`, '#fff7d6');
      if (def.regrows) {
        plot.ready = false;
        plot.growthDay = Math.max(0, def.growthDays - (def.regrowDays ?? 2));
      } else {
        plot.cropId = undefined;
        plot.growthDay = 0;
        plot.ready = false;
      }
      this.advanceQuest('harvest', 1);
      this.emitSnapshot(true);
      return;
    }

    const tool = this.player.selectedTool;

    // Till soil
    if (tool === 'hoe' || (!plot.tilled && tool === 'hand')) {
      const targets = this.getToolAffectedPlots(plot.x, plot.y, tool === 'hoe' ? this.player.hoeTier : 1);
      let tilledAny = false;
      for (const t of targets) {
        if (!t.tilled && !t.cropId) {
          if (this.player.stamina < 2) {
            this.pushToast('Too tired! Rest on the cottage porch or sleep to restore stamina.', 'info');
            return;
          }
          t.tilled = true;
          t.watered = this.weather === 'rainy';
          this.player.stamina = Math.max(0, this.player.stamina - 2);
          this.spawnBurst(t.x, t.y, '#8a5832', 'pixel', 5);
          tilledAny = true;
        }
      }
      if (tilledAny) {
        this.player.swingTool = 'hoe';
        this.player.swingTimer = 0.24;
        audio.playTill();
        this.emitSnapshot(true);
      }
      return;
    }

    // Plant seed
    if (tool === 'seed') {
      const seedId = this.player.selectedSeed;
      const seedItem: ItemId = `seed_${seedId}`;
      const def = CROPS[seedId];
      if (!plot.tilled) {
        // Smart auto-till if stamina allows!
        if (this.player.stamina >= 2) {
          plot.tilled = true;
          this.player.stamina -= 2;
        }
      }
      if (plot.cropId) {
        // Try watering if unwatered
        if (!plot.watered && this.player.waterLevel > 0) {
          this.waterPlotSingle(plot);
        }
        return;
      }
      if (def.season !== this.season) {
        this.pushToast(`${def.name} grows in ${SEASON_LABELS[def.season]}! Try a ${SEASON_LABELS[this.season]} seed.`, 'info');
        return;
      }
      if ((this.player.inventory[seedItem] ?? 0) <= 0) {
        this.pushToast(`Out of ${def.name} Seeds! Visit Mira's Seed Stall in the village.`, 'info');
        return;
      }
      this.player.inventory[seedItem] = (this.player.inventory[seedItem] ?? 0) - 1;
      if ((this.player.inventory[seedItem] ?? 0) <= 0) delete this.player.inventory[seedItem];
      plot.cropId = seedId;
      plot.growthDay = 0;
      plot.ready = false;
      this.player.swingTool = 'seed';
      this.player.swingTimer = 0.18;
      audio.playPlant();
      this.spawnBurst(plot.x, plot.y, '#a4e378', 'pixel', 5);
      this.advanceQuest('plant', 1);
      this.emitSnapshot(true);
      return;
    }

    // Water soil (or smart-water with hand if tilled & unwatered)
    if (tool === 'watering_can' || (tool === 'hand' && plot.tilled && !plot.watered)) {
      if (this.player.waterLevel <= 0) {
        this.pushToast('Watering can is empty! Click the stone well or brook to refill.', 'info');
        return;
      }
      const targets = this.getToolAffectedPlots(
        plot.x,
        plot.y,
        tool === 'watering_can' ? this.player.wateringCanTier : 1,
      );
      let wateredAny = false;
      for (const t of targets) {
        if (t.tilled && !t.watered && this.player.waterLevel > 0) {
          this.waterPlotSingle(t, false);
          wateredAny = true;
        }
      }
      if (wateredAny) {
        this.player.swingTool = 'watering_can';
        this.player.swingTimer = 0.25;
        audio.playWater();
        this.emitSnapshot(true);
      }
    }
  }

  private waterPlotSingle(plot: SoilPlot, emit = true) {
    if (this.player.stamina < 1) {
      this.pushToast('Too tired! Sleep at your cottage to restore stamina.', 'info');
      return;
    }
    plot.watered = true;
    this.player.waterLevel = Math.max(0, this.player.waterLevel - 1);
    this.player.stamina = Math.max(0, this.player.stamina - 1);
    this.spawnBurst(plot.x, plot.y, '#7bd2ff', 'water', 6);
    this.advanceQuest('water', 1);
    if (emit) {
      audio.playWater();
      this.emitSnapshot(true);
    }
  }

  public addItem(itemId: ItemId, qty: number) {
    this.player.inventory[itemId] = (this.player.inventory[itemId] ?? 0) + qty;
  }

  public buyItem(itemId: ItemId, qty = 1): boolean {
    const def = ITEMS[itemId];
    if (!def || !def.buyPrice) return false;
    const cost = def.buyPrice * qty;
    if (this.player.gold < cost) {
      this.pushToast(`Need ${cost}g to buy ${qty}× ${def.name}.`, 'info');
      return false;
    }
    this.player.gold -= cost;
    this.addItem(itemId, qty);
    if (def.category === 'seed' && def.cropId) {
      this.player.selectedSeed = def.cropId;
    }
    audio.playCoin();
    this.addFloatingText(this.player.x, this.player.y - 1.2, `-${cost}g`, '#ffd8a8');
    this.saveGame();
    this.emitSnapshot(true);
    return true;
  }

  public buyHayBundle(qty = 1): boolean {
    const cost = HAY_PRICE * qty;
    if (this.player.gold < cost) return false;
    this.player.gold -= cost;
    this.addItem('hay', qty);
    audio.playCoin();
    this.saveGame();
    this.emitSnapshot(true);
    return true;
  }

  public upgradeTool(which: 'watering_can' | 'hoe'): boolean {
    const current = which === 'watering_can' ? this.player.wateringCanTier : this.player.hoeTier;
    if (current >= 3) return false;
    if (which === 'watering_can') {
      const next = TOOL_UPGRADES.watering_can.find((t) => t.tier === current + 1);
      if (!next) return false;
      if (this.player.gold < next.cost) {
        this.pushToast(`Need ${next.cost}g for ${next.name}!`, 'info');
        return false;
      }
      this.player.gold -= next.cost;
      this.player.wateringCanTier = next.tier;
      this.player.maxWaterLevel = next.capacity;
      this.player.waterLevel = this.player.maxWaterLevel;
      audio.playQuestComplete();
      this.pushToast(`Upgraded to ${next.name}!`, 'gold');
    } else {
      const next = TOOL_UPGRADES.hoe.find((t) => t.tier === current + 1);
      if (!next) return false;
      if (this.player.gold < next.cost) {
        this.pushToast(`Need ${next.cost}g for ${next.name}!`, 'info');
        return false;
      }
      this.player.gold -= next.cost;
      this.player.hoeTier = next.tier;
      audio.playQuestComplete();
      this.pushToast(`Upgraded to ${next.name}!`, 'gold');
    }
    this.saveGame();
    this.emitSnapshot(true);
    return true;
  }

  public sellItem(itemId: ItemId, qty = 1): number {
    const have = this.player.inventory[itemId] ?? 0;
    const sellQty = Math.min(have, qty);
    if (sellQty <= 0) return 0;

    const { unitPrice } = getItemSellPrice(itemId, this.hotDemand, this.getActiveFestival());
    const earned = unitPrice * sellQty;
    this.player.inventory[itemId] = have - sellQty;
    if ((this.player.inventory[itemId] ?? 0) <= 0) delete this.player.inventory[itemId];

    this.player.gold += earned;
    this.todayEarnings += earned;
    this.stats.totalEarned += earned;
    this.stats.itemsSold += sellQty;
    this.player.reputation += sellQty;
    audio.playCoin();
    this.spawnBurst(this.player.x, this.player.y - 0.5, '#ffe066', 'coin', Math.min(8, sellQty + 2));
    this.addFloatingText(this.player.x, this.player.y - 1.3, `+${earned}g`, '#ffe873');
    this.advanceQuest('sell_gold', earned);
    this.saveGame();
    this.emitSnapshot(true);
    return earned;
  }

  public sellAllGoods(): number {
    let total = 0;
    for (const [key, qty] of Object.entries(this.player.inventory)) {
      const id = key as ItemId;
      if (!qty || qty <= 0) continue;
      const def = ITEMS[id];
      if (!def || def.category === 'seed' || def.category === 'supply') continue;
      total += this.sellItem(id, qty);
    }
    if (total > 0) {
      this.pushToast(`Sold market haul for ${total}g!`, 'gold');
    }
    return total;
  }

  public adoptAnimal(type: AnimalType): boolean {
    if (this.animals.length >= MAX_ANIMALS) {
      this.pushToast('Your barn pasture is comfortably full (10 animals max).', 'info');
      return false;
    }
    const def = ANIMALS[type];
    if (this.player.gold < def.cost) {
      this.pushToast(`Need ${def.cost}g to adopt a ${def.name}.`, 'info');
      return false;
    }
    this.player.gold -= def.cost;
    const names = ANIMAL_NAMES[type];
    const used = new Set(this.animals.map((a) => a.name));
    const name = names.find((n) => !used.has(n)) ?? `${def.name} ${this.animals.length + 1}`;
    const x = PASTURE_BOUNDS.minX + 0.8 + Math.random() * (PASTURE_BOUNDS.maxX - PASTURE_BOUNDS.minX - 1.6);
    const y = PASTURE_BOUNDS.minY + 0.3 + Math.random() * (PASTURE_BOUNDS.maxY - PASTURE_BOUNDS.minY - 0.6);
    this.animals.push({
      id: `ani_${Date.now()}_${Math.random()}`,
      name,
      type,
      x,
      y,
      tx: x,
      ty: y,
      dir: 'right',
      moveTimer: 2,
      moving: false,
      animFrame: 0,
      hearts: 8,
      fedToday: true,
      pettedToday: false,
      daysSinceProduce: 0,
      hasProduce: false,
      moodBubble: 'heart',
      moodTimer: 3,
    });
    this.stats.animalsAdopted++;
    audio.playAnimal(type);
    audio.playHeart();
    this.pushToast(`${name} the ${def.name} joined your barn pasture!`, 'green');
    this.saveGame();
    this.emitSnapshot(true);
    return true;
  }

  public canCraftRecipe(recipeId: ArtisanId): { can: boolean; missingLabel?: string; matchedItems: ItemId[] } {
    const recipe = ARTISAN_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return { can: false, matchedItems: [] };
    const matched: ItemId[] = [];
    const usedCounts: Partial<Record<ItemId, number>> = {};

    for (const ing of recipe.ingredients) {
      let candidates: ItemId[] = [ing.itemId];
      if (EGG_ITEMS.includes(ing.itemId)) {
        candidates = EGG_ITEMS;
      } else if (recipe.ingredients.length === 1 && ARTISAN_ALTS[recipeId]) {
        candidates = ARTISAN_ALTS[recipeId];
      } else if (ing.itemId === 'wheat' || ing.itemId === 'pumpkin') {
        candidates = ARTISAN_ALTS[recipeId] ?? [ing.itemId];
      }

      const found = candidates.find((cid) => (this.player.inventory[cid] ?? 0) - (usedCounts[cid] ?? 0) >= ing.qty);
      if (!found) {
        return {
          can: false,
          missingLabel: `Need ${ing.qty}× ${ITEMS[ing.itemId].name}${candidates.length > 1 ? ' (or seasonal alt)' : ''}`,
          matchedItems: [],
        };
      }
      usedCounts[found] = (usedCounts[found] ?? 0) + ing.qty;
      matched.push(found);
    }

    return { can: true, matchedItems: matched };
  }

  public craftArtisan(recipeId: ArtisanId): boolean {
    const check = this.canCraftRecipe(recipeId);
    if (!check.can) {
      this.pushToast(check.missingLabel ?? 'Missing ingredients.', 'info');
      return false;
    }
    for (const cid of check.matchedItems) {
      this.player.inventory[cid] = (this.player.inventory[cid] ?? 0) - 1;
      if ((this.player.inventory[cid] ?? 0) <= 0) delete this.player.inventory[cid];
    }
    this.addItem(recipeId, 1);
    this.stats.artisanCrafted++;
    this.player.reputation += 8;
    audio.playCraft();
    this.pushToast(`Crafted ${ITEMS[recipeId].name}!`, 'gold');
    this.advanceQuest('craft', 1);
    this.saveGame();
    this.emitSnapshot(true);
    return true;
  }

  private advanceQuest(kind: QuestKind, amount: number) {
    let anyJustDone = false;
    for (const q of this.quests) {
      if (q.claimed || q.kind !== kind) continue;
      const before = q.progress;
      q.progress = Math.min(q.target, q.progress + amount);
      if (before < q.target && q.progress >= q.target) {
        anyJustDone = true;
        this.pushToast(`Quest complete: ${q.title}! Claim reward on the Quest Board.`, 'gold');
      }
    }
    if (anyJustDone) {
      audio.playQuestComplete();
    }
  }

  public claimQuest(questId: string) {
    const q = this.quests.find((item) => item.id === questId);
    if (!q || q.claimed || q.progress < q.target) return;
    q.claimed = true;
    this.player.gold += q.rewardGold;
    this.player.reputation += q.rewardRep;
    this.todayEarnings += q.rewardGold;
    this.stats.totalEarned += q.rewardGold;
    this.stats.questsCompleted++;
    this.todayQuestsDone++;
    audio.playCoin();
    this.addFloatingText(this.player.x, this.player.y - 1.3, `+${q.rewardGold}g`, '#ffe873');
    this.saveGame();
    this.emitSnapshot(true);
  }

  public claimDailyQuestBonus() {
    if (this.dailyBonusClaimed) return;
    if (!this.quests.every((q) => q.claimed)) return;
    this.dailyBonusClaimed = true;
    this.player.gold += 100;
    this.player.reputation += 25;
    this.todayEarnings += 100;
    this.stats.totalEarned += 100;
    audio.playQuestComplete();
    this.pushToast('Daily Chest Claimed: +100g & +25 Village Reputation!', 'gold');
    this.saveGame();
    this.emitSnapshot(true);
  }

  private feedHungryAnimalsFromTrough() {
    for (const a of this.animals) {
      if (!a.fedToday && this.troughHay > 0) {
        a.fedToday = true;
        this.troughHay--;
        if (a.moodBubble === 'hungry') a.moodBubble = undefined;
      }
    }
  }

  public sleepToNextDay() {
    const completedDay = this.day;
    const completedSeason = this.season;
    const questsDoneToday = this.todayQuestsDone;

    // 1. Auto-sell shipping bin
    let shippingGold = 0;
    for (const [k, v] of Object.entries(this.player.shippingBin)) {
      if (!v) continue;
      const { unitPrice } = getItemSellPrice(k as ItemId, this.hotDemand, this.getActiveFestival());
      shippingGold += unitPrice * v;
    }
    this.player.shippingBin = {};
    this.player.gold += shippingGold;
    this.stats.totalEarned += shippingGold;

    // 2. Advance day & season
    let nextDay = this.day + 1;
    let nextSeasonIdx = SEASONS.indexOf(this.season);
    let nextYear = this.year;
    let seasonChanged = false;
    if (nextDay > DAYS_PER_SEASON) {
      nextDay = 1;
      nextSeasonIdx = (nextSeasonIdx + 1) % SEASONS.length;
      if (nextSeasonIdx === 0) nextYear++;
      seasonChanged = true;
    }
    const nextSeason = SEASONS[nextSeasonIdx];
    const nextWeather = rollWeather(nextSeason, nextDay);

    // 3. Grow crops (rainy days auto-watered today!)
    let cropsMatured = 0;
    let compostRefund = 0;
    for (const p of this.plots) {
      if (p.cropId && !p.ready) {
        if (p.watered || this.weather === 'rainy') {
          p.growthDay++;
          const def = CROPS[p.cropId];
          if (p.growthDay >= def.growthDays) {
            p.ready = true;
            cropsMatured++;
          }
        }
      }
      // Season rollover: gracefully compost unripe out-of-season crops into gold so players never feel punished!
      if (seasonChanged && p.cropId && CROPS[p.cropId].season !== nextSeason) {
        compostRefund += Math.round(CROPS[p.cropId].seedPrice * 0.85);
        p.cropId = undefined;
        p.growthDay = 0;
        p.ready = false;
      }
      // Next day moisture from rain!
      p.watered = p.tilled && nextWeather === 'rainy';
    }
    if (compostRefund > 0) {
      this.player.gold += compostRefund;
    }

    // 4. Animals consume trough hay & produce morning goods
    let produceReady = 0;
    for (const a of this.animals) {
      if (!a.fedToday && this.troughHay > 0) {
        a.fedToday = true;
        this.troughHay--;
      }
      if (a.fedToday) {
        a.daysSinceProduce++;
        const def = ANIMALS[a.type];
        if (!a.hasProduce && a.daysSinceProduce >= def.produceDays) {
          a.hasProduce = true;
          produceReady++;
        }
      } else {
        a.hearts = Math.max(0, a.hearts - 2);
      }
      // Start fresh tomorrow
      a.fedToday = false;
      a.pettedToday = false;
      if (this.troughHay > 0) {
        a.fedToday = true;
        this.troughHay--;
      }
      a.moodBubble = a.hasProduce ? 'produce' : a.fedToday ? undefined : 'hungry';
    }

    // 5. Commit new day state
    this.day = nextDay;
    this.season = nextSeason;
    this.year = nextYear;
    this.weather = nextWeather;
    this.timeMinutes = 390; // 6:30 AM
    this.player.stamina = this.player.maxStamina;
    this.player.x = 5.5;
    this.player.y = 6.5;
    this.player.dir = 'down';
    this.walkTarget = null;
    this.activeModal = 'none';
    this.stats.daysPlayed++;
    this.hotDemand = rollHotDemand(nextSeason, nextDay);
    this.quests = generateDailyQuests(nextSeason, nextDay, this.animals.length);
    this.dailyBonusClaimed = false;
    this.todayEarnings = 0;
    this.todayQuestsDone = 0;

    // 6. Festival gift check!
    const fest = SEASONAL_EVENTS[nextSeason];
    let festivalToday = nextDay === fest.day ? fest : undefined;
    let festivalGiftNote: string | undefined;
    const festKey = `${nextYear}_${nextSeason}`;
    if (festivalToday && !this.claimedFestivals.includes(festKey)) {
      this.claimedFestivals.push(festKey);
      this.stats.festivalsAttended++;
      if (nextSeason === 'spring') {
        this.addItem('seed_strawberry', 3);
        this.player.gold += 80;
      } else if (nextSeason === 'summer') {
        this.addItem('seed_sunflower', 3);
        this.player.gold += 100;
      } else if (nextSeason === 'autumn') {
        this.addItem('seed_pumpkin', 2);
        this.player.gold += 120;
      } else {
        this.addItem('seed_winter_berry', 3);
        this.player.gold += 150;
      }
      festivalGiftNote = fest.giftText;
    }

    // Auto-select a seasonal seed if current seed is out of season
    if (CROPS[this.player.selectedSeed].season !== nextSeason) {
      this.player.selectedSeed = CROPS_BY_SEASON[nextSeason][0];
    }

    this.summary = {
      completedDay,
      completedSeason,
      nextDay,
      nextSeason,
      nextWeather,
      shippingGold,
      cropsMatured,
      produceReady,
      questsCompletedToday: questsDoneToday,
      seasonChanged,
      festivalToday,
      festivalGiftNote,
      compostRefund: compostRefund > 0 ? compostRefund : undefined,
    };
    this.phase = 'summary';
    this.syncAudioContext();
    audio.playNewDay();
    this.saveGame();
    this.emitSnapshot(true);
  }

  public startMorningFromSummary() {
    this.summary = null;
    this.phase = 'playing';
    audio.playClick();
    if (this.getActiveFestival()) {
      this.pushToast(`Today is ${this.getActiveFestival()!.name}! Visit the village market for festival bonuses!`, 'gold');
    } else if (this.weather === 'rainy') {
      this.pushToast('Gentle rain today — your crops are already watered!', 'info');
    }
    this.emitSnapshot(true);
  }

  public getSnapshot(): GameSnapshot {
    let shippingBinValue = 0;
    let shippingBinCount = 0;
    for (const [k, v] of Object.entries(this.player.shippingBin)) {
      if (!v) continue;
      shippingBinCount += v;
      shippingBinValue += getItemSellPrice(k as ItemId, this.hotDemand, this.getActiveFestival()).unitPrice * v;
    }

    return {
      phase: this.phase,
      hasSave: this.hasSaveData(),
      day: this.day,
      season: this.season,
      year: this.year,
      timeMinutes: this.timeMinutes,
      weather: this.weather,
      gold: this.player.gold,
      reputation: this.player.reputation,
      stamina: Math.round(this.player.stamina),
      maxStamina: this.player.maxStamina,
      waterLevel: this.player.waterLevel,
      maxWaterLevel: this.player.maxWaterLevel,
      wateringCanTier: this.player.wateringCanTier,
      hoeTier: this.player.hoeTier,
      selectedTool: this.player.selectedTool,
      selectedSeed: this.player.selectedSeed,
      inventory: { ...this.player.inventory },
      shippingBinValue,
      shippingBinCount,
      quests: this.quests.map((q) => ({ ...q })),
      dailyBonusClaimed: this.dailyBonusClaimed,
      hotDemand: [...this.hotDemand],
      animals: this.animals.map((a) => ({ ...a })),
      troughHay: this.troughHay,
      maxTroughHay: MAX_TROUGH_HAY,
      activeModal: this.activeModal,
      musicMuted: audio.isMusicMuted(),
      sfxMuted: audio.isSfxMuted(),
      inVillage: this.isPlayerInVillage(),
      activeFestival: this.getActiveFestival(),
      summary: this.summary,
      stats: { ...this.stats },
      hintText: this.hintText,
      toast: this.toast ? { id: this.toast.id, text: this.toast.text, tone: this.toast.tone } : null,
      dialogue: this.dialogue ? { speaker: this.dialogue.speaker, role: this.dialogue.role, text: this.dialogue.text } : null,
    };
  }

  private emitSnapshot(force: boolean) {
    void force;
    this.onSnapshot(this.getSnapshot());
  }
}

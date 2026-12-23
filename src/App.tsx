import { useEffect, useMemo, useRef, useState } from 'react';
import { DaySummaryModal } from './components/DaySummaryModal';
import { Hud } from './components/Hud';
import { InventoryModal } from './components/InventoryModal';
import { MarketModal } from './components/MarketModal';
import { QuestModal } from './components/QuestModal';
import { TitleScreen } from './components/TitleScreen';
import { FarmEngine } from './game/engine';
import { PixelRenderer } from './game/renderer';
import { sprites } from './game/sprites';
import { audio } from './game/audio';
import type { GameSnapshot } from './game/types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<FarmEngine | null>(null);
  const rendererRef = useRef<PixelRenderer | null>(null);
  const [snap, setSnap] = useState<GameSnapshot | null>(null);

  const icons = useMemo(() => {
    sprites.ensureInit();
    return sprites.getAllToolAndItemIcons();
  }, []);

  useEffect(() => {
    const engine = new FarmEngine((next) => setSnap(next));
    const renderer = new PixelRenderer();
    engineRef.current = engine;
    rendererRef.current = renderer;
    setSnap(engine.getSnapshot());

    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      engine.update(dt);
      if (canvasRef.current) {
        renderer.render(canvasRef.current, engine);
      }
      rafId = window.requestAnimationFrame(frame);
    };
    rafId = window.requestAnimationFrame(frame);

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(e.key)) {
        e.preventDefault();
      }
      engine.handleKeyDown(e.key);
    };
    const onKeyUp = (e: KeyboardEvent) => engine.handleKeyUp(e.key);

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      audio.stopMusic();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    const renderer = rendererRef.current;
    const canvas = canvasRef.current;
    if (!engine || !renderer || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    engine.hoverTile = renderer.screenToTile(e.clientX, e.clientY, rect, engine);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    const renderer = rendererRef.current;
    const canvas = canvasRef.current;
    if (!engine || !renderer || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const tile = renderer.screenToTile(e.clientX, e.clientY, rect, engine);
    engine.handleWorldClick(tile.x, tile.y);
  };

  const engine = engineRef.current;
  const isMarketOpen =
    snap !== null &&
    (snap.activeModal === 'market_seeds' ||
      snap.activeModal === 'market_sell' ||
      snap.activeModal === 'market_livestock' ||
      snap.activeModal === 'market_artisan');

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#1e241b]">
      <canvas
        ref={canvasRef}
        className="pixel-canvas block h-full w-full cursor-pointer"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerLeave={() => {
          if (engineRef.current) engineRef.current.hoverTile = null;
        }}
      />

      {snap?.phase === 'title' && (
        <TitleScreen
          hasSave={snap.hasSave}
          onStartNew={() => engine?.initNewWorldState(true)}
          onContinue={() => engine?.continueFromSave()}
        />
      )}

      {snap?.phase === 'playing' && (
        <Hud
          snap={snap}
          icons={icons}
          onSelectTool={(t, s) => engine?.selectTool(t, s)}
          onOpenModal={(m) => engine?.setModal(m)}
          onToggleMusic={() => engine?.toggleMusic()}
          onToggleSfx={() => engine?.toggleSfx()}
          onSleep={() => engine?.sleepToNextDay()}
          onDismissDialogue={() => engine?.dismissDialogue()}
          onVirtualMove={(d) => engine?.setVirtualMove(d)}
          onVirtualInteract={() => engine?.triggerVirtualInteract()}
        />
      )}

      {snap && isMarketOpen && engine && (
        <MarketModal
          snap={snap}
          icons={icons}
          onClose={() => engine.setModal('none')}
          onSwitchTab={(m) => engine.setModal(m)}
          onBuyItem={(id, qty) => engine.buyItem(id, qty)}
          onBuyHay={(qty) => engine.buyHayBundle(qty)}
          onUpgradeTool={(w) => engine.upgradeTool(w)}
          onSellItem={(id, qty) => engine.sellItem(id, qty)}
          onSellAll={() => engine.sellAllGoods()}
          onAdoptAnimal={(t) => engine.adoptAnimal(t)}
          onCraftArtisan={(id) => engine.craftArtisan(id)}
          canCraft={(id) => engine.canCraftRecipe(id)}
        />
      )}

      {snap?.activeModal === 'quests' && engine && (
        <QuestModal
          snap={snap}
          icons={icons}
          onClose={() => engine.setModal('none')}
          onClaimQuest={(id) => engine.claimQuest(id)}
          onClaimDailyBonus={() => engine.claimDailyQuestBonus()}
        />
      )}

      {snap?.activeModal === 'inventory' && engine && (
        <InventoryModal snap={snap} icons={icons} onClose={() => engine.setModal('none')} />
      )}

      {snap?.phase === 'summary' && snap.summary && engine && (
        <DaySummaryModal summary={snap.summary} onContinue={() => engine.startMorningFromSummary()} />
      )}
    </div>
  );
}

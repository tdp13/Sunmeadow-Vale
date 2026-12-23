import {
  Backpack,
  CloudRain,
  Moon,
  ScrollText,
  Snowflake,
  Sun,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { CROPS, CROPS_BY_SEASON, formatClock, SEASON_LABELS } from '../game/data';
import type { CropId, GameSnapshot, ModalType, ToolId } from '../game/types';

interface HudProps {
  snap: GameSnapshot;
  icons: Record<string, string>;
  onSelectTool: (tool: ToolId, seedId?: CropId) => void;
  onOpenModal: (modal: ModalType) => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onSleep: () => void;
  onDismissDialogue: () => void;
  onVirtualMove: (dir: 'up' | 'down' | 'left' | 'right' | null) => void;
  onVirtualInteract: () => void;
}

export function Hud({
  snap,
  icons,
  onSelectTool,
  onOpenModal,
  onToggleMusic,
  onToggleSfx,
  onSleep,
  onDismissDialogue,
  onVirtualMove,
  onVirtualInteract,
}: HudProps) {
  const readyQuests = snap.quests.filter((q) => !q.claimed && q.progress >= q.target).length;
  const seasonSeeds = CROPS_BY_SEASON[snap.season];
  const staminaPct = Math.round((snap.stamina / snap.maxStamina) * 100);
  const waterPct = Math.round((snap.waterLevel / snap.maxWaterLevel) * 100);

  const WeatherIcon =
    snap.weather === 'rainy'
      ? CloudRain
      : snap.weather === 'snowy'
        ? Snowflake
        : snap.weather === 'breezy'
          ? Wind
          : Sun;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-3">
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        {/* Left: Brand Crest, Season, Day, Clock, Gold & Stamina */}
        <div className="wood-bar pointer-events-auto flex items-center gap-3 px-3 py-1.5 text-[#fff6e0]">
          <div className="hidden h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 border-[#2b180e] bg-[#f4e6c9] sm:block">
            <img
              src="/src/assets/images/sunmeadow_vale_logo_1798034453581.jpg"
              alt="Sunmeadow Vale"
              referrerPolicy="no-referrer"
              className="h-full w-full scale-[1.32] object-cover object-[50%_46%]"
            />
          </div>
          <div className="flex flex-col leading-tight">
            <div className="flex items-center gap-1.5 text-sm font-bold whitespace-nowrap">
              <WeatherIcon className="h-4 w-4 text-[#ffd86b]" />
              <span>
                {SEASON_LABELS[snap.season]} · Day {snap.day}
              </span>
              {snap.activeFestival && (
                <span className="ml-1 text-xs text-[#ffe066]">Festival</span>
              )}
            </div>
            <div
              className="flex items-center gap-2 text-[11px] text-[#e6cca3] tabular-nums"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              <span>{formatClock(snap.timeMinutes)}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{snap.weather}</span>
              <span aria-hidden="true">·</span>
              <span>{snap.inVillage ? 'Village' : 'Farm'}</span>
            </div>
          </div>

          <div className="h-7 w-0.5 bg-[#3a2214]" />

          <div className="flex items-center gap-1.5 pr-1">
            <img src={icons.coin} alt="Gold" className="pixel-img h-5 w-5" />
            <span
              className="text-sm font-bold text-[#ffe370] tabular-nums"
              style={{ fontFamily: 'var(--font-pixel)' }}
            >
              {snap.gold}g
            </span>
          </div>

          <div className="hidden h-7 w-0.5 bg-[#3a2214] sm:block" />

          <div className="hidden flex-col gap-0.5 sm:flex">
            <div className="flex items-center justify-between gap-2 text-[10px] text-[#ecd5ad]">
              <span>Energy</span>
              <span className="tabular-nums">{snap.stamina}</span>
            </div>
            <div className="h-2 w-20 border border-[#2b180e] bg-[#362013]">
              <div
                className="h-full transition-[width] duration-150"
                style={{
                  width: `${staminaPct}%`,
                  backgroundColor: staminaPct < 25 ? '#d9534f' : '#6ec254',
                }}
              />
            </div>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenModal('quests')}
            className="pixel-btn relative flex cursor-pointer items-center gap-1.5 bg-[#f4e6c9] px-3 py-1.5 text-sm font-bold text-[#2b180e] whitespace-nowrap"
            title="Daily Quests & Festivals (Q)"
          >
            <ScrollText className="h-4 w-4 text-[#7c4d25]" />
            <span className="hidden sm:inline">Quests</span>
            {readyQuests > 0 && (
              <span
                className="flex h-4 min-w-4 items-center justify-center bg-[#d94d3f] px-1 text-[10px] text-white tabular-nums"
                style={{ fontFamily: 'var(--font-pixel)' }}
              >
                {readyQuests}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('inventory')}
            className="pixel-btn flex cursor-pointer items-center gap-1.5 bg-[#f4e6c9] px-3 py-1.5 text-sm font-bold text-[#2b180e] whitespace-nowrap"
            title="Backpack (I)"
          >
            <Backpack className="h-4 w-4 text-[#7c4d25]" />
            <span className="hidden sm:inline">Bag</span>
          </button>

          <button
            type="button"
            onClick={onSleep}
            className="pixel-btn flex cursor-pointer items-center gap-1.5 bg-[#465685] px-3 py-1.5 text-sm font-bold text-[#fff8e8] whitespace-nowrap"
            title="Sleep to next morning & save"
          >
            <Moon className="h-4 w-4" />
            <span className="hidden sm:inline">Sleep</span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            className="pixel-btn flex cursor-pointer items-center gap-1 bg-[#573620] px-2 py-1.5 text-xs font-bold text-[#fff6e0]"
            title={snap.musicMuted ? 'Unmute Retro Music (M)' : 'Mute Retro Music (M)'}
            aria-label="Toggle music"
          >
            {snap.musicMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span className="hidden lg:inline">Music</span>
          </button>

          <button
            type="button"
            onClick={onToggleSfx}
            className="pixel-btn flex cursor-pointer items-center bg-[#573620] px-2 py-1.5 text-xs font-bold text-[#fff6e0]"
            title={snap.sfxMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            aria-label="Toggle sound effects"
          >
            <span className={snap.sfxMuted ? 'opacity-50 line-through' : ''}>SFX</span>
          </button>
        </div>
      </div>

      {/* Center-top transient toast */}
      {snap.toast && (
        <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 px-4">
          <div
            className="wood-bar px-4 py-1.5 text-center text-sm font-semibold whitespace-nowrap text-[#fff7e0]"
            style={{
              borderColor: snap.toast.tone === 'gold' ? '#e8b93a' : '#2b180e',
            }}
          >
            {snap.toast.text}
          </div>
        </div>
      )}

      {/* Bottom area: Dialogue / Hint + Hotbar */}
      <div className="flex flex-col items-center gap-2">
        {snap.dialogue && (
          <button
            type="button"
            onClick={onDismissDialogue}
            className="wood-panel pointer-events-auto flex w-full max-w-lg cursor-pointer flex-col items-start px-4 py-2.5 text-left"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#7a4b25]">
              <span>{snap.dialogue.speaker}</span>
              <span aria-hidden="true">·</span>
              <span className="font-normal">{snap.dialogue.role}</span>
            </div>
            <p className="mt-0.5 text-base leading-snug text-[#2b1b12]">“{snap.dialogue.text}”</p>
          </button>
        )}

        {!snap.dialogue && snap.hintText && (
          <div className="rounded-sm bg-[#2b180e]/80 px-3 py-0.5 text-xs font-medium text-[#fff3d6]">
            {snap.hintText}
          </div>
        )}

        <div className="flex w-full items-end justify-between gap-2">
          {/* Mobile touch D-pad (only visible on small touch screens) */}
          <div className="pointer-events-auto grid grid-cols-3 gap-1 md:hidden">
            <div />
            <button
              type="button"
              onPointerDown={() => onVirtualMove('up')}
              onPointerUp={() => onVirtualMove(null)}
              onPointerLeave={() => onVirtualMove(null)}
              className="wood-bar flex h-9 w-9 items-center justify-center text-xs text-[#fff6e0]"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => onVirtualMove('left')}
              onPointerUp={() => onVirtualMove(null)}
              onPointerLeave={() => onVirtualMove(null)}
              className="wood-bar flex h-9 w-9 items-center justify-center text-xs text-[#fff6e0]"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={onVirtualInteract}
              className="pixel-btn flex h-9 w-9 items-center justify-center bg-[#d9a441] text-[10px] font-bold text-[#2b180e]"
            >
              OK
            </button>
            <button
              type="button"
              onPointerDown={() => onVirtualMove('right')}
              onPointerUp={() => onVirtualMove(null)}
              onPointerLeave={() => onVirtualMove(null)}
              className="wood-bar flex h-9 w-9 items-center justify-center text-xs text-[#fff6e0]"
            >
              ▶
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => onVirtualMove('down')}
              onPointerUp={() => onVirtualMove(null)}
              onPointerLeave={() => onVirtualMove(null)}
              className="wood-bar flex h-9 w-9 items-center justify-center text-xs text-[#fff6e0]"
            >
              ▼
            </button>
            <div />
          </div>

          {/* Center Hotbar */}
          <div className="wood-bar pointer-events-auto mx-auto flex items-center gap-1 p-1.5">
            {(
              [
                { id: 'hand' as ToolId, label: 'Use', key: '1', icon: icons.tool_hand },
                { id: 'hoe' as ToolId, label: 'Hoe', key: '2', icon: icons.tool_hoe },
                {
                  id: 'watering_can' as ToolId,
                  label: 'Water',
                  key: '3',
                  icon: icons.tool_watering_can,
                  subPct: waterPct,
                },
                {
                  id: 'hay' as ToolId,
                  label: 'Hay',
                  key: '4',
                  icon: icons.hay,
                  qty: snap.inventory.hay ?? 0,
                },
              ] as { id: ToolId; label: string; key: string; icon: string; qty?: number; subPct?: number }[]
            ).map((slot) => {
              const active = snap.selectedTool === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => onSelectTool(slot.id)}
                  className={`relative flex h-12 w-12 cursor-pointer flex-col items-center justify-center border-2 transition-colors ${
                    active
                      ? 'border-[#ffe066] bg-[#7f5333]'
                      : 'border-[#3a2214] bg-[#452917] hover:bg-[#593620]'
                  }`}
                  title={`${slot.label} (${slot.key})`}
                >
                  <span
                    className="absolute top-0.5 left-1 text-[8px] text-[#e6cba0]"
                    style={{ fontFamily: 'var(--font-pixel)' }}
                  >
                    {slot.key}
                  </span>
                  <img src={slot.icon} alt={slot.label} className="pixel-img h-7 w-7" />
                  {slot.qty !== undefined && (
                    <span
                      className="absolute right-0.5 bottom-0 text-[9px] font-bold text-[#fff8e8] tabular-nums"
                      style={{ fontFamily: 'var(--font-pixel)' }}
                    >
                      {slot.qty}
                    </span>
                  )}
                  {slot.subPct !== undefined && (
                    <div className="absolute right-1 bottom-0.5 left-1 h-1 bg-[#24140a]">
                      <div className="h-full bg-[#6ecbf5]" style={{ width: `${slot.subPct}%` }} />
                    </div>
                  )}
                </button>
              );
            })}

            <div className="mx-0.5 h-9 w-0.5 bg-[#3a2214]" />

            {/* Seasonal seed slots */}
            {seasonSeeds.map((cid, idx) => {
              const qty = snap.inventory[`seed_${cid}`] ?? 0;
              const active = snap.selectedTool === 'seed' && snap.selectedSeed === cid;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => onSelectTool('seed', cid)}
                  className={`relative flex h-12 w-12 cursor-pointer flex-col items-center justify-center border-2 transition-colors ${
                    active
                      ? 'border-[#ffe066] bg-[#7f5333]'
                      : 'border-[#3a2214] bg-[#452917] hover:bg-[#593620]'
                  } ${qty === 0 ? 'opacity-60' : ''}`}
                  title={`${CROPS[cid].name} Seeds (${idx + 5})`}
                >
                  <span
                    className="absolute top-0.5 left-1 text-[8px] text-[#e6cba0]"
                    style={{ fontFamily: 'var(--font-pixel)' }}
                  >
                    {idx + 5}
                  </span>
                  <img src={icons[`seed_${cid}`]} alt={CROPS[cid].name} className="pixel-img h-7 w-7" />
                  <span
                    className="absolute right-0.5 bottom-0 text-[9px] font-bold text-[#fff8e8] tabular-nums"
                    style={{ fontFamily: 'var(--font-pixel)' }}
                  >
                    {qty}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden w-12 md:block" />
        </div>
      </div>
    </div>
  );
}

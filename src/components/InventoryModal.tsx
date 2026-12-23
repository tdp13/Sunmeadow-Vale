import { X } from 'lucide-react';
import { ITEMS, SEASON_LABELS } from '../game/data';
import type { GameSnapshot, ItemId } from '../game/types';

interface InventoryModalProps {
  snap: GameSnapshot;
  icons: Record<string, string>;
  onClose: () => void;
}

export function InventoryModal({ snap, icons, onClose }: InventoryModalProps) {
  const entries = (Object.entries(snap.inventory) as [ItemId, number][]).filter(([, q]) => q > 0);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div className="wood-panel flex max-h-[84vh] w-full max-w-xl flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-[#8a6440] bg-[#e9d5b0] px-5 py-3">
          <div>
            <h2 className="text-2xl font-bold text-[#2f1b0e]">Farmer’s Satchel</h2>
            <p className="text-xs text-[#694426]">
              Year {snap.year} · {SEASON_LABELS[snap.season]} Day {snap.day} · {snap.animals.length} animals
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn cursor-pointer bg-[#b84a3c] p-1.5 text-[#fff6e0]"
            aria-label="Close satchel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="pixel-scroll flex-1 overflow-y-auto p-4">
          {entries.length === 0 ? (
            <div className="parchment-card py-10 text-center text-[#6b4628]">
              Your satchel is currently empty.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {entries.map(([id, qty]) => {
                const def = ITEMS[id];
                if (!def) return null;
                return (
                  <div key={id} className="parchment-card flex items-center gap-2 p-2">
                    <img src={icons[id]} alt={def.name} className="pixel-img h-9 w-9 shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#2b180e]">{def.name}</div>
                      <div className="text-xs text-[#6f4b2e] tabular-nums">
                        ×{qty} · {def.sellPrice}g
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Barn Animals Overview */}
          <div className="mt-4 border-t-2 border-[#c8a974] pt-3">
            <h3 className="mb-2 text-base font-bold text-[#4a2e18]">Barnyard Friends</h3>
            <div className="grid grid-cols-2 gap-2">
              {snap.animals.map((a) => (
                <div key={a.id} className="parchment-card flex items-center justify-between px-2.5 py-2 text-sm">
                  <div>
                    <div className="font-bold text-[#2b180e]">{a.name}</div>
                    <div className="text-xs capitalize text-[#6f4b2e]">
                      {a.type} · {a.hasProduce ? 'Ready!' : a.fedToday ? 'Happy' : 'Hungry'}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-xs text-[#d93848] tabular-nums">
                    <img src={icons.heart} alt="" className="pixel-img h-3.5 w-3.5" />
                    {Math.floor(a.hearts / 10)}/5
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lifetime Stats */}
          <div className="mt-4 grid grid-cols-3 gap-2 border-t-2 border-[#c8a974] pt-3 text-center">
            <div className="parchment-card p-2">
              <div className="text-xs text-[#6f4b2e]">Earned</div>
              <div className="text-sm font-bold text-[#8a5d10] tabular-nums">{snap.stats.totalEarned}g</div>
            </div>
            <div className="parchment-card p-2">
              <div className="text-xs text-[#6f4b2e]">Harvested</div>
              <div className="text-sm font-bold text-[#2b180e] tabular-nums">{snap.stats.cropsHarvested}</div>
            </div>
            <div className="parchment-card p-2">
              <div className="text-xs text-[#6f4b2e]">Quests</div>
              <div className="text-sm font-bold text-[#2b180e] tabular-nums">{snap.stats.questsCompleted}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

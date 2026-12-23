import { X } from 'lucide-react';
import {
  ANIMALS,
  ARTISAN_RECIPES,
  CROPS_BY_SEASON,
  getItemSellPrice,
  HAY_PRICE,
  ITEMS,
  MAX_ANIMALS,
  SEASON_LABELS,
  TOOL_UPGRADES,
} from '../game/data';
import type { AnimalType, ArtisanId, GameSnapshot, ItemId, ModalType } from '../game/types';

interface MarketModalProps {
  snap: GameSnapshot;
  icons: Record<string, string>;
  onClose: () => void;
  onSwitchTab: (modal: ModalType) => void;
  onBuyItem: (itemId: ItemId, qty: number) => void;
  onBuyHay: (qty: number) => void;
  onUpgradeTool: (which: 'watering_can' | 'hoe') => void;
  onSellItem: (itemId: ItemId, qty: number) => void;
  onSellAll: () => void;
  onAdoptAnimal: (type: AnimalType) => void;
  onCraftArtisan: (id: ArtisanId) => void;
  canCraft: (id: ArtisanId) => { can: boolean; missingLabel?: string };
}

export function MarketModal({
  snap,
  icons,
  onClose,
  onSwitchTab,
  onBuyItem,
  onBuyHay,
  onUpgradeTool,
  onSellItem,
  onSellAll,
  onAdoptAnimal,
  onCraftArtisan,
  canCraft,
}: MarketModalProps) {
  const tab = snap.activeModal;
  const sellableItems = (Object.entries(snap.inventory) as [ItemId, number][])
    .filter(([id, qty]) => qty > 0 && ITEMS[id] && ITEMS[id].category !== 'seed' && ITEMS[id].category !== 'supply');

  const seasonSeeds = CROPS_BY_SEASON[snap.season];
  const nextWater = TOOL_UPGRADES.watering_can.find((t) => t.tier === snap.wateringCanTier + 1) ?? null;
  const nextHoe = TOOL_UPGRADES.hoe.find((t) => t.tier === snap.hoeTier + 1) ?? null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div className="wood-panel flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#8a6440] bg-[#e9d5b0] px-5 py-3">
          <div>
            <h2 className="text-2xl font-bold text-[#2f1b0e]">Village Market Square</h2>
            <div className="flex items-center gap-2 text-xs text-[#694426]">
              <span>{SEASON_LABELS[snap.season]} Day {snap.day}</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 font-bold text-[#8a5d10] tabular-nums">
                <img src={icons.coin} alt="" className="pixel-img h-3.5 w-3.5" />
                {snap.gold}g available
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn cursor-pointer bg-[#b84a3c] p-1.5 text-[#fff6e0]"
            aria-label="Close market"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stall Tabs */}
        <div className="flex flex-wrap gap-1 border-b-2 border-[#8a6440] bg-[#d8c196] px-4 py-2">
          {(
            [
              { id: 'market_sell', label: "Oren's Sell Stand" },
              { id: 'market_seeds', label: "Mira's Seeds & Tools" },
              { id: 'market_livestock', label: "Bram's Livestock" },
              { id: 'market_artisan', label: "Pip's Bakery" },
            ] as { id: ModalType; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSwitchTab(t.id)}
              className={`pixel-btn cursor-pointer px-3 py-1 text-sm font-bold whitespace-nowrap ${
                tab === t.id ? 'bg-[#573620] text-[#fff6e0]' : 'bg-[#fbf3e1] text-[#3a2213]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="pixel-scroll flex-1 overflow-y-auto p-4">
          {tab === 'market_sell' && (
            <div className="flex flex-col gap-3">
              {/* Hot Market Bonus banner */}
              <div className="parchment-card flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                <div className="text-sm text-[#4a2e18]">
                  <span className="font-bold">Today’s Hot Demand: </span>
                  {snap.hotDemand.map((h, i) => (
                    <span key={h.itemId}>
                      {i > 0 && ' · '}
                      <span className="font-semibold text-[#b3541e]">
                        {ITEMS[h.itemId].name} (+{Math.round((h.multiplier - 1) * 100)}%)
                      </span>
                    </span>
                  ))}
                </div>
                {sellableItems.length > 0 && (
                  <button
                    type="button"
                    onClick={onSellAll}
                    className="pixel-btn cursor-pointer bg-[#d4962a] px-3 py-1 text-sm font-bold text-[#2b180e] whitespace-nowrap"
                  >
                    Sell All Goods
                  </button>
                )}
              </div>

              {sellableItems.length === 0 ? (
                <div className="parchment-card py-10 text-center text-[#6b4628]">
                  Your basket is empty. Harvest crops, collect eggs/milk/wool, or craft goods at Pip’s Bakery!
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {sellableItems.map(([id, qty]) => {
                    const def = ITEMS[id];
                    const priceInfo = getItemSellPrice(id, snap.hotDemand, snap.activeFestival);
                    return (
                      <div key={id} className="parchment-card flex items-center justify-between gap-2 p-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img src={icons[id]} alt={def.name} className="pixel-img h-9 w-9 shrink-0" />
                          <div className="min-w-0">
                            <div className="truncate font-bold text-[#2b180e]">
                              {def.name} <span className="text-xs font-normal text-[#6f4b2e]">×{qty}</span>
                            </div>
                            <div className="text-xs text-[#7c5324] tabular-nums">
                              {priceInfo.unitPrice}g each
                              {priceInfo.bonusPct > 0 && (
                                <span className="ml-1 font-bold text-[#b84a1f]">+{priceInfo.bonusPct}%</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => onSellItem(id, 1)}
                            className="pixel-btn cursor-pointer bg-[#4d8c42] px-2.5 py-1 text-xs font-bold text-white"
                          >
                            Sell 1
                          </button>
                          {qty > 1 && (
                            <button
                              type="button"
                              onClick={() => onSellItem(id, qty)}
                              className="pixel-btn cursor-pointer bg-[#d4962a] px-2.5 py-1 text-xs font-bold text-[#2b180e]"
                            >
                              All
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'market_seeds' && (
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="mb-2 text-base font-bold text-[#4a2e18]">
                  {SEASON_LABELS[snap.season]} Seeds &amp; Barn Hay
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {seasonSeeds.map((cid) => {
                    const seedId = `seed_${cid}` as ItemId;
                    const def = ITEMS[seedId];
                    const price = def.buyPrice ?? 20;
                    return (
                      <div key={seedId} className="parchment-card flex items-center justify-between gap-2 p-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img src={icons[seedId]} alt={def.name} className="pixel-img h-9 w-9 shrink-0" />
                          <div className="min-w-0">
                            <div className="truncate font-bold text-[#2b180e]">{def.name}</div>
                            <div className="text-xs text-[#6f4b2e]">{def.description}</div>
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col gap-1">
                          <button
                            type="button"
                            disabled={snap.gold < price}
                            onClick={() => onBuyItem(seedId, 1)}
                            className="pixel-btn cursor-pointer bg-[#4d8c42] px-2.5 py-1 text-xs font-bold text-white tabular-nums"
                          >
                            1 · {price}g
                          </button>
                          <button
                            type="button"
                            disabled={snap.gold < price * 4}
                            onClick={() => onBuyItem(seedId, 4)}
                            className="pixel-btn cursor-pointer bg-[#d4962a] px-2.5 py-1 text-xs font-bold text-[#2b180e] tabular-nums"
                          >
                            4 · {price * 4}g
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="parchment-card flex items-center justify-between gap-2 p-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img src={icons.hay} alt="Hay Bundle" className="pixel-img h-9 w-9 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-bold text-[#2b180e]">Hay Bundle</div>
                        <div className="text-xs text-[#6f4b2e]">Feed animals &amp; fill the barn trough.</div>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <button
                        type="button"
                        disabled={snap.gold < HAY_PRICE}
                        onClick={() => onBuyHay(1)}
                        className="pixel-btn cursor-pointer bg-[#4d8c42] px-2.5 py-1 text-xs font-bold text-white tabular-nums"
                      >
                        1 · {HAY_PRICE}g
                      </button>
                      <button
                        type="button"
                        disabled={snap.gold < HAY_PRICE * 5}
                        onClick={() => onBuyHay(5)}
                        className="pixel-btn cursor-pointer bg-[#d4962a] px-2.5 py-1 text-xs font-bold text-[#2b180e] tabular-nums"
                      >
                        5 · {HAY_PRICE * 5}g
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-base font-bold text-[#4a2e18]">Tool Upgrades</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="parchment-card flex items-center justify-between gap-2 p-3">
                    <div className="flex items-center gap-2.5">
                      <img src={icons.tool_watering_can} alt="" className="pixel-img h-9 w-9" />
                      <div>
                        <div className="font-bold text-[#2b180e]">
                          {nextWater ? nextWater.name : 'Gold Watering Can (Max)'}
                        </div>
                        <div className="text-xs text-[#6f4b2e]">
                          {nextWater ? `${nextWater.range} · ${nextWater.capacity} water` : '3×3 splash mastery'}
                        </div>
                      </div>
                    </div>
                    {nextWater && (
                      <button
                        type="button"
                        disabled={snap.gold < nextWater.cost}
                        onClick={() => onUpgradeTool('watering_can')}
                        className="pixel-btn cursor-pointer bg-[#4882b4] px-3 py-1.5 text-xs font-bold text-white tabular-nums"
                      >
                        {nextWater.cost}g
                      </button>
                    )}
                  </div>

                  <div className="parchment-card flex items-center justify-between gap-2 p-3">
                    <div className="flex items-center gap-2.5">
                      <img src={icons.tool_hoe} alt="" className="pixel-img h-9 w-9" />
                      <div>
                        <div className="font-bold text-[#2b180e]">
                          {nextHoe ? nextHoe.name : 'Gold Hoe (Max)'}
                        </div>
                        <div className="text-xs text-[#6f4b2e]">
                          {nextHoe ? `${nextHoe.range} tilling` : '3×3 patch mastery'}
                        </div>
                      </div>
                    </div>
                    {nextHoe && (
                      <button
                        type="button"
                        disabled={snap.gold < nextHoe.cost}
                        onClick={() => onUpgradeTool('hoe')}
                        className="pixel-btn cursor-pointer bg-[#4882b4] px-3 py-1.5 text-xs font-bold text-white tabular-nums"
                      >
                        {nextHoe.cost}g
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'market_livestock' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-sm text-[#4a2e18]">
                <span>Pasture capacity: <strong>{snap.animals.length}/{MAX_ANIMALS}</strong></span>
                <button
                  type="button"
                  disabled={snap.gold < HAY_PRICE * 5}
                  onClick={() => onBuyHay(5)}
                  className="pixel-btn cursor-pointer bg-[#d4962a] px-3 py-1 text-xs font-bold text-[#2b180e]"
                >
                  Buy 5 Hay · {HAY_PRICE * 5}g
                </button>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {(['chicken', 'duck', 'cow', 'sheep'] as AnimalType[]).map((type) => {
                  const def = ANIMALS[type];
                  return (
                    <div key={type} className="parchment-card flex flex-col justify-between gap-2 p-3">
                      <div className="flex items-center gap-3">
                        <img src={icons[def.produceId]} alt={def.name} className="pixel-img h-10 w-10" />
                        <div>
                          <div className="text-lg font-bold text-[#2b180e]">{def.name}</div>
                          <div className="text-xs text-[#6f4b2e]">{def.description}</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between border-t border-[#d8c196] pt-2">
                        <span className="text-xs text-[#7c5324]">
                          Produces {ITEMS[def.produceId].name} ({def.produceDays}d)
                        </span>
                        <button
                          type="button"
                          disabled={snap.gold < def.cost || snap.animals.length >= MAX_ANIMALS}
                          onClick={() => onAdoptAnimal(type)}
                          className="pixel-btn cursor-pointer bg-[#4d8c42] px-3 py-1 text-xs font-bold text-white tabular-nums"
                        >
                          Adopt · {def.cost}g
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'market_artisan' && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {ARTISAN_RECIPES.map((rec) => {
                const check = canCraft(rec.id);
                const sellInfo = getItemSellPrice(rec.id, snap.hotDemand, snap.activeFestival);
                return (
                  <div key={rec.id} className="parchment-card flex flex-col justify-between gap-2 p-3">
                    <div className="flex items-start gap-2.5">
                      <img src={icons[rec.id]} alt={rec.name} className="pixel-img h-10 w-10 shrink-0" />
                      <div>
                        <div className="font-bold text-[#2b180e]">{rec.name}</div>
                        <div className="text-xs text-[#6f4b2e]">{rec.description}</div>
                        <div className="mt-1 text-xs font-semibold text-[#8a5d10] tabular-nums">
                          Sells for {sellInfo.unitPrice}g
                          {sellInfo.bonusPct > 0 && ` (+${sellInfo.bonusPct}%)`}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[#d8c196] pt-2">
                      <span className="text-[11px] text-[#6f4b2e]">
                        {check.can ? 'Ingredients ready' : check.missingLabel}
                      </span>
                      <button
                        type="button"
                        disabled={!check.can}
                        onClick={() => onCraftArtisan(rec.id)}
                        className="pixel-btn cursor-pointer bg-[#8e5da6] px-3 py-1 text-xs font-bold text-white whitespace-nowrap"
                      >
                        Craft
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

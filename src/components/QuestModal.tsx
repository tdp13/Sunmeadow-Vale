import { useState } from 'react';
import { Calendar, CheckCircle2, Gift, X } from 'lucide-react';
import { DAYS_PER_SEASON, SEASON_LABELS, SEASONAL_EVENTS, SEASONS } from '../game/data';
import type { GameSnapshot } from '../game/types';

interface QuestModalProps {
  snap: GameSnapshot;
  icons: Record<string, string>;
  onClose: () => void;
  onClaimQuest: (id: string) => void;
  onClaimDailyBonus: () => void;
}

export function QuestModal({
  snap,
  icons,
  onClose,
  onClaimQuest,
  onClaimDailyBonus,
}: QuestModalProps) {
  const [tab, setTab] = useState<'quests' | 'events'>('quests');
  const allClaimed = snap.quests.length > 0 && snap.quests.every((q) => q.claimed);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div className="wood-panel flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-[#8a6440] bg-[#e9d5b0] px-5 py-3">
          <div>
            <h2 className="text-2xl font-bold text-[#2f1b0e]">Village Notice Board</h2>
            <p className="text-xs text-[#694426]">
              {SEASON_LABELS[snap.season]} Day {snap.day} of {DAYS_PER_SEASON} · Reputation {snap.reputation}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn cursor-pointer bg-[#b84a3c] p-1.5 text-[#fff6e0]"
            aria-label="Close quests"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1.5 border-b-2 border-[#8a6440] bg-[#d8c196] px-4 py-2">
          <button
            type="button"
            onClick={() => setTab('quests')}
            className={`pixel-btn cursor-pointer px-3 py-1 text-sm font-bold ${
              tab === 'quests' ? 'bg-[#573620] text-[#fff6e0]' : 'bg-[#fbf3e1] text-[#3a2213]'
            }`}
          >
            Daily Quests
          </button>
          <button
            type="button"
            onClick={() => setTab('events')}
            className={`pixel-btn flex cursor-pointer items-center gap-1.5 px-3 py-1 text-sm font-bold ${
              tab === 'events' ? 'bg-[#573620] text-[#fff6e0]' : 'bg-[#fbf3e1] text-[#3a2213]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Seasonal Events
          </button>
        </div>

        <div className="pixel-scroll flex-1 overflow-y-auto p-4">
          {tab === 'quests' ? (
            <div className="flex flex-col gap-2.5">
              {snap.quests.map((q) => {
                const done = q.progress >= q.target;
                const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                return (
                  <div key={q.id} className="parchment-card flex flex-col gap-2 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="flex items-center gap-1.5 text-lg font-bold text-[#2b180e]">
                          {q.claimed && <CheckCircle2 className="h-4 w-4 text-[#4d8c42]" />}
                          {q.title}
                        </h3>
                        <p className="text-sm text-[#5e3d24]">{q.description}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="flex items-center justify-end gap-1 text-sm font-bold text-[#8a5d10] tabular-nums">
                          <img src={icons.coin} alt="" className="pixel-img h-4 w-4" />
                          {q.rewardGold}g
                        </div>
                        <div className="text-[11px] text-[#6f4b2e]">+{q.rewardRep} rep</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex flex-1 items-center gap-2">
                        <div className="h-2.5 flex-1 border border-[#7c5333] bg-[#e2cfa9]">
                          <div
                            className="h-full bg-[#4d8c42] transition-[width] duration-150"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span
                          className="text-xs font-bold text-[#4a2e18] tabular-nums"
                          style={{ fontFamily: 'var(--font-pixel)' }}
                        >
                          {q.progress}/{q.target}
                        </span>
                      </div>

                      {q.claimed ? (
                        <span className="text-xs font-bold text-[#4d8c42]">Claimed</span>
                      ) : done ? (
                        <button
                          type="button"
                          onClick={() => onClaimQuest(q.id)}
                          className="pixel-btn cursor-pointer bg-[#d4962a] px-3 py-1 text-xs font-bold text-[#2b180e]"
                        >
                          Claim Reward
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}

              {/* Daily Bonus Chest */}
              <div className="parchment-card mt-1 flex items-center justify-between gap-3 bg-[#f7ebd1] p-3">
                <div className="flex items-center gap-2.5">
                  <Gift className="h-6 w-6 text-[#b84a1f]" />
                  <div>
                    <div className="font-bold text-[#2b180e]">Daily Quest Bonus</div>
                    <div className="text-xs text-[#694426]">
                      Claim all 3 quests today to unlock +100g &amp; +25 reputation.
                    </div>
                  </div>
                </div>
                {snap.dailyBonusClaimed ? (
                  <span className="text-xs font-bold text-[#4d8c42]">Collected</span>
                ) : (
                  <button
                    type="button"
                    disabled={!allClaimed}
                    onClick={onClaimDailyBonus}
                    className="pixel-btn cursor-pointer bg-[#4d8c42] px-3 py-1.5 text-xs font-bold text-white whitespace-nowrap"
                  >
                    Open Chest
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {SEASONS.map((s) => {
                const evt = SEASONAL_EVENTS[s];
                const isNow = snap.season === s && snap.day === evt.day;
                const isThisSeason = snap.season === s;
                return (
                  <div
                    key={s}
                    className={`parchment-card flex flex-col gap-1 p-3 ${isNow ? 'border-[#d4962a] bg-[#fff5d6]' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-[#2b180e]">{evt.name}</span>
                      <span
                        className="text-xs font-bold text-[#7c5324]"
                        style={{ fontFamily: 'var(--font-pixel)' }}
                      >
                        {SEASON_LABELS[s]} Day {evt.day}
                        {isNow ? ' · TODAY' : isThisSeason ? ' · Soon' : ''}
                      </span>
                    </div>
                    <p className="text-sm text-[#5e3d24]">{evt.shortDesc}</p>
                    <p className="text-xs font-semibold text-[#9a4b1f]">{evt.bonusDesc}</p>
                    <p className="text-xs text-[#6f4b2e]">{evt.giftText}</p>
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

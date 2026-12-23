import { SEASON_LABELS } from '../game/data';
import type { NightSummary } from '../game/types';

interface DaySummaryModalProps {
  summary: NightSummary;
  onContinue: () => void;
}

export function DaySummaryModal({ summary, onContinue }: DaySummaryModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#181529]/75 p-4">
      <div className="wood-panel flex w-full max-w-md flex-col items-center px-6 py-6 text-center">
        <p
          className="text-xs tracking-widest text-[#7c5333] uppercase"
          style={{ fontFamily: 'var(--font-pixel)' }}
        >
          Good Morning
        </p>
        <h2 className="mt-1 text-3xl font-bold text-[#2f1b0e]">
          {SEASON_LABELS[summary.nextSeason]} · Day {summary.nextDay}
        </h2>
        <p className="mt-1 text-sm capitalize text-[#6b4628]">
          Weather outlook: <strong>{summary.nextWeather}</strong>
        </p>

        <div className="mt-4 flex w-full flex-col gap-2 text-left text-sm">
          <div className="parchment-card flex justify-between px-3 py-2">
            <span>Crops matured overnight</span>
            <strong className="tabular-nums">{summary.cropsMatured}</strong>
          </div>
          <div className="parchment-card flex justify-between px-3 py-2">
            <span>Animal produce ready</span>
            <strong className="tabular-nums">{summary.produceReady}</strong>
          </div>
          <div className="parchment-card flex justify-between px-3 py-2">
            <span>Quests claimed yesterday</span>
            <strong className="tabular-nums">{summary.questsCompletedToday}</strong>
          </div>
          {summary.shippingGold > 0 && (
            <div className="parchment-card flex justify-between px-3 py-2 text-[#8a5d10]">
              <span>Shipping crate payout</span>
              <strong className="tabular-nums">+{summary.shippingGold}g</strong>
            </div>
          )}
          {summary.compostRefund && (
            <div className="parchment-card flex justify-between px-3 py-2 text-[#5c6d2c]">
              <span>Past-season compost refund</span>
              <strong className="tabular-nums">+{summary.compostRefund}g</strong>
            </div>
          )}
        </div>

        {summary.seasonChanged && (
          <div className="parchment-card mt-3 w-full bg-[#fff1cc] px-3 py-2 text-sm font-bold text-[#8c4b1a]">
            A new season has begun: Welcome to {SEASON_LABELS[summary.nextSeason]}!
          </div>
        )}

        {summary.festivalToday && (
          <div className="parchment-card mt-3 w-full border-[#d4962a] bg-[#fff5d6] px-3 py-2 text-sm text-[#6b3912]">
            <div className="font-bold">Today: {summary.festivalToday.name}!</div>
            {summary.festivalGiftNote && <div className="mt-0.5 text-xs">{summary.festivalGiftNote}</div>}
          </div>
        )}

        <button
          type="button"
          onClick={onContinue}
          className="pixel-btn mt-5 w-full cursor-pointer bg-[#4d8c42] py-2.5 text-lg font-bold text-[#fff8e8]"
        >
          Begin Day {summary.nextDay}
        </button>
      </div>
    </div>
  );
}
